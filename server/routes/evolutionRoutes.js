/**
 * TRÍ AI ONE SUPER BRAIN – G8 AUTONOMOUS EVOLUTION ROUTES
 * 
 * Exposes endpoints for:
 *  - Dashboard telemetry (BIS score, drift, active issues, experiments)
 *  - Self-assessment trigger
 *  - Weakness detection & issues list
 *  - Root cause analysis & proposals
 *  - Sandbox experiment execution
 *  - Founder Control Gate authorization (Anh Quang Nhựt Trí)
 */

import express from 'express';
import { SelfAssessmentEngine } from '../services/evolution/selfAssessmentEngine.js';
import { WeaknessDetectionEngine } from '../services/evolution/weaknessDetectionEngine.js';
import { RootCauseAnalyzer } from '../services/evolution/rootCauseAnalyzer.js';
import { ImprovementPlanner } from '../services/evolution/improvementPlanner.js';
import { SandboxExperimentEngine } from '../services/evolution/sandboxExperimentEngine.js';
import { ContinuousOptimizer } from '../services/evolution/continuousOptimizer.js';
import { RegressionGuardian } from '../services/evolution/regressionGuardian.js';
import { EvolutionGovernance } from '../services/evolution/evolutionGovernance.js';
import { FounderControlGate } from '../services/evolution/founderControlGate.js';
import db from '../db.js';

const router = express.Router();

/**
 * GET /api/g8/dashboard
 * Telemetry overview for TRÍ AI G8 Evolution
 */
router.get('/dashboard', async (req, res) => {
  try {
    const latestAssessment = await SelfAssessmentEngine.getLatestAssessment();
    const activeIssues = await WeaknessDetectionEngine.getActiveIssues();
    const telemetry = await ContinuousOptimizer.computeDailyTelemetry();

    // Summary stats
    let totalProposals = 0;
    let totalExperiments = 0;
    try {
      const pRow = await db.get('SELECT COUNT(*) as count FROM g8_improvement_proposals');
      totalProposals = pRow?.count || 0;
      const eRow = await db.get('SELECT COUNT(*) as count FROM g8_experiments');
      totalExperiments = eRow?.count || 0;
    } catch {
      // Table may be empty or migrating
    }

    res.json({
      success: true,
      data: {
        system: 'TRÍ AI ONE SUPER BRAIN – G8 Autonomous Evolution Engine',
        founder: 'Anh Quang Nhựt Trí (1982 | 0982441446)',
        latestAssessment: latestAssessment || {
          bisScore: 100,
          grade: 'A+',
          dimensionScores: {},
          timestamp: new Date().toISOString()
        },
        activeIssuesCount: activeIssues.length,
        activeIssues: activeIssues.slice(0, 10),
        totalProposals,
        totalExperiments,
        telemetry,
        governanceStatus: 'SECURE_RUNNING',
        regressionBudget: 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/assess
 * Trigger autonomous self-assessment
 */
router.post('/assess', async (req, res) => {
  try {
    const assessment = await SelfAssessmentEngine.evaluate();
    res.json({ success: true, assessment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/g8/issues
 * List active weakness & failure records
 */
router.get('/issues', async (req, res) => {
  try {
    const issues = await WeaknessDetectionEngine.getActiveIssues();
    res.json({ success: true, issues });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/analyze-issue
 * Run Root Cause Analysis on an issue
 */
router.post('/analyze-issue', async (req, res) => {
  try {
    const { issueId } = req.body;
    if (!issueId) {
      return res.status(400).json({ success: false, error: 'Missing issueId' });
    }
    const rca = await RootCauseAnalyzer.analyze(issueId);
    res.json({ success: true, rca });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/proposals
 * Formulate improvement proposal from RCA
 */
router.post('/proposals', async (req, res) => {
  try {
    const { rcaId } = req.body;
    if (!rcaId) {
      return res.status(400).json({ success: false, error: 'Missing rcaId' });
    }
    const proposal = await ImprovementPlanner.formulateProposal(rcaId);
    res.json({ success: true, proposal });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/experiments/run
 * Run sandbox experiment for proposal
 */
router.post('/experiments/run', async (req, res) => {
  try {
    const { proposalId } = req.body;
    if (!proposalId) {
      return res.status(400).json({ success: false, error: 'Missing proposalId' });
    }
    const experiment = await SandboxExperimentEngine.runExperiment(proposalId);
    res.json({ success: true, experiment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/founder/approve
 * Secure Founder Authorization Gateway (Anh Quang Nhựt Trí)
 */
router.post('/founder/approve', async (req, res) => {
  try {
    const { actionType, targetId, pin, payload, actorName } = req.body;
    const result = await FounderControlGate.verifyAndAuthorize({
      actionType,
      targetId,
      pin,
      payload,
      actorName
    });
    res.json({ success: true, result });
  } catch (err) {
    res.status(403).json({ success: false, error: err.message });
  }
});

export default router;
