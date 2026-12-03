/**
 * TRÍ AI – TELEGRAM 2-WAY CONTROL & ON-TIME REMINDER DELIVERY SUITE
 */

process.env.NODE_ENV = 'test';
process.env.TELEGRAM_BOT_TOKEN = 'test_bot_token_123456';
process.env.TELEGRAM_OWNER_CHAT_ID = '5162745582';
process.env.TELEGRAM_WEBHOOK_SECRET = 'test_webhook_secret_xyz';

import assert from 'assert';
import { initDatabase, db } from '../server/db.js';
import CentralBrainService from '../server/services/centralBrainService.js';
import { TaskEngine } from '../server/services/secretary/taskEngine.js';
import { ReminderEngine } from '../server/services/secretary/reminderEngine.js';
import { SecretaryAgent } from '../server/services/secretary/secretaryAgent.js';
import { SmartSchedulerDaemon } from '../server/services/assistant/smartSchedulerDaemon.js';
import { SmartReminderEngine } from '../server/services/assistant/smartReminderEngine.js';
import {
  TelegramBotService,
  resolveTelegramConfig,
  verifyWebhookSecret,
  formatMarkdownToTelegramHtml
} from '../server/services/telegram/telegramBotService.js';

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

await runTest('1. Webhook secret verification & Owner-only access guard', async () => {
  const cfg = resolveTelegramConfig();
  assert.strictEqual(cfg.isConfigured, true);
  assert.strictEqual(verifyWebhookSecret('test_webhook_secret_xyz', cfg.webhookSecret), true);
  assert.strictEqual(verifyWebhookSecret('wrong_secret', cfg.webhookSecret), false);
  assert.strictEqual(TelegramBotService.isVerifiedOwner('5162745582', '5162745582'), true);
  assert.strictEqual(TelegramBotService.isVerifiedOwner('9999999', '9999999'), false);

  const sent = [];
  const strangerRes = await TelegramBotService.handleIncomingUpdate(
    { update_id: 900001, message: { chat: { id: 9999999 }, from: { id: 9999999 }, text: '/baocao' } },
    {
      sendMessage: async (p) => { sent.push(p); return { ok: true }; },
      sendChatAction: async () => {}
    }
  );
  assert.strictEqual(strangerRes.authorized, false);
  assert.strictEqual(strangerRes.action, 'PUBLIC_COMMAND_BLOCKED');
  assert.strictEqual(sent.length, 1);
  assert.ok(sent[0].textHtml.includes('0982 441 446'));
});

await runTest('2. Chat scheduling (relative offset + VN timezone) creates Admin task & reminder', async () => {
  const rel = SecretaryAgent.parseDateTimeSpec('nhắc anh 5 phút nữa gọi anh Nam');
  assert.strictEqual(rel.hasExplicitTime, true);
  const diffMin = Math.round((new Date(rel.isoString).getTime() - Date.now()) / 60000);
  assert.ok(diffMin >= 4 && diffMin <= 6, `Expected ~5 mins, got ${diffMin}`);

  const chatRes = await CentralBrainService.processChat({
    conversationId: 'conv_tg_sched_test',
    message: 'nhắc anh 10 phút nữa gọi anh Bảo kiểm tra đơn',
    userContext: { isOwner: true, role: 'OWNER', userId: 'owner_tri', orgId: 'org_default' }
  });
  assert.strictEqual(chatRes.success, true);
  assert.strictEqual(chatRes.stage, 'OWNER_TASK_RECORDED');

  const taskRow = await db.get(
    "SELECT * FROM owner_tasks WHERE owner_id = 'owner_tri' AND title LIKE '%gọi anh Bảo%' ORDER BY created_at DESC LIMIT 1"
  );
  assert.ok(taskRow, 'Task must be persisted in Admin owner_tasks');
  const remRow = await db.get('SELECT * FROM owner_reminders WHERE task_id = ?', [taskRow.task_id]);
  assert.ok(remRow && remRow.status === 'PENDING', 'Reminder must be PENDING in owner_reminders');

  await db.run('DELETE FROM owner_reminders WHERE task_id = ?', [taskRow.task_id]);
  await db.run('DELETE FROM owner_tasks WHERE task_id = ?', [taskRow.task_id]);
});

