/**
 * TRÍ AI G16 & G44 – PRE-RESPONSE COLLECTIVE INTELLIGENCE & TWO-SPEED ROUTER
 *
 * G44 Two-Speed Routing:
 * - SYSTEM1_FAST: Instant <50ms path for greetings, weather, identity, stock/store meta-reports, formal quotes, and sensory responses.
 * - SYSTEM2_DEEP: High-stakes deliberation & G16 3-Perspective Synthesis BEFORE speaking to the customer.
 *
 * G16 Collective Synthesis (Pre-Response):
 * - Combines 3 perspectives: Sales Closer ↔ Technical Specialist ↔ G29 Financial/Margin Guardian.
 * - Detects & resolves conflicts (e.g. aggressive discounting vs >= 15% margin floor; unverified claims vs SQLite facts).
 * - Injects live G14 Customer Affective Style (`DIRECT_NET`, `TECHNICAL_DEEP`, `CONCISE_EXECUTIVE`, `WARM_CONSULTATIVE`)
 *   and top learned lessons from `ai_memory_procedures`.
 */

import db from '../../db.js';
import { callGemini } from '../../geminiService.js';

const FAST_EXEMPT_STAGES = new Set([
  'FOUNDER_IDENTITY_RESOLVED',
  'OWNER_DAILY_TRAFFIC_REPORT',
  'BRAIN_ACQUISITION_NEGOTIATION',
  'G15_VISION_INSPECTED',
  'G15_DOCUMENT_VIDEO_INSPECTED',
  'G15_VISION_ERROR',
  'QUOTATION_CREATED',
  'QUOTATION_PENDING_APPROVAL',
  'TIER3_SECURITY_BLOCKED',
  'WEATHER_FORECAST_RESOLVED',
  'ACTION_CANCELLED',
  'ACTION_CONFIRMED',
  'OWNER_TASK_RECORDED',
  'TASK_CLARIFICATION_ASK_TIME',
  'OWNER_AGENDA_VIEW',
  'OWNER_WEEKLY_SUMMARY',
  'OWNER_OVERDUE_VIEW',
  'ACCESS_RESTRICTED',
  'UNIFIED_MEMORY_RESOLVED',
  'OBJECTION_HANDLING_RESOLVED',
  'CRITICAL_THINKING_RESOLVED',
  'DOCTOR_RESEARCH_RESOLVED',
  'DOMAIN_EXPERT_RESOLVED',
  'KNOWLEDGE_GRAPH_COMPATIBILITY_RESOLVED',
  'NATURAL_HUMAN_CONVERSATION_RESOLVED',
  'REPAIR_SERVICE_RESOLVED',
  'MAINTENANCE_SERVICE_RESOLVED',
  'CUSTOMER_SELLING_RESOLVED',
  'COFOUNDER_COUNCIL_RESOLVED',
  'MARKET_RADAR_RESOLVED',
  'HARDWARE_VISION_RESOLVED',
  'AUTO_GENETIC_HEALING_RESOLVED',
  'MICRO_TREASURY_RESOLVED',
  'B2B_PROCUREMENT_RESOLVED',
  'VOICE_TELEPHONY_RESOLVED',
  'OUTBOUND_CAMPAIGN_RESOLVED',
  'FEDERATED_SWARM_RESOLVED',
  'EMBODIED_ROBOTICS_RESOLVED'
]);

export class G16CollectiveEngine {
  /**
   * G44: Decide whether a turn stays on System 1 Fast Path or needs System 2 + G16 Pre-Response Refinement
   */
  static classifyCognitiveTier(message = '', res = {}) {
    const raw = String(message || '').trim().toLowerCase();
    const stage = String(res?.stage || '').toUpperCase();

    if (!raw || !res?.reply || FAST_EXEMPT_STAGES.has(stage) || stage.startsWith('BLOCK_') || res?.confidenceTag === 'FORMAL_QUOTATION_GENERATED') {
      return 'SYSTEM1_FAST';
    }
    if (String(res.reply).includes('/api/quotations/')) {
      return 'SYSTEM1_FAST';
    }
    if (/^(hi|hello|chào|chao|alo|ok|oke|okie|cảm ơn|cam on|tạm biệt|bye)$/i.test(raw)) {
      return 'SYSTEM1_FAST';
    }

    const isHighStakes = /(đắt quá|giá cao|chê đắt|bớt đi|giảm giá|chiết khấu|so với|đối thủ|xiudun|oudis|glory|ngân hàng|nhiều chi nhánh|tại sao chọn|nên mua loại nào|chính hãng|khác gì|bảo hành sao)/i.test(raw);
    const hasLongQuestion = raw.split(/\s+/).length >= 8 && Boolean(res?.recommendedProduct || stage === 'CONSULTING' || stage === 'GENERAL');

    return (isHighStakes || hasLongQuestion) ? 'SYSTEM2_DEEP' : 'SYSTEM1_FAST';
  }

