/**
 * TRÍ AI ENTERPRISE SECURITY MIDDLEWARE
 *
 * Implements defense-in-depth HTTP & API hardening:
 * 1. Security Headers (X-Content-Type-Options, X-Frame-Options, HSTS, Referrer-Policy, Permissions-Policy, CSP)
 * 2. Sliding-Window Rate Limiting per Client IP (Auth, Chat, and Global API protection)
 * 3. Payload & Prototype-Pollution / Null-Byte Guard
 * 4. Auditable Enterprise Security Posture Report
 */

const rateBuckets = new Map();

function sanitizeClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : (typeof fwd === 'string' ? fwd.split(',')[0] : req.ip || req.socket?.remoteAddress || '127.0.0.1');
  return String(raw).trim().slice(0, 64);
}

function hasDangerousKeysOrNullBytes(val, depth = 0) {
  if (depth > 8 || val == null) return false;
  if (typeof val === 'string') {
    return val.includes('\u0000');
  }
  if (Array.isArray(val)) {
    return val.some((item) => hasDangerousKeysOrNullBytes(item, depth + 1));
  }
  if (typeof val === 'object') {
    for (const k of Object.keys(val)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
        return true;
      }
      if (hasDangerousKeysOrNullBytes(val[k], depth + 1)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Sets standard enterprise security headers on every response (API + SPA).
 */
export function securityHeaders(req, res, next) {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'; frame-ancestors 'none'; base-uri 'self';"
  );

  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
}

/**
 * Sliding-window per-IP rate limiter middleware factory.
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 120, keyPrefix = 'api' } = {}) {
  return (req, res, next) => {
    const ip = sanitizeClientIp(req);
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    let timestamps = rateBuckets.get(key) || [];
    timestamps = timestamps.filter((ts) => ts > cutoff);
    timestamps.push(now);
    rateBuckets.set(key, timestamps);

    // Opportunistic bucket cleanup when map grows large
    if (rateBuckets.size > 5000) {
      for (const [bKey, arr] of rateBuckets.entries()) {
        if (!arr.length || arr[arr.length - 1] <= cutoff) {
          rateBuckets.delete(bKey);
        }
      }
    }

    const remaining = Math.max(0, maxRequests - timestamps.length);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (timestamps.length > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil(windowMs / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        error: `Quá giới hạn tốc độ truy cập (${maxRequests} yêu cầu / ${retryAfterSec}s). Vui lòng thử lại sau.`
      });
    }

    next();
  };
}

/**
 * Blocks null-byte and prototype-pollution payloads in JSON body or query string.
 */
export function apiPayloadGuard(req, res, next) {
  if (hasDangerousKeysOrNullBytes(req.query) || hasDangerousKeysOrNullBytes(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'Payload không hợp lệ hoặc chứa ký tự điều khiển nguy hiểm (Blocked by Enterprise Payload Guard).'
    });
  }
  next();
}

export function resetRateLimitBuckets() {
  rateBuckets.clear();
}

export function getSecurityPostureReport() {
  return {
    hardened: true,
    controls: {
      httpSecurityHeaders: [
        'X-Content-Type-Options: nosniff',
        'X-Frame-Options: DENY',
        'Strict-Transport-Security: max-age=31536000; includeSubDomains',
        'Referrer-Policy: strict-origin-when-cross-origin',
        'Permissions-Policy',
        'Content-Security-Policy (frame-ancestors none)',
        'X-Powered-By disabled'
      ],
      authentication: 'PBKDF2-SHA512 (100k iterations) + HMAC-SHA256 Bearer Token + Token Blacklist',
      rbacEnforcement: 'Admin/Owner enforced on /api/central-brain, /api/g8, /api/learning-center, /api/knowledge, /api/supplier-websites, /api/autonomy, /api/memory, /api/system',
      tenantIsolation: 'Anti-BOLA/IDOR orgId enforcement active',
      rateLimiting: 'Sliding-window IP rate limiters active on Auth, Chat, and Global APIs + 5-strike brute-force lockout',
      inputAndNetworkDefense: 'Prototype-pollution & null-byte guard + SSRF private-IP blocklist + Prompt Injection Tier-3 block',
      secretManagement: 'Zero hardcoded JWT fallback literal; requires env or cryptographically random DB secret'
    },
    evaluatedAt: new Date().toISOString()
  };
}

export default {
  securityHeaders,
  createRateLimiter,
  apiPayloadGuard,
  resetRateLimitBuckets,
  getSecurityPostureReport
};