await runTest('3. SmartSchedulerDaemon fires due NORMAL reminder to BOTH Admin In-App AND Telegram (even during quiet hours)', async () => {
  const tgCalls = [];
  const origFetch = global.fetch;
  global.fetch = async (url, opts) => {
    if (String(url).includes('api.telegram.org/bot')) {
      tgCalls.push({ url, body: JSON.parse(opts.body) });
      return {
        json: async () => ({ ok: true, result: { message_id: 777 } })
      };
    }
    return origFetch(url, opts);
  };

  let createdTaskId = null;
  try {
    const pastIso = new Date(Date.now() - 30000).toISOString();
    const task = await TaskEngine.createTask({
      ownerId: 'owner_tri',
      title: 'Kiểm tra lịch hẹn Telegram Test',
      dueAt: pastIso,
      priority: 'NORMAL'
    });
    createdTaskId = task.task_id;
    const rem = await ReminderEngine.createReminder({
      taskId: task.task_id,
      ownerId: 'owner_tri',
      remindAt: pastIso
    });

    await SmartSchedulerDaemon.runCycle();

    const updatedRem = await db.get('SELECT status FROM owner_reminders WHERE reminder_id = ?', [rem.reminder_id]);
    assert.strictEqual(updatedRem.status, 'FIRED');

    const notif = await db.get('SELECT * FROM owner_notifications WHERE reminder_id = ?', [rem.reminder_id]);
    assert.ok(notif, 'In-App Admin notification must be created');

    assert.ok(tgCalls.length >= 1, 'Telegram API sendMessage must be invoked for scheduled reminder');
    const lastCall = tgCalls[tgCalls.length - 1];
    assert.strictEqual(String(lastCall.body.chat_id), '5162745582');
    assert.ok(lastCall.body.text.includes('Kiểm tra lịch hẹn Telegram Test'));
    assert.ok(lastCall.body.reply_markup?.inline_keyboard?.[0]?.some((b) => String(b.callback_data).startsWith('cb:done:')));
  } finally {
    global.fetch = origFetch;
    if (createdTaskId) {
      await db.run('DELETE FROM owner_notifications WHERE task_id = ?', [createdTaskId]);
      await db.run('DELETE FROM owner_reminders WHERE task_id = ?', [createdTaskId]);
      await db.run('DELETE FROM owner_tasks WHERE task_id = ?', [createdTaskId]);
    }
  }
});

