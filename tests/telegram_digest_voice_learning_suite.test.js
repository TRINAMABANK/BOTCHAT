/**
 * TRÍ AI – MỤC 1 (08:00 DIFFICULT-CASES DIGEST) + MỤC 2 (TELEGRAM VOICE/PHOTO/PDF TEACHING) SUITE
 */

process.env.NODE_ENV = 'test';
process.env.TELEGRAM_BOT_TOKEN = 'test_bot_token_123456';
process.env.TELEGRAM_OWNER_CHAT_ID = '5162745582';
process.env.TELEGRAM_WEBHOOK_SECRET = 'test_webhook_secret_xyz';

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { initDatabase, db } from '../server/db.js';
import CentralBrainService from '../server/services/centralBrainService.js';
import DailyBrainDigestService from '../server/services/intelligence/dailyBrainDigestService.js';
import G14BioCognitiveEngine from '../server/services/intelligence/g14BioCognitiveEngine.js';
import G16CollectiveEngine from '../server/services/intelligence/g16CollectiveEngine.js';
import { TelegramBotService } from '../server/services/telegram/telegramBotService.js';

let passed = 0;
let total = 0;

async function runTest(name, fn) {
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

await initDatabase();

await runTest('1. /cakho & Morning Digest compile real SQLite gaps and G14 pain signals', async () => {
  const testGapId = 'q_gap_digest_test_1';
  await db.run(
    `INSERT OR REPLACE INTO unanswered_questions (
      id, conversation_id, question, original_question, ai_response, status, related_topic,
      failure_reason, priority, hit_count, created_at, updated_at
    ) VALUES (?, 'conv_test', ?, ?, 'Chưa rõ', 'NEW', 'Sản phẩm mới', 'PRODUCT_NOT_FOUND', 'HIGH', 3, ?, ?)`,
    [testGapId, 'bên shop có bán máy hủy tài liệu công suất lớn không ạ', 'bên shop có bán máy hủy tài liệu công suất lớn không ạ', new Date().toISOString(), new Date().toISOString()]
  );

  try {
    const sent = [];
    const res = await TelegramBotService.handleIncomingUpdate(
      { update_id: 910001, message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/cakho' } },
      { sendMessage: async (p) => { sent.push(p); return { ok: true }; }, sendChatAction: async () => {} }
    );
    assert.strictEqual(res.action, 'DIFFICULT_CASES_SHOWN');
    assert.strictEqual(sent.length, 1);
    assert.ok(sent[0].textHtml.includes('BÁO CÁO CA KHÓ'));
    assert.ok(sent[0].textHtml.includes('máy hủy tài liệu công suất lớn'));
  } finally {
    await db.run('DELETE FROM unanswered_questions WHERE id = ?', [testGapId]);
  }
});

await runTest('2. Telegram Voice teaching resolves a difficult gap -> live Web Chat immediately uses taught answer', async () => {
  const testGapId = 'q_gap_voice_teach_2';
  const uniqueQ = 'shop có cho thuê máy đếm tiền theo tuần z99 không';
  let taughtEntryId = null;

  await db.run(
    `INSERT OR REPLACE INTO unanswered_questions (
      id, conversation_id, question, original_question, ai_response, status, related_topic,
      failure_reason, priority, hit_count, created_at, updated_at
    ) VALUES (?, 'conv_test', ?, ?, 'Chưa rõ', 'NEW', 'Dịch vụ', 'PRODUCT_NOT_FOUND', 'URGENT', 5, ?, ?)`,
    [testGapId, uniqueQ, uniqueQ, new Date().toISOString(), new Date().toISOString()]
  );

  try {
    const sent = [];
    const voiceRes = await TelegramBotService.handleIncomingUpdate(
      {
        update_id: 910002,
        message: {
          chat: { id: 5162745582 },
          from: { id: 5162745582 },
          voice: { file_id: 'fake_voice_id_1', mime_type: 'audio/ogg', duration: 6 }
        }
      },
      {
        downloadFile: async () => ({ buffer: Buffer.from('OggS_fake_audio'), filePath: 'voice/test.ogg' }),
        inspectAudio: async () => ({ transcript: 'Số 1: Dạ bên em có dịch vụ cho thuê máy đếm tiền sự kiện theo tuần z99, liên hệ Anh Trí 0982441446 để báo giá ưu đãi ạ.' }),
        sendMessage: async (p) => { sent.push(p); return { ok: true }; },
        sendChatAction: async () => {}
      }
    );

    assert.strictEqual(voiceRes.action, 'VOICE_BRAIN_TAUGHT');
    assert.strictEqual(voiceRes.teachResult.mode, 'GAP_RESOLVED_AND_APPROVED');
    taughtEntryId = voiceRes.teachResult.entryId;
    assert.ok(sent[0].textHtml.includes('ĐÃ NẠP VÀO NÃO'));

    // Verify customer on website immediately receives the newly taught answer!
    const webRes = await CentralBrainService.processChat({
      conversationId: 'conv_web_after_voice_teach',
      message: 'shop có cho thuê máy đếm tiền theo tuần z99 không'
    });
    assert.strictEqual(webRes.stage, 'LEARNING_CENTER_RESOLVED');
    assert.ok(webRes.reply.includes('thuê máy đếm tiền sự kiện theo tuần z99'));
  } finally {
    if (taughtEntryId) {
      await db.run('DELETE FROM learning_audit_log WHERE knowledge_entry_id = ?', [taughtEntryId]).catch(() => {});
      await db.run('DELETE FROM learning_knowledge_entries WHERE id = ?', [taughtEntryId]).catch(() => {});
    }
    await db.run('DELETE FROM unanswered_questions WHERE id = ?', [testGapId]).catch(() => {});
  }
});

await runTest('3. Telegram Voice / Text procedural rule teaching persists in real ai_memory_procedures & recalls in live chat + G14 sleep', async () => {
  const sent = [];
  const res = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910003,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        text: 'Dạy não: khi khách hỏi máy đếm tiền bảo hành đặc biệt thì nhấn mạnh tặng kèm chổi vệ sinh và bảo trì tận nơi 12 tháng'
      }
    },
    { sendMessage: async (p) => { sent.push(p); return { ok: true }; }, sendChatAction: async () => {} }
  );
  assert.strictEqual(res.action, 'TEXT_BRAIN_TAUGHT');
  assert.strictEqual(res.teachResult.mode, 'PROCEDURAL_RULE_SAVED');
  const procName = res.teachResult.procedureName;

  try {
    const row = await db.get('SELECT * FROM ai_memory_procedures WHERE procedure_name = ?', [procName]);
    assert.ok(row && row.is_verified === 1, 'Procedure must persist in real ai_memory_procedures table');

    const matchedRule = await G16CollectiveEngine.matchOwnerTaughtAdvice('máy đếm tiền bảo hành đặc biệt thế nào em', 'org_default');
    assert.ok(matchedRule && matchedRule.includes('tặng kèm chổi vệ sinh'));

    // G14 Sleep Cycle must also consolidate cleanly into real schema without SQL errors
    const sleep = await G14BioCognitiveEngine.runSleepCycle({ orgId: 'org_default', actor: 'TEST_SUITE' });
    assert.strictEqual(sleep.success, true);
  } finally {
    await db.run('DELETE FROM ai_memory_procedures WHERE procedure_name = ?', [procName]).catch(() => {});
  }
});

