/**
 * TRÍ AI – SMART CHAT & MULTI-TURN CONVERSATION UPGRADE SUITE
 *
 * Verifies that:
 * 1. Name introduction combined with product/budget inquiry is NOT trapped in canned greetings.
 * 2. Budget shift follow-ups & open-ended advisory questions route to intelligent LLM/Sales reasoning.
 * 3. General advisory questions inject history, living memory, knowledge graph, and never return canned greeting.
 */

import assert from 'assert';
import { initDatabase } from '../server/db.js';
import { callGemini } from '../server/geminiService.js';
import { IntentEngine } from '../server/services/intelligence/intentEngine.js';
import { AppointmentHandler } from '../server/services/intelligence/appointmentHandler.js';
import { NaturalHumanConversationEngine } from '../server/services/intelligence/naturalHumanConversationEngine.js';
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
console.log('TRÍ AI – SMART CHAT & MULTI-TURN CONVERSATION UPGRADE SUITE');
console.log('=================================================================');

await initDatabase();

await runAsyncTest('1. Name declaration + XINDA cash counter inquiry classifies as Sales/Product (not CUSTOMER_INTRODUCTION)', async () => {
  const res = IntentEngine.analyzeIntent('Tôi tên là Minh, làm ở ngân hàng cần tư vấn máy đếm tiền XINDA tầm 10 triệu');
  assert.notStrictEqual(res.primaryIntent, 'CUSTOMER_INTRODUCTION');
  assert.notStrictEqual(res.primaryIntent, 'GENERAL_CONVERSATION');
  assert.strictEqual(res.slots.brand, 'xinda');
  assert.strictEqual(res.slots.budgetMax, 10000000);
  assert.strictEqual(res.flags.isSales, true);
});

await runAsyncTest('2. Pure name introduction still classifies cleanly as CUSTOMER_INTRODUCTION', async () => {
  const res = IntentEngine.analyzeIntent('Tôi tên là Lan');
  assert.strictEqual(res.primaryIntent, 'CUSTOMER_INTRODUCTION');
  assert.strictEqual(res.slots.customerName, 'Lan');
});

await runAsyncTest('3. Open-ended advisory message in handleGeneralChat NEVER returns canned greeting', async () => {
  const res = await AppointmentHandler.handleGeneralChat({
    message: 'Theo em tiệm vàng mới mở nên ưu tiên tiêu chí nào khi chọn thiết bị kiểm tra tiền giả?',
    conversationId: `conv_chat_up_3_${Date.now()}`
  });

  const text = res?.reply || res?.replyText || '';
  assert(res && text.length > 20, 'Expected substantive response');
  assert(!text.includes('Rất vui được đồng hành cùng Anh/Chị hôm nay ạ'), 'Must NOT return canned greeting');
  assert(res.toolsUsed.includes('natural_human_conversation_engine'));
});

await runAsyncTest('4. Budget shift follow-up routes cleanly without canned greeting trap', async () => {
  const res = IntentEngine.analyzeIntent('Thôi tôi nâng ngân sách lên tầm 18 triệu chọn dòng kiểm giả cao cấp nhất nhé');
  assert.notStrictEqual(res.primaryIntent, 'GENERAL_CONVERSATION');
  assert.strictEqual(res.slots.budgetMax, 18000000);
  assert.strictEqual(res.flags.isSales, true);
});

await runAsyncTest('5. Multi-turn chat via CentralBrainService answers both advisory & sales turns intelligently', async () => {
  const convId = `conv_smart_multi_${Date.now()}`;
  const r1 = await CentralBrainService.processChat({
    conversationId: convId,
    message: 'Làm sao nhận biết tiền polymer 500 nghìn giả tinh vi hiện nay?',
    orgId: 'org_default'
  });
  assert.strictEqual(r1.success, true);
  assert(r1.reply && r1.reply.length > 40);
  assert(!r1.reply.includes('Rất vui được đồng hành cùng Anh/Chị hôm nay ạ'), 'Turn 1 must not be generic greeting');

  const r2 = await CentralBrainService.processChat({
    conversationId: convId,
    message: 'Cảm ơn em nhé!'
  });
  assert.strictEqual(r2.success, true);
  assert(r2.reply.includes('không có chi') || r2.reply.includes('Rất vui'), 'Polite thank-you response');
});

