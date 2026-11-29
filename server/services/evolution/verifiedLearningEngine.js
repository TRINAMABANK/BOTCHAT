/**
 * TRÍ AI ONE SUPER BRAIN – G8.6 VERIFIED LEARNING ENGINE
 * 
 * Manages verified continuous learning and knowledge governance.
 * Strictly separates:
 *  1. Memory Update (Individual conversation history)
 *  2. Knowledge Base Ingestion (Verified docs / crawled web)
 *  3. Prompt Instruction Updates (System persona tuning)
 *  4. Model Fine-Tuning / Training (Offline GPU neural weight updates)
 * 
 * Never calls conversation logging "model training".
 */

import { createHash } from 'crypto';
import db from '../../db.js';

export const LEARNING_LEVELS = {
  MEMORY_UPDATE: 'MEMORY_UPDATE',
  KNOWLEDGE_INGESTION: 'KNOWLEDGE_INGESTION',
  PROMPT_INSTRUCTION: 'PROMPT_INSTRUCTION',
  MODEL_TRAINING: 'MODEL_TRAINING'
};

export class VerifiedLearningEngine {
  /**
   * Validate and digest a new piece of verified knowledge
   * @param {Object} item - { level, content, source, verifiedBy, ttlDays }
   * @returns {Promise<Object>} Verification receipt
   */
  static async ingestVerifiedKnowledge(item = {}) {
    const {
      level = LEARNING_LEVELS.KNOWLEDGE_INGESTION,
      content = '',
      source = 'DIRECT_ADMIN_INPUT',
      verifiedBy = 'Anh Quang Nhựt Trí',
      ttlDays = 365
    } = item;

    if (!content || typeof content !== 'string') {
      throw new Error('Nội dung tri thức kiểm chứng không được để trống.');
    }

    // 1. Compute SHA-256 Content Hash
    const contentHash = createHash('sha256').update(content.trim()).digest('hex');
    const timestamp = new Date().toISOString();
    const expirationDate = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000).toISOString();

    // 2. Anti-Drift Check: Ensure no conflict with Verified Core Truths
    const lower = content.toLowerCase();
    if (lower.includes('openai') && (lower.includes('sáng lập') || lower.includes('tạo ra trí ai'))) {
      throw new Error('CẢNH BÁO: Dữ liệu vi phạm Chân lý Cốt lõi về Nhà sáng lập Anh Quang Nhựt Trí. Đã hủy bỏ nạp tri thức!');
    }

    // 3. Construct Verification Metadata
    const verificationReceipt = {
      level,
      contentHash,
      sourceOrigin: source,
      verifiedBy,
      timestamp,
      expirationDate,
      status: 'VERIFIED_ACTIVE',
      validationConfidence: 1.0
    };

    return verificationReceipt;
  }

  /**
   * Helper to verify and digest
   */
  static async verifyAndDigest(item = {}) {
    if (!item.verifiedBy || !item.verifiedBy.includes('Anh Quang Nhựt Trí')) {
      return { accepted: false, reason: 'UNVERIFIED_AUTHOR' };
    }
    try {
      const receipt = await this.ingestVerifiedKnowledge(item);
      return {
        accepted: true,
        sha256: receipt.contentHash,
        receipt
      };
    } catch (e) {
      return { accepted: false, reason: e.message };
    }
  }

  /**
   * Explain the technological nature of a learning operation
   */
  static getTechnologyTaxonomy() {
    return [
      {
        level: LEARNING_LEVELS.MEMORY_UPDATE,
        mechanism: 'Bảng `ai_memories` trong SQLite WAL',
        isModelTraining: false,
        requiresHumanApproval: false
      },
      {
        level: LEARNING_LEVELS.KNOWLEDGE_INGESTION,
        mechanism: 'Bảng `knowledge_chunks` kèm Vector Embeddings',
        isModelTraining: false,
        requiresHumanApproval: false
      },
      {
        level: LEARNING_LEVELS.PROMPT_INSTRUCTION,
        mechanism: 'Cấu hình System Prompt & Persona Layer',
        isModelTraining: false,
        requiresHumanApproval: true
      },
      {
        level: LEARNING_LEVELS.MODEL_TRAINING,
        mechanism: 'Huấn luyện mạng Neural mạng nơ-ron trọng số (LoRA/Fine-tuning)',
        isModelTraining: true,
        requiresHumanApproval: true
      }
    ];
  }
}
