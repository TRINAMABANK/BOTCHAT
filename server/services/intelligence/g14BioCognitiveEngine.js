/**
 * TRÍ AI G14 – BIO-COGNITIVE LIVING BRAIN CORE
 *
 * Capabilities:
 * 1. Dopamine / Pain Biological Reward Loop (`recordBioFeedback`) tied to real conversions & corrections.
 * 2. Customer Affective & Communication Style Profiling (`inferAndUpdateCustomerProfile`).
 * 3. Nightly Sleep Consolidation & Synaptic Pruning (`runSleepCycle`):
 *    - Consolidates successful patterns into `ai_memory_procedures`.
 *    - Decays/prunes noisy unverified episodic entries (`synaptic pruning`).
 *    - Generates persistent `g14_sleep_cycles` report for Morning Briefing.
 */

import crypto, { randomUUID } from 'crypto';
import db from '../../db.js';
import { HumanMemoryEngine } from './humanMemoryEngine.js';
import G12MultiAgentEngine from './g12MultiAgentEngine.js';

export const CUSTOMER_STYLES = {
  DIRECT_NET: 'DIRECT_NET',
  TECHNICAL_DEEP: 'TECHNICAL_DEEP',
  CONCISE_EXECUTIVE: 'CONCISE_EXECUTIVE',
  WARM_CONSULTATIVE: 'WARM_CONSULTATIVE'
};

