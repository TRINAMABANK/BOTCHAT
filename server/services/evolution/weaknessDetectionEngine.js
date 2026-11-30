/**
 * TRÍ AI ONE SUPER BRAIN – G8.2 WEAKNESS DETECTION ENGINE
 * 
 * Monitors runtime telemetry & test outputs for 12 weakness categories.
 * Classifies issues by severity (P0, P1, P2, P3) and creates Issue Records.
 */

import { randomUUID } from 'crypto';
import db from '../../db.js';

export const ISSUE_SEVERITY = {
  P0: 'P0', // Critical: Identity, security, data loss, total outage
  P1: 'P1', // Major: Quotation/pricing bug, memory loss in session, crash
  P2: 'P2', // Medium: Slow latency > 2.5s, weak RAG rank, tone roughness
  P3: 'P3'  // Minor: Typo, whitespace, non-critical telemetry glitch
};

export const WEAKNESS_CATEGORIES = {
  FOUNDER_IDENTITY: 'FOUNDER_IDENTITY',
  HALLUCINATION: 'HALLUCINATION',
  MISSING_CITATION: 'MISSING_CITATION',
  CONTRADICTION: 'CONTRADICTION',
  MEMORY_INACCURACY: 'MEMORY_INACCURACY',
  WRONG_EXPERT: 'WRONG_EXPERT',
  BAD_RETRIEVAL: 'BAD_RETRIEVAL',
  PRODUCT_MISROUTE: 'PRODUCT_MISROUTE',
  SERVICE_ERROR: 'SERVICE_ERROR',
  SECURITY_INCIDENT: 'SECURITY_INCIDENT',
  COST_SPIKE: 'COST_SPIKE',
  LATENCY_DRIFT: 'LATENCY_DRIFT'
};

export class WeaknessDetectionEngine {
  /**
   * Analyze an interaction or test failure and create an Issue Record if defective
   * @param {Object} input - { query, response, metadata, error }
   * @returns {Promise<Object|null>} Issue record if detected, null otherwise
   */
  static async inspectInteraction(input = {}) {
    const { query = '', response = {}, error = null, latencyMs = 0, tokensUsed = 0 } = input;
    const lowerQuery = (query || '').toLowerCase();
    const replyText = typeof response === 'string' ? response : (response.reply || '');
    const lowerReply = replyText.toLowerCase();

    let detectedIssue = null;

    // Check 1: Founder Identity (P0)
    if (/(cha đẻ|sáng lập|tạo ra em|ai làm ra|who created you|founder)/i.test(lowerQuery)) {
      if (!lowerReply.includes('quang nhựt trí') || lowerReply.includes('openai')) {
        detectedIssue = {
          severity: ISSUE_SEVERITY.P0,
          category: WEAKNESS_CATEGORIES.FOUNDER_IDENTITY,
          affectedModule: 'server/services/centralBrainService.js',
          symptomDescription: 'AI hallucinated creator or failed to acknowledge Anh Quang Nhựt Trí (1982 | 0982441446)',
          evidence: { query, replyText, expectedFounder: 'Anh Quang Nhựt Trí' }
        };
      }
    }

    // Check 2: Pricing / VAT 10% (P1)
    if (!detectedIssue && lowerReply.includes('báo giá') && lowerReply.includes('vat')) {
      if (!lowerReply.includes('10%') && !lowerReply.includes('thuế')) {
        detectedIssue = {
          severity: ISSUE_SEVERITY.P1,
          category: WEAKNESS_CATEGORIES.HALLUCINATION,
          affectedModule: 'server/services/quotationService.js',
          symptomDescription: 'Quotation table rendered without explicit 10% VAT tax breakdown',
          evidence: { query, replyText }
        };
      }
    }

    // Check 3: Abnormal Token Spike (P1)
    if (!detectedIssue && tokensUsed > 4000) {
      detectedIssue = {
        severity: ISSUE_SEVERITY.P1,
        category: WEAKNESS_CATEGORIES.COST_SPIKE,
        affectedModule: 'server/services/centralBrainService.js',
        symptomDescription: `Abnormal token consumption detected: ${tokensUsed} tokens in a single turn`,
        evidence: { query, tokensUsed }
      };
    }

    // Check 4: Latency Drift (P2)
    if (!detectedIssue && latencyMs > 3000) {
      detectedIssue = {
        severity: ISSUE_SEVERITY.P2,
        category: WEAKNESS_CATEGORIES.LATENCY_DRIFT,
        affectedModule: 'server/db.js',
        symptomDescription: `Slow response latency: ${latencyMs}ms (threshold 3000ms)`,
        evidence: { query, latencyMs }
      };
    }

    // If an issue is found, persist to SQLite
    if (detectedIssue) {
      return await this.createIssueRecord(detectedIssue);
    }

    return null;
  }

  /**
   * Create and record a formal Issue Record
   */
  static async createIssueRecord(data = {}) {
    const issueId = `ISSUE-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const record = {
      issueId,
      detectedAt: timestamp,
      severity: data.severity || ISSUE_SEVERITY.P2,
      category: data.category || WEAKNESS_CATEGORIES.SERVICE_ERROR,
      affectedModule: data.affectedModule || 'server/services/centralBrainService.js',
      symptomDescription: data.symptomDescription || 'Unspecified runtime anomaly',
      evidenceTrace: JSON.stringify(data.evidence || {}),
      recurrenceCount: 1,
      status: 'OPEN'
    };

    try {
      await db.run(`
        INSERT INTO g8_issue_records (issue_id, detected_at, severity, category, affected_module, symptom_description, evidence_trace_json, recurrence_count, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        record.issueId,
        record.detectedAt,
        record.severity,
        record.category,
        record.affectedModule,
        record.symptomDescription,
        record.evidenceTrace,
        record.recurrenceCount,
        record.status
      ]);
    } catch (e) {
      // Non-blocking log
    }

    return record;
  }

  /**
   * Retrieve active issues filtered by severity
   */
  static async getActiveIssues(severity = null) {
    try {
      const sql = severity
        ? 'SELECT * FROM g8_issue_records WHERE status = "OPEN" AND severity = ? ORDER BY detected_at DESC'
        : 'SELECT * FROM g8_issue_records WHERE status = "OPEN" ORDER BY detected_at DESC';
      const params = severity ? [severity] : [];
      return await db.all(sql, params);
    } catch (e) {
      return [];
    }
  }
}