await runTest('4. Telegram Owner Photo & PDF upload route to G15/G26 and enrich stock/cost for Owner', async () => {
  const sent = [];
  // Minimal 1x1 PNG
  const pngBuf = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  const photoRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910004,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        caption: 'Kiểm tra máy Silicon này giúp anh',
        photo: [{ file_id: 'small_1' }, { file_id: 'large_1' }]
      }
    },
    {
      downloadFile: async () => ({ buffer: pngBuf, filePath: 'photos/file.jpg' }),
      sendMessage: async (p) => { sent.push(p); return { ok: true }; },
      sendChatAction: async () => {}
    }
  );
  assert.strictEqual(photoRes.action, 'OWNER_PHOTO_INSPECTED');
  assert.ok(sent.length >= 1);

  const pdfBuf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
  const pdfRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910005,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        caption: 'Đọc báo giá PDF này giúp anh',
        document: { file_id: 'doc_pdf_1', file_name: 'bao_gia_test.pdf', mime_type: 'application/pdf' }
      }
    },
    {
      downloadFile: async () => ({ buffer: pdfBuf, filePath: 'docs/bao_gia_test.pdf' }),
      sendMessage: async (p) => { sent.push(p); return { ok: true }; },
      sendChatAction: async () => {}
    }
  );
  assert.strictEqual(pdfRes.action, 'OWNER_PDF_INSPECTED');
});

