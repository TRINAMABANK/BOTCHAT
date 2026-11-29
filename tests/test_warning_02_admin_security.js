/**
 * TRÍ AI BOTCHAT – WARNING 02 ACCEPTANCE TEST SUITE
 * Admin Authentication & Secret Management Hardening
 */

import assert from 'assert';
import crypto from 'crypto';
import { AuthService } from '../server/services/authService.js';
import { db, initDatabase } from '../server/db.js';

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`  [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    failed++;
  }
}

async function runWarning02Suite() {
  console.log('================================================================');
  console.log('  TESTING WARNING 02: ADMIN AUTHENTICATION & SECRET MANAGEMENT');
  console.log('================================================================\n');

  await initDatabase();

  // 1. PBKDF2 Password Hashing format
  await runTest('W02-1: AuthService.hashPassword produces secure PBKDF2-SHA512 hash with salt and 100k iterations', async () => {
    const rawPass = 'SecureAdminPass@2027!';
    const hash = AuthService.hashPassword(rawPass);
    assert(hash.startsWith('pbkdf2$'), 'Hash must start with pbkdf2$');
    const parts = hash.split('$');
    assert.strictEqual(parts.length, 4, 'PBKDF2 string must contain 4 dollar-delimited sections');
    assert.strictEqual(parts[1].length, 32, 'Salt must be 16 bytes (32 hex characters)');
    assert.strictEqual(parts[2], '100000', 'Iterations must be 100000');
    assert.strictEqual(parts[3].length, 128, 'SHA-512 key length must be 64 bytes (128 hex characters)');
  });

  // 2. Accurate Password Verification
  await runTest('W02-2: verifyPassword correctly verifies valid and invalid credentials', async () => {
    const rawPass = 'SecretP@ssw0rd#2027';
    const hash = AuthService.hashPassword(rawPass);

    const match = AuthService.verifyPassword(rawPass, hash);
    assert.strictEqual(match.isValid, true, 'Valid password must return isValid: true');
    assert.strictEqual(match.needsRehash, false, 'PBKDF2 hash should not need rehash');

    const wrongMatch = AuthService.verifyPassword('WrongPassWord123', hash);
    assert.strictEqual(wrongMatch.isValid, false, 'Invalid password must return isValid: false');
  });

  // 3. Graceful Legacy Password Migration
  await runTest('W02-3: verifyPassword detects legacy plaintext and signals needsRehash: true', async () => {
    const legacyPlaintext = '0982441446';
    const check = AuthService.verifyPassword(legacyPlaintext, legacyPlaintext);
    assert.strictEqual(check.isValid, true, 'Legacy plaintext must match for migration');
    assert.strictEqual(check.needsRehash, true, 'Legacy plaintext must signal needsRehash: true');
  });

  // 4. Rate Limiting & Account Lockout
  await runTest('W02-4: Brute-force protection locks account after 5 consecutive failures', async () => {
    const testIp = '192.168.1.99';
    const testUser = 'TestAdmin_BruteForce';

    // 4 failed attempts
    for (let i = 1; i <= 4; i++) {
      const res = await AuthService.recordLoginFailure(testIp, testUser);
      assert.strictEqual(res.locked, false, `Attempt ${i} should not be locked`);
    }

    // 5th failed attempt -> Lockout
    const finalRes = await AuthService.recordLoginFailure(testIp, testUser);
    assert.strictEqual(finalRes.locked, true, '5th attempt must trigger account lockout');

    // Check rate limit check
    const status = await AuthService.checkLoginRateLimit(testIp, testUser);
    assert.strictEqual(status.locked, true, 'checkLoginRateLimit must report locked: true');
    assert(status.remainingSeconds > 0, 'Remaining lockout seconds must be > 0');

    // Reset after success
    await AuthService.recordLoginSuccess(testIp, testUser);
    const postReset = await AuthService.checkLoginRateLimit(testIp, testUser);
    assert.strictEqual(postReset.locked, false, 'recordLoginSuccess must clear lockout');
  });

  // 5. Audit Logging
  await runTest('W02-5: Authentication audit events are permanently recorded in auth_audit_logs', async () => {
    const auditUser = 'AuditCheckUser';
    await AuthService.recordAuditLog('TEST_SECURITY_EVENT', auditUser, '10.0.0.1', { reason: 'verification' });

    const row = await db.get(
      'SELECT * FROM auth_audit_logs WHERE username = ? AND event_type = ? ORDER BY created_at DESC LIMIT 1',
      [auditUser, 'TEST_SECURITY_EVENT']
    );
    assert(row, 'Audit log row must be found in SQLite database');
    assert.strictEqual(row.ip_address, '10.0.0.1');
    const details = JSON.parse(row.details_json);
    assert.strictEqual(details.reason, 'verification');
  });

  // 6. Token Signing, Verification & Immediate Revocation
  await runTest('W02-6: Token verification and token revocation on logout/password change', async () => {
    const token = await AuthService.generateToken({
      username: 'RevocationTestAdmin',
      orgId: 'org_test',
      role: 'admin'
    });
    assert(token, 'Token must be generated');

    // Verify valid token
    const payload = await AuthService.verifyToken(token);
    assert(payload, 'Fresh token must verify successfully');
    assert.strictEqual(payload.username, 'RevocationTestAdmin');
    assert.strictEqual(payload.role, 'admin');

    // Revoke token
    const revoked = await AuthService.revokeToken(token);
    assert.strictEqual(revoked, true, 'revokeToken must return true');

    // Attempt to verify revoked token -> MUST RETURN NULL
    const postRevocation = await AuthService.verifyToken(token);
    assert.strictEqual(postRevocation, null, 'Revoked token must be rejected by verifyToken');
  });

  // 7. Tampered Token Rejection
  await runTest('W02-7: Tampered or invalid token signature is strictly rejected', async () => {
    const token = await AuthService.generateToken({ username: 'Admin', role: 'admin' });
    const parts = token.split('.');
    const tamperedToken = `${parts[0]}.TAMPERED_INVALID_SIGNATURE_XYZ`;
    const check = await AuthService.verifyToken(tamperedToken);
    assert.strictEqual(check, null, 'Tampered token must evaluate to null');
  });

  console.log('\n================================================================');
  console.log(`  RESULT: ${passed}/${passed + failed} TESTS PASSED`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runWarning02Suite().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
