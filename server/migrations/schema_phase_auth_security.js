/**
 * TRÍ AI BOTCHAT – AUTHENTICATION & SECURITY GOVERNANCE MIGRATION
 * Creates tables for:
 *  - auth_audit_logs: Immutable log of authentication and authorization events
 *  - auth_login_attempts: Rate limiting and brute-force lockout tracking
 *  - revoked_tokens: Token blacklist for revocation on logout / password change
 */

export async function runAuthSecurityMigration(db) {
  console.log('[MIGRATION] Running Auth Security & Secret Management Migration...');

  // 1. Audit Logs Table
  await db.run(`
    CREATE TABLE IF NOT EXISTS auth_audit_logs (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      username TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      details_json TEXT,
      created_at TEXT NOT NULL
    )
  `);

  await db.run(`
    CREATE INDEX IF NOT EXISTS idx_auth_audit_logs_event_time 
    ON auth_audit_logs(event_type, created_at)
  `);

  // 2. Login Attempts Table (Brute-force protection)
  await db.run(`
    CREATE TABLE IF NOT EXISTS auth_login_attempts (
      ip_address TEXT NOT NULL,
      username TEXT NOT NULL,
      failed_attempts INTEGER DEFAULT 0,
      locked_until INTEGER DEFAULT 0,
      last_attempt_at INTEGER NOT NULL,
      PRIMARY KEY (ip_address, username)
    )
  `);

  // 3. Revoked Tokens Table (Token Revocation & Blacklist)
  await db.run(`
    CREATE TABLE IF NOT EXISTS revoked_tokens (
      token_signature TEXT PRIMARY KEY,
      revoked_at TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    )
  `);

  await db.run(`
    CREATE INDEX IF NOT EXISTS idx_revoked_tokens_expires 
    ON revoked_tokens(expires_at)
  `);

  console.log('[MIGRATION COMPLETE] Auth security tables ready.');
}
