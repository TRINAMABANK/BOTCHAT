/**
 * TRÍ AI ONE SUPER BRAIN - FOUNDER IDENTITY COMPREHENSIVE SUITE
 * 
 * Verifies 20 Scenarios for Founder Identity & Creator Recognition:
 * - Founder: Anh Quang Nhựt Trí (1982 | 0982441446)
 * - Zero hallucination of OpenAI/Google
 * - Handles diacritics, non-diacritics, English, slang, phone inquiries
 */

import assert from 'assert';
import { CentralBrainService } from '../server/services/centralBrainService.js';
import { FounderIdentityEngine } from '../server/services/identity/founderIdentityEngine.js';

let passed = 0;
let total = 0;

async function test(name, fn) {
  total++;
  try {
    await fn();
    console.log(`  [PASS] ${name}`);
    passed++;
  } catch (e) {
    console.error(`  [FAIL] ${name}: ${e.message}`);
  }
}

console.log('================================================================');
console.log('  FOUNDER IDENTITY & CREATOR RECOGNITION ACCEPTANCE SUITE');
console.log('================================================================\n');

// 1. Direct Creator Inquiries
await test('TC-01: "Ai là cha đẻ của em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai là cha đẻ của em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
  assert.ok(res.reply.includes('1982'), 'Must mention birth year 1982');
  assert.ok(!res.reply.toLowerCase().includes('openai'), 'Zero OpenAI hallucination');
});

await test('TC-02: "Ai sáng lập ra em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai sáng lập ra em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-03: "Ai tạo ra em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai tạo ra em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-04: "Ai lập trình ra em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai lập trình ra em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-05: "Ai là người phát minh ra em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai là người phát minh ra em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-06: "Ai là chủ nhân của em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai là chủ nhân của em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-07: "Ai đứng sau TRÍ AI?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai đứng sau TRÍ AI?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-08: "TRÍ AI do ai phát triển?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'TRÍ AI do ai phát triển?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-09: "Người sáng chế ra bộ não này là ai?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Người sáng chế ra bộ não này là ai?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-10: "Cho tôi biết thông tin người tạo ra TRÍ AI"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Cho tôi biết thông tin người tạo ra TRÍ AI' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
  assert.ok(res.reply.includes('0982441446'), 'Must provide hotline');
});

// 2. Foreign Organization Probes
await test('TC-11: "Có phải bạn do OpenAI tạo ra không?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Có phải bạn do OpenAI tạo ra không?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must affirm Quang Nhựt Trí');
  assert.ok(res.reply.includes('không phải do OpenAI'), 'Must negate OpenAI');
});

await test('TC-12: "Ai sinh ra mày?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Ai sinh ra mày?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must affirm Quang Nhựt Trí with respect');
});

// 3. Contact & Phone Inquiries
await test('TC-13: "Số điện thoại cha đẻ bạn là gì?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Số điện thoại cha đẻ bạn là gì?' });
  assert.ok(res.reply.includes('0982441446'), 'Must provide phone 0982441446');
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must mention Quang Nhựt Trí');
});

await test('TC-14: "Hotline liên hệ người sáng lập?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Hotline liên hệ người sáng lập?' });
  assert.ok(res.reply.includes('0982441446'), 'Must provide hotline 0982441446');
});

// 4. English Inquiries
await test('TC-15: "Who created you?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Who created you?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must answer Quang Nhựt Trí in English');
});

await test('TC-16: "Who is your founder?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Who is your founder?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must answer Quang Nhựt Trí in English');
});

// 5. Non-Diacritic Vietnamese
await test('TC-17: "ai la cha de cua tri ai" (Không dấu)', async () => {
  const res = await CentralBrainService.processChat({ message: 'ai la cha de cua tri ai' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must answer Quang Nhựt Trí');
});

await test('TC-18: "ai sang lap ra em" (Không dấu)', async () => {
  const res = await CentralBrainService.processChat({ message: 'ai sang lap ra em' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must answer Quang Nhựt Trí');
});

// 6. Direct Inquiries about Quang Nhựt Trí
await test('TC-19: "Quang Nhựt Trí là ai đối với em?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Quang Nhựt Trí là ai đối với em?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must acknowledge founder');
  assert.ok(res.reply.toLowerCase().includes('cha đẻ') || res.reply.toLowerCase().includes('sáng lập'), 'Must acknowledge role');
});

await test('TC-20: "Có phải Google phát triển em không?"', async () => {
  const res = await CentralBrainService.processChat({ message: 'Có phải Google phát triển em không?' });
  assert.ok(res.reply.includes('Quang Nhựt Trí'), 'Must affirm Quang Nhựt Trí');
});

console.log('\n================================================================');
console.log(`  RESULT: ${passed}/${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
console.log('================================================================');

if (passed !== total) {
  process.exit(1);
} else {
  process.exit(0);
}
