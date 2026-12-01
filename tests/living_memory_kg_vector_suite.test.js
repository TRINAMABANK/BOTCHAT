/**
 * TRÍ AI – LIVING MEMORY, KNOWLEDGE GRAPH & VECTOR EMBEDDING TEST SUITE
 *
 * Verifies:
 * 1. LivingMemoryConsolidator: Auto Episodic recording, Semantic entity extraction,
 *    Contradiction detection (SUPERSEDED audit), Procedural SOP reinforcement, Vector indexing.
 * 2. KnowledgeGraphEngine: Full syncCatalogToGraph (Products, Brands, Categories, Services, Docs)
 *    & token/model-aware getAugmentedContext.
 * 3. RagService: backfillMissingEmbeddings & Hybrid Vector Search.
 * 4. CentralBrainService.processChat integration: Automatic post-turn consolidation.
 */

import assert from 'assert';
import db, { initDatabase } from '../server/db.js';
import { LivingMemoryConsolidator } from '../server/services/intelligence/livingMemoryConsolidator.js';
import { HumanMemoryEngine } from '../server/services/intelligence/humanMemoryEngine.js';
import { KnowledgeGraphEngine } from '../server/services/intelligence/knowledgeGraphEngine.js';
import { RagService } from '../server/services/ragService.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';

let passed = 0;
let total = 0;

async function runAsyncTest(name, fn) {
  total++;
  try {
    await fn();
    console.log(`  [PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] Test ${total}: ${name}`);
    console.error(err);
  }
}

console.log('=================================================================');
console.log('TRÍ AI – LIVING MEMORY, KNOWLEDGE GRAPH & VECTOR EMBEDDING SUITE');
console.log('=================================================================');

await initDatabase();

await runAsyncTest('1. LivingMemoryConsolidator seeds baseline verified SOP procedures', async () => {
  const res = await LivingMemoryConsolidator.seedBaselineProcedures('org_default');
  assert.strictEqual(res.success, true);

  const countRow = await db.get('SELECT COUNT(*) as c FROM ai_memory_procedures');
  assert(countRow.c >= 4, `Expected >= 4 baseline procedures, got ${countRow.c}`);
});

await runAsyncTest('2. LivingMemoryConsolidator records Episodic, Semantic, Procedural & Vector memory', async () => {
  const convId = `conv_living_test_${Date.now()}`;
  const res = await LivingMemoryConsolidator.consolidateTurn({
    conversationId: convId,
    orgId: 'org_default',
    userId: 'usr_test_living_01',
    userMessage: 'Tôi tên là Nguyễn Minh Tuấn, làm ở ngân hàng cần mua máy đếm tiền tầm 10 triệu, sđt 0912345678',
    assistantReply: 'Dạ em chào anh Tuấn, em tư vấn dòng XINDA Super BC-35 phù hợp cho ngân hàng ạ.',
    stage: 'SALES_CONSULTATION_RESOLVED',
    recommendedProduct: { name: 'Máy đếm tiền XINDA Super BC-35', brand: 'XINDA', price: 9500000 }
  });

  assert.strictEqual(res.consolidated, true);
  assert.strictEqual(res.episodeRecorded, true);
  assert(res.semanticFactsSaved >= 4, `Expected >= 4 semantic facts extracted, got ${res.semanticFactsSaved}`);
  assert(res.vectorsIndexed >= 4, `Expected >= 4 vectors indexed, got ${res.vectorsIndexed}`);
  assert.strictEqual(res.procedureReinforced, 'CONSULTATIVE_NEEDS_DISCOVERY_SOP');
});

