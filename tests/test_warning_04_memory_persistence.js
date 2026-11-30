/**
 * TRÍ AI BOTCHAT – WARNING 04 ACCEPTANCE TEST SUITE
 * Unified Memory Persistence, Goal Stack Recovery & Tenant Isolation
 */

import assert from 'assert';
import { UnifiedMemoryCore, TRUTH_TYPES, MEMORY_LAYERS } from '../server/services/intelligence/unifiedMemoryCore.js';
import { ContextEngine } from '../server/services/intelligence/contextEngine.js';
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

async function runWarning04Suite() {
  console.log('================================================================');
  console.log('  TESTING WARNING 04: UNIFIED MEMORY PERSISTENCE & GOAL STACK');
  console.log('================================================================\n');

  await initDatabase();

  const sessionTenantA = `sess_tenant_a_${Date.now()}`;
  const sessionTenantB = `sess_tenant_b_${Date.now()}`;

  // 1. Working Memory & Goal Stack Persistence to SQLite WAL
  await runTest('W04-1: Goal Stack and Working Context are written through to SQLite WAL', async () => {
    UnifiedMemoryCore.setWorkingContext(sessionTenantA, {
      userId: 'customer_01',
      tenantId: 'org_alpha',
      deviceType: 'MacBook Pro M2',
      customerName: 'Anh Tuấn'
    });

    UnifiedMemoryCore.pushGoal(sessionTenantA, {
      type: 'HARDWARE_TROUBLESHOOTING',
      product: 'MacBook Pro M2',
      step: 'CHECK_THERMAL_PASTE',
      data: { symptom: 'overheating' }
    });

    // Wait 100ms for async SQLite write
    await new Promise(r => setTimeout(r, 100));

    const row = await db.get('SELECT * FROM ai_working_context WHERE session_id = ?', [sessionTenantA]);
    assert(row, 'Row must exist in SQLite ai_working_context');
    assert.strictEqual(row.tenant_id, 'org_alpha', 'Tenant ID must be org_alpha');
    assert.strictEqual(row.active_goal, 'HARDWARE_TROUBLESHOOTING');
    const parsedStack = JSON.parse(row.goal_stack_json);
    assert.strictEqual(parsedStack.length, 1);
    assert.strictEqual(parsedStack[0].product, 'MacBook Pro M2');
  });

  // 2. Restart Simulation & Goal Stack Recovery
  await runTest('W04-2: Goal Stack and Working Context successfully survive server restart (RAM purge)', async () => {
    // Simulate server crash/restart by completely purging in-memory Maps
    UnifiedMemoryCore.workingContextStore.clear();
    UnifiedMemoryCore.goalStackStore.clear();

    assert.strictEqual(UnifiedMemoryCore.workingContextStore.has(sessionTenantA), false);
    assert.strictEqual(UnifiedMemoryCore.goalStackStore.has(sessionTenantA), false);

    // Hydrate & restore from SQLite
    const restoredGoal = await UnifiedMemoryCore.getOrRestoreGoal(sessionTenantA, 'org_alpha');
    assert(restoredGoal, 'Goal must be restored from SQLite');
    assert.strictEqual(restoredGoal.type, 'HARDWARE_TROUBLESHOOTING');
    assert.strictEqual(restoredGoal.product, 'MacBook Pro M2');

    const restoredContext = await UnifiedMemoryCore.getOrRestoreWorkingContext(sessionTenantA, 'org_alpha');
    assert(restoredContext, 'Working context must be restored from SQLite');
    assert.strictEqual(restoredContext.customerName, 'Anh Tuấn');
    assert.strictEqual(restoredContext.deviceType, 'MacBook Pro M2');
  });

  // 3. Goal Preservation on Topic Change (Context Switching)
  await runTest('W04-3: Goal stack preserves initial goal when switching topics and restores it afterwards', async () => {
    // Push second goal on topic switch
    UnifiedMemoryCore.pushGoal(sessionTenantA, {
      type: 'PRODUCT_CONSULTATION',
      product: 'Trà Oolong Thượng Hạng',
      step: 'QUOTE_PRICE'
    });

    const activeGoal = UnifiedMemoryCore.peekGoal(sessionTenantA);
    assert.strictEqual(activeGoal.product, 'Trà Oolong Thượng Hạng', 'Active goal must be the new topic');

    // User returns to previous topic -> resume previous goal
    const resumed = UnifiedMemoryCore.resumePreviousGoal(sessionTenantA);
    assert(resumed, 'Must resume previous goal');
    assert.strictEqual(resumed.type, 'HARDWARE_TROUBLESHOOTING');
    assert.strictEqual(resumed.product, 'MacBook Pro M2');
  });

  // 4. Strict Tenant Isolation in Working Memory
  await runTest('W04-4: Cross-tenant memory access is blocked (Tenant B cannot read Tenant A)', async () => {
    // Purge RAM so recovery must check SQLite
    UnifiedMemoryCore.workingContextStore.clear();
    UnifiedMemoryCore.goalStackStore.clear();

    // Tenant B attempts to read Session of Tenant A
    const unauthorizedAccess = await UnifiedMemoryCore.getOrRestoreWorkingContext(sessionTenantA, 'org_beta');
    assert.strictEqual(unauthorizedAccess, null, 'Cross-tenant access must return null and be blocked');
  });

  // 5. Memory Cleanup & TTL Purge
  await runTest('W04-5: cleanupExpiredMemory successfully cleans expired RAM entries and stale DB records', async () => {
    const expiredSessionId = `sess_expired_${Date.now()}`;
    const pastTime = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(); // 48h ago

    // Insert artificially expired session
    await db.run(`
      INSERT INTO ai_working_context (session_id, tenant_id, user_id, active_goal, goal_stack_json, context_data_json, last_accessed_at, created_at)
      VALUES (?, 'org_default', 'usr_test', 'TEST', '[]', '{}', ?, ?)
    `, [expiredSessionId, pastTime, pastTime]);

    // Also place in RAM with past lastActiveAt
    UnifiedMemoryCore.workingContextStore.set(expiredSessionId, {
      lastActiveAt: Date.now() - 48 * 60 * 60 * 1000
    });

    // Run cleanup with 24h TTL
    const cleanupResult = await UnifiedMemoryCore.cleanupExpiredMemory(24 * 60 * 60 * 1000);
    assert.strictEqual(cleanupResult.success, true);
    assert(cleanupResult.cleanedRamCount >= 1, 'Must clean expired RAM session');
    assert(cleanupResult.cleanedDbCount >= 1, 'Must clean expired DB session');

    // Verify it is gone from SQLite
    const checkDb = await db.get('SELECT * FROM ai_working_context WHERE session_id = ?', [expiredSessionId]);
    assert.strictEqual(checkDb, null, 'Expired record must be deleted from SQLite');
  });

  // 6. Comprehensive Memory Health Audit
  await runTest('W04-6: getMemoryHealth returns healthy status with multi-tier breakdown', async () => {
    const health = await UnifiedMemoryCore.getMemoryHealth('org_alpha');
    assert.strictEqual(health.status, 'HEALTHY');
    assert(typeof health.totalPersistedMemories === 'number');
    assert(typeof health.workingContextsCount === 'number');
    assert(typeof health.activeContradictions === 'number');
    assert(health.memoryTiers, 'Must provide memory tiers breakdown');
  });

  console.log('\n================================================================');
  console.log(`  RESULT: ${passed}/${passed + failed} TESTS PASSED`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runWarning04Suite().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