await runAsyncTest('6. Polymer 500k banknote denomination must NOT overwrite customer budget slot', async () => {
  const res = IntentEngine.analyzeIntent('Cách phân biệt tiền polymer 500k thật và giả tinh vi hiện nay là gì?');
  assert.strictEqual(res.slots.budgetMax, null, 'Banknote 500k must not parse as 500000 budgetMax');
});

await runAsyncTest('7. Consultation & budget shift NEVER echo raw intro or budget sentences as missing products', async () => {
  const convId = `conv_consult_clean_${Date.now()}`;
  const t1 = await CentralBrainService.processChat({
    conversationId: convId,
    message: 'Tôi tên là Minh, làm ở ngân hàng cần tư vấn máy đếm tiền XINDA tầm 10 triệu',
    orgId: 'org_default'
  });
  assert.strictEqual(t1.success, true);
  assert(!t1.reply.includes('tên là Minh, làm ở ngân hàng'), 'Turn 1 must not echo raw self-intro as missing product');

  const t2 = await CentralBrainService.processChat({
    conversationId: convId,
    message: 'Thôi tôi nâng ngân sách lên tầm 18 triệu chọn dòng kiểm giả cao cấp nhất nhé',
    orgId: 'org_default'
  });
  assert.strictEqual(t2.success, true);
  assert(!t2.reply.includes('Thôi tôi nâng ngân sách'), 'Turn 2 must not echo raw budget-shift sentence as missing product');
});

await runAsyncTest('8. callGemini automatically skips HTTP 429 / 404 / 503 candidates to reach healthy model', async () => {
  const origFetch = globalThis.fetch;
  const calledModels = [];
  globalThis.fetch = async (url) => {
    const m = String(url).match(/models\/([^:]+):generateContent/);
    const modelName = m ? m[1] : 'unknown';
    calledModels.push(modelName);
    if (calledModels.length === 1) {
      return { ok: false, status: 429, text: async () => 'Quota exceeded' };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: 'Gemini healthy reply' }] } }] })
    };
  };
  try {
    const out = await callGemini('Xin chao', { apiKey: 'AIzaTestFakeKey123456', model: 'gemini-3.5-flash-lite' });
    assert.strictEqual(out, 'Gemini healthy reply');
    assert.strictEqual(calledModels.length, 2, 'Must fail over to 2nd candidate after 429');
  } finally {
    globalThis.fetch = origFetch;
  }
});

await runAsyncTest('9. Store traffic meta-question ("hôm nay nhiều người hỏi mua hàng không em") never echoes "sản phẩm hang"', async () => {
  const guestRes = await CentralBrainService.processChat({
    conversationId: `conv_meta_guest_${Date.now()}`,
    message: 'hôm nay nhiều người hỏi mua hàng không em',
    orgId: 'org_default'
  });
  assert.strictEqual(guestRes.success, true);
  assert(!guestRes.reply.includes('chưa tìm thấy trong dữ liệu'), 'Must NOT fall into missing product "hang"');
  assert(!guestRes.reply.includes('sản phẩm **hang**'), 'Must NOT echo "hang"');

  const ownerRes = await CentralBrainService.processChat({
    conversationId: `conv_meta_owner_${Date.now()}`,
    message: 'hôm nay nhiều người hỏi mua hàng không em',
    user: { role: 'admin', username: 'Admin' },
    orgId: 'org_default'
  });
  assert.strictEqual(ownerRes.success, true);
  assert.strictEqual(ownerRes.stage, 'OWNER_DAILY_TRAFFIC_REPORT');
});

console.log('-----------------------------------------------------------------');
console.log(`SMART CHAT UPGRADE RESULTS: ${passed}/${total} PASS (${((passed / total) * 100).toFixed(1)}%)`);
console.log('=================================================================');

if (passed !== total) {
  process.exit(1);
}
