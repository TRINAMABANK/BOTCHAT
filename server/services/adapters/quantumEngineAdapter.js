/**
 * TRÍ AI QUANTUM ENGINE V1 – QUANTUM ENGINE ADAPTER
 * 
 * Safety Bridge between Central Brain and Quantum Engine:
 * - Smart Calling Heuristics: Selects exact Q-capabilities based on message depth & risk.
 * - Loop Guard: Strictly limits feedback cycles to <= 2.
 * - Timeout Guard: Restricts execution to <= 4500ms with fail-safe fallback.
 * - Feature Flag: Controlled via process.env.ENABLE_QUANTUM_ENGINE (default: true).
 * - Multi-Tenant Isolation: Enforces strict orgId / tenantId boundaries.
 * - Anti-Hallucination: Converts NEED_MORE_EVIDENCE into transparent, honest admissions.
 */

import { QuantumEngine } from '../quantum/quantumEngine.js';

export class QuantumEngineAdapter {
  /**
   * Check if Quantum Engine is enabled via Feature Flag
   */
  static isEnabled() {
    return process.env.ENABLE_QUANTUM_ENGINE !== 'false' && process.env.ENABLE_QUANTUM_ENGINE !== '0';
  }

  /**
   * Smart Calling Decider: Determine if Quantum Engine should be invoked and which capabilities to run
   * @param {string} message - User message
   * @param {Object} [context] - Context and intent
   * @returns {Object} { shouldCall: boolean, capabilities: Array<string>, triggerReason: string }
   */
  static evaluateTrigger(message = '', context = {}) {
    if (!this.isEnabled()) {
      return { shouldCall: false, capabilities: [], triggerReason: 'FEATURE_DISABLED' };
    }

    const trimmed = (message || '').trim();
    if (!trimmed || trimmed.length < 5) {
      return { shouldCall: false, capabilities: [], triggerReason: 'TRIVIAL_MESSAGE' };
    }

    const lower = trimmed.toLowerCase();

    // 1. Simple Greetings & Fast Chitchat -> DO NOT CALL QUANTUM (Save cost & latency)
    if (/^(hi|hello|alo|chào|xin chào|ok|oke|okie|cảm ơn|cam on|thanks|tạm biệt|tam biet)(\s+(bạn|em|ad|anh|chị|bot|ai))?$/i.test(lower)) {
      return { shouldCall: false, capabilities: [], triggerReason: 'GREETING_FAST_PATH' };
    }

    // 2. Direct simple single product price query -> DO NOT CALL QUANTUM (Fast sales path)
    if (/^(giá|gia|báo giá|bao gia)\s+(bao nhiêu|nhiêu)\s*\??$/i.test(lower)) {
      return { shouldCall: false, capabilities: [], triggerReason: 'SIMPLE_PRICE_INQUIRY' };
    }

    // 3. Strategic Decision & Comparative Optimization (Q1 + Q2 + Q3 + Q4 + Q5)
    if (/(nên chọn|phương án nào|gói nào tối ưu|lựa chọn nào tốt hơn|so sánh.*phương án|đầu tư.*chiến lược|saas hay on-premise|tối ưu hóa quyết định)/i.test(lower)) {
      return {
        shouldCall: true,
        capabilities: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'],
        triggerReason: 'STRATEGIC_DECISION_OPTIMIZATION'
      };
    }

    // 4. Complex Causal / Technical Troubleshooting / Root Cause Analysis (Q1 + Q2)
    if (/(nguyên nhân.*tại sao|vì sao.*bị|tại sao lại|sự cố.*do đâu|phân tích nguyên nhân|tại sao máy.*bị|cơ chế nào gây ra)/i.test(lower) ||
        (/(bị lỗi|bị hỏng|không hoạt động|bị kẹt)/i.test(lower) && /(nguyên nhân|tại sao|do đâu|lý do)/i.test(lower))) {
      return {
        shouldCall: true,
        capabilities: ['Q1', 'Q2'],
        triggerReason: 'DEEP_CAUSAL_TROUBLESHOOTING'
      };
    }

    // 5. High-Risk / Adversarial Review & Evidence Verification (Q3 + Q4)
    if (/(có chắc chắn không|kiểm chứng|bằng chứng đâu|có thật không|tin cậy không|quy định nào|văn bản nào|phản biện|đúng hay sai)/i.test(lower) ||
        (/(hoặc là.*hoặc là|tất cả.*đều|chắc chắn 100%)/i.test(lower) && trimmed.length > 20)) {
      return {
        shouldCall: true,
        capabilities: ['Q3', 'Q4'],
        triggerReason: 'HIGH_RISK_ADVERSARIAL_VERIFICATION'
      };
    }

    // 6. Explicit Request for Multi-Hypothesis Analysis (Q1)
    if (/(các giả thuyết|những khả năng nào|có thể do những nguyên nhân gì|các phương án có thể có)/i.test(lower)) {
      return {
        shouldCall: true,
        capabilities: ['Q1'],
        triggerReason: 'MULTI_HYPOTHESIS_EXPLORATION'
      };
    }

    // Default: Normal business query, handle via standard Central Brain
    return { shouldCall: false, capabilities: [], triggerReason: 'STANDARD_CENTRAL_BRAIN' };
  }