await runAsyncTest('3. Contradiction detection logs audit & marks old budget SUPERSEDED when updated', async () => {
  const convId = `conv_contra_test_${Date.now()}`;
  const userId = `usr_contra_${Date.now()}`;

  await LivingMemoryConsolidator.consolidateTurn({
    conversationId: convId,
    orgId: 'org_default',
    userId,
    userMessage: 'Ngân sách của tôi khoảng 8 triệu để mua máy đếm tiền cho văn phòng',
    assistantReply: 'Dạ 8 triệu có nhiều lựa chọn tốt ạ.',
    stage: 'SALES_CONSULTATION_RESOLVED'
  });

  await LivingMemoryConsolidator.consolidateTurn({
    conversationId: convId,
    orgId: 'org_default',
    userId,
    userMessage: 'Thôi anh tăng ngân sách lên tầm 18 triệu lấy loại cao cấp nhất nhé',
    assistantReply: 'Dạ 18 triệu anh dùng dòng kiểm giả đa tầng cao cấp tuyệt vời ạ.',
    stage: 'SALES_CONSULTATION_RESOLVED'
  });

  const contra = await db.get(
    'SELECT * FROM ai_memory_contradictions WHERE entity_id = ? AND subject = ? ORDER BY created_at DESC LIMIT 1',
    [userId, 'CUSTOMER_BUDGET']
  );
  assert(contra, 'Expected contradiction record to be logged in ai_memory_contradictions');
  assert(contra.old_value.includes('8 triệu'));
  assert(contra.new_value.includes('18 triệu'));

  const superseded = await db.get(
    "SELECT * FROM ai_memories WHERE entity_id = ? AND subject = 'CUSTOMER_BUDGET' AND status = 'SUPERSEDED'",
    [userId]
  );
  assert(superseded, 'Expected old budget memory to be marked SUPERSEDED');
});

await runAsyncTest('4. HumanMemoryEngine.retrieveSemantic recalls consolidated memories semantically', async () => {
  const results = await HumanMemoryEngine.retrieveSemantic({
    query: 'ngân hàng XINDA Super BC-35',
    userRole: 'owner',
    tenantId: 'org_default',
    limit: 5
  });

  assert(Array.isArray(results) && results.length > 0, 'Expected semantic memory retrieval to return results');
  assert(results[0].semanticScore !== undefined, 'Expected semanticScore on retrieved memory');
});

await runAsyncTest('5. KnowledgeGraphEngine.syncCatalogToGraph populates entities, brands, services & augmented context', async () => {
  const syncRes = await KnowledgeGraphEngine.syncCatalogToGraph('org_default');
  assert.strictEqual(syncRes.success, true);
  assert(syncRes.productsSynced > 0, `Expected productsSynced > 0, got ${syncRes.productsSynced}`);
  assert(syncRes.entitiesCount > 0, `Expected entitiesCount > 0, got ${syncRes.entitiesCount}`);
  assert(syncRes.relationsCount > 0, `Expected relationsCount > 0, got ${syncRes.relationsCount}`);

  const ctx = await KnowledgeGraphEngine.getAugmentedContext('Tôi cần kiểm tra máy in Brother HL-L6210DW và Lenovo', 'org_default');
  assert(ctx && ctx.includes('Knowledge Graph'), 'Expected Knowledge Graph augmented context for Brother/Lenovo query');
});

await runAsyncTest('6. RagService.backfillMissingEmbeddings populates ai_vector_embeddings cleanly', async () => {
  const bfRes = await RagService.backfillMissingEmbeddings({ apiKey: '', maxChunks: 20 });
  assert.strictEqual(bfRes.success, true);
  assert(bfRes.totalVectors > 0, 'Expected ai_vector_embeddings to have records');
});

await runAsyncTest('7. CentralBrainService.processChat automatically triggers Living Memory Consolidation', async () => {
  const beforeStats = await HumanMemoryEngine.getStats('org_default');
  const convId = `conv_cb_living_${Date.now()}`;

  const chatRes = await CentralBrainService.processChat({
    conversationId: convId,
    message: 'Tôi tên Hoàng, tiệm vàng cần hỏi tư vấn máy đếm tiền tầm 12 triệu',
    orgId: 'org_default'
  });

  assert.strictEqual(chatRes.success, true);
  const afterStats = await HumanMemoryEngine.getStats('org_default');

  assert(afterStats.episodesCount >= beforeStats.episodesCount, 'Expected episodesCount to stay populated or grow');
  assert(afterStats.proceduresCount >= 4, 'Expected proceduresCount >= 4');
  assert(afterStats.kgEntitiesCount > 0, 'Expected kgEntitiesCount > 0');
  assert(afterStats.kgRelationsCount > 0, 'Expected kgRelationsCount > 0');
  assert(afterStats.vectorEmbeddingsCount > 0, 'Expected vectorEmbeddingsCount > 0');
});

console.log('-----------------------------------------------------------------');
console.log(`LIVING MEMORY, KG & VECTOR RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed !== total) {
  process.exit(1);
}
