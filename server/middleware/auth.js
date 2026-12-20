import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { connectDB } from '../db.js';
import {
  DEFAULT_SUB_ADMIN_PERMISSIONS,
  SubAdminConfig,
} from '../models/SubAdminConfig.js';

function refreshLocalEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true });
  }
}

export function getJwtSecret() {
  refreshLocalEnv();
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }
  return secret;
}

export function getAdminCredentials() {
  refreshLocalEnv();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const subAdminPassword = process.env.SUB_ADMIN_PASSWORD || '';
  const subAdminEmail = process.env.SUB_ADMIN_EMAIL || '';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in environment variables.');
  }
  return { email, password, subAdminPassword, subAdminEmail };
}

export async function getSubAdminConfig() {
  await connectDB();
  let config = await SubAdminConfig.findOne({ key: 'default' });
  if (!config) {
    config = await SubAdminConfig.create({
      key: 'default',
      enabled: true,
      allowedEmail: '',
      permissions: DEFAULT_SUB_ADMIN_PERMISSIONS,
    });
  }
  return config;
}

/**
 * Middleware to verify Bearer JWT for either superadmin or subadmin.
 */
export async function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Admin login required.' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (payload.role !== 'superadmin' && payload.role !== 'subadmin' && payload.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    // Normalize legacy 'admin' token role to 'superadmin'
    const role = payload.role === 'admin' ? 'superadmin' : payload.role;

    if (role === 'subadmin') {
      const config = await getSubAdminConfig();
      if (!config.enabled) {
        return res.status(403).json({
          error: 'Sub-admin access has been disabled by the Super Admin.',
        });
      }
      req.subAdminConfig = config;
    }

    req.admin = { email: payload.email, role };
    next();
  } catch (err) {
    if (err.message?.includes('not configured')) {
      return res.status(500).json({ error: err.message });
    }
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}

/**
 * Middleware requiring Super Admin role only.
 */
export function requireSuperAdmin(req, res, next) {
  if (req.admin?.role !== 'superadmin') {
    return res.status(403).json({
      error: 'Only Super Admin is authorized for this action.',
    });
  }
  next();
}

/**
 * Middleware checking a specific permission for sub-admins (superadmin always passes).
 */
export function requirePermission(permissionKey) {
  return (req, res, next) => {
    if (req.admin?.role === 'superadmin') return next();

    const perms = req.subAdminConfig?.permissions || {};
    if (perms[permissionKey]) return next();

    return res.status(403).json({
      error: 'You are not authorized for this action. Ask the Super Admin to enable it.',
    });
  };
}
