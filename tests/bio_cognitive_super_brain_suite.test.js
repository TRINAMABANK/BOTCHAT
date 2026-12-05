/**
 * TRÍ AI – BIO-COGNITIVE SUPER BRAIN VERIFICATION SUITE
 *
 * Verifies real biological cognition & enterprise hygiene:
 * 1. Cross-Channel Single-Person Identity Linking & G14 Style Persistence (Web <-> Zalo <-> Hotline)
 * 2. HumanMemoryEngine Biological Decay (Ebbinghaus) + Synaptic LTP Potentiation on Recall
 * 3. Closed-Loop Pain Reflex Learning & Runtime Avoidance (`checkPainReflexes`)
 * 4. Data-Driven Sleep Cycle Synthesis (`runSleepCycle`) & UCB1 Strategy Outcome Feedback
 * 5. Causal Business Reasoning Chain (`KnowledgeGraphEngine.getCausalSolutionChain`) grounded in SQLite catalog
 * 6. Honest Consent (`consent_to_contact`) & V4–V8 Orchestrator Noise Guard
 */

import assert from 'assert';
import db from '../server/db.js';
import { G12MultiAgentEngine } from '../server/services/intelligence/g12MultiAgentEngine.js';
import { G14BioCognitiveEngine } from '../server/services/intelligence/g14BioCognitiveEngine.js';
import { HumanMemoryEngine } from '../server/services/intelligence/humanMemoryEngine.js';
import { KnowledgeGraphEngine } from '../server/services/intelligence/knowledgeGraphEngine.js';
import { CrmLeadService } from '../server/services/crmLeadService.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';

let passed = 0;
let total = 0;

async function test(name, fn) {
  total++;
  try {
    await fn();
    console.log(`[PASS] ${total}. ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${total}. ${name}`);
    console.error(err);
  }
}

console.log('=================================================================');
console.log('TRÍ AI – BIO-COGNITIVE SUPER BRAIN VERIFICATION SUITE');
console.log('=================================================================');

const suffix = Date.now().toString().slice(-6);
const testPhone = `0987${suffix}`;
const webConvId = `conv_bio_web_${suffix}`;
const zaloConvId = `zalo_bio_usr_${suffix}`;
const expectedCanonical = `person_${testPhone}`;

