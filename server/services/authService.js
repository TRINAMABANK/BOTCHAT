/**
 * TRÍ AI BOTCHAT - SECURE AUTHENTICATION SERVICE (HARDENED)
 * 
 * - Cryptographic Password Hashing (PBKDF2-SHA512 with 100,000 iterations & 16-byte random salt)
 * - Secure HMAC-SHA256 Token Signing & Constant-Time Verification
 * - Production-Enforced Secret Management (No default secrets in production)
 * - Brute-Force Rate Limiting & Account Lockout Protection (Max 5 failures, 15m lockout)
 * - Immutable Audit Logging (auth_audit_logs)
 * - Token Revocation & Blacklist on Logout / Password Change (revoked_tokens)
 * - Safe Legacy Password Migration
 */

import crypto from 'crypto';
import db from '../db.js';

const ITERATIONS = 100000;
const KEY_LEN = 64;
const DIGEST = 'sha512';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

let cachedJwtSecret = null;

async function getJwtSecret() {
  const nodeEnv = (process.env.NODE_ENV || 'development').toLowerCase().trim();
  const isProduction = nodeEnv === 'production' || nodeEnv === 'staging';

  // 1. If explicit env variable is set and valid, prioritize it
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 32) {
    cachedJwtSecret = process.env.JWT_SECRET.trim();
    return cachedJwtSecret;
  }

  if (cachedJwtSecret) return cachedJwtSecret;

  try {
    const row = await db.get("SELECT value FROM bot_settings WHERE key = 'auth_jwt_secret'");
    if (row && row.value && row.value.length >= 32) {
      cachedJwtSecret = row.value;
      return cachedJwtSecret;
    }

    if (isProduction) {
      throw new Error('[FATAL SECURITY] Production environment requires JWT_SECRET environment variable (minimum 32 characters) to be explicitly configured.');
    }

    // Generate a cryptographically secure random secret and persist
    const newSecret = crypto.randomBytes(32).toString('hex');
    const now = new Date().toISOString();
    await db.run(
      "INSERT OR REPLACE INTO bot_settings (key, value, description, updated_at) VALUES ('auth_jwt_secret', ?, 'Secret key for signing admin authentication tokens', ?)",
      [newSecret, now]
    );
    cachedJwtSecret = newSecret;
    return cachedJwtSecret;
  } catch (err) {
    console.error('[AUTH SECRET ERROR]', err.message);
    if (isProduction) {
      throw err;
    }
    return process.env.JWT_SECRET || 'triai_secure_admin_jwt_secret_fallback_key_2026';
  }
}

export class AuthService {
  /**
   * Hashes a plaintext password using PBKDF2-SHA512 with a unique salt
   */
  static hashPassword(password) {
    if (!password || typeof password !== 'string') {
      throw new Error('Mật khẩu không hợp lệ');
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LEN, DIGEST).toString('hex');
    return `pbkdf2$${salt}$${ITERATIONS}$${hash}`;
  }

  /**
   * Verifies password against stored hash.
   * Gracefully supports legacy plaintext passwords and signals when rehash is needed.
   */
  static verifyPassword(password, storedValue) {
    if (!password || !storedValue) return { isValid: false, needsRehash: false };

    const rawInput = String(password).trim();
    const stored = String(storedValue).trim();

    // 1. Check if stored value is a PBKDF2 hash
    if (stored.startsWith('pbkdf2$')) {
      const parts = stored.split('$');
      if (parts.length === 4) {
        const [, salt, iterStr, originalHash] = parts;
        const iterations = parseInt(iterStr, 10) || ITERATIONS;
        const computedHash = crypto.pbkdf2Sync(rawInput, salt, iterations, KEY_LEN, DIGEST).toString('hex');
        
        try {
          const bufA = Buffer.from(computedHash, 'hex');
          const bufB = Buffer.from(originalHash, 'hex');
          if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
            return { isValid: true, needsRehash: false };
          }
        } catch {
          return { isValid: false, needsRehash: false };
        }
      }
    }

    // 2. Legacy Plaintext comparison (timing-safe)
    const inputBuf = Buffer.from(rawInput);
    const storedBuf = Buffer.from(stored);
    let isMatch = false;
    if (inputBuf.length === storedBuf.length) {
      isMatch = crypto.timingSafeEqual(inputBuf, storedBuf);
    } else {
      isMatch = (rawInput === stored);
    }

    if (isMatch) {
      return { isValid: true, needsRehash: true };
    }