await runTest('5. Owner can list (/dsday), edit (/sualuat + Voice), and delete (/xoaluat + inline button) mistaught rules', async () => {
  const sent = [];
  const cbReplies = [];
  const sendMessage = async (p) => { sent.push(p); return { ok: true }; };
  const answerCallbackQuery = async (p) => { cbReplies.push(p); };

  // A. Teach a mistaught procedural rule via text
  const teachRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910006,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        text: 'Dạy não: khi khách hỏi máy kiểm giả uv xyz thì trả lời sai bảo hành 1 tháng'
      }
    },
    { sendMessage, sendChatAction: async () => {} }
  );
  assert.strictEqual(teachRes.action, 'TEXT_BRAIN_TAUGHT');
  const firstMsg = sent[sent.length - 1];
  const cbBtn = firstMsg.replyMarkup?.inline_keyboard?.[0]?.[0]?.callback_data || '';
  assert.ok(cbBtn.startsWith('cb:delteach:R:'), `expected inline undo callback, got ${cbBtn}`);

  // B. List taught items (/dsday) -> newest item is #1
  const listRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910007,
      message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/dsday' }
    },
    { sendMessage, sendChatAction: async () => {} }
  );
  assert.strictEqual(listRes.action, 'TAUGHT_LIST_SHOWN');
  assert.ok(sent[sent.length - 1].textHtml.includes('1 tháng'));

  // C. Fix via /sualuat Số 1: ...
  const editRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910008,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        text: '/sualuat Số 1: Máy kiểm giả UV XYZ bảo hành chuẩn 24 tháng tận nơi'
      }
    },
    { sendMessage, sendChatAction: async () => {} }
  );
  assert.strictEqual(editRes.action, 'TAUGHT_ITEM_UPDATED');
  const recalledAfterEdit = await G16CollectiveEngine.matchOwnerTaughtAdvice('cho hỏi máy kiểm giả uv xyz bảo hành sao', 'org_default');
  assert.ok(recalledAfterEdit && recalledAfterEdit.includes('24 tháng'), `expected updated 24 tháng rule, got ${recalledAfterEdit}`);

  // D. Also verify Voice edit works ("Sửa luật số 1 là ...") before deleting via inline callback button
  const voiceEditRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910009,
      message: {
        chat: { id: 5162745582 },
        from: { id: 5162745582 },
        voice: { file_id: 'voice_edit_1', mime_type: 'audio/ogg' }
      }
    },
    {
      downloadFile: async () => ({ buffer: Buffer.from('OggS'), filePath: 'v.ogg' }),
      inspectAudio: async () => ({ transcript: 'Sửa luật số 1 là Máy kiểm giả UV XYZ bảo hành 36 tháng' }),
      sendMessage,
      sendChatAction: async () => {}
    }
  );
  assert.strictEqual(voiceEditRes.action, 'TAUGHT_ITEM_UPDATED');
  const recalledVoiceEdit = await G16CollectiveEngine.matchOwnerTaughtAdvice('máy kiểm giả uv xyz', 'org_default');
  assert.ok(recalledVoiceEdit && recalledVoiceEdit.includes('36 tháng'));

  // E. Delete via inline callback button (`cb:delteach:R:...`) -> rule immediately gone from Web recall
  const cbDelRes = await TelegramBotService.handleIncomingUpdate(
    {
      update_id: 910010,
      callback_query: {
        id: 'cb_del_1',
        from: { id: 5162745582 },
        message: { chat: { id: 5162745582 } },
        data: cbBtn
      }
    },
    { sendMessage, answerCallbackQuery }
  );
  assert.strictEqual(cbDelRes.action, 'TAUGHT_ITEM_DELETED');
  const recalledAfterDelete = await G16CollectiveEngine.matchOwnerTaughtAdvice('máy kiểm giả uv xyz', 'org_default');
  assert.strictEqual(recalledAfterDelete, null, 'deleted rule must no longer recall');
});

