/**
 * TELEGRAM BOT SERVICE – CỔNG GIAO TIẾP 2 CHIỀU & NHẮC HẸN CHO CHỦ DOANH NGHIỆP
 *
 * Responsibilities:
 * - Outbound Telegram API helpers (sendMessage, sendDocument, answerCallbackQuery, sendChatAction, setWebhook).
 * - Strict webhook authentication (X-Telegram-Bot-Api-Secret-Token + Owner chat/user verification).
 * - Two-way command & natural conversation routing for Anh Trí (Owner):
 *   /start, /help, /lich, /nhac, /xong, /hoan, /baocao, /baogia, and free-text Brain chat + PDF attachment.
 * - Safe callback_query actions on reminder alerts (Complete task / Snooze 15m).
 */

import crypto from 'crypto';
import { db } from '../../db.js';
import { TaskEngine } from '../secretary/taskEngine.js';
import { ReminderEngine } from '../secretary/reminderEngine.js';
import { SecretaryAgent } from '../secretary/secretaryAgent.js';
import { QuotationService } from '../quotationService.js';
import { G17G29FinancialCausalEngine } from '../intelligence/g17G29FinancialCausalEngine.js';
import { G15SensoryEngine } from '../multimodal/g15SensoryEngine.js';
import { DailyBrainDigestService } from '../intelligence/dailyBrainDigestService.js';

const processedUpdates = new Map(); // update_id -> timestamp (dedupe retries)
const MAX_PROCESSED_CACHE = 500;
const VN_TZ = 'Asia/Ho_Chi_Minh';

function getCentralBrainLazy() {
  return import('../centralBrainService.js').then((m) => m.CentralBrainService || m.default);
}

/**
 * Derive deterministic webhook secret when TELEGRAM_WEBHOOK_SECRET is not explicitly provided.
 * Safe across restarts as long as env/botToken stay stable.
 */
export function resolveTelegramConfig(overrides = {}) {
  const botToken = overrides.botToken ?? process.env.TELEGRAM_BOT_TOKEN ?? '';
  const ownerChatId = String(
    overrides.ownerChatId ??
    process.env.TELEGRAM_OWNER_CHAT_ID ??
    process.env.TELEGRAM_CHAT_ID ??
    ''
  ).trim();
  const explicitSecret = overrides.webhookSecret ?? process.env.TELEGRAM_WEBHOOK_SECRET ?? '';
  const fallbackKey = process.env.ADMIN_SECRET || process.env.JWT_SECRET || 'tri_ai_webhook_fallback_key';
  const webhookSecret = explicitSecret || (
    botToken
      ? crypto.createHmac('sha256', fallbackKey).update(`tg_webhook:${botToken}`).digest('hex').slice(0, 48)
      : ''
  );

  return {
    botToken: String(botToken || '').trim(),
    ownerChatId,
    webhookSecret,
    isConfigured: Boolean(botToken && ownerChatId)
  };
}

/**
 * Timing-safe verification of X-Telegram-Bot-Api-Secret-Token header.
 */
export function verifyWebhookSecret(receivedToken = '', expectedSecret = '') {
  const rec = Buffer.from(String(receivedToken || ''), 'utf8');
  const exp = Buffer.from(String(expectedSecret || ''), 'utf8');
  if (!rec.length || !exp.length || rec.length !== exp.length) return false;
  return crypto.timingSafeEqual(rec, exp);
}

/**
 * Escape HTML special chars safely before injecting Telegram HTML tags.
 */
export function escapeTelegramHtml(text = '') {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Convert Brain Markdown output into clean, valid Telegram HTML.
 */
export function formatMarkdownToTelegramHtml(markdown = '') {
  const lines = String(markdown || '').split('\n');
  const converted = lines.map((line) => {
    let safe = escapeTelegramHtml(line);
    // Headings -> Bold line
    safe = safe.replace(/^#{1,6}\s+(.+)$/, '<b>$1</b>');
    // Bullet points
    safe = safe.replace(/^(\s*)[-*]\s+/, '$1• ');
    // Links: [text](https://...) or relative /api/...
    safe = safe.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
      const fullUrl = url.startsWith('/') ? `https://quangnhuttri.com${url}` : url;
      return `<a href="${fullUrl.replace(/"/g, '%22')}">${label}</a>`;
    });
    // Inline code
    safe = safe.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    // Bold **text**
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    // Italic *text* (avoid touching bare asterisks inside math/prices)
    safe = safe.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, '$1<i>$2</i>');
    return safe;
  });

  return converted.join('\n').trim();
}

/**
 * Split long Telegram message safely along newline boundaries (limit 4096 chars).
 */
