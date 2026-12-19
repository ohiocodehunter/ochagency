import { connectDB } from '../db.js';
import { LoginAttempt } from '../models/LoginAttempt.js';

export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const LOGIN_BLOCK_MS = 15 * 60 * 1000; // 15 minutes

const memoryStore = new Map();

export function getClientIp(req) {
  const nfIp = req.headers['x-nf-client-connection-ip'];
  if (typeof nfIp === 'string' && nfIp.trim()) return nfIp.trim();

  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function formatRetryMessage(retryAfterSeconds) {
  const mins = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `Too many failed login attempts. Please wait ${mins} minute${mins === 1 ? '' : 's'} before trying again.`;
}

function checkMemory(key, now) {
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.blockedUntil && entry.blockedUntil > now) {
    return Math.ceil((entry.blockedUntil - now) / 1000);
  }
  if (now - entry.windowStart > LOGIN_WINDOW_MS) {
    memoryStore.delete(key);
  }
  return null;
}

/**
 * Checks if the client IP is currently blocked from attempting admin login.
 */
export async function checkLoginRateLimit(req) {
  const ip = getClientIp(req);
  const key = `login:${ip}`;
  const now = Date.now();

  const memRetry = checkMemory(key, now);
  if (memRetry) {
    return { allowed: false, retryAfterSeconds: memRetry, message: formatRetryMessage(memRetry) };
  }

  try {
    await connectDB();
    const record = await LoginAttempt.findOne({ key });
    if (record?.blockedUntil && record.blockedUntil.getTime() > now) {
      const retryAfterSeconds = Math.ceil((record.blockedUntil.getTime() - now) / 1000);
      memoryStore.set(key, {
        attempts: record.attempts,
        windowStart: record.windowStart.getTime(),
        blockedUntil: record.blockedUntil.getTime(),
      });
      return {
        allowed: false,
        retryAfterSeconds,
        message: formatRetryMessage(retryAfterSeconds),
      };
    }
  } catch {
    // Fall back to in-memory limiter if DB is unavailable
  }

  return { allowed: true };
}

/**
 * Records a failed admin login attempt and blocks if max attempts exceeded.
 */
export async function recordFailedLogin(req) {
  const ip = getClientIp(req);
  const key = `login:${ip}`;
  const now = Date.now();

  const existing = memoryStore.get(key);
  const inWindow = existing && now - existing.windowStart <= LOGIN_WINDOW_MS;
  let attempts = inWindow ? existing.attempts + 1 : 1;
  let windowStart = inWindow ? existing.windowStart : now;
  let blockedUntil = attempts >= LOGIN_MAX_ATTEMPTS ? now + LOGIN_BLOCK_MS : null;

  memoryStore.set(key, { attempts, windowStart, blockedUntil });

  try {
    await connectDB();
    const record = await LoginAttempt.findOne({ key });
    const dbInWindow =
      record && now - record.windowStart.getTime() <= LOGIN_WINDOW_MS;

    attempts = dbInWindow ? record.attempts + 1 : 1;
    windowStart = dbInWindow ? record.windowStart.getTime() : now;
    blockedUntil = attempts >= LOGIN_MAX_ATTEMPTS ? now + LOGIN_BLOCK_MS : null;

    await LoginAttempt.findOneAndUpdate(
      { key },
      {
        key,
        attempts,
        windowStart: new Date(windowStart),
        blockedUntil: blockedUntil ? new Date(blockedUntil) : null,
        expiresAt: new Date(now + 60 * 60 * 1000),
      },
      { upsert: true, new: true }
    );

    memoryStore.set(key, { attempts, windowStart, blockedUntil });
  } catch {
    // In-memory state already updated
  }

  const remaining = Math.max(0, LOGIN_MAX_ATTEMPTS - attempts);
  return {
    attempts,
    remaining,
    blocked: !!blockedUntil,
    retryAfterSeconds: blockedUntil ? Math.ceil(LOGIN_BLOCK_MS / 1000) : 0,
  };
}

/**
 * Clears failed attempt counters after a successful admin login.
 */
export async function clearLoginRateLimit(req) {
  const ip = getClientIp(req);
  const key = `login:${ip}`;
  memoryStore.delete(key);

  try {
    await connectDB();
    await LoginAttempt.deleteOne({ key });
  } catch {
    // Ignore DB errors when clearing
  }
}
