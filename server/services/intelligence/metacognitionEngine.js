/**
 * TRÍ AI ULTIMATE ROBOT – METACOGNITION ENGINE (BỘ MÁY SIÊU NHẬN THỨC & TỰ HIỆU CHỈNH)
 * DOCTOR-LEVEL ALL-DOMAIN COGNITION – STAGE 4
 * 
 * Capabilities:
 * 1. 5-Level Epistemic Classification (Phân tầng nhận thức chân lý: Axiomatic, Empirical, Probabilistic, Heuristic, Hypothetical).
 * 2. Knowledge Gap Identification (Phát hiện khoảng trống tri thức: Nhận thức rõ điều mình chưa biết).
 * 3. Epistemic Humility (Khiêm tốn nhận thức: Tuyệt đối không bịa đặt, chủ động nêu rõ giới hạn dữ liệu).
 * 4. Claim-Level Confidence Calibration (Hiệu chuẩn độ tin cậy dựa trên số lượng nguồn và tính nhất quán).
 * 5. Multi-Source Conflict Detection (Phát hiện mâu thuẫn giữa các luồng bằng chứng).
 */

import { randomUUID } from 'crypto';
import db from '../../db.js';
import { callGemini } from '../../geminiService.js';

export const EPISTEMIC_LEVELS = {
  AXIOMATIC: 'AXIOMATIC',               // Tiên đề logic, toán học, định luật vật lý cơ bản (Confidence ~ 1.0)
  EMPIRICAL_PROVEN: 'EMPIRICAL_PROVEN', // Bằng chứng thực nghiệm khoa học kiểm chứng độc lập (0.85 - 0.95)
  PROBABILISTIC: 'PROBABILISTIC',       // Xu hướng xác suất thống kê, mô hình phân tích kinh tế (0.60 - 0.84)
  HEURISTIC: 'HEURISTIC',               // Phỏng đoán kinh nghiệm thực tế, quy tắc ngón tay cái (0.40 - 0.59)
  HYPOTHETICAL: 'HYPOTHETICAL'          // Giả thuyết lý thuyết đang chờ kiểm chứng (< 0.40)
};

