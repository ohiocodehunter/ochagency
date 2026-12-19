import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

const FALLBACK_SECRET = 'dev-only-karan-och-jwt-secret-change-in-prod';

function refreshLocalEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true });
  }
}

export function getJwtSecret() {
  refreshLocalEnv();
  return process.env.JWT_SECRET || FALLBACK_SECRET;
}

export function getAdminCredentials() {
  refreshLocalEnv();
  return {
    email: process.env.ADMIN_EMAIL || 'admin@karan-och.dev',
    password: process.env.ADMIN_PASSWORD || 'karan1234',
  };
}

/**
 * Middleware to protect /api/admin/* endpoints using Bearer JWT.
 */
export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Admin login required.' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    req.admin = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}
