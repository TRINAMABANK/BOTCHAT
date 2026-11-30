/**
 * TELEGRAM BOT CONNECTION HELPER
 * Checks for updates on @QuangnhuttriBOT, binds chat_id to Anh Trí, and sends test alert.
 */

import { db } from '../server/db.js';
import fs from 'fs';
import path from 'path';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9089733098:AAGtcJsHmEga3nbi7K2u2m5HP4zO9w-MejI';

async function connect() {
  console.log('[TELEGRAM CONNECT] Checking updates for bot @QuangnhuttriBOT...');
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates`);
  const data = await res.json();

  if (!data.ok) {
    console.error('[TELEGRAM ERROR]', data.description);
    process.exit(1);
  }

  const updates = data.result || [];
  if (updates.length === 0) {
    console.log('[WAITING] Chưa có tin nhắn nào gửi tới @QuangnhuttriBOT. Anh Trí vui lòng mở Telegram, tìm @QuangnhuttriBOT và bấm "Start".');
    process.exit(2);
  }

  // Get latest message
  const latest = updates[updates.length - 1];
  const chat = latest.message?.chat || latest.my_chat_member?.chat;
  if (!chat || !chat.id) {
    console.log('[WAITING] Không tìm thấy chat.id hợp lệ.');
    process.exit(2);
  }

  const chatId = chat.id;
  const userName = chat.first_name || chat.username || 'Anh Trí';
  console.log(`[FOUND] Tìm thấy Chat ID của Anh Trí: ${chatId} (${userName})`);

  // 1. Update notification_preferences in triai.db
  await db.run(
    `UPDATE notification_preferences 
     SET telegram_chat_id = ?, enable_telegram = 1, updated_at = ? 
     WHERE user_id = 'owner_tri'`,
    [String(chatId), new Date().toISOString()]
  );
  console.log('[DB UPDATED] Đã kích hoạt Telegram trong bảng notification_preferences!');

  // 2. Update .env file
  const envPath = path.resolve('.env');
  let envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('TELEGRAM_OWNER_CHAT_ID=')) {
    envContent = envContent.replace(/TELEGRAM_OWNER_CHAT_ID=.*/, `TELEGRAM_OWNER_CHAT_ID=${chatId}`);
  } else {
    envContent += `\nTELEGRAM_OWNER_CHAT_ID=${chatId}`;
  }
  fs.writeFileSync(envPath, envContent, 'utf8');
  console.log('[ENV UPDATED] Đã lưu TELEGRAM_OWNER_CHAT_ID vào .env!');

  // 3. Send congratulation message to Anh Trí
  const welcomeMsg = `🎉 <b>[TRÍ AI - KẾT NỐI TELEGRAM THÀNH CÔNG]</b> 🎉\n\n` +
    `Xin chào <b>Anh Quang Nhựt Trí</b>!\n` +
    `Bot <b>@QuangnhuttriBOT</b> đã được liên kết thành công với Bộ Não <b>TRÍ AI (quangnhuttri.com)</b>.\n\n` +
    `📌 <b>Cơ chế hoạt động:</b> Kể từ thời điểm này, bất kỳ khi nào khách hàng:\n` +
    `• Để lại Số Điện Thoại tư vấn\n` +
    `• Đặt mua sản phẩm bất kỳ\n` +
    `• Yêu cầu khảo sát dịch vụ thi công - lắp đặt\n\n` +
    `Hệ thống sẽ lập tức bắn thông báo chi tiết kèm SĐT khách về Telegram này cho anh trong 1 giây! 🚀\n\n` +
    `⏰ <i>Thời gian kích hoạt: ${new Date().toLocaleString('vi-VN')}</i>`;

  const sendRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: welcomeMsg,
      parse_mode: 'HTML'
    })
  });
  const sendData = await sendRes.json();
  if (sendData.ok) {
    console.log('[SUCCESS] Đã gửi tin nhắn xác nhận kích hoạt thành công tới Telegram của Anh Trí!');
  } else {
    console.warn('[WARNING] Không gửi được tin nhắn:', sendData.description);
  }

  process.exit(0);
}

connect().catch(err => {
  console.error('[CRASH]', err);
  process.exit(1);
});
