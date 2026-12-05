/**
 * TRÍ AI – LIVING MEMORY CONSOLIDATOR ("VÒNG LẶP BỘ NHỚ SỐNG")
 *
 * Sáng lập & Chủ sở hữu: Anh Quang Nhựt Trí (1982 | Hotline: 0982441446 | quangnhuttri.com)
 *
 * Nhiệm vụ: Biến kiến trúc Bộ nhớ 6 tầng & Đồ thị Tri thức thành "sinh thể sống" tự động:
 * 1. Auto-Consolidate mỗi lượt hội thoại có ý nghĩa vào Episodic Memory (`ai_memory_episodes` + `ai_memories`).
 * 2. Tự động trích xuất thực thể khách hàng, SĐT, ngân sách, ngành nghề, sản phẩm vào Semantic Memory
 *    (`ai_memory_entities` + `ai_memories`) kèm phát hiện mâu thuẫn (`ai_memory_contradictions`).
 * 3. Tự động học & củng cố quy trình xử lý thực chiến vào Procedural Memory (`ai_memory_procedures`).
 * 4. Tự động đánh chỉ mục vector ngữ nghĩa cho ký ức và đồng bộ Đồ thị Tri thức (`KnowledgeGraphEngine`).
 */

import crypto, { randomUUID } from 'crypto';
import db from '../../db.js';
import { UnifiedMemoryCore, TRUTH_TYPES } from './unifiedMemoryCore.js';
import { HumanMemoryEngine } from './humanMemoryEngine.js';
import { KnowledgeGraphEngine } from './knowledgeGraphEngine.js';
import { RagService } from '../ragService.js';
import G12MultiAgentEngine from './g12MultiAgentEngine.js';

const SPECIALIST_STAGE_PROCEDURES = {
  HARDWARE_VISION_RESOLVED: {
    name: 'HARDWARE_OPTICAL_DIAGNOSTIC_SOP',
    trigger: 'Khách báo lỗi phần cứng, kẹt tiền/giấy, mắt đọc UV/IR/MG hoặc mã lỗi E-01..E-05',
    steps: [
      '1. Khoanh vùng triệu chứng cơ học vs quang học vs mạch nguồn.',
      '2. Hướng dẫn kiểm tra & vệ sinh cảm biến an toàn ngắt điện.',
      '3. Đề xuất hỗ trợ kỹ thuật viên tận nơi qua Hotline 0982441446 (Anh Trí).'
    ]
  },
  COFOUNDER_COUNCIL_RESOLVED: {
    name: 'EXECUTIVE_COFOUNDER_NEGOTIATION_SOP',
    trigger: 'Thương vụ lớn, đàm phán chiết khấu, hoặc đánh giá hợp đồng B2B',
    steps: [
      '1. Triệu tập Hội đồng 5 chuyên gia phản biện chéo (CFO, CLO, CTO, CMO, Chair).',
      '2. Bảo vệ biên lợi nhuận bằng TCO & chế độ bảo hành chính hãng 24 tháng.',
      '3. Đệ trình quyết sách cuối cùng lên Sáng lập Anh Quang Nhựt Trí phê duyệt.'
    ]
  },
  MARKET_RADAR_RESOLVED: {
    name: 'COMPETITOR_RADAR_COUNTER_STRATEGY',
    trigger: 'Khách so sánh đối thủ Xiudun, Modul, Oudis, Canon, Epson hoặc hỏi cảnh báo tiền giả',
    steps: [
      '1. Đối chiếu thông số cảm biến CIS/UV/IR/MG và tốc độ đếm thực tế.',
      '2. Cảnh báo rủi ro hàng trôi nổi không cập nhật phần mềm bắt polymer giả mới.',
      '3. Chốt ưu thế bảo hành chính hãng Anh Trí (0982441446).'
    ]
  },
  QUOTATION_CREATED: {
    name: 'FORMAL_VAT_QUOTATION_WORKFLOW',
    trigger: 'Khách yêu cầu lập bảng báo giá chính thức',
    steps: [
      '1. Xác định chính xác model, số lượng và đơn giá từ CSDL sản phẩm.',
      '2. Tính đúng thuế VAT 10% và thời hạn hiệu lực báo giá.',
      '3. Xin xác nhận hoặc gửi kèm thông tin liên hệ Sáng lập Anh Trí.'
    ]
  },
  QUOTATION_PENDING_APPROVAL: {
    name: 'FORMAL_VAT_QUOTATION_WORKFLOW',
    trigger: 'Khách yêu cầu lập bảng báo giá chính thức',
    steps: [
      '1. Xác định chính xác model, số lượng và đơn giá từ CSDL sản phẩm.',
      '2. Tính đúng thuế VAT 10% và thời hạn hiệu lực báo giá.',
      '3. Xin xác nhận trước khi phát hành chính thức.'
    ]
  },
  SALES_CONSULTATION_RESOLVED: {
    name: 'CONSULTATIVE_NEEDS_DISCOVERY_SOP',
    trigger: 'Khách tìm hiểu sản phẩm mới hoặc cần tư vấn chọn dòng máy phù hợp',
    steps: [
      '1. Hỏi rõ quy mô sử dụng (ngân hàng, tiệm vàng, văn phòng hay gia đình).',
      '2. Đề xuất 1-2 model đúng tầm giá và nhu cầu chống giả / công suất.',
      '3. Mời để lại SĐT hoặc gọi Hotline 0982441446 để giữ ưu đãi.'
    ]
  }
};

