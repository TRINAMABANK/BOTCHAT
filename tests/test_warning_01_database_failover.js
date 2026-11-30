/**
 * TRÍ AI BOTCHAT – WARNING 01 ACCEPTANCE TEST SUITE
 * Database Failover & Data Integrity Hardening
 */

import assert from 'assert';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { 
  resolveDatabasePath, 
  getDatabasePath, 
  backupDatabase, 
  verifyBackupIntegrity, 
  db 
} from '../server/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

async function runWarning01Suite() {
  console.log('================================================================');
  console.log('  TESTING WARNING 01: DATABASE FAILOVER & DATA INTEGRITY');
  console.log('================================================================\n');

  const originalEnv = process.env.NODE_ENV;
  const originalSharedPath = process.env.SHARED_DB_PATH;

  try {
    // 1. Production Fail-Fast: Missing SHARED_DB_PATH
    await runTest('W01-1: Production fails fast when SHARED_DB_PATH is missing', async () => {
      process.env.NODE_ENV = 'production';
      delete process.env.SHARED_DB_PATH;
      assert.throws(() => {
        resolveDatabasePath();
      }, /FATAL DB CONFIG.*valid SHARED_DB_PATH to be explicitly configured/i);
    });

    // 2. Production Fail-Fast: Non-existent SHARED_DB_PATH
    await runTest('W01-2: Production fails fast when SHARED_DB_PATH does not exist', async () => {
      process.env.NODE_ENV = 'production';
      process.env.SHARED_DB_PATH = 'data/non_existent_production_db_file_xyz.db';
      assert.throws(() => {
        resolveDatabasePath();
      }, /FATAL DB CONFIG.*Production database file not found/i);
    });

    // 3. Development Fallback to Local DB
    await runTest('W01-3: Development environment safely falls back to local database', async () => {
      process.env.NODE_ENV = 'development';
      delete process.env.SHARED_DB_PATH;
      const resolved = resolveDatabasePath();
      assert(resolved.endsWith('triai.db'), 'Must resolve to local triai.db in development');
    });

    // 4. Database Integrity Check
    await runTest('W01-4: PRAGMA integrity_check returns "ok" on active database', async () => {
      process.env.NODE_ENV = 'development';
      const row = await db.get('PRAGMA integrity_check;');
      const checkResult = row?.integrity_check || Object.values(row || {})[0];
      assert.strictEqual(checkResult, 'ok', 'Active database must pass integrity check');
    });

    // 5. Safe Transactional Backup using VACUUM INTO
    const testBackupDir = path.resolve(__dirname, '../data/test_backups');
    if (!fs.existsSync(testBackupDir)) {
      fs.mkdirSync(testBackupDir, { recursive: true });
    }
    const testBackupFile = path.join(testBackupDir, `test_backup_${Date.now()}.db`);

    await runTest('W01-5: Safe SQLite backup (VACUUM INTO) creates valid snapshot', async () => {
      const backupResult = await backupDatabase(testBackupFile);
      assert.strictEqual(backupResult.success, true, 'Backup must succeed');
      assert.strictEqual(backupResult.integrityCheck, 'ok', 'Backup integrity check must be ok');
      assert(fs.existsSync(testBackupFile), 'Backup file must exist on disk');
      assert(backupResult.sizeBytes > 0, 'Backup size must be greater than 0');
    });

    // 6. Verify Backup Integrity Helper
    await runTest('W01-6: verifyBackupIntegrity accurately verifies healthy SQLite snapshot', async () => {
      const check = await verifyBackupIntegrity(testBackupFile);
      assert.strictEqual(check.isValid, true, 'Valid backup must report isValid: true');
    });

    // 7. Detection of Corrupted/Invalid Database File
    await runTest('W01-7: verifyBackupIntegrity rejects corrupted or non-SQLite file', async () => {
      const corruptedFile = path.join(testBackupDir, 'corrupted_sample.db');
      fs.writeFileSync(corruptedFile, 'CORRUPTED_NON_SQLITE_HEADER_CONTENT_XYZ');
      const check = await verifyBackupIntegrity(corruptedFile);
      assert.strictEqual(check.isValid, false, 'Corrupted file must be detected as invalid');
      if (fs.existsSync(corruptedFile)) fs.unlinkSync(corruptedFile);
    });

    // Clean up test backup
    if (fs.existsSync(testBackupFile)) {
      fs.unlinkSync(testBackupFile);
    }
    if (fs.existsSync(testBackupDir)) {
      try { fs.rmdirSync(testBackupDir); } catch {}
    }

  } finally {
    process.env.NODE_ENV = originalEnv;
    process.env.SHARED_DB_PATH = originalSharedPath;
  }

  console.log('\n================================================================');
  console.log(`  RESULT: ${passed}/${passed + failed} TESTS PASSED`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runWarning01Suite().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