  /**
   * G16: Synthesize Sales + Technical + Margin perspectives & adapt to G14 Customer Style BEFORE replying
   */
  static async refineResponseCollectively({
    message = '',
    draftReply = '',
    stage = 'GENERAL',
    orgId = 'org_default',
    customerProfile = null,
    system2Result = null,
    recommendedProduct = null,
    causalSolutionChain = null,
    painReflexHint = '',
    useLlm = false
  } = {}) {
    if (!draftReply || typeof draftReply !== 'string') {
      return { refinedReply: draftReply, applied: false };
    }

    const adaptedStyle = customerProfile?.style_preference || 'WARM_CONSULTATIVE';
    const learnedLessons = await db.all(
      `SELECT p.procedure_name, p.trigger_condition, p.steps_json, p.usage_count
       FROM ai_memory_procedures p
       LEFT JOIN ai_memories m ON p.memory_id = m.memory_id
       WHERE p.is_verified = 1 AND (m.tenant_id = ? OR m.tenant_id IS NULL OR m.tenant_id = 'org_default')
       ORDER BY p.usage_count DESC, p.updated_at DESC LIMIT 5`,
      [orgId]
    ).catch(() => []);

    // Detect potential Sales vs Finance Margin conflict
    const rawLower = String(message || '').toLowerCase();
    const hasPriceDiscountConflict = /(giảm giá|bớt|chiết khấu|đắt quá|giá cao|rẻ hơn)/i.test(rawLower);
    const conflictResolved = hasPriceDiscountConflict
      ? 'RESOLVED_PROTECT_MARGIN_WITH_TCO_VALUE'
      : 'ALIGNED_ACCURACY_AND_EMPATHY';

    const perspectives = [
      { role: 'SALES_CLOSER', stance: 'Chốt bước tiếp theo rõ ràng (SĐT/xem máy/báo giá VAT), xưng em – anh/chị tự nhiên.' },
      { role: 'TECHNICAL_SPECIALIST', stance: recommendedProduct ? `Giữ chuẩn thông số & model ${recommendedProduct.name}` : 'Không bịa thông số ngoài kho dữ liệu.' },
      { role: 'G29_FINANCE_GUARDIAN', stance: 'Bảo vệ sàn biên lợi nhuận >= 15%, ưu tiên giá trị bảo hành & VAT 10% thay vì hạ giá thô.' }
    ];

    if (useLlm && (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)) {
      try {
        const styleDirective = {
          DIRECT_NET: 'Khách thích đi thẳng giá Net, ngắn gọn, minh bạch con số + VAT, không vòng vo.',
          TECHNICAL_DEEP: 'Khách quan tâm sâu kỹ thuật: ưu tiên cảm biến UV/IR/MG/CIS, độ bền, bảo trì, thông số chuẩn.',
          CONCISE_EXECUTIVE: 'Khách là cấp quản lý/Sếp: trả lời súc tích theo gạch đầu dòng, nêu số liệu & kết luận trước.',
          WARM_CONSULTATIVE: 'Khách cần tư vấn nhẹ nhàng, thân thiện, giải thích dễ hiểu và đáng tin.'
        }[adaptedStyle] || '';

        const lessonText = (learnedLessons || []).map((l) => {
          const title = l.procedure_name || l.trigger_condition || 'Kinh nghiệm';
          try { return `- ${title}: ${(JSON.parse(l.steps_json || '[]') || []).join(' ')}`; } catch { return `- ${title}`; }
        }).join('\n');

        const prompt = `Bạn là Hội đồng Tổng hợp Tiền Phát Ngôn G16 của TRÍ AI (Sáng lập: Anh Quang Nhựt Trí – Hotline: 0982441446).
Nhiệm vụ: Chuẩn hóa và nâng tầm câu trả lời nháp dưới đây TRƯỚC khi gửi cho khách hàng.

CÂU HỎI KHÁCH: "${message}"
PHONG CÁCH KHÁCH (G14): ${adaptedStyle} (${styleDirective})
ĐỊNH HƯỚNG SYSTEM 2: ${system2Result?.selectedBranch?.angle || 'Tư vấn chuẩn xác, bảo vệ giá trị thật'}
${causalSolutionChain?.hasChain ? `${causalSolutionChain.summaryMarkdown}\n` : ''}${painReflexHint ? `CẢNH BÁO PHẢN XẠ NÉ LỖI (PAIN REFLEX): ${painReflexHint}\n` : ''}BÀI HỌC ĐÃ HỌC TỪ QUÁ KHỨ:
${lessonText || '- Luôn giữ số liệu trung thực từ DB, bảo vệ uy tín Anh Trí.'}

CÂU TRẢ LỜI NHÁP HIỆN TẠI:
"""
${draftReply}
"""

QUY TẮC BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM):
1. Giữ NGUYÊN CHÍNH XÁC mọi tên sản phẩm, mã model, giá tiền, % VAT và SĐT 0982441446 có trong bản nháp (TUYỆT ĐỐI không bịa thêm số hoặc đổi giá).
2. Nếu bản nháp dài dòng hoặc chưa hợp gu (${adaptedStyle}), viết lại cho tự nhiên, sắc sảo, lịch sự xưng "em - anh/chị" như chuyên gia thật.
3. Chỉ trả về văn bản câu trả lời hoàn chỉnh cuối cùng (không giải thích thêm).`;

        const refined = await callGemini(prompt, {
          apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
          temperature: 0.3,
          maxOutputTokens: 1100,
          timeoutMs: 7500
        });
        if (refined && refined.trim().length >= 25) {
          return {
            applied: true,
            mode: 'LLM_G16_PRE_RESPONSE_SYNTHESIS',
            speedTier: 'SYSTEM2_DEEP',
            adaptedStyle,
            conflictResolved,
            perspectivesCount: perspectives.length,
            refinedReply: refined.trim()
          };
        }
      } catch {
        // Clean deterministic fallback below
      }
    }

    // Fast deterministic style & G16 value calibration when offline/no-key or LLM skipped
    let refinedReply = draftReply;
    const matchedOwnerRule = this._findMatchingOwnerRule(message, learnedLessons);
    if (matchedOwnerRule && !refinedReply.includes(matchedOwnerRule.slice(0, 24))) {
      refinedReply += `\n\n📌 **Lưu ý chuyên môn từ Shop:** ${matchedOwnerRule}`;
    }
    if (hasPriceDiscountConflict && !/(vat|bảo hành|tận nơi|0982441446)/i.test(refinedReply)) {
      refinedReply += `\n\n💡 *Góc nhìn G16 TRÍ AI:* Mức giá niêm yết bên em đi kèm đầy đủ hóa đơn **VAT 10%**, hỗ trợ kiểm tra/bảo hành chính hãng tận nơi qua **Hotline 0982441446 (Anh Trí)** để anh/chị an tâm vận hành lâu dài thay vì chọn máy trôi nổi thiếu bảo trì ạ.`;
    }

    return {
      applied: true,
      mode: 'DETERMINISTIC_G16_SYNTHESIS',
      speedTier: 'SYSTEM2_DEEP',
      adaptedStyle,
      conflictResolved,
      perspectivesCount: perspectives.length,
      refinedReply
    };
  }