export class LivingMemoryConsolidator {
  /**
   * Đảm bảo hệ thống luôn có sẵn bộ quy trình thực chiến cốt lõi trong `ai_memory_procedures`
   */
  static async seedBaselineProcedures(tenantId = 'org_default') {
    const baselines = [
      SPECIALIST_STAGE_PROCEDURES.HARDWARE_VISION_RESOLVED,
      SPECIALIST_STAGE_PROCEDURES.COFOUNDER_COUNCIL_RESOLVED,
      SPECIALIST_STAGE_PROCEDURES.MARKET_RADAR_RESOLVED,
      SPECIALIST_STAGE_PROCEDURES.QUOTATION_CREATED,
      SPECIALIST_STAGE_PROCEDURES.SALES_CONSULTATION_RESOLVED
    ];

    let seeded = 0;
    for (const proc of baselines) {
      const existing = await db.get(
        'SELECT procedure_id FROM ai_memory_procedures WHERE procedure_name = ?',
        [proc.name]
      );
      if (!existing) {
        await HumanMemoryEngine.remember({
          memoryType: 'PROCEDURAL',
          subject: 'SOP_WORKFLOW',
          content: `${proc.name}: ${proc.steps.join(' ')}`,
          entityId: proc.name,
          source: 'SYSTEM_CORE_SOP',
          tenantId,
          sensitivity: 'INTERNAL',
          extraData: {
            procedureName: proc.name,
            triggerCondition: proc.trigger,
            steps: proc.steps
          }
        });
        seeded++;
      }
    }
    return { success: true, seeded };
  }

  /**
   * Trích xuất thực thể & dữ kiện ngữ nghĩa từ tin nhắn khách hàng
   */
  static extractSemanticSignals(message = '', recommendedProduct = null, customerInfo = null) {
    const signals = [];
    const text = String(message || '').trim();
    if (!text) return signals;

    // 1. Tên khách hàng
    const nameMatch = text.match(/(?:tôi|mình|anh|chị|em)\s+(?:tên\s+(?:là\s+)?|là\s+)([A-ZÀ-Ỹa-zà-ỹ][A-ZÀ-Ỹa-zà-ỹ\s]{1,30})(?=[,.\n!?]|$|\s+(?:đang|muốn|cần|ở|tại|sđt))/i);
    if (nameMatch && nameMatch[1]) {
      const cleanName = nameMatch[1].trim();
      if (cleanName.length >= 2 && cleanName.length <= 32 && !/(mua|cần|tìm|hỏi|xem)/i.test(cleanName)) {
        signals.push({
          subject: 'CUSTOMER_NAME',
          content: cleanName,
          entityName: cleanName,
          entityType: 'PERSON'
        });
      }
    } else if (customerInfo?.name && !customerInfo.name.startsWith('Khách ')) {
      signals.push({
        subject: 'CUSTOMER_NAME',
        content: customerInfo.name,
        entityName: customerInfo.name,
        entityType: 'PERSON'
      });
    }

    // 2. Số điện thoại
    const phoneMatch = text.match(/(?:\+?84|0)(?:3|5|7|8|9)\d{8}\b/);
    if (phoneMatch) {
      signals.push({
        subject: 'CUSTOMER_PHONE',
        content: phoneMatch[0],
        entityName: phoneMatch[0],
        entityType: 'CONTACT'
      });
    }

    // 3. Ngân sách dự kiến
    const budgetMatch = text.match(/(?:ngân sách|tầm|khoảng|dưới|tối đa)\s+(\d+(?:[.,]\d+)?)\s*(triệu|tr|củ|tỷ)/i);
    if (budgetMatch) {
      signals.push({
        subject: 'CUSTOMER_BUDGET',
        content: `${budgetMatch[1]} ${budgetMatch[2]}`.trim(),
        entityName: `Ngân sách ${budgetMatch[1]} ${budgetMatch[2]}`,
        entityType: 'BUDGET'
      });
    }

    // 4. Ngành nghề / Đơn vị sử dụng
    const orgMatch = text.match(/\b(ngân hàng|tiệm vàng|kho bạc|trường học|bệnh viện|văn phòng|công ty|siêu thị|nhà thuốc)\b/i);
    if (orgMatch) {
      signals.push({
        subject: 'CUSTOMER_BUSINESS_TYPE',
        content: orgMatch[1],
        entityName: orgMatch[1],
        entityType: 'ORGANIZATION'
      });
    }

    // 5. Sản phẩm đang quan tâm
    if (recommendedProduct?.name) {
      signals.push({
        subject: 'PRODUCT_INTEREST',
        content: recommendedProduct.name,
        entityName: recommendedProduct.name,
        entityType: 'PRODUCT',
        attributes: {
          price: recommendedProduct.price || 0,
          brand: recommendedProduct.brand || null,
          model: recommendedProduct.model || null
        }
      });
    }

    return signals;
  }