export class G14BioCognitiveEngine {
  /**
   * Record biological Dopamine Reward or Pain Correction signal
   */
  static async recordBioFeedback({
    orgId = 'org_default',
    conversationId = null,
    customerKey = 'usr_anonymous',
    signalType = 'DOPAMINE_REWARD',
    weight = 1.0,
    targetProcedure = null,
    contextSummary = ''
  } = {}) {
    const normalizedType = String(signalType || '').toUpperCase().includes('PAIN')
      ? 'PAIN_CORRECTION'
      : 'DOPAMINE_REWARD';
    const numericWeight = Math.max(0.1, Math.min(10, Math.abs(Number(weight || 1.0))));
    const signalId = `bio_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();

    await db.run(
      `INSERT INTO g14_reward_signals (signal_id, org_id, conversation_id, customer_key, signal_type, weight, target_procedure, context_summary, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [signalId, orgId, conversationId, String(customerKey || 'usr_anonymous'), normalizedType, numericWeight, targetProcedure, String(contextSummary || '').slice(0, 500), nowIso]
    ).catch(() => {});

    // Update customer profile dopamine/pain counters
    if (customerKey && customerKey !== 'usr_anonymous') {
      const existing = await db.get('SELECT * FROM g14_customer_profiles WHERE customer_key = ?', [String(customerKey)]).catch(() => null);
      if (existing) {
        const nextDopamine = Number(existing.dopamine_score || 0) + (normalizedType === 'DOPAMINE_REWARD' ? numericWeight : 0);
        const nextPain = Number(existing.pain_score || 0) + (normalizedType === 'PAIN_CORRECTION' ? numericWeight : 0);
        await db.run(
          'UPDATE g14_customer_profiles SET dopamine_score = ?, pain_score = ?, updated_at = ? WHERE profile_id = ?',
          [nextDopamine, nextPain, nowIso, existing.profile_id]
        ).catch(() => {});
      }
    }

    // Reinforce or weaken matching procedural memory (usage_count + success_rate)
    if (targetProcedure) {
      try {
        const proc = await db.get(
          'SELECT procedure_id, usage_count, success_rate FROM ai_memory_procedures WHERE procedure_name = ? LIMIT 1',
          [targetProcedure]
        );
        if (proc) {
          const delta = normalizedType === 'DOPAMINE_REWARD' ? 1 : -1;
          const nextCount = Math.max(0, Number(proc.usage_count || 1) + delta);
          const curRate = Number(proc.success_rate ?? 1.0);
          const nextRate = normalizedType === 'DOPAMINE_REWARD'
            ? Math.min(1.0, Number((curRate + 0.04).toFixed(3)))
            : Math.max(0.15, Number((curRate - 0.08).toFixed(3)));
          await db.run(
            'UPDATE ai_memory_procedures SET usage_count = ?, success_rate = ?, updated_at = ? WHERE procedure_id = ?',
            [nextCount, nextRate, nowIso, proc.procedure_id]
          );
        }
      } catch {}
    }

    // Conditioned Pain Reflex: auto-register defensive guard when Pain signal occurs
    let painGuardRegistered = null;
    if (normalizedType === 'PAIN_CORRECTION' && contextSummary && String(contextSummary).trim().length >= 5) {
      try {
        const cleanCtx = String(contextSummary).trim().slice(0, 260);
        const hash = crypto.createHash('sha1').update(`${orgId}|${cleanCtx.toLowerCase()}`).digest('hex').slice(0, 8).toUpperCase();
        const guardName = `PAIN_REFLEX_${hash}`;
        const existingGuard = await db.get(
          'SELECT procedure_id, usage_count FROM ai_memory_procedures WHERE procedure_name = ? LIMIT 1',
          [guardName]
        );
        if (existingGuard) {
          await db.run(
            'UPDATE ai_memory_procedures SET usage_count = usage_count + 1, updated_at = ? WHERE procedure_id = ?',
            [nowIso, existingGuard.procedure_id]
          );
        } else {
          await HumanMemoryEngine.remember({
            memoryType: 'PROCEDURAL',
            content: `Tránh lặp lỗi đã bị nhắc: ${cleanCtx}. Phải kiểm tra dữ liệu gốc trong kho/tài liệu trước khi trả lời.`,
            subject: cleanCtx,
            entityId: 'owner_tri',
            source: 'G14_PAIN_REFLEX',
            confidence: 0.96,
            ownerId: 'owner_tri',
            tenantId: orgId,
            sensitivity: 'INTERNAL',
            extraData: {
              procedureName: guardName,
              triggerCondition: cleanCtx,
              steps: [
                `Cảnh báo phản xạ Pain (${targetProcedure || 'GENERAL'}): ${cleanCtx}`,
                'Tuyệt đối không dùng mẫu câu sáo rỗng hay suy đoán giá/thông số ngoài SQLite.'
              ]
            }
          });
        }
        painGuardRegistered = guardName;
      } catch {}

      await G12MultiAgentEngine.recordStrategyOutcome({
        orgId,
        outcomeType: 'PAIN_PENALTY'
      }).catch(() => {});
    }

    return {
      success: true,
      signalId,
      signalType: normalizedType,
      weight: numericWeight,
      targetProcedure,
      painGuardRegistered,
      createdAt: nowIso
    };
  }

