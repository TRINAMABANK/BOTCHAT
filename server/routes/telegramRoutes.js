/**
 * TELEGRAM 2-WAY WEBHOOK & ADMIN CONTROL ROUTES
 *
 * - POST /api/telegram/webhook       (Verified by X-Telegram-Bot-Api-Secret-Token)
 * - GET  /api/telegram/status        (requireAdmin)
 * - POST /api/telegram/setup-webhook (requireAdmin)
 */

import express from 'express';
import { requireAdmin } from '../middleware/authMiddleware.js';
import {
  TelegramBotService,
  resolveTelegramConfig,
  verifyWebhookSecret
} from '../services/telegram/telegramBotService.js';

const router = express.Router();

router.post('/webhook', (req, res) => {
  const cfg = resolveTelegramConfig();
  const headerToken = req.get('x-telegram-bot-api-secret-token') || '';

  if (!cfg.botToken || !verifyWebhookSecret(headerToken, cfg.webhookSecret)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized Telegram webhook secret' });
  }

  // Acknowledge fast to prevent Telegram timeout retries; process update in background
  res.json({ ok: true });

  TelegramBotService.handleIncomingUpdate(req.body).catch((err) => {
    console.error('[TELEGRAM WEBHOOK PROCESSING ERROR]', err.message);
  });
});

router.get('/status', requireAdmin, async (_req, res) => {
  try {
    const cfg = resolveTelegramConfig();
    const webhookInfo = cfg.botToken ? await TelegramBotService.getWebhookInfo() : null;
    res.json({
      success: true,
      configured: cfg.isConfigured,
      ownerChatConfigured: Boolean(cfg.ownerChatId),
      webhookUrl: webhookInfo?.result?.url || '',
      pendingUpdateCount: webhookInfo?.result?.pending_update_count || 0,
      lastErrorMessage: webhookInfo?.result?.last_error_message || null
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/setup-webhook', requireAdmin, async (req, res) => {
  try {
    const baseUrl = String(req.body?.url || process.env.PUBLIC_BASE_URL || 'https://quangnhuttri.com').replace(/\/+$/, '');
    const targetUrl = baseUrl.endsWith('/api/telegram/webhook')
      ? baseUrl
      : `${baseUrl}/api/telegram/webhook`;
    const result = await TelegramBotService.setWebhook({ url: targetUrl });
    res.json({ success: true, webhookUrl: targetUrl, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