export class MetacognitionEngine {
  /**
   * 1. Evaluate Epistemic Status for a given statement/hypothesis
   */
  static evaluateEpistemicStatus(statement = '', evidenceSources = []) {
    if (!statement || typeof statement !== 'string') {
      return {
        level: EPISTEMIC_LEVELS.HYPOTHETICAL,
        confidenceScore: 0.2,
        reasoning: 'Không có nội dung nhận định để thẩm định.'
      };
    }

    const text = statement.toLowerCase().trim();

    // Check Axiomatic (Toán học, định luật vật lý bất biến)
    const isAxiom = /(?:1\s*\+\s*1\s*=\s*2|định luật vạn vật hấp dẫn|bảo toàn năng lượng|nhiệt động lực học|hình học euclid|tốc độ ánh sáng trong chân không|trái đất hình cầu|hành tinh quay quanh mặt trời)/i.test(text);
    if (isAxiom) {
      return {
        level: EPISTEMIC_LEVELS.AXIOMATIC,
        confidenceScore: 0.99,
        reasoning: 'Mệnh đề thuộc định luật khoa học vật lý cơ bản hoặc tiên đề toán học bất biến.'
      };
    }

    // Check Empirical Proven (Tiêu chuẩn kỹ thuật ISO, IEEE, TCVN, dữ liệu cấu hình đã xác minh)
    const isEmpirical = (
      /(?:tiêu chuẩn|iso|ieee|tcvn|đã thử nghiệm|kết quả đo đạc|thông số nhà sản xuất|datasheet|benchmark thực tế|mil-std|energy star)/i.test(text) ||
      (evidenceSources.length >= 1 && evidenceSources.some(s => s.sourceType === 'KNOWLEDGE_GRAPH' || s.sourceType === 'DOCUMENT_RAG' || s.type === 'CATALOG' || s.type === 'OFFICIAL_DOC'))
    );
    if (isEmpirical) {
      const sourceCount = Math.min(evidenceSources.length, 5);
      const score = Math.min(0.80 + sourceCount * 0.03, 0.96);
      return {
        level: EPISTEMIC_LEVELS.EMPIRICAL_PROVEN,
        confidenceScore: Math.round(score * 100) / 100,
        reasoning: `Nhận định được chứng minh bằng bằng chứng thực nghiệm từ ${evidenceSources.length || 'các'} nguồn tài liệu xác thực.`
      };
    }

    // Check Probabilistic (Xu hướng thị trường, dự báo kinh tế, tối ưu hóa chi phí, TCO, hiệu năng)
    const isProbabilistic = /(?:dự báo|xu hướng|xác suất|thống kê|khả năng cao|tỷ lệ|tối ưu chi phí|ước tính|tco|tổng chi phí sở hữu|hiệu năng|vòng đời)/i.test(text);
    if (isProbabilistic) {
      return {
        level: EPISTEMIC_LEVELS.PROBABILISTIC,
        confidenceScore: 0.75,
        reasoning: 'Nhận định mang tính quy luật thống kê, xác suất hoặc dự báo xu hướng tối ưu hóa kinh tế - kỹ thuật.'
      };
    }

    // Check Heuristic (Quy tắc kinh nghiệm)
    const isHeuristic = /(?:kinh nghiệm|thông thường|thói quen|đa số trường hợp|áp dụng phổ biến)/i.test(text);
    if (isHeuristic) {
      return {
        level: EPISTEMIC_LEVELS.HEURISTIC,
        confidenceScore: 0.55,
        reasoning: 'Nhận định dựa trên quy tắc kinh nghiệm thực tế (rule-of-thumb), cần đối chiếu thêm với bối cảnh cụ thể.'
      };
    }

    // Default: Hypothetical
    return {
      level: EPISTEMIC_LEVELS.HYPOTHETICAL,
      confidenceScore: evidenceSources.length > 0 ? 0.45 : 0.35,
      reasoning: 'Nhận định mang tính giả định lý thuyết, cần thêm bằng chứng kiểm chứng đa nguồn.'
    };
  }

  /**
   * 2. Identify Knowledge Gaps in the current research query
   */
  static identifyKnowledgeGaps(query = '', collectedData = {}) {
    const raw = (query || '').toLowerCase();
    const gaps = [];

    // Analyze common domains that require multi-source validation
    if (raw.includes('chi phí') || raw.includes('ngân sách') || raw.includes('tco') || raw.includes('đầu tư')) {
      if (!collectedData.financialBreakdown && !collectedData.quotation) {
        gaps.push({
          domain: 'FINANCIAL_METRICS',
          description: 'Thiếu số liệu phân bổ chi phí chi tiết theo thời gian thực (CapEx & OpEx 3-5 năm).',
          impact: 'Khuyến nghị ngân sách chỉ dừng lại ở mức ước tính định tính.'
        });
      }
    }

    if (raw.includes('bảo mật') || raw.includes('an toàn') || raw.includes('chính sách')) {
      if (!collectedData.securityProtocols) {
        gaps.push({
          domain: 'SECURITY_COMPLIANCE',
          description: 'Cần xác nhận chuẩn tuân thủ bảo mật nội bộ của tổ chức (mã hóa TPM 2.0, ISO 27001).',
          impact: 'Cần kiểm tra quy chế IT của doanh nghiệp trước khi quyết định phương án.'
        });
      }
    }

    if (raw.includes('hạ tầng') || raw.includes('lắp đặt') || raw.includes('thi công') || raw.includes('môi trường')) {
      if (!collectedData.siteSurvey) {
        gaps.push({
          domain: 'PHYSICAL_ENVIRONMENT',
          description: 'Thiếu dữ liệu khảo sát thực địa (điều kiện nguồn điện, nhiệt độ phòng máy, đường truyền mạng).',
          impact: 'Cần khảo sát trực tiếp tại hiện trường để hoàn thiện phương án kỹ thuật.'
        });
      }
    }

    // Always ensure at least transparent disclosure if no specific gaps detected
    if (gaps.length === 0 && (!collectedData.sources || collectedData.sources.length < 2)) {
      gaps.push({
        domain: 'EMPIRICAL_DIVERSITY',
        description: 'Dữ liệu đối chứng hiện tại dựa trên một nhóm tài liệu hạn chế, cần mở rộng tham chiếu chéo.',
        impact: 'Cần thêm phản hồi từ môi trường vận hành thực tế.'
      });
    }

    return gaps;
  }