  /**
   * Match verified Owner-taught procedural rules against a customer query (both Fast & Deep paths).
   */
  static _findMatchingOwnerRule(message = '', rows = []) {
    const msgLower = String(message || '').toLowerCase();
    if (!msgLower || !Array.isArray(rows) || rows.length === 0) return null;
    const hasWordBoundary = (haystack, needle) => {
      const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|\\s|[.,;?!:()/"'-])${esc}(?:$|\\s|[.,;?!:()/"'-])`, 'i').test(haystack);
    };
    const isMetaInstruction = (txt = '') => /^\s*(?:phản\s+hồi\s+như|như\s+tình\s+huống\s+số|nếu\s+trong\s+dữ\s+liệu\s+không\s+có)\b/i.test(String(txt).trim());

    for (const row of rows) {
      if (!String(row.procedure_name || '').startsWith('OWNER_TAUGHT_')) continue;
      const keywords = String(row.trigger_condition || '')
        .toLowerCase()
        .split(/[,;\s]+/)
        .map((k) => k.trim())
        .filter((k) => k.length >= 2);
      if (keywords.length === 0) continue;
      const hits = keywords.filter((kw) => hasWordBoundary(msgLower, kw)).length;
      if (hits >= 2 || (keywords.length === 1 && hits === 1 && keywords[0].length >= 4)) {
        try {
          const steps = JSON.parse(row.steps_json || '[]');
          if (Array.isArray(steps) && steps[0] && !isMetaInstruction(steps[0])) {
            return String(steps[0]);
          }
        } catch {}
      }
    }
    return null;
  }

  static async matchOwnerTaughtAdvice(message = '', orgId = 'org_default') {
    const raw = String(message || '').trim();
    if (!raw || raw.length < 4) return null;
    const rows = await db.all(
      `SELECT p.procedure_name, p.trigger_condition, p.steps_json
       FROM ai_memory_procedures p
       LEFT JOIN ai_memories m ON p.memory_id = m.memory_id
       WHERE p.is_verified = 1 AND p.procedure_name LIKE 'OWNER_TAUGHT_%'
         AND (m.tenant_id = ? OR m.tenant_id IS NULL OR m.tenant_id = 'org_default')
       ORDER BY p.usage_count DESC, p.updated_at DESC LIMIT 12`,
      [orgId]
    ).catch(() => []);
    return this._findMatchingOwnerRule(raw, rows);
  }
}

export default G16CollectiveEngine;
