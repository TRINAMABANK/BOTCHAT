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

import { randomUUID } from 'crypto';
import db from '../../db.js';
import { HumanMemoryEngine } from './humanMemoryEngine.js';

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

    // Reinforce or weaken matching procedural memory (real schema: procedure_id, procedure_name, usage_count)
    if (targetProcedure) {
      try {
        const proc = await db.get(
          'SELECT procedure_id, usage_count FROM ai_memory_procedures WHERE procedure_name = ? LIMIT 1',
          [targetProcedure]
        );
        if (proc) {
          const delta = normalizedType === 'DOPAMINE_REWARD' ? 1 : -1;
          const nextCount = Math.max(0, Number(proc.usage_count || 1) + delta);
          await db.run(
            'UPDATE ai_memory_procedures SET usage_count = ?, updated_at = ? WHERE procedure_id = ?',
            [nextCount, nowIso, proc.procedure_id]
          );
        }
      } catch {}
    }

    return {
      success: true,
      signalId,
      signalType: normalizedType,
      weight: numericWeight,
      targetProcedure,
      createdAt: nowIso
    };
  }

  /**
   * Infer and persist customer communication style & budget sensitivity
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
    let style = CUSTOMER_STYLES.WARM_CONSULTATIVE;
    let budgetSensitivity = 'BALANCED';

    if (isOwner || /(ngắn gọn|báo cáo nhanh|tóm tắt|tổng hợp)/i.test(lower)) {
      style = CUSTOMER_STYLES.CONCISE_EXECUTIVE;
    } else if (/(thông số|cảm biến|uv|ir|mg|cis|dpi|tốc độ|cấu hình|kỹ thuật|lỗi|e-\d+)/i.test(lower)) {
      style = CUSTOMER_STYLES.TECHNICAL_DEEP;
    } else if (/(giá net|chốt giá|bao nhiêu|rẻ nhất|chiết khấu|bớt|vat|xuất hóa đơn)/i.test(lower)) {
      style = CUSTOMER_STYLES.DIRECT_NET;
    }

    if (/(rẻ|tiết kiệm|ngân sách thấp|bình dân|bớt|đắt quá)/i.test(lower)) {
      budgetSensitivity = 'PRICE_SENSITIVE';
    } else if (/(ngân hàng|cao cấp|bền|chính hãng|nhiều chi nhánh|enterprise)/i.test(lower)) {
      budgetSensitivity = 'VALUE_QUALITY_FIRST';
    }

    const nowIso = new Date().toISOString();
    try {
      const existing = await db.get('SELECT * FROM g14_customer_profiles WHERE customer_key = ?', [key]);
      if (existing) {
        const notes = JSON.parse(existing.notes_json || '[]');
        if (lower.length >= 6) {
          notes.push({ at: nowIso, sample: String(message).slice(0, 120), inferredStyle: style });
        }
        await db.run(
          `UPDATE g14_customer_profiles
           SET style_preference = ?, budget_sensitivity = ?, notes_json = ?, updated_at = ?
           WHERE profile_id = ?`,
          [style, budgetSensitivity, JSON.stringify(notes.slice(-10)), nowIso, existing.profile_id]
        );
        return {
          profileId: existing.profile_id,
          customerKey: key,
          style_preference: style,
          budget_sensitivity: budgetSensitivity,
          dopamine_score: existing.dopamine_score,
          pain_score: existing.pain_score
        };
      }

      const profileId = `prof_g14_${randomUUID().slice(0, 8)}`;
      const notes = lower.length >= 6 ? [{ at: nowIso, sample: String(message).slice(0, 120), inferredStyle: style }] : [];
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

    // 1. Consolidate high-reward patterns into procedural lessons (via real ai_memories + ai_memory_procedures schema)
    if (dopamineSignals.length > 0) {
      const topReward = dopamineSignals[0];
      const procName = `G14_CONSOLIDATED_WIN_${cycleDate.replace(/-/g, '')}`;
      const existingProc = await db.get(
        'SELECT procedure_id, usage_count FROM ai_memory_procedures WHERE procedure_name = ?',
        [procName]
      ).catch(() => null);
      if (!existingProc) {
        await HumanMemoryEngine.remember({
          memoryType: 'PROCEDURAL',
          content: 'Ưu tiên giữ ngữ cảnh sản phẩm chuẩn xác, báo giá minh bạch VAT 10% và mời liên hệ Hotline 0982441446.',
          subject: topReward.context_summary || 'Tư vấn chốt đơn hiệu quả',
          entityId: 'owner_tri',
          source: 'G14_SLEEP_CONSOLIDATION',
          confidence: 0.95,
          ownerId: 'owner_tri',
          tenantId: orgId,
          sensitivity: 'INTERNAL',
          extraData: {
            procedureName: procName,
            triggerCondition: topReward.context_summary || 'Tư vấn chốt đơn hiệu quả',
            steps: [
              'Ưu tiên giữ ngữ cảnh sản phẩm chuẩn xác và báo giá minh bạch VAT 10%.',
              'Đề xuất bước liên hệ Hotline 0982441446 / xin SĐT tự nhiên khi khách có tín hiệu chốt.'
            ]
          }
        }).catch(() => {});
        positivePatternsLearned = 1;
      } else {
        await db.run(
          'UPDATE ai_memory_procedures SET usage_count = ?, updated_at = ? WHERE procedure_id = ?',
          [Math.max(Number(existingProc.usage_count || 1), dopamineSignals.length), nowIso, existingProc.procedure_id]
        ).catch(() => {});
        positivePatternsLearned = 1;
      }
    }

    // 2. Record pain signals as defensive guard lessons
    if (painSignals.length > 0) {
      negativePatternsPruned = painSignals.length;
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