  /**
   * 3. Claim-Level Confidence Calibration across multiple evidence sources
   */
  static calibrateConfidence(claims = [], sources = []) {
    if (!claims || claims.length === 0) {
      return {
        overallConfidence: 0.5,
        calibratedLevel: EPISTEMIC_LEVELS.HEURISTIC,
        trustworthiness: 'MODERATE',
        sourcesCount: sources.length
      };
    }

    let totalWeight = 0;
    let weightedScore = 0;

    claims.forEach(c => {
      const status = this.evaluateEpistemicStatus(c.text || c, sources);
      const weight = c.criticality === 'HIGH' ? 2.0 : 1.0;
      weightedScore += status.confidenceScore * weight;
      totalWeight += weight;
    });

    const baseScore = totalWeight > 0 ? weightedScore / totalWeight : 0.5;
    // Boost slightly if we have diverse independent sources (up to +0.05)
    const sourceDiversityBonus = Math.min(sources.length * 0.015, 0.06);
    const finalScore = Math.min(Math.round((baseScore + sourceDiversityBonus) * 100) / 100, 0.98);

    let calibratedLevel = EPISTEMIC_LEVELS.HYPOTHETICAL;
    let trustworthiness = 'LOW';

    if (finalScore >= 0.90) {
      calibratedLevel = EPISTEMIC_LEVELS.EMPIRICAL_PROVEN;
      trustworthiness = 'VERY_HIGH';
    } else if (finalScore >= 0.70) {
      calibratedLevel = EPISTEMIC_LEVELS.PROBABILISTIC;
      trustworthiness = 'HIGH';
    } else if (finalScore >= 0.50) {
      calibratedLevel = EPISTEMIC_LEVELS.HEURISTIC;
      trustworthiness = 'MODERATE';
    }

    return {
      overallConfidence: finalScore,
      calibratedLevel,
      trustworthiness,
      sourcesCount: sources.length
    };
  }

  /**
   * 4. Generate Epistemic Humility Disclaimer for scholarly research outputs
   */
  static generateEpistemicDisclaimer(gaps = [], confidenceScore = 0.8) {
    if (confidenceScore >= 0.95 && gaps.length === 0) {
      return '';
    }

    const gapItems = gaps.map(g => `- **[${g.domain}]:** ${g.description} *(Ảnh hưởng: ${g.impact})*`).join('\n');
    return `\n> **[Ghi chú Siêu nhận thức & Khiêm tốn Tri thức (Epistemic Humility)]:**\n` +
      `> Phân tích này đạt độ tin cậy khoa học ước tính **${Math.round(confidenceScore * 100)}%** dựa trên dữ liệu hiện có. ` +
      `Để đạt độ chuẩn xác cấp độ triển khai thực địa, cần bổ sung đối chứng cho các khoảng trống tri thức sau:\n` +
      `${gapItems}\n`;
  }

