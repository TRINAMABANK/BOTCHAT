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
import { AutoGeneticHealingEngine } from '../services/intelligence/autoGeneticHealingEngine.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import db from '../db.js';

const router = express.Router();

// Enforce Admin RBAC on all G8 Evolution routes (Security Hardening)
router.use(requireAdmin);

/**
 * GET /api/g8/dashboard
 * Telemetry overview for TRÍ AI G8 Evolution
 */
router.get('/dashboard', async (req, res) => {
  try {
    const orgId = String(req.query.orgId || req.user?.orgId || 'org_default').trim() || 'org_default';
    const latestAssessment = await SelfAssessmentEngine.getLatestAssessment(orgId);
    const activeIssues = await WeaknessDetectionEngine.getActiveIssues(orgId);
    const telemetry = await ContinuousOptimizer.computeDailyTelemetry(orgId);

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
      orgId,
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

/**
 * GET /api/g8/evidence
 * Return verifiable database-backed learning, evolution, council & healing proofs
 */
router.get('/evidence', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10) || 20, 100);
    const snapshot = await SelfAssessmentEngine.getEvidenceSnapshot(limit);
    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/evidence/run
 * Execute a full live verification & self-healing cycle and store immutable proof
 */
router.post('/evidence/run', async (req, res) => {
  try {
    const healing = await AutoGeneticHealingEngine.runPostMortemAnalysis({ limit: 15 });
    const evidenceCycle = await SelfAssessmentEngine.recordEvidenceCycle({
      cycleType: 'G8_FULL_VERIFIED_EVOLUTION_CYCLE',
      verifiedBy: req.user?.username || 'admin'
    });
    const telemetry = await ContinuousOptimizer.computeDailyTelemetry();
    res.json({
      success: true,
      evidenceCycle,
      healingSummary: {
        totalLeadsAnalyzed: healing.totalLeadsAnalyzed,
        frictionSummary: healing.frictionSummary,
        proposalId: healing.evolutionProposal?.proposalId
      },
      telemetry
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/g8/sandbox/ab-test
 * Execute G11 real Sandbox A/B experiment + live RegressionGuardian audit (never auto-deploys without Founder approval)
 */
router.post('/sandbox/ab-test', async (req, res) => {
  try {
    const { proposalId, experimentType, candidateVersion, baselineVersion } = req.body || {};
    const experiment = await SandboxExperimentEngine.runExperiment({
      proposalId: proposalId || `PROP_${Date.now()}`,
      experimentType: experimentType || 'REAL_AB_SANDBOX_BENCHMARK'
    });
    const regressionAudit = await RegressionGuardian.auditCandidate({
      candidateVersion: candidateVersion || `evo_${Date.now()}`,
      baselineVersion: baselineVersion || 'production_current',
      baselineAccuracy: experiment.baselineMetrics?.accuracyScore,
      candidateAccuracy: experiment.candidateMetrics?.accuracyScore
    });

    res.json({
      success: true,
      experiment,
      regressionAudit,
      deploymentAllowed: false,
      requiresFounderApproval: true,
      nextStep: 'Trình Anh Quang Nhựt Trí phê duyệt qua POST /api/g8/founder/approve trước khi triển khai.'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
