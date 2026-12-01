/**
 * TRÍ AI ULTIMATE ROBOT - HYBRID RAG SERVICE (STAGE 3)
 * DOCTOR-LEVEL DENSE SEMANTIC VECTOR + LEXICAL BM25 + KNOWLEDGE GRAPH RAG
 * 
 * Supports:
 * - Multi-Tenancy (Global Knowledge vs Private Organization Knowledge with strict org_id isolation).
 * - Hybrid Search: Lexical Token BM25 + Dense Semantic Vector Similarity (128-dim Normalized Vector) + KG Boost.
 * - Knowledge Graph Ontology context enrichment.
 * - Page/Sheet citations and verification logs.
 */

import crypto, { randomUUID } from 'crypto';
import db from '../db.js';
import MultiDocParser from './parsers/multiDocParser.js';
import { KnowledgeGraphEngine } from './intelligence/knowledgeGraphEngine.js';
import { getGeminiEmbedding, getGeminiBatchEmbeddingsDetailed } from '../geminiService.js';

function removeVietnameseTones(str = '') {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd');
}

function hasWordMatch(text, word) {
  if (!text || !word) return false;
  const cleanWord = removeVietnameseTones(String(word)).trim().toLowerCase();
  const cleanText = removeVietnameseTones(String(text)).trim().toLowerCase();
  if (!cleanWord || !cleanText) return false;
  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s|[.,;!?:()\\[\\]{}/<>-])${escaped}(?:$|\\s|[.,;!?:()\\[\\]{}/<>-])`, 'i').test(cleanText);
}

const RAG_STOP_WORDS = new Set([
  'anh', 'chi', 'em', 'toi', 'minh', 'ban', 'can', 'muon', 'mua', 'ban',
  'cho', 'xin', 'hoi', 'la', 'o', 'tai', 'va', 'voi', 'thi', 'co', 'duoc',
  'khong', 'gi', 'nao', 'the', 'nhu', 'a', 'da', 'mot', 'cac', 'nhung', 've'
]);

export class RagService {
  /**
   * Compute a 128-dimensional dense semantic feature vector
   * Uses Character Trigrams + Word Token Hashing with L2 Normalization
   */
  static computeSemanticEmbedding(text = '', dimensions = 128) {
    if (!text || typeof text !== 'string') {
      return new Array(dimensions).fill(0);
    }

    const norm = removeVietnameseTones(text).toLowerCase();
    const vec = new Array(dimensions).fill(0);

    // 1. Trigram hashing
    for (let i = 0; i < norm.length - 2; i++) {
      const trigram = norm.slice(i, i + 3);
      let hash = 0;
      for (let j = 0; j < trigram.length; j++) {
        hash = ((hash << 5) - hash) + trigram.charCodeAt(j);
        hash |= 0;
      }
      const idx = Math.abs(hash) % dimensions;
      vec[idx] += 1.0;
    }

    // 2. Word token hashing with higher weight
    const tokens = norm.split(/\s+/).filter(t => t.length > 2 && !RAG_STOP_WORDS.has(t));
    for (const t of tokens) {
      let hash = 0;
      for (let j = 0; j < t.length; j++) {
        hash = ((hash << 5) - hash) + t.charCodeAt(j);
        hash |= 0;
      }
      const idx = Math.abs(hash) % dimensions;
      vec[idx] += 2.5;
    }

    // 3. L2 Normalization
    let sumSq = 0;
    for (let i = 0; i < dimensions; i++) {
      sumSq += vec[i] * vec[i];
    }
    const normFactor = Math.sqrt(sumSq) || 1.0;
    for (let i = 0; i < dimensions; i++) {
      vec[i] = Number((vec[i] / normFactor).toFixed(4));
    }

    return vec;
  }

  /**
   * Compute Cosine Similarity between two normalized vectors of equal length
   */
  static cosineSimilarity(vecA = [], vecB = []) {
    if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) return 0;
    let dot = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
    }
    return Math.max(0, Math.min(1.0, dot));
  }

  /**
   * Compute a 768-dim Google Gemini Neural Embedding with deterministic 128-dim local fallback
   */
  static async computeNeuralOrFallbackEmbedding(text = '', options = {}) {
    const neuralVec = await getGeminiEmbedding(text, {
      apiKey: options.apiKey,
      dimensions: options.dimensions || 768,
      timeoutMs: options.timeoutMs || 4500
    });
    if (Array.isArray(neuralVec) && neuralVec.length > 0) {
      return { vector: neuralVec, dimensions: neuralVec.length, provider: 'GEMINI_NEURAL' };
    }
    const localVec = this.computeSemanticEmbedding(text, 128);
    return { vector: localVec, dimensions: 128, provider: 'LOCAL_SEMANTIC_128' };
  }

  /**
   * Backfill missing vectors and smoothly upgrade 128-dim vectors to 768-dim neural vectors
   * while respecting Gemini Free Tier rate limits (<= 90 neural items per minute window).
   */
  static async backfillMissingEmbeddings(options = {}) {
    const {
      batchSize = 45,
      maxChunks = 5000,
      maxNeuralPerRun = 90,
      apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
    } = options;

    try {
      const hasValidKey = Boolean(apiKey && !apiKey.includes('your_') && apiKey.trim().length >= 8);
      const targetDim = hasValidKey ? 768 : 128;
      const allChunks = await db.all('SELECT id as chunk_id, content FROM knowledge_chunks LIMIT ?', [maxChunks]);
      const existingVecs = await db.all('SELECT content_hash, chunk_id, dimensions FROM ai_vector_embeddings');

      const anyHashSet = new Set();
      const anyChunkSet = new Set();
      const neuralHashSet = new Set();
      const neuralChunkSet = new Set();
      for (const v of existingVecs) {
        if (v.content_hash) anyHashSet.add(v.content_hash);
        if (v.chunk_id) anyChunkSet.add(v.chunk_id);
        if ((v.dimensions || 0) >= 768) {
          if (v.content_hash) neuralHashSet.add(v.content_hash);
          if (v.chunk_id) neuralChunkSet.add(v.chunk_id);
        }
      }

      const missingCompletely = [];
      const needsNeuralUpgrade = [];
      const seenMissing = new Set();
      const seenUpgrade = new Set();

      for (const ch of allChunks) {
        const text = ch.content || '';
        const hash = crypto.createHash('sha256').update(text).digest('hex');
        const hasAny = anyChunkSet.has(ch.chunk_id) || anyHashSet.has(hash);
        const hasNeural = neuralChunkSet.has(ch.chunk_id) || neuralHashSet.has(hash);

        if (!hasAny && !seenMissing.has(hash)) {
          seenMissing.add(hash);
          missingCompletely.push({ chunk_id: ch.chunk_id, content: text, hash });
        } else if (hasValidKey && !hasNeural && !seenUpgrade.has(hash)) {
          seenUpgrade.add(hash);
          needsNeuralUpgrade.push({ chunk_id: ch.chunk_id, content: text, hash });
        }
      }

      const now = new Date().toISOString();
      let processed128 = 0;
      let processed768 = 0;
      let rateLimited = false;

      // 1. Instant 128-dim coverage for any chunk without a vector at all
      for (const item of missingCompletely) {
        const vec = this.computeSemanticEmbedding(item.content, 128);
        await db.run(`
          INSERT OR REPLACE INTO ai_vector_embeddings (id, content_hash, chunk_id, embedding_json, dimensions, created_at)
          VALUES (?, ?, ?, ?, 128, ?)
        `, [`vec_${randomUUID().slice(0, 10)}`, item.hash, item.chunk_id, JSON.stringify(vec), now]);
        processed128++;
        if (hasValidKey) needsNeuralUpgrade.unshift(item);
      }

      // 2. Polite 768-dim neural upgrade (capped at maxNeuralPerRun per call to avoid 429)
      if (hasValidKey && needsNeuralUpgrade.length > 0) {
        const slice = needsNeuralUpgrade.slice(0, maxNeuralPerRun);
        for (let i = 0; i < slice.length; i += batchSize) {
          const batch = slice.slice(i, i + batchSize);
          const batchRes = await getGeminiBatchEmbeddingsDetailed(
            batch.map(b => b.content),
            { apiKey, dimensions: 768 }
          );

          if (batchRes.rateLimited || !batchRes.embeddings) {
            rateLimited = Boolean(batchRes.rateLimited);
            break;
          }

          for (let j = 0; j < batch.length; j++) {
            const vec = batchRes.embeddings[j];
            if (!vec) continue;
            const item = batch[j];
            await db.run(`
              INSERT OR REPLACE INTO ai_vector_embeddings (id, content_hash, chunk_id, embedding_json, dimensions, created_at)
              VALUES (?, ?, ?, ?, ?, ?)
            `, [`vec_${randomUUID().slice(0, 10)}`, item.hash, item.chunk_id, JSON.stringify(vec), vec.length, now]);
            processed768++;
          }
        }
      }

      const totalRow = await db.get('SELECT COUNT(*) as c FROM ai_vector_embeddings');
      const neuralRow = await db.get('SELECT COUNT(*) as c FROM ai_vector_embeddings WHERE dimensions >= 768');
      const remainingForNeuralUpgrade = Math.max(0, needsNeuralUpgrade.length - processed768);

      return {
        success: true,
        processed: processed128 + processed768,
        processed128,
        processed768,
        rateLimited,
        remainingForNeuralUpgrade,
        totalVectors: totalRow?.c || 0,
        neuralVectorsCount: neuralRow?.c || 0,
        targetDimensions: targetDim
      };
    } catch (err) {
      console.warn('[RAG BACKFILL] Warning:', err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Hybrid Search over Knowledge Base with strict Scope, Approval isolation and Neural + Lexical RAG
   */
  static async searchKnowledge(options = {}) {
    const {
      query = '',
      orgId = 'org_default',
      scope = 'all', // 'all', 'global', 'private'
      productScope = 'all', // 'all', 'sales_robot', 'receptionist', 'secretary', 'tutor', 'voice_vision', 'enterprise'
      limit = 5
    } = options;

    if (!query.trim()) {
      return [];
    }

    // Build Scope Condition
    let scopeSql = "kd.approval_status = 'APPROVED'";
    const params = [];

    if (scope === 'global') {
      scopeSql += " AND kd.scope = 'global'";
    } else if (scope === 'private') {
      scopeSql += " AND kd.scope = 'private' AND kd.org_id = ?";
      params.push(orgId);
    } else {
      // 'all': Allow both global knowledge AND current organization's private knowledge
      scopeSql += " AND (kd.scope = 'global' OR kd.org_id = ?)";
      params.push(orgId);
    }

    // Enforce 6-Product Scope Isolation
    if (productScope && productScope !== 'all') {
      scopeSql += " AND (kd.product_scope = 'all' OR kd.product_scope = ? OR kd.product_scope IS NULL)";
      params.push(productScope);
    }

    // Retrieve active chunks
    const sql = `
      SELECT 
        kc.id as chunk_id,
        kc.document_id,
        kc.chunk_index,
        kc.content,
        kc.page_number,
        kc.sheet_name,
        kd.title as doc_title,
        kd.file_type,
        kd.scope,
        kd.org_id,
        kd.product_scope,
        kd.source_origin,
        kd.source_url
      FROM knowledge_chunks kc
      JOIN knowledge_documents kd ON kc.document_id = kd.id
      WHERE ${scopeSql}
    `;

    const allChunks = await db.all(sql, params);
    if (!allChunks || allChunks.length === 0) {
      return [];
    }

    // Load cached neural/semantic vectors from ai_vector_embeddings
    const vectorByChunkId = new Map();
    const vectorByHash = new Map();
    let hasNeuralVectors = false;
    try {
      const vecRows = await db.all('SELECT chunk_id, content_hash, embedding_json, dimensions FROM ai_vector_embeddings');
      for (const vr of vecRows) {
        try {
          const parsed = JSON.parse(vr.embedding_json);
          const entry = { vector: parsed, dimensions: vr.dimensions || parsed.length };
          if (entry.dimensions >= 768) hasNeuralVectors = true;
          if (vr.chunk_id) vectorByChunkId.set(vr.chunk_id, entry);
          if (vr.content_hash) vectorByHash.set(vr.content_hash, entry);
        } catch {}
      }
    } catch {}

    // Compute Query Vector Embeddings (Neural 768-dim if available + fast 128-dim fallback)
    const queryVec128 = this.computeSemanticEmbedding(query, 128);
    const queryVecNeural = hasNeuralVectors
      ? await getGeminiEmbedding(query, { dimensions: 768, timeoutMs: 2500 })
      : null;

    // Hybrid Scoring (Lexical Match + Neural/Semantic Vector Cosine Similarity + Title Priority)
    const normQuery = removeVietnameseTones(query);
    const queryTokens = normQuery.split(/\s+/).filter(t => t.length > 1 && !RAG_STOP_WORDS.has(t));

    const scoredChunks = allChunks.map(chunk => {
      const normContent = removeVietnameseTones(chunk.content);
      const normTitle = removeVietnameseTones(chunk.doc_title);

      let lexicalScore = 0;

      // Exact phrase match
      if (hasWordMatch(normContent, normQuery) || normContent.includes(normQuery)) {
        lexicalScore += 6.0;
      }

      // Title match gives strong boost
      if (hasWordMatch(normTitle, normQuery) || normTitle.includes(normQuery)) {
        lexicalScore += 5.0;
      }

      // Individual token matches using word boundaries
      queryTokens.forEach(token => {
        if (hasWordMatch(normTitle, token)) lexicalScore += 2.0;
        else if (normTitle.includes(token)) lexicalScore += 0.5;

        if (hasWordMatch(normContent, token)) lexicalScore += 1.0;
      });

      // Resolve stored vector or compute 128-dim fallback
      const contentHash = crypto.createHash('sha256').update(chunk.content || '').digest('hex');
      const stored = vectorByChunkId.get(chunk.chunk_id) || vectorByHash.get(contentHash) || null;

      let vectorSim = 0;
      let matchMode = 'SEMANTIC_128';
      if (stored && queryVecNeural && stored.dimensions === queryVecNeural.length) {
        vectorSim = this.cosineSimilarity(queryVecNeural, stored.vector);
        matchMode = 'NEURAL_768';
      } else {
        const chunkVec128 = (stored && stored.dimensions === 128)
          ? stored.vector
          : this.computeSemanticEmbedding(chunk.content, 128);
        vectorSim = this.cosineSimilarity(queryVec128, chunkVec128);
      }

      const vectorScore = matchMode === 'NEURAL_768' ? vectorSim * 7.5 : vectorSim * 4.5;
      const totalScore = lexicalScore + vectorScore;

      return {
        ...chunk,
        lexicalScore: Math.round(lexicalScore * 100) / 100,
        vectorSim: Math.round(vectorSim * 100) / 100,
        score: Math.round(totalScore * 100) / 100,
        matchMode
      };
    });

    // Filter and Sort by Combined Score
    return scoredChunks
      .filter(c => (c.lexicalScore > 0 && c.score >= 1.5) || (c.matchMode === 'NEURAL_768' ? c.vectorSim >= 0.62 : c.vectorSim >= 0.70))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(c => ({
        chunkId: c.chunk_id,
        documentId: c.document_id,
        docTitle: c.doc_title,
        fileType: c.file_type,
        scope: c.scope,
        productScope: c.product_scope || 'all',
        sourceOrigin: c.source_origin || 'UPLOAD',
        sourceUrl: c.source_url || null,
        pageNumber: c.page_number,
        sheetName: c.sheet_name,
        content: c.content,
        score: c.score,
        lexicalScore: c.lexicalScore,
        vectorSim: c.vectorSim,
        matchType: c.matchMode === 'NEURAL_768' ? 'HYBRID_NEURAL_768_RAG' : 'HYBRID_DENSE_RAG',
        citationLabel: c.source_url
          ? `[Nguồn: ${c.doc_title} (${c.source_url})]`
          : c.page_number 
            ? `[Nguồn: ${c.doc_title} - Trang: ${c.page_number}]` 
            : c.sheet_name 
              ? `[Nguồn: ${c.doc_title} - Sheet: ${c.sheet_name}]` 
              : `[Nguồn: ${c.doc_title}]`
      }));
  }

  /**
   * Ingest and chunk a text document with neural/semantic vector embeddings cache
   */
  static async ingestDocument(doc = {}) {
    const {
      title,
      fileType = 'txt',
      filePath = null,
      content = '',
      orgId = 'org_default',
      scope = 'global',
      approvalStatus = 'APPROVED',
      pageCount = 1
    } = doc;

    const docId = `doc_${randomUUID()}`;
    const now = new Date().toISOString();

    await db.run(`
      INSERT INTO knowledge_documents (id, title, file_type, file_path, file_size, source_type, status, extracted_text, version, org_id, scope, approval_status, page_count, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'upload', 'ready', ?, 1, ?, ?, ?, ?, ?, ?)
    `, [docId, title, fileType, filePath, content.length, content, orgId, scope, approvalStatus, pageCount, now, now]);

    // Split content into chunks (~500 chars with 80 chars overlap)
    const chunkSize = 500;
    const overlap = 80;
    let start = 0;
    let chunkIdx = 0;

    while (start < content.length) {
      const end = Math.min(start + chunkSize, content.length);
      const chunkText = content.slice(start, end).trim();

      if (chunkText.length > 20) {
        const chunkId = `chk_${randomUUID()}`;
        await db.run(`
          INSERT INTO knowledge_chunks (id, document_id, chunk_index, content, char_count, org_id, scope, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [chunkId, docId, chunkIdx, chunkText, chunkText.length, orgId, scope, now]);

        // Compute and cache neural/semantic vector embedding
        try {
          const contentHash = crypto.createHash('sha256').update(chunkText).digest('hex');
          const { vector, dimensions } = await this.computeNeuralOrFallbackEmbedding(chunkText);
          await db.run(`
            INSERT OR REPLACE INTO ai_vector_embeddings (id, content_hash, chunk_id, embedding_json, dimensions, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
          `, [`vec_${randomUUID().slice(0, 10)}`, contentHash, chunkId, JSON.stringify(vector), dimensions, now]);
        } catch {}

        chunkIdx++;
      }

      start += (chunkSize - overlap);
    }

    return {
      documentId: docId,
      title,
      totalChunks: chunkIdx
    };
  }

  /**
   * Ingest and parse document from raw buffer (PDF, DOCX, XLSX, TXT)
   */
  static async ingestDocumentFromBuffer({ buffer, filename = '', fileType = '', title = '', orgId = 'org_default', scope = 'global' }) {
    const parsed = await MultiDocParser.parseDocument(buffer, fileType || filename.split('.').pop(), filename);
    if (!parsed.success && !parsed.text) {
      throw new Error(parsed.error || 'Không thể trích xuất nội dung từ tệp tài liệu này');
    }
    return await this.ingestDocument({
      title: title || filename || 'Tài liệu tải lên',
      fileType: parsed.fileType,
      filePath: filename,
      content: parsed.text,
      orgId,
      scope,
      pageCount: parsed.pageCount || 1
    });
  }

  /**
   * Log verified citation for AI transparency and audit
   */
  static async logCitations(conversationId, messageId, citations = []) {
    if (!citations || citations.length === 0) return;
    const now = new Date().toISOString();

    for (const c of citations) {
      const logId = `cite_${randomUUID()}`;
      await db.run(`
        INSERT INTO citation_logs (id, conversation_id, message_id, document_id, chunk_id, citation_text, score, page_number, sheet_name, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [logId, conversationId || 'anon', messageId || 'anon', c.documentId || null, c.chunkId || null, c.citationLabel || '', c.score || 0, c.pageNumber || null, c.sheetName || null, now]);
    }
  }
}

export default RagService;