  /**
   * 5. G9 Real Meta-Cognitive Self-Reflection & Verification Loop
   * Quan sát chính quá trình lập luận: Tại sao kết luận, mâu thuẫn gì, thiếu dữ liệu nào, chọn chiến lược tối ưu & lưu vết SQLite.
   */
  static async reflectAndVerify({
    query = '',
    draftReply = '',
    evidenceSources = [],
    memoryFacts = [],
    conversationHistory = [],
    toolUsed = '',
    conversationId = null,
    orgId = 'org_default',
    useLlm = true
  } = {}) {
    const startMs = Date.now();
    const traceId = `g9_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const qLower = String(query || '').toLowerCase();
    const replyLower = String(draftReply || '').toLowerCase();

    // A. Phát hiện mâu thuẫn lập luận & trí nhớ từ SQLite + ngữ cảnh hiện tại
    const contradictions = [];
    if (conversationId) {
      try {
        const dbContras = await db.all(
          'SELECT topic, previous_value, new_value FROM ai_memory_contradictions WHERE user_id = ? OR user_id = ? ORDER BY created_at DESC LIMIT 5',
          [conversationId, `session_${conversationId}`]
        );
        for (const c of (dbContras || [])) {
          contradictions.push({
            type: 'MEMORY_VALUE_SHIFT',
            topic: c.topic,
            previous: c.previous_value,
            current: c.new_value,
            resolution: `Ưu tiên dữ kiện mới nhất (${c.new_value}) thay cho giá trị cũ (${c.previous_value}).`
          });
        }
      } catch {
        // Bỏ qua nếu bảng chưa sẵn sàng
      }
    }

    if (replyLower.includes('chưa tìm thấy sản phẩm') && (replyLower.includes('giá niêm yết') || replyLower.includes('sẵn sàng tư vấn'))) {
      contradictions.push({
        type: 'LOGICAL_TONE_CONFLICT',
        topic: 'Availability vs Recommendation',
        resolution: 'Cần phân tách rõ mẫu chưa có và mẫu thay thế đang sẵn hàng.'
      });
    }

    // B. Phát hiện thiếu dữ liệu thật (Knowledge Gaps)
    const missingData = this.identifyKnowledgeGaps(query, {
      sources: evidenceSources,
      financialBreakdown: evidenceSources.some((s) => /product|quotation|catalog/i.test(String(s.source || s.sourceType || ''))),
      quotation: /quotation|price|báo giá/i.test(String(toolUsed) + ' ' + replyLower)
    });
    if (evidenceSources.length === 0 && !/chào|cảm ơn|tạm biệt/i.test(qLower) && qLower.split(/\s+/).length >= 5) {
      missingData.push({
        domain: 'LIVE_GROUNDING',
        description: 'Chưa gắn nguồn trích dẫn trực tiếp từ Catalog hoặc Knowledge Graph cho truy vấn này.',
        impact: 'Giảm độ chắc chắn định lượng; nên dựa vào nguyên tắc an toàn không tự bịa số liệu.'
      });
    }

    // C. Tự chọn chiến lược giải quyết phù hợp
    let selectedStrategy = 'DIRECT_CONVERSATION_WITH_MEMORY';
    if (String(toolUsed).includes('consult_sales_engine') || /(giá|mua|máy|tư vấn|báo giá|triệu|ngân sách)/i.test(qLower)) {
      selectedStrategy = evidenceSources.length > 0 ? 'CATALOG_GROUNDED_SALES_CONSULTATION' : 'CATEGORY_ALTERNATIVE_CONSULTATION';
    } else if (String(toolUsed).includes('expert_council')) {
      selectedStrategy = 'MULTI_SPECIALIST_COUNCIL_SYNTHESIS';
    } else if (missingData.length > 1 && evidenceSources.length === 0) {
      selectedStrategy = 'HONEST_CLARIFICATION_AND_DATA_GATHERING';
    }

    let reasoningWhy = `Chọn chiến lược ${selectedStrategy} vì nhận diện truy vấn thuộc nhóm "${toolUsed || 'general_reasoning'}", có ${evidenceSources.length} nguồn đối chứng, ${memoryFacts.length} ký ức ngữ cảnh và ${contradictions.length} mâu thuẫn cần xử lý.`;

    // D. Phân tích sâu bằng LLM thật (khi bật useLlm & có API Key)
    if (useLlm && process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_')) {
      try {
        const prompt = `Bạn là Module Siêu nhận thức G9 (Meta-Cognition). Hãy tự kiểm tra lập luận sau bằng JSON thuần:
Câu hỏi khách: "${query}"
Câu trả lời dự kiến: "${String(draftReply || '').slice(0, 500)}"
Công cụ đã dùng: "${toolUsed}"
Số nguồn dữ liệu thật: ${evidenceSources.length} | Mâu thuẫn phát hiện: ${contradictions.length}

Trả về JSON đúng các trường:
{
  "reasoningWhy": "Giải thích ngắn 1-2 câu tại sao chọn kết luận và chiến lược này",
  "detectedLogicalFlaws": ["mâu thuẫn hoặc lỗ hổng nếu có, để mảng rỗng [] nếu hợp lý"],
  "missingDataNotes": ["dữ liệu nào đang thiếu nếu cần hỏi thêm, để [] nếu đủ"],
  "recommendedStrategy": "tên chiến lược phù hợp nhất"
}`;
        const rawJson = await callGemini(prompt, { jsonMode: true, temperature: 0.1, maxOutputTokens: 320 });
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          if (parsed.reasoningWhy) reasoningWhy = parsed.reasoningWhy;
          if (Array.isArray(parsed.detectedLogicalFlaws)) {
            parsed.detectedLogicalFlaws.forEach((f) => {
              if (f && typeof f === 'string') {
                contradictions.push({ type: 'LLM_SELF_CRITIQUE', topic: 'Reasoning Audit', resolution: f });
              }
            });
          }
          if (Array.isArray(parsed.missingDataNotes)) {
            parsed.missingDataNotes.forEach((m) => {
              if (m && typeof m === 'string') {
                missingData.push({ domain: 'LLM_GAP_CHECK', description: m, impact: 'Cần làm rõ để nâng độ chính xác.' });
              }
            });
          }
          if (parsed.recommendedStrategy) selectedStrategy = parsed.recommendedStrategy;
        }
      } catch {
        // Giữ kết quả phân tích xác định nếu Gemini trả về JSON lỗi hoặc mạng chậm
      }
    }

    // E. Tính độ tin cậy thực tế từ bằng chứng (0.40 - 0.98)
    let confidence = 0.62;
    confidence += Math.min(evidenceSources.length * 0.08, 0.24);
    confidence += Math.min(memoryFacts.length * 0.03, 0.09);
    if (contradictions.length > 0) confidence -= Math.min(contradictions.length * 0.06, 0.15);
    if (missingData.length > 0) confidence -= Math.min(missingData.length * 0.04, 0.12);
    const confidenceScore = Math.max(0.35, Math.min(0.98, Math.round(confidence * 100) / 100));
    const groundingVerified = evidenceSources.length > 0 || memoryFacts.length > 0 || missingData.length === 0;
    const latencyMs = Date.now() - startMs;

    try {
      await db.run(
        `INSERT INTO g9_metacognition_traces (
          trace_id, conversation_id, org_id, query_text, response_preview,
          reasoning_why, contradictions_json, missing_data_json,
          selected_strategy, confidence_score, grounding_verified, latency_ms, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          traceId,
          conversationId,
          orgId,
          String(query || '').slice(0, 500),
          String(draftReply || '').slice(0, 300),
          reasoningWhy,
          JSON.stringify(contradictions),
          JSON.stringify(missingData),
          selectedStrategy,
          confidenceScore,
          groundingVerified ? 1 : 0,
          latencyMs,
          new Date().toISOString()
        ]
      );
    } catch {
      // Non-blocking audit persistence
    }

    return {
      success: true,
      traceId,
      reasoningWhy,
      contradictionsFound: contradictions,
      missingData,
      selectedStrategy,
      confidenceScore,
      groundingVerified,
      latencyMs
    };
  }

  static async getRecentTraces(orgId = 'org_default', limit = 20) {
    try {
      const rows = await db.all(
        'SELECT * FROM g9_metacognition_traces WHERE org_id = ? ORDER BY created_at DESC LIMIT ?',
        [orgId, limit]
      );
      return (rows || []).map((r) => ({
        traceId: r.trace_id,
        conversationId: r.conversation_id,
        queryText: r.query_text,
        reasoningWhy: r.reasoning_why,
        contradictions: JSON.parse(r.contradictions_json || '[]'),
        missingData: JSON.parse(r.missing_data_json || '[]'),
        selectedStrategy: r.selected_strategy,
        confidenceScore: r.confidence_score,
        groundingVerified: Boolean(r.grounding_verified),
        latencyMs: r.latency_ms,
        createdAt: r.created_at
      }));
    } catch {
      return [];
    }
  }
}

export default MetacognitionEngine;