export function splitTelegramChunks(text = '', maxLen = 3900) {
  const str = String(text || '');
  if (str.length <= maxLen) return [str];
  const chunks = [];
  let remaining = str;
  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf('\n', maxLen);
    if (splitAt < maxLen * 0.4) splitAt = maxLen;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

/**
 * Format timestamp in Vietnam timezone (Asia/Ho_Chi_Minh).
 */
export function formatVietnamDateTime(isoOrDate) {
  if (!isoOrDate) return 'Chưa đặt giờ';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return d.toLocaleString('vi-VN', {
    timeZone: VN_TZ,
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false
  });
}

function recordUpdateId(updateId) {
  if (updateId === undefined || updateId === null) return false;
  if (processedUpdates.has(updateId)) return true;
  processedUpdates.set(updateId, Date.now());
  if (processedUpdates.size > MAX_PROCESSED_CACHE) {
    const oldestKey = processedUpdates.keys().next().value;
    processedUpdates.delete(oldestKey);
  }
  return false;
}

function resolveQuoteCodeFromResponse(res = {}) {
  const direct = res.quoteCode || res.quotation?.quoteCode || res.uiDirectives?.quoteCode || res.actionCard?.quoteCode;
  if (direct) return String(direct).trim();
  const reply = String(res.reply || '');
  const match = reply.match(/\/api\/quotations\/(BG-[A-Za-z0-9_-]+)\/pdf/i)
    || reply.match(/(?:Mã báo giá|Số):\s*\*?\*?(BG-[A-Za-z0-9_-]+)/i);
  return match ? match[1] : null;
}

export class TelegramBotService {
  static async _callApi(method, body, botToken, isMultipart = false) {
    if (!botToken) {
      return { ok: false, skipped: true, reason: 'MISSING_BOT_TOKEN' };
    }
    const headers = isMultipart ? undefined : { 'Content-Type': 'application/json' };
    const payload = isMultipart ? body : JSON.stringify(body);
    const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
      method: 'POST',
      headers,
      body: payload,
      signal: AbortSignal.timeout(12000)
    });
    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.description || `Telegram API error on ${method}`);
    }
    return data;
  }

  static async sendMessage({ chatId, textHtml, replyMarkup = undefined, botToken = undefined, disableWebPreview = true }) {
    const cfg = resolveTelegramConfig({ botToken });
    const targetChatId = String(chatId || cfg.ownerChatId || '').trim();
    if (!cfg.botToken || !targetChatId) {
      return { ok: false, skipped: true, reason: 'NOT_CONFIGURED' };
    }

    const chunks = splitTelegramChunks(textHtml);
    let lastResult = null;
    for (let i = 0; i < chunks.length; i += 1) {
      const body = {
        chat_id: targetChatId,
        text: chunks[i],
        parse_mode: 'HTML',
        disable_web_page_preview: disableWebPreview
      };
      if (i === chunks.length - 1 && replyMarkup) {
        body.reply_markup = replyMarkup;
      }
      try {
        lastResult = await this._callApi('sendMessage', body, cfg.botToken);
      } catch (htmlErr) {
        // Safe fallback to plain text if strict HTML tags mismatch on unusual LLM text
        if (/parse entities|can't parse/i.test(htmlErr.message)) {
          const plainBody = {
            chat_id: targetChatId,
            text: chunks[i].replace(/<[^>]+>/g, ''),
            disable_web_page_preview: disableWebPreview
          };
          if (i === chunks.length - 1 && replyMarkup) {
            plainBody.reply_markup = replyMarkup;
          }
          lastResult = await this._callApi('sendMessage', plainBody, cfg.botToken);
        } else {
          throw htmlErr;
        }
      }
    }
    return lastResult;
  }

  static async sendDocument({ chatId, buffer, filename, caption = '', botToken = undefined }) {
    const cfg = resolveTelegramConfig({ botToken });
    const targetChatId = String(chatId || cfg.ownerChatId || '').trim();
    if (!cfg.botToken || !targetChatId || !buffer) {
      return { ok: false, skipped: true, reason: 'NOT_CONFIGURED' };
    }
    const form = new FormData();
    form.append('chat_id', targetChatId);
    form.append('document', new Blob([buffer], { type: 'application/pdf' }), filename || 'document.pdf');
    if (caption) {
      form.append('caption', caption.slice(0, 1000));
      form.append('parse_mode', 'HTML');
    }
    return await this._callApi('sendDocument', form, cfg.botToken, true);
  }

  static async sendChatAction({ chatId, action = 'typing', botToken = undefined }) {
    const cfg = resolveTelegramConfig({ botToken });
    if (!cfg.botToken || !chatId) return;
    await this._callApi('sendChatAction', { chat_id: String(chatId), action }, cfg.botToken).catch(() => {});
  }

  static async answerCallbackQuery({ callbackQueryId, text = '', showAlert = false, botToken = undefined }) {
    const cfg = resolveTelegramConfig({ botToken });
    if (!cfg.botToken || !callbackQueryId) return;
    await this._callApi('answerCallbackQuery', {
      callback_query_id: String(callbackQueryId),
      text,
      show_alert: showAlert
    }, cfg.botToken).catch(() => {});
  }

  static async setWebhook({ url, secretToken = undefined, botToken = undefined }) {
    const cfg = resolveTelegramConfig({ botToken, webhookSecret: secretToken });
    if (!cfg.botToken || !url) {
      throw new Error('Missing TELEGRAM_BOT_TOKEN or webhook URL');
    }
    return await this._callApi('setWebhook', {
      url,
      secret_token: cfg.webhookSecret,
      allowed_updates: ['message', 'callback_query'],
      drop_pending_updates: false
    }, cfg.botToken);
  }

  static async getWebhookInfo({ botToken = undefined } = {}) {
    const cfg = resolveTelegramConfig({ botToken });
    if (!cfg.botToken) return { ok: false, reason: 'MISSING_BOT_TOKEN' };
    const res = await fetch(`https://api.telegram.org/bot${cfg.botToken}/getWebhookInfo`, {
      signal: AbortSignal.timeout(8000)
    });
    return await res.json();
  }

  /**
   * Check whether Telegram message sender is verified Owner (Anh Trí).
   */
  static isVerifiedOwner(chatId, fromId, overrides = {}) {
    const cfg = resolveTelegramConfig(overrides);
    if (!cfg.ownerChatId) return false;
    return String(chatId) === cfg.ownerChatId && String(fromId || chatId) === cfg.ownerChatId;
  }

  /**
   * Process incoming Telegram update (message or callback_query).
   */
  static async handleIncomingUpdate(update = {}, deps = {}) {
    if (!update || typeof update !== 'object') return { ignored: true, reason: 'EMPTY_UPDATE' };
    if (recordUpdateId(update.update_id)) {
      return { ignored: true, reason: 'DUPLICATE_UPDATE_ID' };
    }

    const sendMsg = deps.sendMessage || ((p) => this.sendMessage(p));
    const sendDoc = deps.sendDocument || ((p) => this.sendDocument(p));
    const answerCb = deps.answerCallbackQuery || ((p) => this.answerCallbackQuery(p));
    const sendTyping = deps.sendChatAction || ((p) => this.sendChatAction(p));
    const downloadFile = deps.downloadFile || ((fid, maxB) => this.downloadTelegramFile(fid, maxB));

    // 1. Inline button callbacks on reminder notifications
    if (update.callback_query) {
      const cb = update.callback_query;
      const chatId = cb.message?.chat?.id;
      const fromId = cb.from?.id;
      if (!this.isVerifiedOwner(chatId, fromId, deps.configOverrides)) {
        await answerCb({ callbackQueryId: cb.id, text: 'Chỉ chủ tài khoản mới được thao tác.', showAlert: true });
        return { handled: true, authorized: false, type: 'CALLBACK_REJECTED' };
      }

      const data = String(cb.data || '');
      if (data.startsWith('cb:done:')) {
        const taskId = data.slice('cb:done:'.length).trim();
        await TaskEngine.updateTask(taskId, { status: 'COMPLETED' }, 'owner_tri', 'telegram_callback').catch(() => null);
        await answerCb({ callbackQueryId: cb.id, text: '✅ Đã đánh dấu hoàn thành & đồng bộ Admin!' });
        await sendMsg({
          chatId,
          textHtml: `✅ <b>Đã hoàn thành công việc</b> (Mã: <code>${escapeTelegramHtml(taskId)}</code>) — đã cập nhật lên Admin Web.`
        });
        return { handled: true, authorized: true, action: 'TASK_COMPLETED', taskId };
      }

      if (data.startsWith('cb:snooze15:')) {
        const reminderId = data.slice('cb:snooze15:'.length).trim();
        const nextIso = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        await ReminderEngine.rescheduleReminder({
          reminderId,
          newRemindAt: nextIso,
          ownerId: 'owner_tri',
          ipAddress: 'telegram_callback'
        }).catch(() => null);
        await answerCb({ callbackQueryId: cb.id, text: '⏰ Đã hoãn lịch nhắc thêm 15 phút!' });
        await sendMsg({
          chatId,
          textHtml: `⏰ <b>Đã dời lịch nhắc thêm 15 phút</b> -> sẽ báo lại lúc <code>${escapeTelegramHtml(formatVietnamDateTime(nextIso))}</code>.`
        });
        return { handled: true, authorized: true, action: 'REMINDER_SNOOZED_15M', reminderId };
      }

      if (data === 'cb:listtaught') {
        await answerCb({ callbackQueryId: cb.id, text: '📚 Đang mở danh sách đã dạy...' });
        const listRes = await DailyBrainDigestService.buildTaughtListTelegramHtml({ orgId: 'org_default', limit: 8 });
        await sendMsg({
          chatId,
          textHtml: listRes.textHtml,
          replyMarkup: listRes.inlineKeyboard?.length ? { inline_keyboard: listRes.inlineKeyboard } : undefined
        });
        return { handled: true, authorized: true, action: 'TAUGHT_LIST_SHOWN' };
      }

      if (data.startsWith('cb:delteach:')) {
        const parts = data.slice('cb:delteach:'.length).split(':');
        const typeCode = parts[0];
        const targetId = parts.slice(1).join(':').trim();
        const itemType = typeCode === 'F' ? 'FAQ' : 'RULE';
        const delRes = await DailyBrainDigestService.deleteOwnerTaughtItem({
          itemType,
          itemId: targetId,
          orgId: 'org_default'
        });
        if (!delRes.success) {
          await answerCb({ callbackQueryId: cb.id, text: delRes.error || 'Không xóa được.', showAlert: true });
          return { handled: true, authorized: true, action: 'DELETE_TAUGHT_FAILED', error: delRes.error };
        }
        await answerCb({ callbackQueryId: cb.id, text: '🗑️ Đã xóa bài dạy khỏi bộ nhớ AI!' });
        await sendMsg({
          chatId,
          textHtml:
            `🗑️ <b>ĐÃ XÓA BÀI HỌC KHỎI NÃO AI!</b>\n\n` +
            `🏷️ <b>Chủ đề:</b> <code>${escapeTelegramHtml(delRes.deletedItem?.topic || targetId)}</code>\n` +
            `<i>Từ giờ chatbot trên Web sẽ không dùng nội dung cũ này nữa. Anh có thể dạy lại câu chuẩn mới bất kỳ lúc nào ạ!</i>`
        });
        return { handled: true, authorized: true, action: 'TAUGHT_ITEM_DELETED', itemId: targetId, itemType };
      }

      await answerCb({ callbackQueryId: cb.id, text: 'Đã ghi nhận.' });
      return { handled: true, authorized: true, action: 'CALLBACK_NOOP' };
    }

    // 2. Incoming message (text, voice/audio, photo, or document)
    const msg = update.message;
    if (!msg || !msg.chat) {
      return { ignored: true, reason: 'UNSUPPORTED_MESSAGE_TYPE' };
    }

    const chatId = msg.chat.id;
    const fromId = msg.from?.id || chatId;
    const isOwner = this.isVerifiedOwner(chatId, fromId, deps.configOverrides);
    const hasMedia = Boolean(msg.voice || msg.audio || (Array.isArray(msg.photo) && msg.photo.length) || msg.document);
    const text = typeof msg.text === 'string' ? msg.text.trim() : '';

    if (!text && !hasMedia) {
      return { ignored: true, reason: 'EMPTY_MESSAGE' };
    }

    // Non-owner guard: never allow slash commands, owner media tools, or private owner data
    if (!isOwner) {
      if (!text || text.startsWith('/')) {
        await sendMsg({
          chatId,
          textHtml:
            '🤖 Xin chào! Đây là trợ lý riêng của <b>Anh Quang Nhựt Trí</b>.\n' +
            'Nếu anh/chị cần tư vấn mua máy đếm tiền, thiết bị ngân hàng hoặc giải pháp <b>TRÍ AI</b>, vui lòng truy cập ' +
            '<a href="https://quangnhuttri.com">quangnhuttri.com</a> hoặc gọi Hotline/Zalo <b>0982 441 446</b> ạ.'
        });
        return { handled: true, authorized: false, action: 'PUBLIC_COMMAND_BLOCKED' };
      }

      await sendTyping({ chatId, action: 'typing' });
      const brain = deps.centralBrain || await getCentralBrainLazy();
      const publicRes = await brain.processChat({
        message: text,
        conversationId: `tg_public_${chatId}`,
        userContext: { isOwner: false, role: 'CUSTOMER', userId: `tg_cust_${fromId}`, orgId: 'org_default' },
        channel: 'TELEGRAM'
      });
      await sendMsg({
        chatId,
        textHtml: formatMarkdownToTelegramHtml(publicRes?.reply || 'Dạ anh/chị cần tư vấn mẫu máy nào ạ?')
      });
      return { handled: true, authorized: false, action: 'PUBLIC_CUSTOMER_CHAT' };
    }

    // Verified Owner (Anh Trí) multimodal & 2-way flow
    await sendTyping({ chatId, action: 'typing' });
    const replyTextContext = String(msg.reply_to_message?.text || '');
    const isReplyToDigest = /BÁO CÁO CA KHÓ|CA KHÓ CẦN SẾP DẠY/i.test(replyTextContext);

    if (msg.voice || msg.audio) {
      const result = await this._handleOwnerVoice({ msg, chatId, isReplyToDigest, sendMsg, sendDoc, downloadFile, deps });
      return { handled: true, authorized: true, ...result };
    }

    if ((Array.isArray(msg.photo) && msg.photo.length) || msg.document) {
      const result = await this._handleOwnerMediaAttachment({ msg, chatId, sendMsg, sendDoc, downloadFile, deps });
      return { handled: true, authorized: true, ...result };
    }

    const result = await this._handleOwnerText({ text, chatId, isReplyToDigest, sendMsg, sendDoc, deps });
    return { handled: true, authorized: true, ...result };
  }

  static async downloadTelegramFile(fileId, maxBytes = 10 * 1024 * 1024, botToken = undefined) {
    const cfg = resolveTelegramConfig({ botToken });
    if (!cfg.botToken || !fileId) throw new Error('Thiếu Bot Token hoặc File ID.');
    const metaRes = await fetch(`https://api.telegram.org/bot${cfg.botToken}/getFile?file_id=${encodeURIComponent(fileId)}`, {
      signal: AbortSignal.timeout(10000)
    });
    const meta = await metaRes.json();
    if (!meta?.ok || !meta?.result?.file_path) {
      throw new Error(meta?.description || 'Không lấy được thông tin file từ Telegram.');
    }
    if (meta.result.file_size && meta.result.file_size > maxBytes) {
      throw new Error(`File vượt quá giới hạn ${Math.round(maxBytes / (1024 * 1024))}MB.`);
    }
    const fileRes = await fetch(`https://api.telegram.org/file/bot${cfg.botToken}/${meta.result.file_path}`, {
      signal: AbortSignal.timeout(15000)
    });
    if (!fileRes.ok) throw new Error(`HTTP ${fileRes.status} khi tải file Telegram.`);
    const arrBuf = await fileRes.arrayBuffer();
    const buffer = Buffer.from(arrBuf);
    if (buffer.length > maxBytes) {
      throw new Error(`File vượt quá giới hạn ${Math.round(maxBytes / (1024 * 1024))}MB.`);
    }
    return { buffer, filePath: meta.result.file_path };
  }

  static async _handleOwnerVoice({ msg, chatId, isReplyToDigest, sendMsg, sendDoc, downloadFile, deps }) {
    try {
      const voiceObj = msg.voice || msg.audio;
      const mimeRaw = String(voiceObj.mime_type || 'audio/ogg').toLowerCase();
      const mimeType = mimeRaw.includes('ogg') || mimeRaw.includes('opus')
        ? 'audio/ogg'
        : (mimeRaw.includes('mpeg') || mimeRaw.includes('mp3') ? 'audio/mp3' : (mimeRaw.includes('mp4') || mimeRaw.includes('m4a') ? 'audio/mp4' : 'audio/ogg'));

      const { buffer } = await downloadFile(voiceObj.file_id, 8 * 1024 * 1024);
      const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

      const sensory = deps.inspectAudio
        ? await deps.inspectAudio({ dataUrl, conversationId: `tg_owner_${chatId}` })
        : await G15SensoryEngine.inspectAudioWithGemini({ orgId: 'org_default', conversationId: `tg_owner_${chatId}`, dataUrl });

      const transcript = String(sensory?.transcript || '').trim();
      if (!transcript) {
        await sendMsg({
          chatId,
          textHtml: '🎙️ Em đã nhận được ghi âm nhưng âm thanh hơi nhỏ/nhiễu nên chưa chép ra chữ được ạ. Anh thử nói rõ hơn hoặc nhắn chữ giúp em nhé!'
        });
        return { action: 'VOICE_EMPTY_TRANSCRIPT' };
      }

      const mgmtHandled = await this._tryHandleTaughtManagementCommand({
        text: transcript,
        chatId,
        sendMsg,
        sourceLabel: 'Anh Trí (Telegram Voice)'
      });
      if (mgmtHandled) {
        return { ...mgmtHandled, voiceTranscript: transcript };
      }

      if (DailyBrainDigestService.isTeachingCommand(transcript, isReplyToDigest)) {
        const teachRes = await DailyBrainDigestService.teachFromOwnerInput({
          text: transcript,
          orgId: 'org_default',
          sourceLabel: 'Anh Trí (Telegram Voice)',
          isReplyToDigest
        });
        await sendMsg({
          chatId,
          textHtml: this._formatTeachResultHtml(teachRes, transcript),
          replyMarkup: this._buildTeachReplyMarkup(teachRes)
        });
        return { action: 'VOICE_BRAIN_TAUGHT', transcript, teachResult: teachRes };
      }

      await sendMsg({
        chatId,
        textHtml: `🎙️ <i>Em nghe được anh nói:</i> "<code>${escapeTelegramHtml(transcript)}</code>"`
      });
      const textResult = await this._handleOwnerText({ text: transcript, chatId, isReplyToDigest, sendMsg, sendDoc, deps });
      return { ...textResult, voiceTranscript: transcript };
    } catch (err) {
      await sendMsg({
        chatId,
        textHtml: `⚠️ Lỗi xử lý ghi âm Telegram: <code>${escapeTelegramHtml(err.message)}</code>`
      });
      return { action: 'VOICE_ERROR', error: err.message };
    }
  }

  static async _handleOwnerMediaAttachment({ msg, chatId, sendMsg, downloadFile, deps }) {
    try {
      const caption = String(msg.caption || '').trim();
      let fileId = null;
      let fileName = 'telegram_upload.jpg';
      let mimeType = 'image/jpeg';
      let attType = 'image';

      if (Array.isArray(msg.photo) && msg.photo.length > 0) {
        const largest = msg.photo[msg.photo.length - 1];
        fileId = largest.file_id;
        fileName = `tg_photo_${Date.now()}.jpg`;
        mimeType = 'image/jpeg';
        attType = 'image';
      } else if (msg.document) {
        fileId = msg.document.file_id;
        fileName = msg.document.file_name || 'document';
        mimeType = String(msg.document.mime_type || '').toLowerCase();
        if (mimeType === 'application/pdf' || /\.pdf$/i.test(fileName)) {
          attType = 'pdf';
          mimeType = 'application/pdf';
        } else if (mimeType.startsWith('image/')) {
          attType = 'image';
        } else {
          await sendMsg({
            chatId,
            textHtml: `⚠️ Hiện em hỗ trợ đọc trực tiếp <b>Ảnh chụp</b>, <b>File PDF</b> và <b>Tin nhắn thoại</b> trên Telegram (file <code>${escapeTelegramHtml(fileName)}</code> chưa hỗ trợ).`
          });
          return { action: 'UNSUPPORTED_DOC_MIME' };
        }
      }

      const { buffer } = await downloadFile(fileId, 10 * 1024 * 1024);
      const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

      const brain = deps.centralBrain || await getCentralBrainLazy();
      const res = await brain.processChat({
        message: caption || (attType === 'pdf' ? 'Phân tích giúp anh file PDF này' : 'Nhận diện thiết bị/ảnh này và đối chiếu kho giúp anh'),
        conversationId: `tg_owner_${chatId}`,
        userContext: { isOwner: true, role: 'OWNER', userId: 'owner_tri', orgId: 'org_default' },
        attachment: { type: attType, fileName, dataUrl },
        channel: 'TELEGRAM'
      });

      let extraOwnerStock = '';
      if (res?.recommendedProduct?.id) {
        const prodRow = await db.get('SELECT name, price, cost_price, stock_qty FROM products WHERE id = ?', [res.recommendedProduct.id]).catch(() => null);
        if (prodRow) {
          const price = Number(prodRow.price || 0);
          const cost = Number(prodRow.cost_price || 0);
          const stock = prodRow.stock_qty != null ? prodRow.stock_qty : 'Chưa nhập';
          const marginLine = cost > 0 && price > 0
            ? `Giá vốn: <b>${cost.toLocaleString('vi-VN')} đ</b> · Lãi: <b>${(price - cost).toLocaleString('vi-VN')} đ (${(((price - cost) / price) * 100).toFixed(1)}%)</b>`
            : 'Chưa nhập giá vốn';
          extraOwnerStock = `\n\n🔐 <b>Thông số nội bộ Sếp Trí:</b>\n• Tồn kho: <b>${escapeTelegramHtml(stock)}</b>\n• ${marginLine}`;
        }
      }

      await sendMsg({
        chatId,
        textHtml: formatMarkdownToTelegramHtml(res?.reply || 'Em đã xem xong tài liệu ạ.') + extraOwnerStock
      });

      return {
        action: attType === 'pdf' ? 'OWNER_PDF_INSPECTED' : 'OWNER_PHOTO_INSPECTED',
        matchedProduct: res?.recommendedProduct?.name || null
      };
    } catch (err) {
      await sendMsg({
        chatId,
        textHtml: `⚠️ Không đọc được file/ảnh Telegram: <code>${escapeTelegramHtml(err.message)}</code>`
      });
      return { action: 'MEDIA_ERROR', error: err.message };
    }
  }

  static _buildTeachReplyMarkup(teachRes) {
    if (!teachRes?.success) return undefined;
    const isFaq = teachRes.mode === 'GAP_RESOLVED_AND_APPROVED';
    const targetId = isFaq ? teachRes.entryId : teachRes.procedureId;
    if (!targetId) return undefined;
    const cbData = `cb:delteach:${isFaq ? 'F' : 'R'}:${targetId}`;
    if (cbData.length > 64) return undefined;
    return {
      inline_keyboard: [[
        { text: '🗑️ Xóa nhầm bài vừa dạy', callback_data: cbData },
        { text: '📚 DS đã dạy', callback_data: 'cb:listtaught' }
      ]]
    };
  }

  static async _tryHandleTaughtManagementCommand({ text, chatId, sendMsg, sourceLabel = 'Anh Trí (Telegram)' }) {
    const clean = String(text || '').trim();
    const lower = clean.toLowerCase();

    // 1. List recently taught rules & resolved FAQs
    if (
      lower === '/dsday' || lower.startsWith('/dsday ') ||
      lower === '/luat' || lower.startsWith('/luat ') ||
      lower === '/dshoc' ||
      /^(?:xem\s+)?(?:danh\s+sách|ds)\s+(?:đã\s+dạy|kiến\s+thức|luật|quy\s+tắc)|^anh\s+vừa\s+dạy\s+(?:những\s+)?gì/i.test(clean)
    ) {
      const listRes = await DailyBrainDigestService.buildTaughtListTelegramHtml({ orgId: 'org_default', limit: 8 });
      await sendMsg({
        chatId,
        textHtml: listRes.textHtml,
        replyMarkup: listRes.inlineKeyboard?.length ? { inline_keyboard: listRes.inlineKeyboard } : undefined
      });
      return { action: 'TAUGHT_LIST_SHOWN' };
    }

    // 2. Delete taught item by index: "/xoaluat Số 1", "/xoaluat 1", "/xoa 1", or Voice "xóa luật số 1"
    const delMatch = clean.match(/^(?:\/(?:xoaluat|xoaloi|xoa|quen)\s*(?:(?:số|so|mục|muc|bài|bai|luật|luat)\s*)?(\d*)|(?:xóa|xoa|quên|quen|hủy|huy)\s+(?:nhầm\s+)?(?:luật|luat|bài|bai|quy\s+tắc|quy\s+tac|câu|cau)\s*(?:(?:số|so|mục|muc)\s*)?(\d+))\s*$/i);
    if (delMatch) {
      const numStr = delMatch[1] || delMatch[2] || '';
      if (!numStr) {
        const listRes = await DailyBrainDigestService.buildTaughtListTelegramHtml({ orgId: 'org_default', limit: 8 });
        await sendMsg({
          chatId,
          textHtml: `Anh chọn số thứ tự cần xóa (ví dụ <code>/xoaluat Số 1</code>) hoặc bấm nút xóa bên dưới:\n\n${listRes.textHtml}`,
          replyMarkup: listRes.inlineKeyboard?.length ? { inline_keyboard: listRes.inlineKeyboard } : undefined
        });
        return { action: 'TAUGHT_LIST_FOR_DELETE' };
      }

      const targetIndex = parseInt(numStr, 10);
      const delRes = await DailyBrainDigestService.deleteOwnerTaughtItem({ targetIndex, orgId: 'org_default' });
      if (!delRes.success) {
        await sendMsg({ chatId, textHtml: `⚠️ ${escapeTelegramHtml(delRes.error)}` });
        return { action: 'TAUGHT_DELETE_FAILED', targetIndex };
      }

      await sendMsg({
        chatId,
        textHtml:
          `🗑️ <b>ĐÃ XÓA BÀI DẠY SỐ ${targetIndex} KHỎI NÃO AI!</b>\n\n` +
          `🏷️ <b>Chủ đề:</b> <code>${escapeTelegramHtml(delRes.deletedItem.topic)}</code>\n` +
          `❌ <b>Nội dung cũ đã gỡ:</b> <i>${escapeTelegramHtml(delRes.deletedItem.answer)}</i>\n\n` +
          `Từ giờ chatbot trên Web không còn dùng nội dung cũ này nữa ạ. Anh có thể nhắn <code>Dạy não: ...</code> để dạy lại câu chuẩn mới nhé!`
      });
      return { action: 'TAUGHT_ITEM_DELETED', targetIndex, deletedItem: delRes.deletedItem };
    }

    // 3. Edit taught item by index: "/sualuat Số 1: ..." or Voice "sửa luật số 1 là ..."
    const editMatch = clean.match(/^(?:\/(?:sualuat|sualoi|sua)\s*(?:(?:số|so|mục|muc|bài|bai|luật|luat)\s*)?(\d+)\s*[:.\-\s]\s*(.+)|(?:sửa|sua)\s+(?:lại\s+)?(?:luật|luat|bài|bai|câu\s+trả\s+lời|cau\s+tra\s+loi|quy\s+tắc|quy\s+tac|mục|muc)\s*(?:(?:số|so)\s*)?(\d+)\s*(?::|là|la|thành|thanh|-)\s*(.+))$/i);
    if (editMatch) {
      const targetIndex = parseInt(editMatch[1] || editMatch[3], 10);
      const newAnswer = String(editMatch[2] || editMatch[4] || '').trim();
      const updRes = await DailyBrainDigestService.updateOwnerTaughtItem({
        targetIndex,
        newAnswer,
        orgId: 'org_default',
        sourceLabel
      });
      if (!updRes.success) {
        await sendMsg({ chatId, textHtml: `⚠️ ${escapeTelegramHtml(updRes.error)}` });
        return { action: 'TAUGHT_UPDATE_FAILED', targetIndex };
      }

      await sendMsg({
        chatId,
        textHtml:
          `✏️ <b>ĐÃ CẬP NHẬT LẠI BÀI HỌC SỐ ${targetIndex}!</b>\n\n` +
          `🏷️ <b>Chủ đề:</b> <code>${escapeTelegramHtml(updRes.item.topic)}</code>\n` +
          `❌ <b>Cũ:</b> <i>${escapeTelegramHtml(updRes.oldAnswer)}</i>\n` +
          `✅ <b>Mới đang áp dụng:</b> ${escapeTelegramHtml(updRes.newAnswer)}\n\n` +
          `<i>Chatbot trên Web sẽ dùng ngay nội dung mới này ạ!</i>`
      });
      return { action: 'TAUGHT_ITEM_UPDATED', targetIndex, updatedItem: updRes.item };
    }

    return null;
  }

  static _formatTeachResultHtml(teachRes, voiceTranscript = null) {
    if (!teachRes?.success) {
      return `⚠️ ${escapeTelegramHtml(teachRes?.error || 'Chưa lưu được bài học mới.')}`;
    }
    const voiceHeader = voiceTranscript
      ? `🎙️ <i>Nghe anh nói:</i> "<code>${escapeTelegramHtml(voiceTranscript)}</code>"\n\n`
      : '';
    if (teachRes.mode === 'GAP_RESOLVED_AND_APPROVED') {
      return (
        `${voiceHeader}✅ <b>ĐÃ NẠP VÀO NÃO & KÍCH HOẠT NGAY CHO WEB!</b>\n\n` +
        `❓ <b>Ca khó vừa xử lý:</b> ${escapeTelegramHtml(teachRes.question)}\n` +
        `💡 <b>Câu trả lời chuẩn mới:</b> ${escapeTelegramHtml(teachRes.taughtRule)}\n` +
        `<i>(Khách trên website hỏi lại câu tương tự sẽ dùng ngay lời dạy này của anh!)</i>`
      );
    }
    return (
      `${voiceHeader}🧠 <b>ĐÃ CẤY KINH NGHIỆM BÁN HÀNG VÀO NÃO (G16)!</b>\n\n` +
      `🏷️ <b>Từ khóa kích hoạt:</b> <code>${escapeTelegramHtml(teachRes.question || 'chung')}</code>\n` +
      `📌 <b>Quy tắc áp dụng:</b> ${escapeTelegramHtml(teachRes.taughtRule)}`
    );
  }

  static async _handleOwnerText({ text, chatId, isReplyToDigest = false, sendMsg, sendDoc, deps }) {
    const lower = text.toLowerCase();

    if (lower === '/start' || lower === '/help') {
      await sendMsg({
        chatId,
        textHtml:
          '🧠 <b>TRÍ AI – ĐIỀU KHIỂN 2 CHIỀU & DẠY NÃO CHO ANH TRÍ</b>\n\n' +
          'Anh có thể <b>nhắn chữ</b>, <b>gửi ghi âm (Voice)</b> hoặc <b>gửi Ảnh / PDF</b> thẳng vào đây:\n' +
          '• <b>/cakho</b> — Xem các câu hỏi bị vấp / 👎 cần Sếp dạy (tự báo mỗi sáng 08:00)\n' +
          '• <b>/day Số 1: ...</b> hoặc <b>Dạy não: từ nay...</b> — Cấy kiến thức mới vào não ngay lập tức\n' +
          '• <b>/dsday</b> · <b>/sualuat Số 1: ...</b> · <b>/xoaluat Số 1</b> — Xem, sửa đè hoặc xóa bài lỡ dạy sai\n' +
          '• <b>/lich</b> — Xem lịch hẹn & việc cần làm (đồng bộ Admin)\n' +
          '• <b>/nhac 15 phút nữa gọi anh Nam</b> — Tạo lịch nhắc (lưu Admin & tới giờ tự ting-ting về Telegram)\n' +
          '• <b>/xong 1</b> — Đánh dấu xong việc số 1 trong danh sách\n' +
          '• <b>/baocao</b> — Báo cáo khách Lead, Báo giá & Tồn kho hôm nay\n' +
          '• <b>/baogia Silicon MC-2300</b> — Lập báo giá & gửi thẳng file <b>.pdf</b> về đây\n' +
          '• 🎙️ <b>Bấm micro nói</b> hoặc 📷 <b>chụp ảnh máy</b> gửi thẳng để hỏi tồn kho, giá vốn hoặc dạy não!'
      });
      return { action: 'HELP_SHOWN' };
    }

    if (lower === '/cakho' || lower === '/hoc' || lower.startsWith('/cakho ')) {
      const digestHtml = await DailyBrainDigestService.buildDifficultCasesTelegramHtml({ orgId: 'org_default', limit: 5 });
      await sendMsg({ chatId, textHtml: digestHtml });
      return { action: 'DIFFICULT_CASES_SHOWN' };
    }

    const mgmtHandled = await this._tryHandleTaughtManagementCommand({
      text,
      chatId,
      sendMsg,
      sourceLabel: 'Anh Trí (Telegram Chat)'
    });
    if (mgmtHandled) {
      return mgmtHandled;
    }

    if (DailyBrainDigestService.isTeachingCommand(text, isReplyToDigest)) {
      const teachRes = await DailyBrainDigestService.teachFromOwnerInput({
        text,
        orgId: 'org_default',
        sourceLabel: 'Anh Trí (Telegram Chat)',
        isReplyToDigest
      });
      await sendMsg({
        chatId,
        textHtml: this._formatTeachResultHtml(teachRes),
        replyMarkup: this._buildTeachReplyMarkup(teachRes)
      });
      return { action: 'TEXT_BRAIN_TAUGHT', teachResult: teachRes };
    }

    if (lower === '/lich' || lower.startsWith('/lich ')) {
      const tasks = await TaskEngine.getTasks({ ownerId: 'owner_tri', limit: 12 });
      const activeTasks = (tasks || []).filter((t) => ['PENDING', 'IN_PROGRESS', 'WAITING', 'OVERDUE'].includes(t.status));
      if (!activeTasks.length) {
        await sendMsg({
          chatId,
          textHtml: '📋 <b>Lịch & Việc cần làm trên Admin hiện đang trống ạ.</b>\nAnh có thể nhắn: <code>/nhac 9h sáng mai gọi khách A</code>'
        });
        return { action: 'AGENDA_EMPTY' };
      }

      const lines = activeTasks.map((t, i) => (
        `${i + 1}. <b>${escapeTelegramHtml(t.title)}</b>\n` +
        `   ⏰ <code>${escapeTelegramHtml(formatVietnamDateTime(t.due_at))}</code> · Trạng thái: <code>${escapeTelegramHtml(t.status)}</code>`
      ));
      await sendMsg({
        chatId,
        textHtml: `📋 <b>LỊCH HẸN & TO-DO LIST ADMIN (${activeTasks.length} mục):</b>\n\n${lines.join('\n\n')}\n\n💡 Gõ <code>/xong 1</code> để hoàn thành mục số 1.`
      });
      return { action: 'AGENDA_LISTED', count: activeTasks.length };
    }

    if (lower.startsWith('/xong')) {
      const arg = text.replace(/^\/xong\s*/i, '').trim();
      const tasks = await TaskEngine.getTasks({ ownerId: 'owner_tri', limit: 20 });
      const activeTasks = (tasks || []).filter((t) => ['PENDING', 'IN_PROGRESS', 'WAITING', 'OVERDUE'].includes(t.status));
      let target = null;
      if (/^\d+$/.test(arg)) {
        target = activeTasks[parseInt(arg, 10) - 1] || null;
      } else if (arg) {
        target = activeTasks.find((t) => t.task_id === arg || String(t.title).toLowerCase().includes(arg.toLowerCase()));
      }

      if (!target) {
        await sendMsg({
          chatId,
          textHtml: '⚠️ Không tìm thấy việc cần chốt. Anh gõ <code>/lich</code> để xem số thứ tự rồi bấm <code>/xong 1</code> nhé.'
        });
        return { action: 'COMPLETE_NOT_FOUND' };
      }

      await TaskEngine.updateTask(target.task_id, { status: 'COMPLETED' }, 'owner_tri', 'telegram_cmd');
      await sendMsg({
        chatId,
        textHtml: `✅ Đã hoàn thành: <b>${escapeTelegramHtml(target.title)}</b> (đã cập nhật Admin).`
      });
      return { action: 'TASK_COMPLETED_CMD', taskId: target.task_id };
    }

    if (lower === '/baocao' || lower.startsWith('/baocao ')) {
      const reportHtml = await this.buildOwnerDailyReportHtml();
      await sendMsg({ chatId, textHtml: reportHtml });
      return { action: 'REPORT_SENT' };
    }

    // Normalize /nhac and /baogia into natural Vietnamese for the Central Brain
    let brainMessage = text;
    if (lower.startsWith('/nhac ')) {
      const body = text.slice('/nhac '.length).trim();
      brainMessage = /nhắc|nhac|hẹn|hen/i.test(body) ? body : `nhắc anh ${body}`;
    } else if (lower.startsWith('/baogia ')) {
      const body = text.slice('/baogia '.length).trim();
      brainMessage = `tạo báo giá ${body}`;
    } else if (lower === '/nhac') {
      await sendMsg({ chatId, textHtml: 'Anh nhắn kèm nội dung & giờ, ví dụ: <code>/nhac 10 phút nữa gọi anh Hùng</code> hoặc <code>/nhac 9h sáng mai họp kiểm tra máy</code>' });
      return { action: 'NHAC_USAGE' };
    } else if (lower === '/baogia') {
      await sendMsg({ chatId, textHtml: 'Anh nhắn kèm tên máy hoặc mã SKU, ví dụ: <code>/baogia 2 máy Silicon MC-2300</code>' });
      return { action: 'BAOGIA_USAGE' };
    }

    const brain = deps.centralBrain || await getCentralBrainLazy();
    const res = await brain.processChat({
      message: brainMessage,
      conversationId: `tg_owner_${chatId}`,
      userContext: {
        isOwner: true,
        role: 'OWNER',
        userId: 'owner_tri',
        orgId: 'org_default'
      },
      channel: 'TELEGRAM'
    });

    const formattedReply = formatMarkdownToTelegramHtml(res?.reply || 'Dạ em đã xử lý xong cho anh ạ.');
    await sendMsg({ chatId, textHtml: formattedReply });

    const quoteCode = resolveQuoteCodeFromResponse(res);
    let pdfSent = false;
    if (quoteCode) {
      try {
        const pdfBuffer = await QuotationService.renderPdfBuffer(quoteCode);
        if (pdfBuffer) {
          await sendDoc({
            chatId,
            buffer: pdfBuffer,
            filename: `${quoteCode}.pdf`,
            caption: `📄 File PDF Báo giá chính thức <b>${escapeTelegramHtml(quoteCode)}</b>`
          });
          pdfSent = true;
        }
      } catch (pdfErr) {
        console.warn('[TELEGRAM PDF ATTACH ERROR]', pdfErr.message);
      }
    }

    return {
      action: res?.stage || 'BRAIN_REPLY_SENT',
      quoteCode: quoteCode || null,
      pdfSent
    };
  }

  /**
   * Build live daily business & CRM report in Telegram HTML (no simulated numbers).
   */
  static async buildOwnerDailyReportHtml() {
    const vnToday = new Intl.DateTimeFormat('en-CA', { timeZone: VN_TZ }).format(new Date());
    const [totalLeads, todayLeads, todayQuotes, lowStock, activeTasks, financialSnapshot] = await Promise.all([
      db.get('SELECT COUNT(*) as c FROM leads').catch(() => ({ c: 0 })),
      db.get("SELECT COUNT(*) as c FROM leads WHERE created_time LIKE ? OR updated_at LIKE ?", [`${vnToday}%`, `${vnToday}%`]).catch(() => ({ c: 0 })),
      db.get('SELECT COUNT(*) as c, COALESCE(SUM(final_amount), 0) as sum_vnd FROM quotations WHERE created_at >= ?', [`${vnToday}T00:00:00`]).catch(() => ({ c: 0, sum_vnd: 0 })),
      db.get('SELECT COUNT(*) as c FROM products WHERE stock_qty IS NOT NULL AND stock_qty <= 3').catch(() => ({ c: 0 })),
      db.get("SELECT COUNT(*) as c FROM owner_tasks WHERE owner_id = 'owner_tri' AND status IN ('PENDING', 'IN_PROGRESS', 'WAITING')").catch(() => ({ c: 0 })),
      G17G29FinancialCausalEngine.getExecutiveInsights({ orgId: 'org_default' }).catch(() => null)
    ]);

    const recentLeads = await db.all('SELECT customer_name, phone, product_name, lead_status FROM leads ORDER BY id DESC LIMIT 3').catch(() => []);
    const recentQuotes = await db.all('SELECT quote_code, customer_name, final_amount FROM quotations ORDER BY id DESC LIMIT 3').catch(() => []);

    const leadLines = recentLeads.length
      ? recentLeads.map((l) => `• <b>${escapeTelegramHtml(l.customer_name || 'Khách')}</b> (<code>${escapeTelegramHtml(l.phone || 'N/A')}</code>) — ${escapeTelegramHtml(l.product_name || 'Tư vấn')}`).join('\n')
      : '• <i>Chưa có Lead mới</i>';

    const quoteLines = recentQuotes.length
      ? recentQuotes.map((q) => `• <code>${escapeTelegramHtml(q.quote_code)}</code> — ${escapeTelegramHtml(q.customer_name || 'Khách')}: <b>${Number(q.final_amount || 0).toLocaleString('vi-VN')} đ</b>`).join('\n')
      : '• <i>Chưa có báo giá nào</i>';

    const finSum = financialSnapshot?.financialSummary;
    const avgMarginText = finSum
      ? `${finSum.estimatedAvgMarginPercent}% (${finSum.costConfiguredCount}/${finSum.productsCount} SKU đã nhập giá vốn)`
      : 'Chưa đủ dữ liệu giá vốn';

    return (
      `📊 <b>BÁO CÁO NHANH QUANG NHỰT TRÍ (${escapeTelegramHtml(vnToday)})</b>\n\n` +
      `👥 <b>Khách Lead:</b> Hôm nay <b>${todayLeads?.c || 0}</b> · Tổng hệ thống <b>${totalLeads?.c || 0}</b>\n` +
      `📄 <b>Báo giá hôm nay:</b> <b>${todayQuotes?.c || 0}</b> phiếu · Tổng <b>${Number(todayQuotes?.sum_vnd || 0).toLocaleString('vi-VN')} VNĐ</b>\n` +
      `💰 <b>Biên lợi nhuận TB (G29):</b> ${escapeTelegramHtml(avgMarginText)}\n` +
      `📦 <b>Mã tồn kho thấp (≤ 3):</b> <b>${lowStock?.c || 0}</b> sản phẩm\n` +
      `📋 <b>Việc Admin đang chờ:</b> <b>${activeTasks?.c || 0}</b> việc\n\n` +
      `<b>3 Lead gần nhất:</b>\n${leadLines}\n\n` +
      `<b>3 Báo giá gần nhất:</b>\n${quoteLines}`
    );
  }
}

export default TelegramBotService;
