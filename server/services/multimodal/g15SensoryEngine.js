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
import { createRequire } from 'module';
import { randomUUID } from 'crypto';
import db from '../../db.js';
import { callGemini } from '../../geminiService.js';
import { VisionIntelligenceEngine } from './visionIntelligenceEngine.js';
import { isSafePublicUrl } from '../../utils/ssrfProtection.js';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPPORTED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);
const SUPPORTED_AUDIO_MIMES = new Set(['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/aac']);
const SUPPORTED_DOC_MIMES = new Set(['application/pdf']);
const SUPPORTED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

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
        'audio/ogg': 'ogg',
        'application/pdf': 'pdf',
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'video/quicktime': 'mov'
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

  /**
   * G26 Multimodal Upgrade: Inspect uploaded Competitor PDF Quote / Tender Doc OR Short Video Clip
   */
  static async inspectDocumentOrVideoWithGemini({
    orgId = 'org_default',
    conversationId = null,
    dataUrl = null,
    fileName = 'document',
    userPrompt = ''
  } = {}) {
    const parsed = this.parseDataUrl(dataUrl);
    if (!parsed) {
      return { success: false, error: 'Định dạng tệp tin đính kèm không hợp lệ.' };
    }
    const isPdf = SUPPORTED_DOC_MIMES.has(parsed.mimeType);
    const isVideo = SUPPORTED_VIDEO_MIMES.has(parsed.mimeType);
    if (!isPdf && !isVideo) {
      return { success: false, error: 'Chỉ hỗ trợ tệp PDF hoặc Video ngắn (MP4, WebM, MOV).' };
    }
    if (parsed.byteSize > 10 * 1024 * 1024) {
      return { success: false, error: 'Tệp PDF/Video vượt quá giới hạn 10MB.' };
    }

    const savedUrl = this.saveSensoryMedia(parsed, fileName, 10 * 1024 * 1024);
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    let extractedPdfText = '';
    let aiAnalysis = null;
    let usedRealMultimodal = false;

    if (isPdf) {
      try {
        const pdfParse = require('pdf-parse');
        const pdfData = await pdfParse(Buffer.from(parsed.base64Data, 'base64'));
        extractedPdfText = String(pdfData?.text || '').trim().slice(0, 8000);
      } catch {}

      if (apiKey && !apiKey.includes('your_') && apiKey.trim().length >= 8) {
        try {
          const catalogSample = await db.all('SELECT name, field, price FROM products WHERE is_active = 1 LIMIT 25').catch(() => []);
          const catStr = (catalogSample || []).map((p) => `${p.name} (${Number(p.price || 0).toLocaleString('vi-VN')}đ)`).join('; ');
          const pdfPrompt = `Bạn là Chuyên gia Đối Chiếu Báo Giá & Hồ Sơ Kỹ Thuật của TRÍ AI (Sáng lập Anh Quang Nhựt Trí – Hotline: 0982441446).
Khách hàng vừa gửi file PDF "${fileName}" với yêu cầu: "${userPrompt || 'Nhờ AI đọc và phân tích tài liệu PDF này'}".
${extractedPdfText ? `NỘI DUNG TRÍCH XUẤT TỪ PDF:\n"""${extractedPdfText}"""` : 'Hãy đọc trực tiếp file PDF đính kèm.'}
MỘT SỐ SẢN PHẨM TRONG KHO CỦA ANH TRÍ: ${catStr}

Hãy phân tích rõ:
1. Tài liệu nói về sản phẩm/báo giá/lỗi gì (CHỈ nêu thông số thực có trong PDF, không bịa).
2. Nếu là báo giá đối thủ hoặc danh sách thiết bị cần mua, gợi ý phương án đối ứng chuẩn chính hãng + VAT 10% + bảo hành tận nơi từ kho của Anh Trí.
Trả về JSON: { "category": "COMPETITOR_QUOTE | TENDER_SPEC | TECHNICAL_PDF", "detectedModel": "Model chính hoặc null", "replyText": "Câu trả lời chi tiết bằng tiếng Việt xưng em - anh/chị" }`;

          const parts = extractedPdfText
            ? [{ text: pdfPrompt }]
            : [{ text: pdfPrompt }, { inline_data: { mime_type: 'application/pdf', data: parsed.base64Data } }];
          const rawJson = await callGemini([{ role: 'user', parts }], { apiKey, temperature: 0.2, jsonMode: true, timeoutMs: 18000 });
          if (rawJson) {
            aiAnalysis = JSON.parse(rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
            usedRealMultimodal = true;
          }
        } catch {}
      }
    } else if (isVideo && apiKey && !apiKey.includes('your_') && apiKey.trim().length >= 8) {
      try {
        const videoPrompt = `Bạn là Chuyên gia Kỹ Thuật Thiết Bị Kho Quỹ/Văn Phòng của TRÍ AI (Anh Quang Nhựt Trí – 0982441446).
Khách gửi video "${fileName}" kèm mô tả: "${userPrompt || 'Kiểm tra giúp tình trạng máy trong video'}".
Hãy quan sát hình ảnh và lắng nghe âm thanh trong video (tiếng kẹt tiền, motor, mã lỗi trên màn hình...) để chẩn đoán trung thực.
Trả về JSON: { "category": "VIDEO_HARDWARE_CHECK", "detectedModel": "Model nếu thấy hoặc null", "hardwareErrorCode": "Mã lỗi nếu thấy hoặc null", "replyText": "Chẩn đoán chi tiết + hướng dẫn kiểm tra an toàn + mời liên hệ 0982441446 nếu cần thợ tận nơi" }`;
        const rawJson = await callGemini(
          [{ role: 'user', parts: [{ text: videoPrompt }, { inline_data: { mime_type: parsed.mimeType, data: parsed.base64Data } }] }],
          { apiKey, temperature: 0.2, jsonMode: true, timeoutMs: 22000 }
        );
        if (rawJson) {
          aiAnalysis = JSON.parse(rawJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
          usedRealMultimodal = true;
        }
      } catch {}
    }

    if (!aiAnalysis) {
      const snippet = extractedPdfText ? `\n\n**Nội dung đọc được từ PDF:**\n> ${extractedPdfText.slice(0, 350)}...` : '';
      aiAnalysis = {
        category: isPdf ? 'PDF_DOCUMENT' : 'VIDEO_CLIP',
        detectedModel: null,
        hardwareErrorCode: null,
        replyText: isPdf
          ? `Dạ em đã tiếp nhận tệp PDF **${fileName}** của anh/chị rồi ạ!${snippet}\n\nAnh/chị cho em biết thêm model hoặc số lượng anh/chị đang cần đối chiếu giá/thông số, hoặc gọi trực tiếp **0982441446 (Anh Trí)** để bên em lên phương án tối ưu nhất kèm hóa đơn VAT 10% nhé ạ.`
          : `Dạ em đã nhận được video **${fileName}** của anh/chị rồi ạ! Để kỹ thuật viên bên em bắt bệnh chính xác tiếng máy hoặc mã lỗi trong clip, anh/chị có thể nhắn thêm tên model máy hoặc gửi trực tiếp qua Zalo/Hotline **0982441446 (Anh Trí)** để được hỗ trợ tức thì nhé ạ.`
      };
    }

    const sensoryId = `${isPdf ? 'pdf' : 'vid'}_${Date.now()}_${randomUUID().slice(0, 6)}`;
    await db.run(
      `INSERT INTO g15_sensory_events (sensory_id, org_id, conversation_id, modality, media_url, detected_category, detected_model, detected_error_code, confidence_score, analysis_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [sensoryId, orgId, conversationId, isPdf ? 'PDF_DOC' : 'VIDEO', savedUrl, aiAnalysis.category, aiAnalysis.detectedModel || null, aiAnalysis.hardwareErrorCode || null, usedRealMultimodal ? 0.9 : 0.75, JSON.stringify({ ...aiAnalysis, usedRealMultimodal }), new Date().toISOString()]
    ).catch(() => {});

    return {
      success: true,
      sensoryId,
      modality: isPdf ? 'PDF_DOC' : 'VIDEO',
      usedRealMultimodal,
      mediaUrl: savedUrl,
      category: aiAnalysis.category,
      detectedModel: aiAnalysis.detectedModel || null,
      replyText: aiAnalysis.replyText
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
