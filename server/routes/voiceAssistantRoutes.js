/**
 * TRÍ AI VOICE ASSISTANT 1.0 – ADMIN-ONLY EXECUTIVE VOICE CONVERSATION ROUTES
 *
 * Strictly protected by `requireAdmin`:
 * - Only verified Admin / Owner (Anh Quang Nhựt Trí) can access these endpoints.
 * - Bridges Web Speech API & G15 Audio capture into CentralBrainService + Spoken TTS formatter.
 */

import express from 'express';
import { requireAdmin } from '../middleware/authMiddleware.js';
import CentralBrainService from '../services/centralBrainService.js';
import G15SensoryEngine from '../services/multimodal/g15SensoryEngine.js';
import { NeuralVoiceTelephonyEngine } from '../services/intelligence/neuralVoiceTelephonyEngine.js';

const router = express.Router();

// Enforce strict Admin authentication across every Voice Assistant 1.0 route
router.use(requireAdmin);

/**
 * Format Markdown / structured brain output into natural spoken Vietnamese for TTS.
 */
export function formatReplyForSpeech(rawReply = '') {
  if (!rawReply || typeof rawReply !== 'string') return '';

  const original = String(rawReply).trim();
  let spoken = original
    // Replace markdown links [text](url) with just spoken text
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]+\)/g, '$1')
    // Remove bare URLs & API paths
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\/api\/\S+/g, ' ')
    // Remove code blocks and inline code
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    // Convert formatted currency & common shorthand to natural Vietnamese speech
    .replace(/(\d[\d.]*)\s*(?:VNĐ|₫)/gi, '$1 đồng')
    .replace(/(\d+)\s*%/g, '$1 phần trăm')
    .replace(/\bSĐT\b/gi, 'số điện thoại')
    .replace(/\bVAT\b/gi, 'V A T')
    .replace(/\bTCO\b/gi, 'tổng chi phí sử dụng')
    // Strip markdown formatting chars and emojis
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/[*_~>|]/g, ' ')
    .replace(/^\s*[-•+]\s+/gm, '. ')
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}]/gu,
      ' '
    )
    // Turn line breaks into clean spoken sentence pauses
    .replace(/\n+/g, '. ')
    .replace(/\s*\.\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();

  // Keep spoken response comfortable to listen to while full details remain in chat screen
  const MAX_SPOKEN_LEN = 620;
  if (spoken.length > MAX_SPOKEN_LEN) {
    const slice = spoken.slice(0, MAX_SPOKEN_LEN);
    const lastStop = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
    const trimmed = lastStop > 180 ? slice.slice(0, lastStop + 1) : slice.trim();
    spoken = `${trimmed} Chi tiết đầy đủ em đã hiển thị trên màn hình để anh xem thêm rồi ạ.`;
  }

  return spoken;
}

/**
 * GET /api/voice-assistant/status
 * Confirms Admin privileges and returns Voice Assistant 1.0 status.
 */
router.get('/status', (req, res) => {
  res.json({
    success: true,
    version: 'Voice Assistant 1.0',
    adminOnly: true,
    adminUser: req.user?.username || 'Admin',
    role: req.user?.role || 'admin',
    orgId: req.orgId || 'org_default',
    capabilities: [
      'HANDS_FREE_VOICE_LOOP',
      'BARGE_IN_INTERRUPT',
      'VIETNAMESE_TTS_CLEANER',
      'G15_AUDIO_TRANSCRIPTION_FALLBACK',
      'CENTRAL_BRAIN_UNIFIED_MEMORY'
    ]
  });
});

/**
 * POST /api/voice-assistant/turn
 * Executes one live voice turn (STT fallback if needed -> CentralBrainService -> Spoken TTS output).
 */
router.post('/turn', async (req, res) => {
  const startedAt = Date.now();
  try {
    const {
      conversationId = null,
      transcript = '',
      audioDataUrl = null,
      selectedProduct = null,
      clientDevice = 'admin_voice_assistant'
    } = req.body || {};

    let finalTranscript = String(transcript || '').trim();
    let emotionTone = 'CALM';

    if (!finalTranscript && audioDataUrl) {
      const audioRes = await G15SensoryEngine.inspectAudioWithGemini({
        orgId: req.orgId || 'org_default',
        conversationId,
        dataUrl: audioDataUrl
      });
      if (!audioRes?.success || !audioRes?.transcript?.trim()) {
        return res.status(400).json({
          success: false,
          error: audioRes?.error || 'Chưa nghe rõ giọng nói của anh, anh nói lại giúp em nhé ạ.'
        });
      }
      finalTranscript = audioRes.transcript.trim();
      emotionTone = audioRes.emotionTone || 'CALM';
    }

    if (!finalTranscript) {
      return res.status(400).json({
        success: false,
        error: 'Thiếu nội dung lời nói (transcript hoặc audioDataUrl).'
      });
    }

    const brainRes = await CentralBrainService.processChat({
      conversationId,
      message: finalTranscript,
      selectedProduct,
      orgId: req.orgId || 'org_default',
      clientDevice,
      user: req.user
    });

    if (!brainRes || !brainRes.success) {
      return res.status(500).json({
        success: false,
        error: brainRes?.error || 'Bộ não TRÍ AI tạm thời không phản hồi được.'
      });
    }

    const frameMeta = NeuralVoiceTelephonyEngine.processAudioStreamFrame({
      sessionId: brainRes.conversationId || conversationId || 'admin_voice',
      textTranscript: finalTranscript,
      isUserSpeaking: false,
      aiCurrentlySpeaking: false
    });

    const spokenReply = formatReplyForSpeech(brainRes.reply || '');
    return res.json({
      success: true,
      version: 'Voice Assistant 1.0',
      conversationId: brainRes.conversationId || conversationId,
      messageId: brainRes.messageId || null,
      transcript: finalTranscript,
      emotionTone: emotionTone !== 'CALM' ? emotionTone : (frameMeta?.detectedEmotion || 'CALM'),
      reply: brainRes.reply || '',
      spokenReply,
      stage: brainRes.stage || 'GENERAL',
      cognitiveTier: brainRes.cognitiveTier || 'SYSTEM1_FAST',
      recommendedProduct: brainRes.recommendedProduct || null,
      recommendedField: brainRes.recommendedField || null,
      revealCatalog: Boolean(brainRes.revealCatalog),
      toolsUsed: brainRes.toolsUsed || [],
      latencyMs: Date.now() - startedAt
    });
  } catch (err) {
    console.error('[VOICE ASSISTANT 1.0 ERROR]', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