try {
  await test('1. Cross-Channel Identity Graph links Web + Zalo to canonical person_<phone>', async () => {
    const link1 = await G12MultiAgentEngine.linkCustomerIdentity({
      orgId: 'org_default',
      phone: testPhone,
      customerName: 'Anh Minh BioTest',
      channel: 'web',
      conversationId: webConvId,
      quotedVnd: 8500000
    });
    assert(link1 && link1.phone === testPhone);

    const link2 = await G12MultiAgentEngine.linkCustomerIdentity({
      orgId: 'org_default',
      phone: testPhone,
      channel: 'zalo',
      conversationId: zaloConvId
    });
    assert(link2 && link2.channels.includes('web') && link2.channels.includes('zalo'));

    const resolvedFromZalo = await G12MultiAgentEngine.resolveCanonicalCustomer({
      orgId: 'org_default',
      zaloUserId: `bio_usr_${suffix}`,
      conversationId: zaloConvId
    });
    assert.strictEqual(resolvedFromZalo.canonicalKey, expectedCanonical);
    assert.strictEqual(resolvedFromZalo.matchedFromGraph, true);
  });

  await test('2. G14 Customer Profile preserves cumulative communication style across neutral turns', async () => {
    const p1 = await G14BioCognitiveEngine.inferAndUpdateCustomerProfile({
      orgId: 'org_default',
      customerKey: expectedCanonical,
      message: 'Cho anh thông số cảm biến UV IR MG của máy đếm tiền và hàng ngân hàng cao cấp'
    });
    assert.strictEqual(p1.style_preference, 'TECHNICAL_DEEP');
    assert.strictEqual(p1.budget_sensitivity, 'VALUE_QUALITY_FIRST');

    // Neutral follow-up must NOT reset style back to WARM_CONSULTATIVE
    const p2 = await G14BioCognitiveEngine.inferAndUpdateCustomerProfile({
      orgId: 'org_default',
      customerKey: expectedCanonical,
      message: 'ok cảm ơn em nhé'
    });
    assert.strictEqual(p2.style_preference, 'TECHNICAL_DEEP');
    assert.strictEqual(p2.budget_sensitivity, 'VALUE_QUALITY_FIRST');
  });

  await test('3. HumanMemoryEngine performs LTP synaptic potentiation on recall & Ebbinghaus scoring', async () => {
    const tag = `BioSynapseTag_${suffix}`;
    const saved = await HumanMemoryEngine.remember({
      memoryType: 'SEMANTIC',
      subject: 'TEST_BIO_RETENTION',
      content: `${tag} khách ưu tiên máy đếm tiền chống siêu giả UV IR cho quỹ ngân hàng`,
      entityId: expectedCanonical,
      tenantId: 'org_default',
      sensitivity: 'INTERNAL'
    });
    assert(saved && saved.memoryId);

    const beforeRow = await db.get('SELECT reinforcement_count FROM ai_memories WHERE memory_id = ?', [saved.memoryId]);
    assert.strictEqual(beforeRow.reinforcement_count, 1);

    const hits = await HumanMemoryEngine.retrieveSemantic({
      query: tag,
      entityId: expectedCanonical,
      userRole: 'staff',
      tenantId: 'org_default',
      limit: 5
    });
    assert(hits.length >= 1);
    assert.strictEqual(typeof hits[0].retentionScore, 'number');
    assert(hits[0].retentionScore > 0.9);

    const afterRow = await db.get('SELECT reinforcement_count FROM ai_memories WHERE memory_id = ?', [saved.memoryId]);
    assert(afterRow.reinforcement_count >= 2, `Expected reinforcement_count >= 2, got ${afterRow.reinforcement_count}`);
  });

  await test('4. Closed-loop Pain Feedback registers Pain Guard & actively avoids toxic/flagged mistakes', async () => {
    const painRes = await G14BioCognitiveEngine.recordBioFeedback({
      orgId: 'org_default',
      conversationId: webConvId,
      customerKey: expectedCanonical,
      signalType: 'PAIN_CORRECTION',
      weight: 2.5,
      targetProcedure: 'GENERAL_UNDERSTANDING',
      contextSummary: `Khách hỏi cây thông noen báo sai sang máy lạnh (${suffix})`
    });
    assert.strictEqual(painRes.success, true);
    assert(painRes.painGuardRegistered && painRes.painGuardRegistered.startsWith('PAIN_REFLEX_'));

    const reflex = await G14BioCognitiveEngine.checkPainReflexes({
      message: `cây thông noen với máy lạnh (${suffix})`,
      draftReply: 'Dạ về câu hỏi của bạn: máy lạnh có bán không? Phản hồi như tình huống số 1.',
      orgId: 'org_default'
    });
    assert.strictEqual(reflex.triggered, true);
    assert.strictEqual(reflex.scrubbedToxicPhrase, true);
    assert(!reflex.safeDraftReply.includes('Phản hồi như tình huống số 1'));
    assert(reflex.matchedReflexes.some((r) => r.procedureName === painRes.painGuardRegistered));
  });

  await test('5. Data-driven Sleep Cycle synthesizes procedural lessons from real Dopamine/Pain events', async () => {
    await G14BioCognitiveEngine.recordBioFeedback({
      orgId: 'org_default',
      conversationId: webConvId,
      customerKey: expectedCanonical,
      signalType: 'DOPAMINE_REWARD',
      weight: 3.0,
      targetProcedure: 'QUOTATION_CREATED',
      contextSummary: `Chốt báo giá máy đếm tiền XINDA cho ngân hàng ${suffix}`
    });

    const sleepRes = await G14BioCognitiveEngine.runSleepCycle({
      orgId: 'org_default',
      actor: 'BIO_TEST_SUITE'
    });
    assert.strictEqual(sleepRes.success, true);
    assert(sleepRes.dopamineCount >= 1);
    assert(sleepRes.positivePatternsLearned >= 1);
    assert(sleepRes.negativePatternsPruned >= 1);
  });

  await test('6. Causal Business Reasoning Chain grounds recommendations in SQLite catalog + TCO', async () => {
    const causal = await KnowledgeGraphEngine.getCausalSolutionChain(
      'Bên anh mở chi nhánh ngân hàng cần kiểm đếm tiền polymer chống siêu giả',
      'org_default'
    );
    assert.strictEqual(causal.hasChain, true);
    assert.strictEqual(causal.domainId, 'BANK_CASH');
    assert(causal.operationalRisk.length > 10);
    assert(Array.isArray(causal.recommendedProducts));
    assert(causal.summaryMarkdown.includes('Chuỗi Suy Luận Nhân Quả'));
  });

  await test('7. Consent honesty & V4-V8 orchestrator noise guard do not hallucinate consent or sci-fi templates', async () => {
    const unconsentedLead = await CrmLeadService.enrichLeadData({
      customerName: 'Khách vãng lai',
      phone: '',
      currentMessage: 'Chỉ hỏi tham khảo',
      db
    });
    assert.strictEqual(unconsentedLead.consent_to_contact, 0);

    const optOutLead = await CrmLeadService.enrichLeadData({
      customerName: 'Khách không muốn gọi',
      phone: testPhone,
      currentMessage: `Số ${testPhone} nhưng đừng gọi làm phiền mình nhé`,
      db
    });
    assert.strictEqual(optOutLead.consent_to_contact, 0);

    const normalRes = await CentralBrainService.processChat({
      message: 'So sánh đối thủ giúp em xem máy đếm tiền nào bền cho văn phòng',
      conversationId: `conv_guard_${suffix}`
    });
    assert.strictEqual(normalRes.success, true);
    assert.notStrictEqual(normalRes.stage, 'MARKET_RADAR_RESOLVED');
  });
} finally {
  // Clean up test rows from dev DB
  await db.run('DELETE FROM g12_unified_identities WHERE phone = ?', [testPhone]).catch(() => {});
  await db.run('DELETE FROM g14_customer_profiles WHERE customer_key = ?', [expectedCanonical]).catch(() => {});
  await db.run('DELETE FROM g14_reward_signals WHERE customer_key = ?', [expectedCanonical]).catch(() => {});
  await db.run('DELETE FROM ai_memories WHERE entity_id = ? OR content LIKE ?', [expectedCanonical, `%${suffix}%`]).catch(() => {});
  await db.run('DELETE FROM ai_memory_procedures WHERE trigger_condition LIKE ?', [`%${suffix}%`]).catch(() => {});
}

console.log('-----------------------------------------------------------------');
console.log(`BIO-COGNITIVE SUITE: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

process.exit(passed === total ? 0 : 1);