await runTest('6. /xoaluat Số 1 deletes resolved FAQ and re-opens gap for re-teaching', async () => {
  const sent = [];
  const sendMessage = async (p) => { sent.push(p); return { ok: true }; };
  const gapId = `gap_reopen_${Date.now()}`;
  await db.run(
    `INSERT INTO unanswered_questions (id, conversation_id, question, failure_reason, status, priority, hit_count, created_at, updated_at)
     VALUES (?, 'conv_reopen', 'máy tách tiền ABC giá bao nhiêu?', 'PRODUCT_NOT_FOUND', 'NEW', 'HIGH', 1, datetime('now'), datetime('now'))`,
    [gapId]
  );

  try {
    // Teach #1 case wrong
    const t1 = await DailyBrainDigestService.teachFromOwnerInput({
      text: '/day Số 1: Giá nhầm 99 triệu',
      orgId: 'org_default',
      sourceLabel: 'Anh Trí (Telegram Chat)'
    });
    assert.strictEqual(t1.mode, 'GAP_RESOLVED_AND_APPROVED');

    // Delete via /xoaluat Số 1
    const d1 = await TelegramBotService.handleIncomingUpdate(
      {
        update_id: 910011,
        message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/xoaluat Số 1' }
      },
      { sendMessage, sendChatAction: async () => {} }
    );
    assert.strictEqual(d1.action, 'TAUGHT_ITEM_DELETED');

    const gapRow = await db.get('SELECT status FROM unanswered_questions WHERE id = ?', [gapId]);
    assert.strictEqual(gapRow?.status, 'NEW', 'deleted FAQ must reopen unanswered question to NEW so owner can re-teach');
    const entryRow = await db.get('SELECT is_active, approval_status FROM learning_knowledge_entries WHERE id = ?', [t1.entryId]);
    assert.strictEqual(Number(entryRow?.is_active), 0);
  } finally {
    await db.run('DELETE FROM learning_knowledge_entries WHERE unanswered_question_id = ?', [gapId]).catch(() => {});
    await db.run('DELETE FROM unanswered_questions WHERE id = ?', [gapId]).catch(() => {});
  }
});

await runTest('7. Generic entry "Anh cần mua hàng" never hijacks "anh cần mua cây thông noen"', async () => {
  const genericId = `k_entry_gen_${Date.now()}`;
  const { default: LearningIngestionEngine } = await import('../server/services/intelligence/learningIngestionEngine.js');
  await db.run(
    `INSERT INTO learning_knowledge_entries (id, entry_type, standard_question, standard_answer, source_type, approval_status, is_active, org_id, created_at, updated_at)
     VALUES (?, 'FAQ', 'Anh cần mua hàng', 'máy lạnh có bán không? Phản hồi như tình huống số 1.', 'TXT', 'APPROVED', 1, 'default', datetime('now'), datetime('now'))`,
    [genericId]
  );

  try {
    const hijackCheck = await LearningIngestionEngine.lookupApprovedKnowledge('anh cần mua cây thông noen', 'org_default');
    assert.strictEqual(hijackCheck, null, 'generic "Anh cần mua hàng" must never match "anh cần mua cây thông noen"');

    const chatRes = await CentralBrainService.processChat({
      conversationId: 'conv_noen_' + Date.now(),
      message: 'anh cần mua cây thông noen'
    });
    assert.strictEqual(chatRes.success, true);
    assert.ok(!/máy lạnh/i.test(chatRes.reply || ''), `reply must not mention máy lạnh, got: ${chatRes.reply}`);
    assert.ok(/cây thông noen|chưa tìm thấy|chưa có|số điện thoại/i.test(chatRes.reply || ''), `expected missing product consultation for cây thông noen, got: ${chatRes.reply}`);
  } finally {
    await db.run('DELETE FROM learning_knowledge_entries WHERE id = ?', [genericId]).catch(() => {});
  }
});

console.log(`\n=== MỤC 1 + MỤC 2 TELEGRAM DIGEST & VOICE/MEDIA SUITE: ${passed}/${total} PASSED ===`);
if (passed !== total) process.exit(1);
process.exit(0);
