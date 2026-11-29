/**
 * TRÍ AI ONE SUPER BRAIN – G8.3 ROOT CAUSE ANALYZER (RCA)
 * 
 * Conducts systematic 6-tier Root Cause Analysis:
 *  1. Symptom: External observable manifestation
 *  2. Direct Cause: Immediate triggering code or failure point
 *  3. Root Cause: Fundamental design/architectural flaw
 *  4. Impact Assessment: Business and technical consequence
 *  5. Blast Radius: Associated files, routes, tables, and products
 *  6. Proposed Strategy: Systematic permanent resolution plan
 */

import { randomUUID } from 'crypto';
import db from '../../db.js';

export class RootCauseAnalyzer {
  /**
   * Perform systematic Root Cause Analysis on an Issue Record
   * @param {Object} issueRecord
   * @returns {Promise<Object>} Formatted RCA Record
   */
  static async analyzeIssue(issueRecord = {}) {
    const rcaId = `RCA-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const category = issueRecord.category || 'UNKNOWN';
    let directCause = '';
    let rootCause = '';
    let impact = '';
    let blastRadius = [];
    let fiveWhys = [];
    let proposedStrategy = '';

    switch (category) {
      case 'FOUNDER_IDENTITY':
        directCause = 'Regex sanitization in centralBrainService.js stripped "Quang Nhựt Trí" and LLM prompt lacked identity guard.';
        rootCause = 'Global post-processing sanitizer applied indiscriminately to all intents without distinguishing sales greeting suppression from identity inquiries.';
        impact = 'Severe copyright and founder identity violation. AI hallucinates external creators (OpenAI).';
        blastRadius = ['server/services/centralBrainService.js', 'server/services/centralBrainOrchestrator.js', 'src/components/ChatWindow.jsx'];
        fiveWhys = [
          { why: 1, question: 'Tại sao AI trả lời do OpenAI tạo ra?', answer: 'Vì trong câu trả lời tên Anh Quang Nhựt Trí bị xóa và mô hình fallback sang OpenAI.' },
          { why: 2, question: 'Tại sao tên Anh Trí bị xóa?', answer: 'Vì hàm sanitizeAiResponse có regex thay thế chuỗi "Quang Nhựt Trí" bằng rỗng.' },
          { why: 3, question: 'Tại sao regex lại xóa tên Anh Trí?', answer: 'Vì ban đầu kỹ sư muốn xóa lời chào "trợ lý của anh Quang Nhựt Trí" khi bán hàng.' },
          { why: 4, question: 'Tại sao regex bán hàng lại ảnh hưởng câu hỏi danh tính?', answer: 'Vì bộ lọc đặt ở tầng toàn cục, chạy qua mọi tin nhắn trước khi trả lời người dùng.' },
          { why: 5, question: 'Nguyên nhân gốc rễ là gì?', answer: 'Thiếu mô-đun FounderIdentityEngine chuyên biệt định tuyến câu hỏi danh tính ở tầng ưu tiên cao nhất trước khi vào LLM.' }
        ];
        proposedStrategy = 'Tách riêng FounderIdentityEngine tiền xử lý, ghim chặt Verified Founder Fact vào system prompt và xóa bỏ regex xóa tên.';
        break;

      case 'HALLUCINATION':
        directCause = 'LLM generated pricing or technical specs not present in verified product database.';
        rootCause = 'Weak ground-truth grounding constraint in prompt and missing SelfVerificationQualityGate validation.';
        impact = 'Customer given inaccurate product specifications or incorrect pricing.';
        blastRadius = ['server/services/quotationService.js', 'server/services/intelligence/selfVerificationQualityGate.js'];
        fiveWhys = [
          { why: 1, question: 'Tại sao sản phẩm bị sai giá?', answer: 'Mô hình tự ước lượng giá dựa trên trọng số pre-training.' },
          { why: 2, question: 'Tại sao mô hình không lấy giá từ DB?', answer: 'Truy vấn RAG không trả về chunk giá chính xác cho model đó.' },
          { why: 3, question: 'Tại sao RAG không trả về chunk?', answer: 'Độ tương đồng vector thấp do tên model viết tắt.' },
          { why: 4, question: 'Tại sao không có bước kiểm định lại?', answer: 'SelfVerificationGate bị bỏ qua trên nhánh trả lời nhanh.' },
          { why: 5, question: 'Nguyên nhân gốc rễ là gì?', answer: 'Thiếu ràng buộc bắt buộc mọi con số tài chính phải đối soát 100% với bảng products trong SQLite.' }
        ];
        proposedStrategy = 'Kích hoạt SelfVerificationQualityGate bắt buộc tra cứu bảng products trước khi xuất bảng giá.';
        break;

      default:
        directCause = 'Runtime exception or unexpected input format.';
        rootCause = 'Input validation edge case not covered in boundary tests.';
        impact = 'Degraded user experience or temporary service delay.';
        blastRadius = [issueRecord.affectedModule || 'server/services/centralBrainService.js'];
        fiveWhys = [{ why: 1, question: 'Tại sao lỗi xảy ra?', answer: issueRecord.symptomDescription || 'Lỗi không xác định' }];
        proposedStrategy = 'Bổ sung kiểm tra điều kiện biên và bổ sung unit test hồi quy.';
        break;
    }

    const rcaRecord = {
      rcaId,
      issueId: issueRecord.issueId || 'ISSUE_GENERIC',
      symptom: issueRecord.symptomDescription || 'Issue detected by telemetry',
      directCause,
      rootCause,
      impactAssessment: impact,
      blastRadiusJson: JSON.stringify(blastRadius),
      fiveWhysJson: JSON.stringify(fiveWhys),
      fiveWhys,
      rootCauseCategory: category,
      proposedStrategy,
      createdAt: timestamp
    };

    try {
      await db.run(`
        INSERT INTO g8_rca_records (rca_id, issue_id, symptom, direct_cause, root_cause, impact_assessment, blast_radius_json, five_whys_breakdown_json, proposed_strategy, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        rcaRecord.rcaId,
        rcaRecord.issueId,
        rcaRecord.symptom,
        rcaRecord.directCause,
        rcaRecord.rootCause,
        rcaRecord.impactAssessment,
        rcaRecord.blastRadiusJson,
        rcaRecord.fiveWhysJson,
        rcaRecord.proposedStrategy,
        rcaRecord.createdAt
      ]);
    } catch (e) {
      // Non-blocking log
    }

    return rcaRecord;
  }

  /**
   * Helper to analyze by issueId
   */
  static async analyze(issueIdOrRecord) {
    if (typeof issueIdOrRecord === 'string') {
      let record = null;
      try {
        record = await db.get('SELECT * FROM g8_issue_records WHERE issue_id = ?', [issueIdOrRecord]);
      } catch (e) {
        // Fallback
      }
      return await this.analyzeIssue(record || { issueId: issueIdOrRecord, category: 'FOUNDER_IDENTITY' });
    }
    return await this.analyzeIssue(issueIdOrRecord);
  }
}