  /**
   * Pre-response Pain Avoidance Reflex check (Amygdala defensive gate)
   */
  static async checkPainReflexes({
    message = '',
    draftReply = '',
    orgId = 'org_default'
  } = {}) {
    let safeDraftReply = String(draftReply || '');
    let scrubbed = false;
    if (/Phản hồi như tình huống số\s*1/i.test(safeDraftReply)) {
      safeDraftReply = safeDraftReply
        .replace(/Phản hồi như tình huống số\s*1\.?/gi, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      scrubbed = true;
    }

    const msgTokens = String(message || '')
      .toLowerCase()
      .split(/[\s,.;:!?()]+/)
      .filter((t) => t.length >= 3);

    const matchedReflexes = [];
    try {
      const guards = await db.all(
        `SELECT p.procedure_name, p.trigger_condition, p.steps_json, p.usage_count
         FROM ai_memory_procedures p
         LEFT JOIN ai_memories m ON p.memory_id = m.memory_id
         WHERE p.procedure_name LIKE 'PAIN_REFLEX_%'
           AND COALESCE(p.is_verified, 1) = 1
           AND COALESCE(m.tenant_id, 'org_default') IN (?, 'org_default')
         ORDER BY p.usage_count DESC, p.updated_at DESC
         LIMIT 15`,
        [orgId]
      );

      for (const g of (guards || [])) {
        const trigger = String(g.trigger_condition || '').toLowerCase();
        const overlap = msgTokens.filter((tok) => trigger.includes(tok));
        if (overlap.length >= 2) {
          let steps = [];
          try { steps = JSON.parse(g.steps_json || '[]'); } catch {}
          matchedReflexes.push({
            procedureName: g.procedure_name,
            trigger: g.trigger_condition,
            overlapCount: overlap.length,
            guardInstruction: steps[0] || g.trigger_condition
          });
        }
      }
    } catch {
      // Non-fatal
    }

    return {
      triggered: scrubbed || matchedReflexes.length > 0,
      scrubbedToxicPhrase: scrubbed,
      matchedReflexes: matchedReflexes.slice(0, 3),
      correctiveHint: matchedReflexes[0]?.guardInstruction || '',
      safeDraftReply
    };
  }

  /**
   * Infer and persist customer communication style & budget sensitivity (cumulative across turns/channels)
   */
  static async inferAndUpdateCustomerProfile({
    orgId = 'org_default',
    customerKey = null,
    message = '',
    isOwner = false
  } = {}) {
    const key = String(customerKey || '').trim();
    if (!key || key === 'usr_anonymous') return null;

    const lower = String(message || '').toLowerCase();
    let detectedStyle = null;
    let detectedBudget = null;

    if (isOwner || /(ngắn gọn|báo cáo nhanh|tóm tắt|tổng hợp)/i.test(lower)) {
      detectedStyle = CUSTOMER_STYLES.CONCISE_EXECUTIVE;
    } else if (/(thông số|cảm biến|uv|ir|mg|cis|dpi|tốc độ|cấu hình|kỹ thuật|lỗi|e-\d+)/i.test(lower)) {
      detectedStyle = CUSTOMER_STYLES.TECHNICAL_DEEP;
    } else if (/(giá net|chốt giá|bao nhiêu|rẻ nhất|chiết khấu|bớt|vat|xuất hóa đơn)/i.test(lower)) {
      detectedStyle = CUSTOMER_STYLES.DIRECT_NET;
    }

    if (/(rẻ|tiết kiệm|ngân sách thấp|bình dân|bớt|đắt quá)/i.test(lower)) {
      detectedBudget = 'PRICE_SENSITIVE';
    } else if (/(ngân hàng|cao cấp|bền|chính hãng|nhiều chi nhánh|enterprise)/i.test(lower)) {
      detectedBudget = 'VALUE_QUALITY_FIRST';
    }

    const nowIso = new Date().toISOString();
    try {
      const existing = await db.get('SELECT * FROM g14_customer_profiles WHERE customer_key = ?', [key]);
      if (existing) {
        const finalStyle = detectedStyle || existing.style_preference || CUSTOMER_STYLES.WARM_CONSULTATIVE;
        const finalBudget = detectedBudget || existing.budget_sensitivity || 'BALANCED';
        const notes = JSON.parse(existing.notes_json || '[]');
        if (lower.length >= 6) {
          notes.push({ at: nowIso, sample: String(message).slice(0, 120), inferredStyle: finalStyle, signalStyle: detectedStyle });
        }
        await db.run(
          `UPDATE g14_customer_profiles
           SET style_preference = ?, budget_sensitivity = ?, notes_json = ?, updated_at = ?
           WHERE profile_id = ?`,
          [finalStyle, finalBudget, JSON.stringify(notes.slice(-15)), nowIso, existing.profile_id]
        );
        return {
          profileId: existing.profile_id,
          customerKey: key,
          style_preference: finalStyle,
          budget_sensitivity: finalBudget,
          dopamine_score: existing.dopamine_score,
          pain_score: existing.pain_score
        };
      }

      const style = detectedStyle || CUSTOMER_STYLES.WARM_CONSULTATIVE;
      const budgetSensitivity = detectedBudget || 'BALANCED';
      const profileId = `prof_g14_${randomUUID().slice(0, 8)}`;
      const notes = lower.length >= 6 ? [{ at: nowIso, sample: String(message).slice(0, 120), inferredStyle: style, signalStyle: detectedStyle }] : [];
      await db.run(
        `INSERT INTO g14_customer_profiles (profile_id, org_id, customer_key, style_preference, budget_sensitivity, notes_json, dopamine_score, pain_score, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
        [profileId, orgId, key, style, budgetSensitivity, JSON.stringify(notes), nowIso]
      );
      return {
        profileId,
        customerKey: key,
        style_preference: style,
        budget_sensitivity: budgetSensitivity,
        dopamine_score: 0,
        pain_score: 0
      };
    } catch {
      return null;
    }
  }

  static async getCustomerProfile(customerKey = '') {
    if (!customerKey || customerKey === 'usr_anonymous') return null;
    try {
      return await db.get('SELECT * FROM g14_customer_profiles WHERE customer_key = ?', [String(customerKey)]);
    } catch {
      return null;
    }
  }

  /**
   * Nightly Sleep Consolidation & Synaptic Pruning Cycle
   */
  static async runSleepCycle({ orgId = 'org_default', actor = 'G14_SLEEP_DAEMON' } = {}) {
    const cycleId = `sleep_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    const cycleDate = nowIso.slice(0, 10);

    const [recentSignals, recentEpisodes, staleMemories] = await Promise.all([
      db.all('SELECT * FROM g14_reward_signals WHERE org_id = ? ORDER BY created_at DESC LIMIT 200', [orgId]).catch(() => []),
      db.all(
        `SELECT e.* FROM ai_memory_episodes e
         LEFT JOIN ai_memories m ON e.memory_id = m.memory_id
         WHERE COALESCE(m.tenant_id, 'org_default') IN (?, 'org_default')
         ORDER BY e.created_at DESC LIMIT 100`,
        [orgId]
      ).catch(() => []),
      db.all(
        `SELECT memory_id, content, reinforcement_count, confidence FROM ai_memories
         WHERE tenant_id = ? AND status = 'ACTIVE' AND memory_type IN ('EPISODIC', 'WORKING')
           AND COALESCE(reinforcement_count, 1) <= 1 AND COALESCE(confidence, 0.5) < 0.45
         LIMIT 50`,
        [orgId]
      ).catch(() => [])
    ]);

    const dopamineSignals = (recentSignals || []).filter((s) => s.signal_type === 'DOPAMINE_REWARD');
    const painSignals = (recentSignals || []).filter((s) => s.signal_type === 'PAIN_CORRECTION');

    let positivePatternsLearned = 0;
    let negativePatternsPruned = 0;
    let staleMemoriesDecayed = 0;

    // 1. Data-driven consolidation of high-reward patterns into procedural lessons
    if (dopamineSignals.length > 0) {
      const procCounts = new Map();
      for (const sig of dopamineSignals) {
        const p = sig.target_procedure || 'SALES_CONVERSION';
        procCounts.set(p, (procCounts.get(p) || 0) + 1);
      }
      const dominantProc = [...procCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 'SALES_CONVERSION';
      const episodeByConv = new Map((recentEpisodes || []).map((e) => [e.conversation_id, e]));
      const winContexts = dopamineSignals
        .slice(0, 3)
        .map((s) => {
          const ep = s.conversation_id ? episodeByConv.get(s.conversation_id) : null;
          return ep?.summary || s.context_summary;
        })
        .filter(Boolean);

      const bestStrategyRow = await db.get(
        'SELECT strategy_id, phone_captures, quotes_created, conversions_confirmed FROM g12_strategy_performance WHERE org_id = ? ORDER BY conversions_confirmed DESC, quotes_created DESC, phone_captures DESC LIMIT 1',
        [orgId]
      ).catch(() => null);

      const synthesizedContent = [
        `Kinh nghiệm chốt thành công (${dopamineSignals.length} tín hiệu Dopamine, trọng tâm ${dominantProc})`,
        bestStrategyRow ? `Chiến lược dẫn đầu UCB1: ${bestStrategyRow.strategy_id}` : null,
        winContexts.length > 0 ? `Bối cảnh thắng thực tế: ${winContexts.join(' ; ')}` : null
      ].filter(Boolean).join('. ');

      const procName = `G14_CONSOLIDATED_WIN_${cycleDate.replace(/-/g, '')}`;
      const existingProc = await db.get(
        'SELECT procedure_id, usage_count FROM ai_memory_procedures WHERE procedure_name = ?',
        [procName]
      ).catch(() => null);
      if (!existingProc) {
        await HumanMemoryEngine.remember({
          memoryType: 'PROCEDURAL',
          content: synthesizedContent,
          subject: `${dominantProc}: ${winContexts[0] || 'Tư vấn chốt đơn thực chiến'}`.slice(0, 180),
          entityId: 'owner_tri',
          source: 'G14_SLEEP_CONSOLIDATION',
          confidence: 0.95,
          ownerId: 'owner_tri',
          tenantId: orgId,
          sensitivity: 'INTERNAL',
          extraData: {
            procedureName: procName,
            triggerCondition: `${dominantProc} | ${winContexts[0] || 'Tư vấn chốt đơn'}`.slice(0, 180),
            steps: [
              ...winContexts.map((c, idx) => `Mẫu thắng #${idx + 1}: ${c}`),
              bestStrategyRow ? `Ưu tiên chiến lược UCB1: ${bestStrategyRow.strategy_id}` : 'Giữ số liệu kho SQLite trung thực & báo giá VAT minh bạch.'
            ]
          }
        }).catch(() => {});
        positivePatternsLearned = 1;
      } else {
        await db.run(
          'UPDATE ai_memory_procedures SET usage_count = ?, trigger_condition = ?, updated_at = ? WHERE procedure_id = ?',
          [Math.max(Number(existingProc.usage_count || 1), dopamineSignals.length), `${dominantProc}: ${winContexts[0] || ''}`.slice(0, 180), nowIso, existingProc.procedure_id]
        ).catch(() => {});
        positivePatternsLearned = 1;
      }
    }

    // 2. Convert pain corrections into verified defensive guard procedures (Pain Reflex Consolidation)
    if (painSignals.length > 0) {
      const seenPain = new Set();
      for (const pSig of painSignals.slice(0, 10)) {
        const cleanSummary = String(pSig.context_summary || '').trim().slice(0, 220);
        if (!cleanSummary || seenPain.has(cleanSummary.toLowerCase())) continue;
        seenPain.add(cleanSummary.toLowerCase());
        const hash = crypto.createHash('sha1').update(`${orgId}|${cleanSummary.toLowerCase()}`).digest('hex').slice(0, 8).toUpperCase();
        const guardName = `PAIN_REFLEX_${hash}`;
        const existingGuard = await db.get(
          'SELECT procedure_id FROM ai_memory_procedures WHERE procedure_name = ?',
          [guardName]
        ).catch(() => null);
        if (!existingGuard) {
          await HumanMemoryEngine.remember({
            memoryType: 'PROCEDURAL',
            content: `Phòng vệ từ chu kỳ ngủ G14: Tránh lỗi "${cleanSummary}".`,
            subject: cleanSummary,
            entityId: 'owner_tri',
            source: 'G14_SLEEP_PAIN_GUARD',
            confidence: 0.95,
            ownerId: 'owner_tri',
            tenantId: orgId,
            sensitivity: 'INTERNAL',
            extraData: {
              procedureName: guardName,
              triggerCondition: cleanSummary,
              steps: [`Không lặp lại mẫu lỗi: ${cleanSummary}`]
            }
          }).catch(() => {});
          negativePatternsPruned++;
        }
      }
      if (negativePatternsPruned === 0) {
        negativePatternsPruned = seenPain.size;
      }
    }

    // 3. Synaptic Pruning: decay confidence of noisy low-value memories (non-destructive soft decay)
    for (const mem of (staleMemories || [])) {
      const nextScore = Math.max(0.1, Number((Number(mem.confidence || 0.4) * 0.7).toFixed(3)));
      await db.run('UPDATE ai_memories SET confidence = ?, updated_at = ? WHERE memory_id = ?', [nextScore, nowIso, mem.memory_id]).catch(() => {});
      staleMemoriesDecayed++;
    }

    const briefingMarkdown = [
      `### Báo Cáo Chu Kỳ Ngủ & Tái Tạo Synap G14 (${cycleDate})`,
      `- **Ký ức tập đã rà soát:** ${(recentEpisodes || []).length} lượt hội thoại gần nhất.`,
      `- **Tín hiệu Thưởng/Phạt (Dopamine/Pain):** +${dopamineSignals.length} thưởng thành công | -${painSignals.length} tín hiệu cần rút kinh nghiệm.`,
      `- **Học sâu dài hạn:** Đã củng cố **${positivePatternsLearned}** mẫu quy trình chốt đơn hiệu quả.`,
      `- **Tỉa Synap (Synaptic Pruning):** Đã giảm nhiễu **${staleMemoriesDecayed}** ký ức phụ ít giá trị để bộ nhớ nhẹ và sắc hơn.`,
      `- **Chủ thể kích hoạt:** ${actor}`
    ].join('\n');

    await db.run(
      `INSERT INTO g14_sleep_cycles (cycle_id, org_id, cycle_date, episodes_reviewed, positive_patterns_learned, negative_patterns_pruned, stale_memories_decayed, briefing_markdown, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cycleId,
        orgId,
        cycleDate,
        (recentEpisodes || []).length,
        positivePatternsLearned,
        negativePatternsPruned,
        staleMemoriesDecayed,
        briefingMarkdown,
        nowIso
      ]
    ).catch(() => {});

    return {
      success: true,
      cycleId,
      cycleDate,
      episodesReviewed: (recentEpisodes || []).length,
      dopamineCount: dopamineSignals.length,
      painCount: painSignals.length,
      positivePatternsLearned,
      negativePatternsPruned,
      staleMemoriesDecayed,
      briefingMarkdown,
      createdAt: nowIso
    };
  }

  static async getBioStatus({ orgId = 'org_default', limit = 15 } = {}) {
    try {
      const [signals, profiles, sleepCycles] = await Promise.all([
        db.all('SELECT * FROM g14_reward_signals WHERE org_id = ? ORDER BY created_at DESC LIMIT ?', [orgId, limit]),
        db.all('SELECT * FROM g14_customer_profiles WHERE org_id = ? ORDER BY updated_at DESC LIMIT ?', [orgId, limit]),
        db.all('SELECT * FROM g14_sleep_cycles WHERE org_id = ? ORDER BY created_at DESC LIMIT ?', [orgId, limit])
      ]);
      const dopamineTotal = (signals || []).filter((s) => s.signal_type === 'DOPAMINE_REWARD').reduce((a, b) => a + Number(b.weight || 0), 0);
      const painTotal = (signals || []).filter((s) => s.signal_type === 'PAIN_CORRECTION').reduce((a, b) => a + Number(b.weight || 0), 0);
      return {
        success: true,
        summary: {
          dopamineTotal: Number(dopamineTotal.toFixed(2)),
          painTotal: Number(painTotal.toFixed(2)),
          netBioScore: Number((dopamineTotal - painTotal).toFixed(2)),
          profilesCount: (profiles || []).length,
          sleepCyclesCount: (sleepCycles || []).length
        },
        signals: signals || [],
        profiles: profiles || [],
        sleepCycles: sleepCycles || []
      };
    } catch {
      return {
        success: true,
        summary: { dopamineTotal: 0, painTotal: 0, netBioScore: 0, profilesCount: 0, sleepCyclesCount: 0 },
        signals: [],
        profiles: [],
        sleepCycles: []
      };
    }
  }
}

export default G14BioCognitiveEngine;