    return { isValid: false, needsRehash: false };
  }

  /**
   * Checks login rate limits and temporary lockout status
   */
  static async checkLoginRateLimit(ipAddress = '127.0.0.1', username = 'Admin') {
    try {
      const row = await db.get(
        'SELECT failed_attempts, locked_until FROM auth_login_attempts WHERE ip_address = ? AND username = ?',
        [ipAddress, username]
      );
      if (!row) return { locked: false, failedAttempts: 0 };

      const now = Date.now();
      if (row.locked_until && row.locked_until > now) {
        const remainingSeconds = Math.ceil((row.locked_until - now) / 1000);
        return { locked: true, remainingSeconds, failedAttempts: row.failed_attempts };
      }

      return { locked: false, failedAttempts: row.failed_attempts };
    } catch {
      return { locked: false, failedAttempts: 0 };
    }
  }

  /**
   * Records a failed login attempt; triggers 15m lockout after 5 consecutive failures
   */
  static async recordLoginFailure(ipAddress = '127.0.0.1', username = 'Admin') {
    try {
      const now = Date.now();
      const row = await db.get(
        'SELECT failed_attempts FROM auth_login_attempts WHERE ip_address = ? AND username = ?',
        [ipAddress, username]
      );

      const currentAttempts = (row?.failed_attempts || 0) + 1;
      let lockedUntil = 0;
      if (currentAttempts >= MAX_FAILED_ATTEMPTS) {
        lockedUntil = now + LOCKOUT_DURATION_MS;
      }

      await db.run(`
        INSERT INTO auth_login_attempts (ip_address, username, failed_attempts, locked_until, last_attempt_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(ip_address, username) DO UPDATE SET
          failed_attempts = excluded.failed_attempts,
          locked_until = excluded.locked_until,
          last_attempt_at = excluded.last_attempt_at
      `, [ipAddress, username, currentAttempts, lockedUntil, now]);

      await this.recordAuditLog('AUTH_LOGIN_FAILED', username, ipAddress, {
        attempts: currentAttempts,
        locked: currentAttempts >= MAX_FAILED_ATTEMPTS
      });

      return {
        locked: currentAttempts >= MAX_FAILED_ATTEMPTS,
        remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - currentAttempts)
      };
    } catch (e) {
      return { locked: false, remainingAttempts: 1 };
    }
  }

  /**
   * Resets login rate limiting counters upon successful authentication
   */
  static async recordLoginSuccess(ipAddress = '127.0.0.1', username = 'Admin') {
    try {
      await db.run(
        'DELETE FROM auth_login_attempts WHERE ip_address = ? AND username = ?',
        [ipAddress, username]
      );
      await this.recordAuditLog('AUTH_LOGIN_SUCCESS', username, ipAddress);
    } catch {
      // Non-blocking
    }
  }

  /**
   * Records an immutable security audit log entry
   */
  static async recordAuditLog(eventType, username, ipAddress = '127.0.0.1', details = {}, userAgent = '') {
    try {
      const id = `audit_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const now = new Date().toISOString();
      await db.run(`
        INSERT INTO auth_audit_logs (id, event_type, username, ip_address, user_agent, details_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [id, eventType, username, ipAddress, userAgent, JSON.stringify(details), now]);
    } catch {
      // Non-blocking
    }
  }

  /**
   * Creates a tamper-proof HMAC-SHA256 signed token
   */
  static async generateToken(user) {
    const secret = await getJwtSecret();
    const now = Date.now();
    const payload = {
      username: user.username || 'Admin',
      orgId: user.orgId || 'org_default',
      role: user.role || 'admin',
      iat: now,
      exp: now + TOKEN_TTL_MS
    };

    const payloadJson = JSON.stringify(payload);
    const payloadB64 = Buffer.from(payloadJson).toString('base64url');
    const signature = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');

    return `${payloadB64}.${signature}`;
  }

  /**
   * Revokes a token (e.g. on logout or password change)
   */
  static async revokeToken(token) {
    if (!token || typeof token !== 'string') return false;
    const parts = token.trim().split('.');
    if (parts.length !== 2) return false;

    const [payloadB64, signature] = parts;
    try {
      const payloadJson = Buffer.from(payloadB64, 'base64url').toString('utf8');
      const payload = JSON.parse(payloadJson);
      const expiresAt = payload.exp || (Date.now() + TOKEN_TTL_MS);
      const now = new Date().toISOString();

      await db.run(`
        INSERT OR IGNORE INTO revoked_tokens (token_signature, revoked_at, expires_at)
        VALUES (?, ?, ?)
      `, [signature, now, expiresAt]);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Checks if token has been revoked
   */
  static async isTokenRevoked(signature) {
    try {
      const row = await db.get(
        'SELECT token_signature FROM revoked_tokens WHERE token_signature = ?',
        [signature]
      );
      return Boolean(row);
    } catch {
      return false;
    }
  }

  /**
   * Verifies an HMAC-SHA256 signed token
   */
  static async verifyToken(token) {
    if (!token || typeof token !== 'string') return null;

    const parts = token.trim().split('.');
    if (parts.length !== 2) return null;

    const [payloadB64, signature] = parts;

    // Check if token signature is in revocation blacklist
    const isRevoked = await this.isTokenRevoked(signature);
    if (isRevoked) {
      return null;
    }

    const secret = await getJwtSecret();
    const expectedSignature = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');

    // Constant-time comparison to prevent timing attacks
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSignature);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    try {
      const payloadJson = Buffer.from(payloadB64, 'base64url').toString('utf8');
      const payload = JSON.parse(payloadJson);

      // Check token expiration
      if (!payload.exp || Date.now() > payload.exp) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }
}

export default AuthService;