  /**
   * Củng cố ký ức sau mỗi lượt hội thoại (Episodic + Semantic + Procedural + Vector)
   */
  static async consolidateTurn({
    conversationId = null,
    orgId = 'org_default',
    userId = 'usr_anonymous',
    userMessage = '',
    assistantReply = '',
    stage = 'GENERAL',
    recommendedProduct = null,
    customerInfo = null
  } = {}) {
    const cleanMsg = String(userMessage || '').trim();
    if (!conversationId || cleanMsg.length < 4) {
      return { consolidated: false, reason: 'EMPTY_OR_TOO_SHORT' };
    }

    const resolvedIdentity = await G12MultiAgentEngine.resolveCanonicalCustomer({
      orgId,
      phone: customerInfo?.phone || '',
      userId,
      conversationId
    }).catch(() => null);

    const stableEntityId = resolvedIdentity?.canonicalKey && resolvedIdentity.canonicalKey !== 'usr_anonymous'
      ? resolvedIdentity.canonicalKey
      : (customerInfo?.phone || (userId && userId !== 'usr_anonymous' ? userId : conversationId));

    const results = {
      consolidated: true,
      episodeRecorded: false,
      semanticFactsSaved: 0,
      procedureReinforced: null,
      vectorsIndexed: 0
    };

    try {
      // 1. Working Context Update
      UnifiedMemoryCore.setWorkingContext(conversationId, {
        tenantId: orgId,
        userId: stableEntityId,
        lastStage: stage,
        lastUserMessage: cleanMsg.slice(0, 200),
        lastProduct: recommendedProduct?.name || null
      });

      // 2. Episodic Memory Consolidation (Ghi nhận tập ký ức hội thoại nếu câu hỏi có nội dung)
      if (cleanMsg.length >= 10) {
        const categoryMap = {
          HARDWARE_VISION_RESOLVED: 'TECHNICAL_SUPPORT',
          TECH_TROUBLESHOOTING_RESOLVED: 'TECHNICAL_SUPPORT',
          QUOTATION_CREATED: 'QUOTATION',
          QUOTATION_PENDING_APPROVAL: 'QUOTATION',
          COFOUNDER_COUNCIL_RESOLVED: 'EXECUTIVE_COUNCIL',
          MARKET_RADAR_RESOLVED: 'MARKET_INTELLIGENCE'
        };
        const category = categoryMap[stage] || 'CONSULTATION';
        const prodTag = recommendedProduct?.name ? ` [SP: ${recommendedProduct.name}]` : '';
        const summary = `Khách hỏi: "${cleanMsg.slice(0, 140)}"${prodTag}`;
        const outcome = assistantReply
          ? `[${stage}] ${String(assistantReply).replace(/\s+/g, ' ').slice(0, 180)}`
          : stage;

        const ep = await UnifiedMemoryCore.recordEpisode({
          conversationId,
          category,
          summary,
          outcome,
          tenantId: orgId
        });

        if (ep?.memoryId) {
          results.episodeRecorded = true;
          await this._indexMemoryVector(ep.memoryId, `${summary} ${outcome}`);
          results.vectorsIndexed++;
        }
      }

      // 3. Semantic Entity & Fact Extraction (với tự động phát hiện mâu thuẫn & SUPERSEDED)
      const signals = this.extractSemanticSignals(cleanMsg, recommendedProduct, customerInfo);
      for (const sig of signals) {
        const memRes = await HumanMemoryEngine.remember({
          memoryType: 'SEMANTIC',
          subject: sig.subject,
          content: sig.content,
          entityId: stableEntityId,
          source: 'LIVING_CONSOLIDATION',
          sourceReference: conversationId,
          tenantId: orgId,
          sensitivity: sig.subject === 'CUSTOMER_PHONE' ? 'CONFIDENTIAL' : 'INTERNAL',
          extraData: {
            entityName: sig.entityName,
            entityType: sig.entityType,
            attributes: sig.attributes || {}
          }
        });
        if (memRes?.memoryId) {
          results.semanticFactsSaved++;
          await this._indexMemoryVector(memRes.memoryId, `${sig.subject}: ${sig.content}`);
          results.vectorsIndexed++;
        }
      }

      // 4. Procedural Memory Reinforcement
      const procSpec = SPECIALIST_STAGE_PROCEDURES[stage];
      if (procSpec) {
        const existingProc = await db.get(
          'SELECT procedure_id, usage_count FROM ai_memory_procedures WHERE procedure_name = ?',
          [procSpec.name]
        );
        const now = new Date().toISOString();
        if (existingProc) {
          await db.run(
            'UPDATE ai_memory_procedures SET usage_count = usage_count + 1, updated_at = ? WHERE procedure_id = ?',
            [now, existingProc.procedure_id]
          );
          results.procedureReinforced = procSpec.name;
        } else {
          await HumanMemoryEngine.remember({
            memoryType: 'PROCEDURAL',
            subject: 'SOP_WORKFLOW',
            content: `${procSpec.name}: ${procSpec.steps.join(' ')}`,
            entityId: procSpec.name,
            source: 'LIVING_CONSOLIDATION',
            sourceReference: conversationId,
            tenantId: orgId,
            extraData: {
              procedureName: procSpec.name,
              triggerCondition: procSpec.trigger,
              steps: procSpec.steps
            }
          });
          results.procedureReinforced = procSpec.name;
        }
      }

      return results;
    } catch (err) {
      console.warn('[LIVING MEMORY CONSOLIDATOR] Warning:', err.message);
      return { consolidated: false, error: err.message };
    }
  }

