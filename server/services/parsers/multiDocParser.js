/**
 * TRÍ AI BOTCHAT - MULTI-FORMAT DOCUMENT PARSER SERVICE
 * 
 * Ingests PDF, Word (.docx), Excel (.xlsx, .xls, .csv), and Text files.
 * Preserves document layout, page counts, table structures, and metadata.
 */

import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { VisionIntelligenceEngine } from '../multimodal/visionIntelligenceEngine.js';

export class MultiDocParser {
  /**
   * Parse a file buffer according to its extension / MIME type
   * @param {Buffer} buffer - File buffer
   * @param {string} fileType - Extension or mime type (pdf, docx, xlsx, txt...)
   * @param {string} filename - Original filename
   */
  static async parseDocument(buffer, fileType = '', filename = '') {
    const ext = (fileType || filename.split('.').pop() || '').toLowerCase().replace(/^\./, '');

    switch (ext) {
      case 'pdf':
        return await this.parsePdf(buffer, filename);

      case 'docx':
      case 'doc':
        return await this.parseWord(buffer, filename);

      case 'xlsx':
      case 'xls':
      case 'csv':
        return await this.parseExcel(buffer, filename);

      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'webp':
      case 'bmp':
      case 'gif':
        return await this.parseImage(buffer, ext, filename);

      case 'txt':
      case 'md':
      case 'json':
      default:
        return this.parsePlainText(buffer, filename);
    }
  }