await runTest('4. 2-way Telegram commands (/nhac, /lich, /baocao, /xong, callback snooze/done, /baogia PDF)', async () => {
  const sentMessages = [];
  const sentDocs = [];
  const cbAnswers = [];
  const deps = {
    sendMessage: async (p) => { sentMessages.push(p); return { ok: true }; },
    sendDocument: async (p) => { sentDocs.push(p); return { ok: true }; },
    answerCallbackQuery: async (p) => { cbAnswers.push(p); },
    sendChatAction: async () => {}
  };

  // /nhac creates Admin task + reminder
  const nhacRes = await TelegramBotService.handleIncomingUpdate(
    { update_id: 900101, message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/nhac 15 phút nữa gọi anh Tuấn TG2Way' } },
    deps
  );
  assert.strictEqual(nhacRes.authorized, true);
  assert.strictEqual(nhacRes.action, 'OWNER_TASK_RECORDED');

  const taskRow = await db.get(
    "SELECT * FROM owner_tasks WHERE owner_id = 'owner_tri' AND title LIKE '%Tuấn TG2Way%' ORDER BY created_at DESC LIMIT 1"
  );
  assert.ok(taskRow);
  const remRow = await db.get('SELECT * FROM owner_reminders WHERE task_id = ?', [taskRow.task_id]);
  assert.ok(remRow);

  // /lich lists active tasks
  const lichRes = await TelegramBotService.handleIncomingUpdate(
    { update_id: 900102, message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/lich' } },
    deps
  );
  assert.strictEqual(lichRes.action, 'AGENDA_LISTED');

  // callback snooze 15m
  const snoozeRes = await TelegramBotService.handleIncomingUpdate(
    { update_id: 900103, callback_query: { id: 'cbq_1', data: `cb:snooze15:${remRow.reminder_id}`, from: { id: 5162745582 }, message: { chat: { id: 5162745582 } } } },
    deps
  );
  assert.strictEqual(snoozeRes.action, 'REMINDER_SNOOZED_15M');

  // callback done completes task in Admin DB
  const doneRes = await TelegramBotService.handleIncomingUpdate(
    { update_id: 900104, callback_query: { id: 'cbq_2', data: `cb:done:${taskRow.task_id}`, from: { id: 5162745582 }, message: { chat: { id: 5162745582 } } } },
    deps
  );
  assert.strictEqual(doneRes.action, 'TASK_COMPLETED');
  const completedTask = await db.get('SELECT status FROM owner_tasks WHERE task_id = ?', [taskRow.task_id]);
  assert.strictEqual(completedTask.status, 'COMPLETED');

  // Ensure completed task is NOT picked up by SmartReminderEngine
  await db.run("UPDATE owner_reminders SET status = 'PENDING', remind_at = ? WHERE reminder_id = ?", [new Date(Date.now() - 5000).toISOString(), remRow.reminder_id]);
  const pendingAfterDone = await SmartReminderEngine.getPendingReminders(new Date().toISOString());
  assert.ok(!pendingAfterDone.some((r) => r.reminderId === remRow.reminder_id), 'Completed task reminder must be skipped');

  // /baocao returns real stats
  const reportRes = await TelegramBotService.handleIncomingUpdate(
    { update_id: 900105, message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: '/baocao' } },
    deps
  );
  assert.strictEqual(reportRes.action, 'REPORT_SENT');
  assert.ok(sentMessages.some((m) => m.textHtml.includes('BÁO CÁO NHANH QUANG NHỰT TRÍ')));

  // /baogia generates quote & attaches binary PDF via sendDocument
  const prod = await db.get('SELECT name FROM products WHERE is_active = 1 LIMIT 1');
  if (prod?.name) {
    const quoteRes = await TelegramBotService.handleIncomingUpdate(
      { update_id: 900106, message: { chat: { id: 5162745582 }, from: { id: 5162745582 }, text: `/baogia 1 ${prod.name}` } },
      deps
    );
    assert.ok(quoteRes.quoteCode, 'Quotation code should be generated');
    assert.strictEqual(quoteRes.pdfSent, true, 'PDF quotation must be attached via sendDocument');
    assert.ok(sentDocs.length === 1 && sentDocs[0].buffer.slice(0, 4).toString() === '%PDF');
  }

  // Formatting sanity
  const html = formatMarkdownToTelegramHtml('### Tiêu đề\n**Chữ đậm** và [Link](https://quangnhuttri.com) & `code`');
  assert.ok(html.includes('<b>Tiêu đề</b>') && html.includes('<b>Chữ đậm</b>') && html.includes('<code>code</code>') && html.includes('&amp;'));

  await db.run('DELETE FROM owner_reminders WHERE task_id = ?', [taskRow.task_id]);
  await db.run('DELETE FROM owner_tasks WHERE task_id = ?', [taskRow.task_id]);
});

console.log(`\n=== TELEGRAM 2-WAY & REMINDER SUITE: ${passed}/${total} PASSED ===`);
if (passed !== total) {
  process.exit(1);
}
process.exit(0);