  /**
   * Đánh chỉ mục vector 128-dim tức thời cho bản ghi ký ức (0ms latency impact)
   */
  static async _indexMemoryVector(memoryId, text) {
    if (!memoryId || !text) return;
    try {
      const clean = String(text).trim();
      const hash = crypto.createHash('sha256').update(`mem::${memoryId}::${clean}`).digest('hex');
      const vec = RagService.computeSemanticEmbedding(clean, 128);
      const now = new Date().toISOString();
      await db.run(
        `INSERT OR REPLACE INTO ai_vector_embeddings (id, content_hash, chunk_id, embedding_json, dimensions, created_at)
         VALUES (?, ?, ?, ?, 128, ?)`,
        [`vec_mem_${randomUUID().slice(0, 8)}`, hash, memoryId, JSON.stringify(vec), now]
      );
    } catch {}
  }

  /**
   * Đồng bộ toàn bộ Bộ Não Sống (Knowledge Graph + Baseline Procedures + Neural Vector Backfill)
   */
  static async syncFullLivingBrain({ orgId = 'org_default', runVectorBackfill = false, apiKey } = {}) {
    const kgResult = await KnowledgeGraphEngine.syncCatalogToGraph(orgId);
    const procResult = await this.seedBaselineProcedures(orgId);
    const vectorResult = runVectorBackfill
      ? await RagService.backfillMissingEmbeddings({ apiKey })
      : { skipped: true };

    const stats = await HumanMemoryEngine.getStats(orgId);
    return {
      success: true,
      knowledgeGraph: kgResult,
      procedures: procResult,
      vectorBackfill: vectorResult,
      brainStats: stats,
      syncedAt: new Date().toISOString()
    };
  }
}

export default LivingMemoryConsolidator;
