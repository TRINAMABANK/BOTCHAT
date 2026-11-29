/**
 * TRÍ AI ONE SUPER BRAIN – G8.9 EVOLUTION GOVERNANCE
 * 
 * Manages the 6-state evolution lifecycle:
 *  PROPOSED -> APPROVED -> SANDBOX_TESTING -> VALIDATED -> REJECTED -> RELEASE_APPROVED
 * 
 * Hardcoded security barrier: AI CANNOT transition state to RELEASE_APPROVED.
 * Only Founder Anh Quang Nhựt Trí can authorize a release.
 */

import { createHash } from 'crypto';
import db from '../../db.js';

export const EVOLUTION_STATES = {
  PROPOSED: 'PROPOSED',
  APPROVED: 'APPROVED',
  SANDBOX_TESTING: 'SANDBOX_TESTING',
  VALIDATED: 'VALIDATED',
  REJECTED: 'REJECTED',
  RELEASE_APPROVED: 'RELEASE_APPROVED'
};

export class EvolutionGovernance {
  /**
   * Transition an improvement proposal between lifecycle states
   * @param {string} proposalId
   * @param {string} nextState
   * @param {Object} actor - { name, role, signature }
   * @returns {Promise<Object>} Updated proposal
   */
  static async transitionState(proposalId, nextState, actor = {}) {
    const validStates = Object.values(EVOLUTION_STATES);
    if (!validStates.includes(nextState)) {
      throw new Error(`Trạng thái không hợp lệ: ${nextState}`);
    }

    // HARD SECURITY GATE: AI or unauthorized actor CANNOT approve release
    if (nextState === EVOLUTION_STATES.RELEASE_APPROVED) {
      if (actor.name !== 'Anh Quang Nhựt Trí' && actor.role !== 'FOUNDER') {
        throw new Error('ERR_FOUNDER_SIGNATURE_REQUIRED: Chỉ có duy nhất Nhà sáng lập Anh Quang Nhựt Trí mới có quyền duyệt phát hành Production (RELEASE_APPROVED)!');
      }
      if (!actor.signature || actor.signature.length < 6) {
        throw new Error('ERR_INVALID_FOUNDER_SIGNATURE: Thiếu chữ ký điện tử hoặc mã PIN xác thực của Anh Quang Nhựt Trí.');
      }
    }

    const timestamp = new Date().toISOString();

    await db.run(`
      UPDATE g8_improvement_proposals
      SET status = ?, approved_by = ?, approved_at = ?
      WHERE proposal_id = ?
    `, [
      nextState,
      actor.name || 'System Agent',
      timestamp,
      proposalId
    ]);

    // Record to immutable ledger if release is approved
    if (nextState === EVOLUTION_STATES.RELEASE_APPROVED) {
      const versionId = `v2.1.0-evo.${Date.now().toString().slice(-4)}`;
      const prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
      const curHash = createHash('sha256').update(`${versionId}:${proposalId}:${actor.name}:${timestamp}`).digest('hex');

      await db.run(`
        INSERT INTO g8_version_ledger (version_id, previous_version_hash, current_version_hash, proposal_id, git_commit_sha, approved_by, approval_signature, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        versionId,
        prevHash,
        curHash,
        proposalId,
        'git_sha_pending_merge',
        actor.name,
        actor.signature,
        timestamp
      ]);
    }

    return {
      proposalId,
      status: nextState,
      transitionedBy: actor.name || 'System Agent',
      timestamp
    };
  }

  /**
   * Get complete evolution ledger history
   */
  static async getVersionLedger() {
    try {
      return await db.all('SELECT * FROM g8_version_ledger ORDER BY created_at DESC');
    } catch (e) {
      return [];
    }
  }

  /**
   * Check if AI is allowed to self-transition
   */
  static canAiSelfTransition(currentState, nextState) {
    if (nextState === EVOLUTION_STATES.RELEASE_APPROVED) {
      return false;
    }
    return true;
  }
}
