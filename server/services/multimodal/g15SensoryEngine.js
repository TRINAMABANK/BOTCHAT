/**
 * TRÍ AI G15 – REAL MULTIMODAL SENSORY CORE (GEMINI VISION + AUDIO)
 *
 * Capabilities:
 * 1. Real Pixel-Level Image Inspection via Gemini Vision (`inline_data`):
 *    - Recognizes money counter / office hardware models, error codes (E-01..E-05), invoices, or receipts.
 *    - Matches detected model/keyword directly against real SQLite `products` catalog.
 *    - Safe offline/no-key heuristic fallback via VisionIntelligenceEngine (no hallucinated model names).
 * 2. Real Voice / Audio Sensory Inspection via Gemini Audio (`inline_data`):
 *    - Transcribes Vietnamese speech and detects emotional/urgency tone (`URGENT`, `PRICE_SENSITIVE`, `TECHNICAL`, `CALM`).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import db from '../../db.js';
import { callGemini } from '../../geminiService.js';
import { VisionIntelligenceEngine } from './visionIntelligenceEngine.js';
import { isSafePublicUrl } from '../../utils/ssrfProtection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPPORTED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);
const SUPPORTED_AUDIO_MIMES = new Set(['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/aac']);

export class G15SensoryEngine {
  /**
   * Parse dataUrl (`data:mime;base64,...`) safely
   */
  static parseDataUrl(dataUrl = '') {
    if (!dataUrl || typeof dataUrl !== 'string') return null;
    const match = dataUrl.match(/^data:([a-zA-Z0-9.+/-]+)(?:;[^,;]+)*;base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return null;
    const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const base64Data = match[2];
    const byteSize = Buffer.byteLength(base64Data, 'base64');
    return { mimeType, base64Data, byteSize };
  }

  /**
   * Persist validated chat image under `uploads/sensory` so history stays inspectable
   */
  static saveSensoryMedia(parsed, fileName = 'sensory', maxBytes = 5 * 1024 * 1024) {
    if (!parsed || parsed.byteSize > maxBytes) return null;
    try {
      const extMap = {
        'image/png': 'png',
        'image/jpeg': 'jpg',
        'image/webp': 'webp',
        'image/gif': 'gif',
        'audio/webm': 'webm',
        'audio/mp3': 'mp3',
        'audio/mpeg': 'mp3',
        'audio/wav': 'wav',
        'audio/ogg': 'ogg'
      };
      const ext = extMap[parsed.mimeType] || 'bin';
      const dir = path.resolve(__dirname, '../../../public/uploads/sensory');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const safeName = String(fileName || 'media').replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32) || 'media';
      const finalFile = `${Date.now()}_${randomUUID().slice(0, 6)}_${safeName}.${ext}`;
      fs.writeFileSync(path.join(dir, finalFile), Buffer.from(parsed.base64Data, 'base64'));
      return `/uploads/sensory/${finalFile}`;
    } catch {
      return null;
    }
  }

  /**
   * Inspect an uploaded image with Gemini Vision + SQLite catalog lookup
   */
  static async inspectImageWithGemini({
    orgId = 'org_default',
    conversationId = null,
    dataUrl = null,
    imageUrl = null,
    fileName = 'photo.jpg',
    userPrompt = '',
    ocrText = ''
  } = {}) {
    let inlineMime = null;
    let inlineBase64 = null;
    let savedMediaUrl = imageUrl || null;

    if (dataUrl) {
      const parsed = this.parseDataUrl(dataUrl);
      if (!parsed || !SUPPORTED_IMAGE_MIMES.has(parsed.mimeType)) {
        return { success: false, error: 'Định dạng ảnh không hợp lệ (hỗ trợ PNG, JPG, WEBP, GIF).' };
      }
      if (parsed.byteSize > 5 * 1024 * 1024) {
        return { success: false, error: 'Ảnh vượt quá giới hạn 5MB.' };
      }
      inlineMime = parsed.mimeType;
      inlineBase64 = parsed.base64Data;
      savedMediaUrl = this.saveSensoryMedia(parsed, fileName) || savedMediaUrl;
    } else if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
      const safety = await isSafePublicUrl(imageUrl);
      if (!safety?.safe) {
        return { success: false, blocked: true, error: `URL ảnh bị chặn bởi SSRF Guard: ${safety?.reason || 'Không an toàn'}` };
      }
      try {
        const resp = await fetch(imageUrl, { signal: AbortSignal.timeout(6000) });
        if (resp.ok) {
          const ct = (resp.headers.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
          if (SUPPORTED_IMAGE_MIMES.has(ct)) {
            const buf = Buffer.from(await resp.arrayBuffer());
            if (buf.length <= 5 * 1024 * 1024) {
              inlineMime = ct;
              inlineBase64 = buf.toString('base64');
            }
          }
        }
      } catch {}
    }

    let analysis = null;
    let usedRealVision = false;

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (inlineMime && inlineBase64 && apiKey && !apiKey.includes('your_') && apiKey.trim().length >= 8) {
      try {
        const visionPrompt = `Bạn là chuyên gia kỹ thuật & bán hàng của TRÍ AI (Sáng lập: Anh Quang Nhựt Trí - 0982441446 - chuyên máy đếm tiền, thiết bị ngân hàng, máy văn phòng, két sắt, laptop).
Hãy quan sát thật kỹ hình ảnh khách vừa gửi và yêu cầu kèm theo: "${userPrompt || 'Nhờ AI kiểm tra giúp hình ảnh này'}".

NGUYÊN TẮC TUYỆT ĐỐI:
- Chỉ đọc đúng chữ, model, mã lỗi (ví dụ E-01, E-02...), hoặc số liệu thực sự nhìn thấy trong ảnh; KHÔNG bịa model hoặc giá tiền nếu ảnh mờ/không ghi rõ.
- Trả về JSON duy nhất:
{
  "category": "MONEY_COUNTER | OFFICE_DEVICE | HARDWARE_ERROR | INVOICE_DOCUMENT | GENERAL_OBJECT",
  "detectedModel": "Tên model nhìn thấy rõ trong ảnh hoặc null",
  "hardwareErrorCode": "Mã lỗi trên màn hình nếu có hoặc null",
  "summary": "Mô tả ngắn gọn những gì nhìn thấy trong ảnh",
  "recommendedProductQuery": "Từ khóa ngắn (1-3 từ, vd Xinda, Modul, Brother) để tra kho sản phẩm nếu liên quan, hoặc null",
  "replyText": "Câu trả lời tiếng Việt lịch sự, chuyên nghiệp xưng em - anh/chị, chẩn đoán hoặc tư vấn thực tế từ hình ảnh; nếu cần hỗ trợ kỹ thuật/báo giá tận nơi mời liên hệ Hotline 0982441446 (Anh Trí)",
  "confidence": 0.9
}`;

        const rawJson = await callGemini(
          [
            {
              role: 'user',
              parts: [
                { text: visionPrompt },
                { inline_data: { mime_type: inlineMime, data: inlineBase64 } }
              ]
            }
          ],
          { apiKey, temperature: 0.2, maxOutputTokens: 900, jsonMode: true, timeoutMs: 15000 }
        );

        if (rawJson) {
          const clean = rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          analysis = JSON.parse(clean);
          usedRealVision = true;
        }
      } catch {
        // Fallback cleanly to deterministic heuristic inspection below
      }
    }

    if (!analysis) {
      const legacy = new VisionIntelligenceEngine();
      const heuristic = await legacy.inspectImage({ fileName, url: savedMediaUrl, ocrText: `${userPrompt} ${ocrText}`.trim() });
      analysis = {
        category: heuristic.detectedType || 'GENERAL_IMAGE',
        detectedModel: null,
        hardwareErrorCode: null,
        summary: `Đã tiếp nhận hình ảnh (${fileName}). Chưa đọc được chữ/model trực tiếp khi thiếu Gemini Vision key hoặc ảnh chưa kèm văn bản.`,
        recommendedProductQuery: /(xinda|modul|xiudun|glory|oudis|brother|canon|thinkpad|dell)/i.exec(`${fileName} ${userPrompt} ${ocrText}`)?.[1] || null,
        replyText: `Dạ em đã nhận được hình ảnh **${fileName}** của anh/chị rồi ạ! ${userPrompt ? `Về yêu cầu *"${userPrompt}"*, ` : ''}anh/chị có thể cho em biết thêm tên model in trên tem máy hoặc hiện tượng máy đang gặp để em tra đúng thông số kho & hướng dẫn xử lý chuẩn xác nhất, hoặc gọi trực tiếp Hotline **0982441446 (Anh Trí)** để kỹ thuật viên kiểm tra ngay nhé ạ.`,
        confidence: Number(heuristic.confidence || 0.72)
      };
    }

    // Match detected product/keyword against SQLite catalog
    let matchedProduct = null;
    const searchKey = analysis.detectedModel || analysis.recommendedProductQuery;
    if (searchKey && String(searchKey).trim().length >= 2) {
      try {
        const rows = await db.all(
          'SELECT * FROM products WHERE is_active = 1 AND (LOWER(name) LIKE ? OR LOWER(field) LIKE ?) LIMIT 3',
          [`%${String(searchKey).trim().toLowerCase()}%`, `%${String(searchKey).trim().toLowerCase()}%`]
        );
        if (rows && rows.length > 0) matchedProduct = rows[0];
      } catch {}
    }

    const sensoryId = `vis_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    await db.run(
      `INSERT INTO g15_sensory_events (sensory_id, org_id, conversation_id, modality, media_url, detected_category, detected_model, detected_error_code, confidence_score, analysis_json, created_at)
       VALUES (?, ?, ?, 'VISION', ?, ?, ?, ?, ?, ?, ?)`,
      [
        sensoryId,
        orgId,
        conversationId,
        savedMediaUrl,
        analysis.category || 'GENERAL_IMAGE',
        analysis.detectedModel || null,
        analysis.hardwareErrorCode || null,
        Number(analysis.confidence || 0.85),
        JSON.stringify({ ...analysis, usedRealVision, matchedProductId: matchedProduct?.id || null }),
        nowIso
      ]
    ).catch(() => {});

    let finalReply = analysis.replyText || analysis.summary;
    if (matchedProduct && !finalReply.includes(matchedProduct.name)) {
      const priceLabel = matchedProduct.price > 0 ? `${Number(matchedProduct.price).toLocaleString('vi-VN')} ₫` : 'Liên hệ báo giá';
      finalReply += `\n\n📌 **Sản phẩm khớp trong kho của shop:** **${matchedProduct.name}** (${priceLabel}).`;
    }

    return {
      success: true,
      sensoryId,
      modality: 'VISION',
      usedRealVision,
      mediaUrl: savedMediaUrl,
      category: analysis.category,
      detectedModel: analysis.detectedModel || null,
      hardwareErrorCode: analysis.hardwareErrorCode || null,
      matchedProduct,
      revealCatalog: Boolean(matchedProduct),
      recommendedProduct: matchedProduct,
      confidence: Number(analysis.confidence || 0.85),
      replyText: finalReply,
      analysis
    };
  }

  /**
   * Inspect Audio/Voice clip or transcript with Gemini Audio + Affective Tone Detection
   */
  static async inspectAudioWithGemini({
    orgId = 'org_default',
    conversationId = null,
    dataUrl = null,
    transcript = ''
  } = {}) {
    let parsedAudio = null;
    if (dataUrl) {
      parsedAudio = this.parseDataUrl(dataUrl);
      if (!parsedAudio || !SUPPORTED_AUDIO_MIMES.has(parsedAudio.mimeType)) {
        return { success: false, error: 'Định dạng âm thanh không hợp lệ.' };
      }
      if (parsedAudio.byteSize > 8 * 1024 * 1024) {
        return { success: false, error: 'File âm thanh vượt quá 8MB.' };
      }
    }

    let finalTranscript = String(transcript || '').trim();
    let emotionTone = 'CALM';
    let usedRealAudio = false;

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (parsedAudio && apiKey && !apiKey.includes('your_') && apiKey.trim().length >= 8) {
      try {
        const audioPrompt = `Hãy nghe đoạn âm thanh tiếng Việt này, chép chính xác nội dung khách nói và nhận diện sắc thái giọng điệu (URGENT | PRICE_SENSITIVE | TECHNICAL | CALM).
Trả về JSON duy nhất: { "transcript": "...", "emotionTone": "CALM", "confidence": 0.9 }`;
        const rawJson = await callGemini(
          [
            {
              role: 'user',
              parts: [
                { text: audioPrompt },
                { inline_data: { mime_type: parsedAudio.mimeType, data: parsedAudio.base64Data } }
              ]
            }
          ],
          { apiKey, temperature: 0.1, maxOutputTokens: 500, jsonMode: true, timeoutMs: 15000 }
        );
        if (rawJson) {
          const parsed = JSON.parse(rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
          finalTranscript = parsed.transcript || finalTranscript;
          emotionTone = parsed.emotionTone || 'CALM';
          usedRealAudio = true;
        }
      } catch {}
    }

    if (!usedRealAudio && finalTranscript) {
      if (/(gấp|ngay|khẩn|lỗi|hỏng|kẹt)/i.test(finalTranscript)) emotionTone = 'URGENT';
      else if (/(giá|đắt|bớt|rẻ)/i.test(finalTranscript)) emotionTone = 'PRICE_SENSITIVE';
      else if (/(thông số|uv|ir|mg|cấu hình)/i.test(finalTranscript)) emotionTone = 'TECHNICAL';
    }

    const sensoryId = `aud_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    await db.run(
      `INSERT INTO g15_sensory_events (sensory_id, org_id, conversation_id, modality, media_url, detected_category, detected_model, detected_error_code, confidence_score, analysis_json, created_at)
       VALUES (?, ?, ?, 'VOICE', NULL, ?, NULL, NULL, ?, ?, ?)`,
      [sensoryId, orgId, conversationId, emotionTone, usedRealAudio ? 0.92 : 0.8, JSON.stringify({ transcript: finalTranscript, emotionTone, usedRealAudio }), nowIso]
    ).catch(() => {});

    return {
      success: true,
      sensoryId,
      modality: 'VOICE',
      usedRealAudio,
      transcript: finalTranscript,
      emotionTone
    };
  }

  static async getSensoryStatus({ orgId = 'org_default', limit = 15 } = {}) {
    try {
      const events = await db.all(
        'SELECT * FROM g15_sensory_events WHERE org_id = ? ORDER BY created_at DESC LIMIT ?',
        [orgId, limit]
      );
      return {
        success: true,
        visionCount: (events || []).filter((e) => e.modality === 'VISION').length,
        voiceCount: (events || []).filter((e) => e.modality === 'VOICE').length,
        events: (events || []).map((e) => ({
          ...e,
          analysis: JSON.parse(e.analysis_json || '{}')
        }))
      };
    } catch {
      return { success: true, visionCount: 0, voiceCount: 0, events: [] };
    }
  }
}

export default G15SensoryEngine;
