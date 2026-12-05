/**
 * DAILY BRAIN DIGEST & VOICE/CHAT TEACHER SERVICE (MỤC 1 + MỤC 2)
 *
 * Capabilities:
 * 1. Compiles real difficult cases from SQLite (`unanswered_questions`, `g14_reward_signals`, `g14_sleep_cycles`)
 *    into a numbered Morning Digest sent at 08:00 VN time via Telegram & Web Admin (and `/cakho` on demand).
 * 2. Accepts Owner teachings via Telegram text/voice/reply (`Số 1: ...`, `Dạy não: ...`, `Từ nay ...`):
 *    - Resolves unanswered question gaps into APPROVED active `learning_knowledge_entries` (Priority 1 runtime lookup).
 *    - Saves sales/consulting rules into `ai_memory_procedures` via `HumanMemoryEngine` so G16 recalls them live.
 */

import db from '../../db.js';
import { callGemini } from '../../geminiService.js';
import { LearningIngestionEngine } from './learningIngestionEngine.js';
import { HumanMemoryEngine } from './humanMemoryEngine.js';

function escapeHtml(text = '') {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function summarizeRuleTitle(text = '') {
  const words = String(text || '').trim().split(/\s+/).slice(0, 8).join(' ');
  return `OWNER_TAUGHT: ${words || 'Kinh nghiệm bán hàng Anh Trí'}`.slice(0, 90);
}

function extractTriggerKeywords(text = '') {
  const lower = String(text || '').toLowerCase();
  const stop = new Set([
    'dạy', 'não', 'từ', 'nay', 'nếu', 'khi', 'khách', 'hỏi', 'thì', 'nhớ', 'bảo', 'họ',
    'trả', 'lời', 'rằng', 'giúp', 'anh', 'em', 'là', 'của', 'cho', 'với', 'và', 'các',
    'một', 'có', 'không', 'bán', 'mua', 'hàng', 'máy', 'loại', 'nào', 'vào', 'trong',
    'dữ', 'liệu', 'tình', 'huống', 'số', 'câu', 'này', 'được', 'chưa', 'về', 'đến'
  ]);
  const tokens = lower.replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter((t) => t.length >= 2 && !stop.has(t));
  return [...new Set(tokens)].slice(0, 8).join(', ') || 'tư vấn bán hàng';
}

export class DailyBrainDigestService {
  /**
   * Gather top unresolved difficult cases & G14 sleep telemetry strictly from SQLite.
   */
  static async collectDifficultCases({ orgId = 'org_default', limit = 5 } = {}) {
    const [gaps, painSignals, latestSleep] = await Promise.all([
      db.all(
        `SELECT id, question, failure_reason, priority, hit_count, related_product_name, updated_at
         FROM unanswered_questions
         WHERE status IN ('NEW', 'WAITING_KNOWLEDGE')
         ORDER BY updated_at DESC, hit_count DESC, CASE priority WHEN 'URGENT' THEN 1 WHEN 'HIGH' THEN 2 ELSE 3 END
         LIMIT ?`,
        [limit]
      ).catch(() => []),
      db.all(
        `SELECT signal_id, conversation_id, context_summary, target_procedure, created_at
         FROM g14_reward_signals
         WHERE org_id = ? AND signal_type = 'PAIN_CORRECTION'
         ORDER BY created_at DESC
         LIMIT 3`,
        [orgId]
      ).catch(() => []),
      db.get(
        `SELECT cycle_date, episodes_reviewed, positive_patterns_learned, negative_patterns_pruned
         FROM g14_sleep_cycles
         WHERE org_id = ?
         ORDER BY created_at DESC
         LIMIT 1`,
        [orgId]
      ).catch(() => null)
    ]);

    const cases = [];
    for (const g of gaps || []) {
      cases.push({
        index: cases.length + 1,
        type: 'GAP',
        id: g.id,
        question: g.question,
        reason: g.failure_reason || 'PRODUCT_NOT_FOUND',
        priority: g.priority || 'MEDIUM',
        hitCount: Number(g.hit_count || 1)
      });
    }
    for (const p of painSignals || []) {
      if (cases.length >= limit) break;
      cases.push({
        index: cases.length + 1,
        type: 'PAIN',
        id: p.signal_id,
        question: p.context_summary || p.target_procedure || 'Phản hồi bị đánh dấu 👎 trên Admin',
        reason: 'ADMIN_THUMBS_DOWN',
        priority: 'HIGH',
        hitCount: 1
      });
    }

    return { cases, latestSleep, gapCount: (gaps || []).length, painCount: (painSignals || []).length };
  }

  /**
   * Build Telegram HTML digest of difficult cases for 08:00 AM briefing or `/cakho` command.
   */
  static async buildDifficultCasesTelegramHtml({ orgId = 'org_default', limit = 5 } = {}) {
    const { cases, latestSleep } = await this.collectDifficultCases({ orgId, limit });
    const sleepLine = latestSleep
      ? `🧬 <i>Chu kỳ ngủ G14 (${escapeHtml(latestSleep.cycle_date)}): rà ${latestSleep.episodes_reviewed || 0} hội thoại, +${latestSleep.positive_patterns_learned || 0} mẫu thắng, -${latestSleep.negative_patterns_pruned || 0} ca nhắc nhở.</i>\n\n`
      : '';

    if (!cases.length) {
      return (
        `☀️ <b>BÁO CÁO CA KHÓ & TỰ KIỂM ĐIỂM TRÍ AI</b>\n\n` +
        sleepLine +
        `✅ Hiện tại <b>không có câu hỏi bị vấp hoặc ca bị 👎 nào đang tồn đọng</b> trong hệ thống ạ.\n` +
        `💡 Anh vẫn có thể bấm micro nói <i>"Dạy não: từ nay khi khách hỏi..."</i> bất kỳ lúc nào để cấy thêm kinh nghiệm vào não!`
      );
    }

    const reasonLabelMap = {
      PRODUCT_NOT_FOUND: 'Chưa có sản phẩm/dữ liệu',
      MISIDENTIFIED_PRODUCT: 'Nhầm dòng máy',
      UNCERTAIN_SPEC_PRICE: 'Thiếu thông số/giá',
      CUSTOMER_COMPLAINT: 'Khách phản hồi chưa đúng',
      STAFF_HELP_REQUIRED: 'Khách xin gặp nhân viên',
      ADMIN_THUMBS_DOWN: 'Admin bấm 👎 nhắc sửa'
    };

    const lines = cases.map((c) => {
      const label = reasonLabelMap[c.reason] || c.reason;
      const repeatBadge = c.hitCount > 1 ? ` (hỏi ${c.hitCount} lần)` : '';
      return (
        `<b>${c.index}.</b> "${escapeHtml(c.question)}"\n` +
        `   ⚠️ <i>${escapeHtml(label)}${escapeHtml(repeatBadge)}</i>`
      );
    });

    return (
      `🧠 <b>BÁO CÁO CA KHÓ CẦN SẾP DẠY (${cases.length} ca)</b>\n\n` +
      sleepLine +
      `${lines.join('\n\n')}\n\n` +
      `🎙️ <b>Cách dạy nhanh (nói Voice hoặc nhắn):</b>\n` +
      `• Sửa ca trên: <code>/day Số 1: Bên anh chuyên máy đếm tiền, chưa kinh doanh mặt hàng này...</code>\n` +
      `• Dạy mẹo chung: <code>Dạy não: ai hỏi Silicon MC-2300 nhớ nhấn mạnh bảo hành tận nơi 12 tháng</code>`
    );
  }

  /**
   * Detect whether an Owner message (typed or transcribed from voice) is a Brain teaching instruction.
   */
  static isTeachingCommand(text = '', isReplyToDigest = false) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    if (/^\/day(?:\s|$)/i.test(clean)) return true;
    if (/^(?:dạy\s+não|day\s+nao|dạy\s+bot|day\s+bot|nạp\s+kiến\s+thức|nap\s+kien\s+thuc|bổ\s+sung\s+kiến\s+thức|từ\s+nay\s+(?:ai|khách|nếu|khi)|khi\s+khách\s+hỏi|nếu\s+khách\s+hỏi|sửa\s+(?:lại\s+)?câu\s+trả\s+lời|ghi\s+nhớ\s+quy\s+tắc)/i.test(clean)) {
      return true;
    }
    if (/^(?:số|ca|mục)\s*\d+\s*[:.\-]/i.test(clean)) return true;
    if (isReplyToDigest && clean.length >= 6) return true;
    return false;
  }

  /**
   * Parse Owner's text/voice teaching into either a specific Gap Q&A fix or a Procedural Sales Rule,
   * then persist into SQLite (`learning_knowledge_entries` APPROVED +/or `ai_memory_procedures`).
   */
  static async teachFromOwnerInput({
    text = '',
    orgId = 'org_default',
    sourceLabel = 'Telegram',
    isReplyToDigest = false
  } = {}) {
    const raw = String(text || '').trim().replace(/^\/day\s*/i, '').trim();
    if (!raw || raw.length < 4) {
      return {
        success: false,
        error: 'Nội dung dạy còn quá ngắn. Ví dụ: /day Số 1: ... hoặc Dạy não: từ nay khi khách hỏi...'
      };
    }

    // 1. Check if teaching targets a numbered difficult case ("Số 1: ...", "1: ...")
    const numMatch = raw.match(/^(?:(?:số|so|ca|mục|muc)\s*)?(\d+)\s*[:.\-\s]\s*(.+)$/i);
    if (numMatch) {
      const targetIndex = parseInt(numMatch[1], 10);
      const answerBody = numMatch[2].trim();
      const { cases } = await this.collectDifficultCases({ orgId, limit: 8 });
      const targetCase = cases.find((c) => c.index === targetIndex) || null;

      if (targetCase && answerBody.length >= 4) {
        if (targetCase.type === 'GAP') {
          const ingested = await LearningIngestionEngine.ingestKnowledge({
            unansweredQuestionId: targetCase.id,
            entryType: 'FAQ',
            standardQuestion: targetCase.question,
            standardAnswer: answerBody,
            relatedTopic: 'Sếp Trí đào tạo qua Telegram',
            orgId: 'default',
            sourceType: 'TXT',
            textContent: answerBody,
            approvedBy: sourceLabel,
            isDraft: false
          });
          await LearningIngestionEngine.approveKnowledge(ingested.entryId, sourceLabel);

          return {
            success: true,
            mode: 'GAP_RESOLVED_AND_APPROVED',
            caseIndex: targetIndex,
            question: targetCase.question,
            taughtRule: answerBody,
            entryId: ingested.entryId
          };
        }

        // PAIN signal -> save as procedural rule & store in ai_memory_procedures
        const proc = await this._saveProceduralRule({
          procedureName: summarizeRuleTitle(targetCase.question),
          triggerCondition: extractTriggerKeywords(targetCase.question),
          ruleText: `Với tình huống "${targetCase.question}": ${answerBody}`,
          orgId,
          sourceLabel
        });
        await db.run('DELETE FROM g14_reward_signals WHERE signal_id = ?', [targetCase.id]).catch(() => {});
          return {
            success: true,
            mode: 'PAIN_RULE_SAVED',
            caseIndex: targetIndex,
            question: targetCase.question,
            taughtRule: answerBody,
            procedureId: proc.procedureId,
            procedureName: proc.procedureName
          };
      }
    }

    // 2. Check explicit Q&A structure ("khi khách hỏi X thì trả lời Y" or "hỏi: ... đáp: ...")
    let stripped = raw
      .replace(/^(?:dạy\s+não|day\s+nao|dạy\s+bot|day\s+bot|ghi\s+nhớ\s+quy\s+tắc|ghi\s+nhớ|từ\s+nay)\s*[:,\-]?\s*/i, '')
      .trim();

    const qaMatch = stripped.match(/^(?:khi\s+khách\s+hỏi|nếu\s+khách\s+hỏi|ai\s+hỏi|khách\s+hỏi|hỏi\s*:)\s*["“]?(.+?)["”]?\s*(?:thì\s+(?:trả\s+lời|nói|bảo|đáp|nhấn\s+mạnh)|đáp\s*:)\s*(.+)$/i);
    if (qaMatch) {
      const qTopic = qaMatch[1].trim();
      const aRule = qaMatch[2].trim();

      // Check if it resolves an existing GAP
      const matchingGap = await db.get(
        `SELECT id, question FROM unanswered_questions WHERE status IN ('NEW', 'WAITING_KNOWLEDGE') AND LOWER(question) LIKE ? LIMIT 1`,
        [`%${qTopic.toLowerCase().slice(0, 30)}%`]
      ).catch(() => null);

      if (matchingGap) {
        const ingested = await LearningIngestionEngine.ingestKnowledge({
          unansweredQuestionId: matchingGap.id,
          entryType: 'FAQ',
          standardQuestion: matchingGap.question,
          standardAnswer: aRule,
          relatedTopic: 'Sếp Trí đào tạo qua Telegram',
          orgId: 'default',
          sourceType: 'TXT',
          textContent: aRule,
          approvedBy: sourceLabel,
          isDraft: false
        });
        await LearningIngestionEngine.approveKnowledge(ingested.entryId, sourceLabel);
        return {
          success: true,
          mode: 'GAP_RESOLVED_AND_APPROVED',
          question: matchingGap.question,
          taughtRule: aRule,
          entryId: ingested.entryId
        };
      }

      // Save as procedural rule so product catalog prices still work alongside Anh Trí's advice!
      const proc = await this._saveProceduralRule({
        procedureName: summarizeRuleTitle(qTopic),
        triggerCondition: extractTriggerKeywords(qTopic),
        ruleText: `Khi khách hỏi "${qTopic}": ${aRule}`,
        orgId,
        sourceLabel
      });
      return {
        success: true,
        mode: 'PROCEDURAL_RULE_SAVED',
        question: qTopic,
        taughtRule: aRule,
        procedureId: proc.procedureId,
        procedureName: proc.procedureName
      };
    }

    // 3. If replying directly to the digest without numbering, resolve #1 open gap if present
    if (isReplyToDigest) {
      const { cases } = await this.collectDifficultCases({ orgId, limit: 1 });
      if (cases.length === 1 && cases[0].type === 'GAP') {
        const ingested = await LearningIngestionEngine.ingestKnowledge({
          unansweredQuestionId: cases[0].id,
          entryType: 'FAQ',
          standardQuestion: cases[0].question,
          standardAnswer: stripped,
          relatedTopic: 'Sếp Trí đào tạo qua Telegram',
          orgId: 'default',
          sourceType: 'TXT',
          textContent: stripped,
          approvedBy: sourceLabel,
          isDraft: false
        });
        await LearningIngestionEngine.approveKnowledge(ingested.entryId, sourceLabel);
        return {
          success: true,
          mode: 'GAP_RESOLVED_AND_APPROVED',
          question: cases[0].question,
          taughtRule: stripped,
          entryId: ingested.entryId
        };
      }
    }

    // 4. Optional Gemini extraction for free-form spoken instructions
    let finalTrigger = extractTriggerKeywords(stripped);
    let finalRule = stripped;
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (process.env.NODE_ENV !== 'test' && apiKey && !apiKey.includes('your_') && stripped.length > 15) {
      try {
        const aiJson = await callGemini(
          `Chuẩn hóa lời dạy bán hàng của Sếp Anh Trí thành 1 quy tắc ngắn gọn, rõ ràng để AI bán hàng áp dụng.\nLời Sếp: "${stripped}"\nTrả về JSON duy nhất: { "triggerKeywords": "từ khóa kích hoạt cách nhau dấu phẩy", "rule": "Nội dung quy tắc súc tích" }`,
          { apiKey, temperature: 0.1, maxOutputTokens: 300, jsonMode: true, timeoutMs: 8000 }
        );
        if (aiJson) {
          const parsed = JSON.parse(aiJson.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
          if (parsed?.triggerKeywords) finalTrigger = String(parsed.triggerKeywords).slice(0, 120);
          if (parsed?.rule) finalRule = String(parsed.rule).slice(0, 800);
        }
      } catch {}
    }

    const proc = await this._saveProceduralRule({
      procedureName: summarizeRuleTitle(finalRule),
      triggerCondition: finalTrigger,
      ruleText: finalRule,
      orgId,
      sourceLabel
    });

    return {
      success: true,
      mode: 'PROCEDURAL_RULE_SAVED',
      question: finalTrigger,
      taughtRule: finalRule,
      procedureId: proc.procedureId,
      procedureName: proc.procedureName
    };
  }

  static async _saveProceduralRule({ procedureName, triggerCondition, ruleText, orgId = 'org_default', sourceLabel = 'Telegram' }) {
    const cleanName = procedureName.startsWith('OWNER_TAUGHT_')
      ? procedureName
      : `OWNER_TAUGHT_${procedureName.replace(/^OWNER_TAUGHT:\s*/i, '')}`.slice(0, 96);

    const memRes = await HumanMemoryEngine.remember({
      memoryType: 'PROCEDURAL',
      content: ruleText,
      subject: triggerCondition,
      entityId: 'owner_tri',
      source: sourceLabel,
      confidence: 1.0,
      ownerId: 'owner_tri',
      tenantId: orgId,
      sensitivity: 'PUBLIC',
      extraData: {
        procedureName: cleanName,
        triggerCondition,
        steps: [ruleText]
      }
    });

    const existingProc = await db.get(
      'SELECT procedure_id FROM ai_memory_procedures WHERE procedure_name = ?',
      [cleanName]
    ).catch(() => null);

    const nowIso = new Date().toISOString();
    let finalProcId = existingProc?.procedure_id || null;
    if (!existingProc && memRes?.memoryId) {
      finalProcId = `proc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await db.run(
        `INSERT INTO ai_memory_procedures (
          procedure_id, memory_id, procedure_name, trigger_condition, steps_json,
          success_rate, usage_count, is_verified, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 1.0, 50, 1, ?, ?)`,
        [
          finalProcId,
          memRes.memoryId,
          cleanName,
          triggerCondition,
          JSON.stringify([ruleText]),
          nowIso,
          nowIso
        ]
      ).catch(() => {});
    } else if (existingProc) {
      await db.run(
        'UPDATE ai_memory_procedures SET steps_json = ?, trigger_condition = ?, usage_count = MAX(usage_count, 50), is_verified = 1, updated_at = ? WHERE procedure_id = ?',
        [JSON.stringify([ruleText]), triggerCondition, nowIso, existingProc.procedure_id]
      ).catch(() => {});
    }

    return { procedureId: finalProcId, procedureName: cleanName, triggerCondition, ruleText };
  }

  /**
   * List recent Owner-taught procedural rules (G16) & Telegram-approved FAQs newest-first.
   */
  static async listOwnerTaughtItems({ orgId = 'org_default', limit = 10 } = {}) {
    const [ruleRows, faqRows] = await Promise.all([
      db.all(
        `SELECT p.procedure_id, p.memory_id, p.procedure_name, p.trigger_condition, p.steps_json, p.updated_at
         FROM ai_memory_procedures p
         LEFT JOIN ai_memories m ON p.memory_id = m.memory_id
         WHERE p.is_verified = 1 AND p.procedure_name LIKE 'OWNER_TAUGHT_%'
           AND (m.tenant_id = ? OR m.tenant_id IS NULL OR m.tenant_id = 'org_default')
         ORDER BY p.updated_at DESC
         LIMIT ?`,
        [orgId, limit]
      ).catch(() => []),
      db.all(
        `SELECT id, unanswered_question_id, standard_question, standard_answer, updated_at
         FROM learning_knowledge_entries
         WHERE is_active = 1 AND approval_status = 'APPROVED'
           AND (related_topic LIKE '%Telegram%' OR approved_by LIKE '%Telegram%' OR approved_by LIKE '%Anh Trí%')
         ORDER BY updated_at DESC
         LIMIT ?`,
        [limit]
      ).catch(() => [])
    ]);

    const merged = [];
    for (const r of ruleRows || []) {
      let answer = '';
      try {
        const steps = JSON.parse(r.steps_json || '[]');
        answer = Array.isArray(steps) && steps[0] ? String(steps[0]) : '';
      } catch {}
      merged.push({
        type: 'RULE',
        id: r.procedure_id,
        memoryId: r.memory_id || null,
        topic: r.trigger_condition || r.procedure_name,
        answer,
        updatedAt: r.updated_at || ''
      });
    }
    for (const f of faqRows || []) {
      merged.push({
        type: 'FAQ',
        id: f.id,
        gapId: f.unanswered_question_id || null,
        topic: f.standard_question || '',
        answer: f.standard_answer || '',
        updatedAt: f.updated_at || ''
      });
    }

    merged.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    return merged.slice(0, limit).map((item, idx) => ({ index: idx + 1, ...item }));
  }

  /**
   * Format numbered list of recent teachings for `/dsday` / `/luat`.
   */
  static async buildTaughtListTelegramHtml({ orgId = 'org_default', limit = 8 } = {}) {
    const items = await this.listOwnerTaughtItems({ orgId, limit });
    if (!items.length) {
      return {
        textHtml:
          '📚 <b>DANH SÁCH KIẾN THỨC SẾP ĐÃ DẠY QUA TELEGRAM</b>\n\n' +
          'Hiện chưa có bài học hoặc quy tắc nào do Sếp dạy từ Telegram ạ.\n' +
          '💡 Anh có thể nhắn <code>Dạy não: khi khách hỏi ... thì trả lời ...</code> hoặc nói Voice để dạy bất kỳ lúc nào!',
        inlineKeyboard: []
      };
    }

    const lines = items.map((it) => {
      const badge = it.type === 'FAQ' ? 'Ca khó đã duyệt' : 'Quy tắc G16';
      const shortAns = it.answer.length > 140 ? `${it.answer.slice(0, 140)}…` : it.answer;
      return (
        `<b>${it.index}.</b> [${badge}] 🏷️ <code>${escapeHtml(it.topic)}</code>\n` +
        `   💡 ${escapeHtml(shortAns)}`
      );
    });

    const textHtml =
      `📚 <b>KIẾN THỨC ANH TRÍ VỪA DẠY (${items.length} mục mới nhất)</b>\n\n` +
      `${lines.join('\n\n')}\n\n` +
      `✏️ <b>Sửa lại câu dạy sai:</b>\n<code>/sualuat Số 1: Nội dung trả lời đúng mới</code>\n` +
      `🗑️ <b>Xóa hẳn bài dạy nhầm:</b>\n<code>/xoaluat Số 1</code>`;

    const quickButtons = items.slice(0, 4).map((it) => ({
      text: `🗑️ Xóa #${it.index}`,
      callback_data: `cb:delteach:${it.type === 'FAQ' ? 'F' : 'R'}:${it.id}`.slice(0, 64)
    }));

    const inlineKeyboard = quickButtons.length ? [quickButtons.slice(0, 2), quickButtons.slice(2, 4)].filter((r) => r.length) : [];
    return { textHtml, inlineKeyboard };
  }

  /**
   * Edit an existing Owner-taught rule or FAQ by 1-based index (from `/dsday`) or explicit ID.
   */
  static async updateOwnerTaughtItem({ targetIndex = null, itemType = null, itemId = null, newAnswer = '', orgId = 'org_default', sourceLabel = 'Anh Trí (Telegram)' } = {}) {
    const cleanAnswer = String(newAnswer || '').trim();
    if (cleanAnswer.length < 3) {
      return { success: false, error: 'Nội dung sửa còn quá ngắn. Ví dụ: /sualuat Số 1: Bảo hành 24 tháng tận nơi' };
    }

    const items = await this.listOwnerTaughtItems({ orgId, limit: 20 });
    const target = targetIndex != null
      ? items.find((i) => i.index === Number(targetIndex))
      : items.find((i) => i.id === itemId && (!itemType || i.type === itemType));

    if (!target) {
      return { success: false, error: `Không tìm thấy bài đã dạy số ${targetIndex || itemId}. Anh gõ /dsday để xem lại số thứ tự ạ.` };
    }

    const nowIso = new Date().toISOString();
    if (target.type === 'FAQ') {
      await db.run(
        `UPDATE learning_knowledge_entries
         SET standard_answer = ?, extracted_content = ?, approved_by = ?, updated_at = ?
         WHERE id = ?`,
        [cleanAnswer, cleanAnswer, sourceLabel, nowIso, target.id]
      );
    } else {
      await db.run(
        `UPDATE ai_memory_procedures
         SET steps_json = ?, updated_at = ?
         WHERE procedure_id = ?`,
        [JSON.stringify([cleanAnswer]), nowIso, target.id]
      );
      if (target.memoryId) {
        await db.run(
          'UPDATE ai_memories SET content = ?, updated_at = ? WHERE memory_id = ?',
          [cleanAnswer, nowIso, target.memoryId]
        ).catch(() => {});
      }
    }

    return {
      success: true,
      item: target,
      oldAnswer: target.answer,
      newAnswer: cleanAnswer
    };
  }

  /**
   * Delete/deactivate an Owner-taught rule or FAQ so Web Chat stops using it immediately.
   */
  static async deleteOwnerTaughtItem({ targetIndex = null, itemType = null, itemId = null, orgId = 'org_default' } = {}) {
    let target = null;
    if (targetIndex != null) {
      const items = await this.listOwnerTaughtItems({ orgId, limit: 20 });
      target = items.find((i) => i.index === Number(targetIndex)) || null;
    } else if (itemId) {
      const items = await this.listOwnerTaughtItems({ orgId, limit: 40 });
      target = items.find((i) => i.id === itemId && (!itemType || i.type === itemType)) || {
        type: itemType || 'RULE',
        id: itemId,
        topic: itemId,
        answer: ''
      };
    }

    if (!target) {
      return { success: false, error: `Không tìm thấy bài đã dạy số ${targetIndex || itemId}. Anh gõ /dsday để xem lại danh sách ạ.` };
    }

    const nowIso = new Date().toISOString();
    if (target.type === 'FAQ') {
      const row = await db.get('SELECT id, unanswered_question_id, standard_question, standard_answer FROM learning_knowledge_entries WHERE id = ? AND is_active = 1', [target.id]).catch(() => null);
      if (!row && targetIndex == null) {
        return { success: false, error: 'Bài học này đã được xóa trước đó rồi ạ.' };
      }
      await db.run(
        `UPDATE learning_knowledge_entries SET is_active = 0, approval_status = 'REJECTED', updated_at = ? WHERE id = ?`,
        [nowIso, target.id]
      );
      if (row?.unanswered_question_id || target.gapId) {
        await db.run(
          `UPDATE unanswered_questions SET status = 'NEW', updated_at = ? WHERE id = ?`,
          [nowIso, row?.unanswered_question_id || target.gapId]
        ).catch(() => {});
      }
      if (!target.topic && row) {
        target.topic = row.standard_question;
        target.answer = row.standard_answer;
      }
    } else {
      const row = await db.get('SELECT procedure_id, memory_id, trigger_condition, steps_json FROM ai_memory_procedures WHERE procedure_id = ?', [target.id]).catch(() => null);
      if (!row && targetIndex == null) {
        return { success: false, error: 'Quy tắc này đã được xóa trước đó rồi ạ.' };
      }
      await db.run('DELETE FROM ai_memory_procedures WHERE procedure_id = ?', [target.id]);
      if (row?.memory_id || target.memoryId) {
        await db.run("UPDATE ai_memories SET status = 'ARCHIVED', updated_at = ? WHERE memory_id = ?", [nowIso, row?.memory_id || target.memoryId]).catch(() => {});
      }
      if (!target.topic && row) {
        target.topic = row.trigger_condition;
        try { target.answer = JSON.parse(row.steps_json || '[]')[0] || ''; } catch {}
      }
    }

    return { success: true, deletedItem: target };
  }
}

export default DailyBrainDigestService;