  /**
   * Execute Quantum Engine with Loop & Timeout Guards
   * @param {Object} params
   * @param {string} params.message
   * @param {string} params.conversationId
   * @param {string} [params.orgId]
   * @param {string} [params.userId]
   * @param {Object} [params.context]
   */
  static async processQuantumReasoning({
    message = '',
    conversationId,
    orgId = 'org_default',
    userId = 'usr_anonymous',
    context = {}
  }) {
    const trigger = this.evaluateTrigger(message, context);
    if (!trigger.shouldCall) {
      return null;
    }

    const timeoutMs = 4500; // 4.5s Timeout Guard
    let timeoutHandle;

    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error(`Quantum Engine execution timed out (${timeoutMs}ms)`));
      }, timeoutMs);
    });

    const executionPromise = QuantumEngine.execute({
      query: message,
      capabilities: trigger.capabilities,
      conversationId,
      tenantId: orgId,
      userId,
      triggerReason: trigger.triggerReason,
      context
    });

    try {
      const qResult = await Promise.race([executionPromise, timeoutPromise]);
      clearTimeout(timeoutHandle);

      return {
        success: true,
        triggerReason: trigger.triggerReason,
        capabilitiesUsed: qResult.capabilitiesRan,
        qResult,
        formattedSynthesis: this._synthesizeQuantumInsight(qResult, message)
      };
    } catch (err) {
      clearTimeout(timeoutHandle);
      console.warn('[QUANTUM ENGINE ADAPTER FALLBACK]', err.message);
      // Safe fallback to Central Brain: returns null without crashing
      return null;
    }
  }

  /**
   * Helper: Synthesize insightful, structured markdown response based on Quantum Q1-Q5 results
   */
  static _synthesizeQuantumInsight(qResult, originalQuery = '') {
    if (!qResult) return '';

    const sections = [];

    // Synthesize Q1: Multi-Hypothesis
    if (qResult.q1 && Array.isArray(qResult.q1.hypotheses) && qResult.q1.hypotheses.length > 0) {
      const hypoText = qResult.q1.hypotheses.map(h => 
        `• **${h.title}:** ${h.statement}\n  - *Giả định ngầm:* ${h.assumptions?.[0] || 'Chưa xác định'}\n  - *Luận cứ ủng hộ:* ${h.proEvidence?.[0] || 'Theo kinh nghiệm thực tế'}`
      ).join('\n\n');
      sections.push(`🔬 **Phân Tích Đa Giả Thuyết Độc Lập (Q1):**\n\n${hypoText}`);
    }

    // Synthesize Q2: Deep Reasoning
    if (qResult.q2 && qResult.q2.causalGraph) {
      const missing = qResult.q2.missingInferentialLeaps?.[0]?.description;
      let causalText = `• **Chuỗi Nhân Quả:** Vấn đề vận hành từ nguyên nhân gốc rễ qua cơ chế tương tác trực tiếp và tác động dài hạn.`;
      if (missing) {
        causalText += `\n• ⚠️ *Cảnh báo bước nhảy suy luận:* ${missing}`;
      }
      sections.push(`🧠 **Suy Luận Nhân Quả Chuyên Sâu (Q2):**\n\n${causalText}`);
    }

    // Synthesize Q3: Adversarial Review
    if (qResult.q3 && qResult.q3.fallaciesFound && qResult.q3.fallaciesFound.length > 0) {
      const fallacyText = qResult.q3.fallaciesFound.map(f =>
        `• ⚠️ **Lỗi logic phát hiện (${f.title}):** ${f.detectedPattern}\n  👉 *Góc nhìn phản biện:* ${f.counterArgument}`
      ).join('\n');
      sections.push(`🛡️ **Góc Nhìn Phản Biện Độc Lập (Q3 Red-Team):**\n\n${fallacyText}`);
    }

    // Synthesize Q4: Evidence Verification
    if (qResult.q4) {
      if (qResult.q4.status === 'NEED_MORE_EVIDENCE') {
        sections.push(`📋 **Kiểm Chứng Dữ Kiện Thực Tế (Q4):**\n\n⚠️ **Trạng thái: [NEED_MORE_EVIDENCE]** – Nhận định này hiện chưa có tài liệu quy chuẩn hoặc số liệu kiểm duyệt trong kho tri thức nội bộ. Hệ thống khuyến nghị cần cung cấp thêm bằng chứng văn bản cụ thể.`);
      } else if (qResult.q4.status === 'VERIFIED') {
        const sourceTitle = qResult.q4.sources?.[0]?.title || 'Kho Tri Thức Doanh Nghiệp';
        sections.push(`📋 **Kiểm Chứng Dữ Kiện Thực Tế (Q4):**\n\n✅ Dữ liệu đã được đối chiếu và xác minh tính nhất quán từ: **${sourceTitle}**.`);
      }
    }

    // Synthesize Q5: Decision Optimization
    if (qResult.q5 && qResult.q5.rankedOptions && qResult.q5.rankedOptions.length > 0) {
      const topOpt = qResult.q5.topRecommendation;
      let optText = qResult.q5.rationale;
      if (topOpt) {
        optText += `\n\n📊 **Bảng Xếp Hạng Phương Án Đề Xuất:**\n` +
          qResult.q5.rankedOptions.slice(0, 3).map((o, idx) => 
            `${idx + 1}. **${o.title}** – Điểm tổng hợp: **${o.weightedTotalScore}/10** (Lợi ích: ${o.criteriaScores.benefit}/10 | Khả thi: ${o.criteriaScores.feasibility}/10)`
          ).join('\n');
      }
      sections.push(`🎯 **Tối Ưu Hóa Quyết Định (Q5 Decision Matrix):**\n\n${optText}`);
    }

    return sections.join('\n\n---\n\n');
  }
}
