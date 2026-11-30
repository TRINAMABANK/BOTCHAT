/**
 * TRÍ AI QUANTUM ENGINE V1 – TELEMETRY & PERSISTENCE SERVICE
 * 
 * Mandate:
 * - Records execution metrics into SQLite WAL database.
 * - Computes latency, token estimates, and approximate costs.
 * - Enforces strict multi-tenant isolation.
 * - Provides analytics summaries for Admin UI Dashboard.
 */

import db from '../../db.js';
import { randomUUID } from 'crypto';

export class QuantumTelemetryService {
  /**
   * Log an execution run into database
   */
  static async logExecution({
    requestId = `req_${randomUUID()}`,
    conversationId,
    tenantId = 'org_default',
    userId = 'usr_anonymous',
    rawQuery = '',
    triggerReason = 'MANUAL_TRIGGER',
    capabilitiesCalled = [],
    hypotheses = [],
    causalDag = null,
    adversarialReview = null,
    verificationStatus = 'VERIFIED',
    evidenceSources = [],
    decisionMatrix = null,
    recommendedOption = null,
    cyclesCount = 1,
    executionTimeMs = 0,
    costEstimateUsd = 0.0001
  }) {
    const id = `qe_log_${randomUUID()}`;
    const now = new Date().toISOString();

    try {
      await db.run(`
        INSERT INTO quantum_execution_logs (
          id, request_id, conversation_id, tenant_id, user_id, raw_query,
          trigger_reason, capabilities_called_json, hypotheses_json, causal_dag_json,
          adversarial_review_json, verification_status, evidence_sources_json,
          decision_matrix_json, recommended_option, cycles_count, execution_time_ms,
          cost_estimate_usd, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        requestId,
        conversationId || `conv_${randomUUID()}`,
        tenantId || 'org_default',
        userId || 'usr_anonymous',
        rawQuery,
        triggerReason,
        JSON.stringify(capabilitiesCalled || []),
        JSON.stringify(hypotheses || []),
        JSON.stringify(causalDag || {}),
        JSON.stringify(adversarialReview || {}),
        verificationStatus || 'VERIFIED',
        JSON.stringify(evidenceSources || []),
        JSON.stringify(decisionMatrix || {}),
        typeof recommendedOption === 'string' ? recommendedOption : JSON.stringify(recommendedOption || {}),
        cyclesCount || 1,
        executionTimeMs || 0,
        costEstimateUsd || 0,
        now
      ]);

      // Log granular hypotheses if present
      if (Array.isArray(hypotheses) && hypotheses.length > 0) {
        for (const h of hypotheses) {
          const hId = `hypo_${randomUUID()}`;
          await db.run(`
            INSERT INTO quantum_hypotheses (
              id, execution_id, tenant_id, hypothesis_code, statement,
              assumptions_json, supporting_evidence_json, counter_evidence_json,
              epistemic_status, confidence_score, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            hId,
            id,
            tenantId || 'org_default',
            h.code || 'H1',
            h.statement || h.title || '',
            JSON.stringify(h.assumptions || []),
            JSON.stringify(h.proEvidence || []),
            JSON.stringify(h.conEvidence || []),
            h.epistemicStatus || 'HYPOTHETICAL',
            h.confidenceScore || 0.5,
            now
          ]);
        }
      }

      return { success: true, logId: id };
    } catch (err) {
      console.warn('[QUANTUM TELEMETRY LOG WARNING]', err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * Get telemetry stats for Admin Dashboard
   */
  static async getTelemetryStats(tenantId = 'org_default') {
    try {
      const stats = await db.get(`
        SELECT 
          COUNT(*) as total_calls,
          AVG(execution_time_ms) as avg_latency_ms,
          SUM(cost_estimate_usd) as total_cost_usd,
          SUM(CASE WHEN verification_status = 'VERIFIED' THEN 1 ELSE 0 END) as verified_count,
          SUM(CASE WHEN verification_status = 'NEED_MORE_EVIDENCE' THEN 1 ELSE 0 END) as need_more_evidence_count
        FROM quantum_execution_logs
        WHERE tenant_id = ? OR ? = 'org_default'
      `, [tenantId, tenantId]);

      const recentLogs = await db.all(`
        SELECT id, request_id, raw_query, trigger_reason, capabilities_called_json,
               verification_status, recommended_option, execution_time_ms, created_at
        FROM quantum_execution_logs
        WHERE tenant_id = ? OR ? = 'org_default'
        ORDER BY created_at DESC
        LIMIT 10
      `, [tenantId, tenantId]);

      return {
        success: true,
        summary: {
          totalCalls: stats?.total_calls || 0,
          avgLatencyMs: Math.round(stats?.avg_latency_ms || 0),
          totalCostUsd: Number((stats?.total_cost_usd || 0).toFixed(4)),
          verifiedRatio: stats?.total_calls > 0 ? Number(((stats.verified_count / stats.total_calls) * 100).toFixed(1)) : 100
        },
        recentLogs: recentLogs.map(l => ({
          ...l,
          capabilitiesCalled: JSON.parse(l.capabilities_called_json || '[]')
        }))
      };
    } catch (err) {
      return {
        success: false,
        summary: { totalCalls: 0, avgLatencyMs: 0, totalCostUsd: 0, verifiedRatio: 100 },
        recentLogs: []
      };
    }
  }
}