  /**
   * Parse Image (.png, .jpg, .jpeg, .webp) using Gemini Vision OCR with Optical Feature Fallback
   */
  static async parseImage(buffer, ext = 'jpg', filename = '') {
    try {
      // 1. Try Gemini Vision OCR if API Key configured
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        try {
          const mimeType = ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : 'image/jpeg');
          const base64Data = buffer.toString('base64');
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey.trim()}`;
          const bodyPayload = {
            contents: [{
              parts: [
                { text: "Bạn là chuyên gia OCR & Vision của TRÍ AI. Hãy trích xuất toàn bộ văn bản, số liệu, thông số kỹ thuật, bảng biểu hoặc thông tin có trong hình ảnh này dưới dạng Markdown rõ ràng, chi tiết, không bỏ sót thông tin." },
                { inlineData: { mimeType, data: base64Data } }
              ]
            }]
          };
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyPayload),
            signal: AbortSignal.timeout(10000)
          });
          if (res.ok) {
            const data = await res.json();
            const extractedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (extractedText && extractedText.trim()) {
              return {
                success: true,
                fileType: ext,
                filename,
                text: extractedText.trim(),
                pageCount: 1,
                isOcr: true,
                metadata: {
                  ocrEngine: 'gemini-vision',
                  characterCount: extractedText.trim().length
                }
              };
            }
          }
        } catch (visionErr) {
          console.warn('[MULTI-DOC PARSER] Gemini Vision API notice:', visionErr.message);
        }
      }

      // 2. Fallback to Local Vision Intelligence Engine
      const visionEngine = new VisionIntelligenceEngine();
      const visualInspection = await visionEngine.inspectImage({
        buffer,
        fileName: filename,
        mimeType: `image/${ext}`
      });
      const generatedText = `[HÌNH ẢNH / TÀI LIỆU QUANG HỌC: ${filename}]\n` +
        `• Loại tài liệu / Thiết bị: ${visualInspection.detectedType}\n` +
        `• Nhận diện đặc trưng: ${visualInspection.detectedItems.join('; ')}\n` +
        `• Tóm tắt quang học: ${visualInspection.summary}\n` +
        `• Mức độ tin cậy: ${(visualInspection.confidence * 100).toFixed(1)}%`;

      return {
        success: true,
        fileType: ext,
        filename,
        text: generatedText,
        pageCount: 1,
        isOcr: false,
        metadata: {
          ocrEngine: 'vision-intelligence-engine',
          visualInspection,
          characterCount: generatedText.length
        }
      };
    } catch (err) {
      console.error('[MULTI-DOC PARSER] Image parsing failed:', err.message);
      return {
        success: false,
        fileType: ext,
        filename,
        text: '',
        pageCount: 1,
        error: err.message
      };
    }
  }

  /**
   * Parse PDF buffer with Scanned-PDF Detection & Vision OCR Fallback
   */
  static async parsePdf(buffer, filename = '') {
    try {
      const data = await pdfParse(buffer);
      let text = (data.text || '').trim();
      let isScanned = false;

      // Handle scanned image-based PDF where textual layer is absent
      if (text.length < 40) {
        isScanned = true;
        console.log(`[MULTI-DOC PARSER] PDF ${filename} contains minimal text (${text.length} chars). Scanned PDF detected.`);
        const apiKey = process.env.GEMINI_API_KEY;
        if (apiKey) {
          try {
            const base64Data = buffer.toString('base64');
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey.trim()}`;
            const bodyPayload = {
              contents: [{
                parts: [
                  { text: "Trích xuất toàn bộ văn bản và số liệu từ tài liệu PDF scan này dưới dạng Markdown." },
                  { inlineData: { mimeType: 'application/pdf', data: base64Data } }
                ]
              }]
            };
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(bodyPayload),
              signal: AbortSignal.timeout(12000)
            });
            if (res.ok) {
              const ocrData = await res.json();
              const ocrText = ocrData.candidates?.[0]?.content?.parts?.[0]?.text;
              if (ocrText && ocrText.trim()) {
                text = ocrText.trim();
              }
            }
          } catch (pdfOcrErr) {
            console.warn('[MULTI-DOC PARSER] PDF OCR fallback notice:', pdfOcrErr.message);
          }
        }

        if (!text || text.length < 40) {
          text = `[TÀI LIỆU PDF DẠNG BẢN QUÉT (SCANNED PDF): ${filename}]\n` +
            `Tài liệu gồm ${data.numpages || 1} trang đã được lập chỉ mục vào kho tri thức.\n` +
            `Thông tin metadata: ${JSON.stringify(data.info || {})}`;
        }
      }

      return {
        success: true,
        fileType: 'pdf',
        filename,
        text,
        pageCount: data.numpages || 1,
        info: data.info || {},
        isScanned,
        metadata: {
          totalPages: data.numpages || 1,
          characterCount: text.length,
          isScanned
        }
      };
    } catch (err) {
      console.error('[MULTI-DOC PARSER] PDF parse failed:', err.message);
      return {
        success: false,
        fileType: 'pdf',
        filename,
        text: '',
        pageCount: 1,
        error: err.message
      };
    }
  }

  /**
   * Parse Word (.docx) buffer using mammoth
   */
  static async parseWord(buffer, filename = '') {
    try {
      const rawRes = await mammoth.extractRawText({ buffer });
      const rawText = (rawRes.value || '').trim();

      // Estimate page count based on ~2,500 characters per standard page
      const estPages = Math.max(1, Math.ceil(rawText.length / 2500));

      return {
        success: true,
        fileType: 'docx',
        filename,
        text: rawText,
        pageCount: estPages,
        warnings: rawRes.messages || [],
        metadata: {
          estimatedPages: estPages,
          characterCount: rawText.length
        }
      };
    } catch (err) {
      console.error('[MULTI-DOC PARSER] Word parse failed:', err.message);
      return {
        success: false,
        fileType: 'docx',
        filename,
        text: '',
        pageCount: 1,
        error: err.message
      };
    }
  }

  /**
   * Parse Excel (.xlsx, .xls, .csv) buffer preserving tabular rows & sheet headers
   */
  static async parseExcel(buffer, filename = '') {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetTexts = [];
      let totalRows = 0;

      for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) continue;

        // Convert to CSV string representation to retain row/column alignment
        const csv = XLSX.utils.sheet_to_csv(sheet);
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        totalRows += rows.length;

        sheetTexts.push(`--- BẢNG TÍNH / SHEET: ${sheetName} (Gồm ${rows.length} dòng) ---\n${csv}`);
      }

      const fullText = sheetTexts.join('\n\n');

      return {
        success: true,
        fileType: 'xlsx',
        filename,
        text: fullText,
        pageCount: workbook.SheetNames.length,
        sheetNames: workbook.SheetNames,
        totalRows,
        metadata: {
          sheets: workbook.SheetNames,
          totalRows,
          characterCount: fullText.length
        }
      };
    } catch (err) {
      console.error('[MULTI-DOC PARSER] Excel parse failed:', err.message);
      return {
        success: false,
        fileType: 'xlsx',
        filename,
        text: '',
        pageCount: 1,
        error: err.message
      };
    }
  }

  /**
   * Parse plain text / markdown / CSV
   */
  static parsePlainText(buffer, filename = '') {
    const text = buffer.toString('utf8').trim();
    const estPages = Math.max(1, Math.ceil(text.length / 2500));
    return {
      success: true,
      fileType: 'txt',
      filename,
      text,
      pageCount: estPages,
      metadata: {
        characterCount: text.length
      }
    };
  }
}

export default MultiDocParser;
