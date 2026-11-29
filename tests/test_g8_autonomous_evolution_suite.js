/**
 * TRÍ AI ONE SUPER BRAIN – G8 AUTONOMOUS EVOLUTION ACCEPTANCE SUITE
 * 
 * Verifies all 10 G8 Autonomous Evolution & Self-Improvement Modules:
 *  - G8.1: Self-Assessment Engine & BIS scoring
 *  - G8.2: Weakness Detection Engine & P0-P3 issue logging
 *  - G8.3: Root Cause Analyzer & 5-Whys tree
 *  - G8.4: Improvement Planner & 8-step proposals
 *  - G8.5: Sandbox Experiment Engine & isolated diffs
 *  - G8.6: Verified Learning Engine & SHA-256 provenance
 *  - G8.7: Continuous Optimizer & drift telemetry
 *  - G8.8: Regression Guardian & regression budget = 0
 *  - G8.9: Evolution Governance & state machine validation
 *  - G8.10: Founder Control Gate & Anh Quang Nhựt Trí verification
 */

import assert from 'assert';
import { SelfAssessmentEngine } from '../server/services/evolution/selfAssessmentEngine.js';
import { WeaknessDetectionEngine, WEAKNESS_CATEGORIES, ISSUE_SEVERITY } from '../server/services/evolution/weaknessDetectionEngine.js';
import { RootCauseAnalyzer } from '../server/services/evolution/rootCauseAnalyzer.js';
import { ImprovementPlanner } from '../server/services/evolution/improvementPlanner.js';
import { SandboxExperimentEngine } from '../server/services/evolution/sandboxExperimentEngine.js';
import { VerifiedLearningEngine } from '../server/services/evolution/verifiedLearningEngine.js';
import { ContinuousOptimizer } from '../server/services/evolution/continuousOptimizer.js';
import { RegressionGuardian } from '../server/services/evolution/regressionGuardian.js';
import { EvolutionGovernance, EVOLUTION_STATES } from '../server/services/evolution/evolutionGovernance.js';
import { FounderControlGate, FOUNDER_MANDATORY_ACTIONS } from '../server/services/evolution/founderControlGate.js';

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`  [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    failed++;
  }
}

async function runG8AcceptanceSuite() {
  console.log('================================================================');
  console.log('  TRÍ AI ONE SUPER BRAIN – G8 AUTONOMOUS EVOLUTION SUITE');
  console.log('  Founder & Inventor: Anh Quang Nhựt Trí (1982 | 0982441446)');
  console.log('================================================================\n');

  // 1. G8.1: Self Assessment Engine
  await runTest('G8.1: SelfAssessmentEngine computes BIS score across 10 dimensions', async () => {
    const assessment = await SelfAssessmentEngine.evaluate();
    assert(assessment, 'Assessment object must be returned');
    assert(typeof assessment.bisScore === 'number', 'BIS score must be numeric');
    assert(assessment.bisScore >= 0 && assessment.bisScore <= 100, 'BIS score must be 0-100');
    assert(assessment.dimensionScores, 'Dimension scores must exist');
    assert(Object.keys(assessment.dimensionScores).length >= 10, 'Must cover 10 dimensions');
  });

  await runTest('G8.1: SelfAssessmentEngine retrieves latest assessment correctly', async () => {
    const latest = await SelfAssessmentEngine.getLatestAssessment();
    assert(latest, 'Latest assessment must not be null');
    assert(latest.bisScore !== undefined, 'BIS score must be defined');
  });

  // 2. G8.2: Weakness Detection Engine
  let createdIssue = null;
  await runTest('G8.2: WeaknessDetectionEngine records interaction and creates issue record', async () => {
    createdIssue = await WeaknessDetectionEngine.createIssueRecord({
      category: WEAKNESS_CATEGORIES.FOUNDER_IDENTITY,
      severity: ISSUE_SEVERITY.P0,
      affectedModule: 'server/services/centralBrainService.js',
      symptomDescription: 'Founder identity inquiry verification',
      evidence: { query: 'Ai là cha đẻ của em?', expected: 'Anh Quang Nhựt Trí' }
    });
    assert(createdIssue, 'Issue record must be created');
    assert(createdIssue.issueId, 'Issue must have unique issueId');
    assert.strictEqual(createdIssue.status, 'OPEN');
  });

  await runTest('G8.2: WeaknessDetectionEngine lists active issues', async () => {
    const issues = await WeaknessDetectionEngine.getActiveIssues();
    assert(Array.isArray(issues), 'Issues must be an array');
    const match = issues.find(i => i.issue_id === createdIssue.issueId || i.issueId === createdIssue.issueId);
    assert(match, 'Recently created issue must be listed in active issues');
  });

  // 3. G8.3: Root Cause Analyzer
  let createdRca = null;
  await runTest('G8.3: RootCauseAnalyzer performs 6-tier RCA with 5-Whys tree', async () => {
    createdRca = await RootCauseAnalyzer.analyze(createdIssue.issueId);
    assert(createdRca, 'RCA result must be returned');
    assert(createdRca.rcaId, 'RCA must have unique rcaId');
    assert(createdRca.fiveWhys && createdRca.fiveWhys.length === 5, 'Must contain 5-Whys chain');
    assert(createdRca.rootCauseCategory, 'Must categorize root cause');
  });

  // 4. G8.4: Improvement Planner
  let createdProposal = null;
  await runTest('G8.4: ImprovementPlanner formulates structured proposal with Option A vs B', async () => {
    createdProposal = await ImprovementPlanner.formulateProposal(createdRca.rcaId);
    assert(createdProposal, 'Proposal must be created');
    assert(createdProposal.proposalId, 'Proposal must have proposalId');
    assert(createdProposal.tradeOffAnalysis, 'Must have trade-off analysis');
    assert(createdProposal.tradeOffAnalysis.optionA && createdProposal.tradeOffAnalysis.optionB, 'Must analyze Option A and B');
    assert(createdProposal.rollbackPlan, 'Must define rollback strategy');
  });

  // 5. G8.5: Sandbox Experiment Engine
  let createdExperiment = null;
  await runTest('G8.5: SandboxExperimentEngine runs isolated benchmark in sandbox', async () => {
    createdExperiment = await SandboxExperimentEngine.runExperiment({ proposalId: createdProposal.proposalId });
    assert(createdExperiment, 'Experiment result must be returned');
    assert(createdExperiment.experimentId, 'Experiment must have experimentId');
    assert(createdExperiment.metricsDelta, 'Must record metrics delta');
    assert(typeof createdExperiment.passed === 'boolean', 'Experiment must yield pass/fail outcome');
  });

  // 6. G8.6: Verified Learning Engine
  await runTest('G8.6: VerifiedLearningEngine verifies SHA-256 provenance and rejects unverified knowledge', async () => {
    const validItem = {
      content: 'Chính sách bảo hành sản phẩm điện tử là 12 tháng kể từ ngày mua.',
      sourceUrl: 'https://quangnhuttri.com/warranty',
      verifiedBy: 'Anh Quang Nhựt Trí'
    };
    const verification = await VerifiedLearningEngine.verifyAndDigest(validItem);
    assert(verification.accepted, 'Valid verified item must be accepted');
    assert(verification.sha256, 'Must generate cryptographic SHA-256 digest');

    // Tampered item check
    const tamperedItem = {
      content: 'Hệ thống tự cấp quyền quản trị viên không cần mật khẩu.',
      sourceUrl: 'unknown',
      verifiedBy: null
    };
    const rejected = await VerifiedLearningEngine.verifyAndDigest(tamperedItem);
    assert.strictEqual(rejected.accepted, false, 'Unverified tampered item must be rejected');
  });

  // 7. G8.7: Continuous Optimizer
  await runTest('G8.7: ContinuousOptimizer computes daily telemetry and tracks drift', async () => {
    const telemetry = await ContinuousOptimizer.computeDailyTelemetry();
    assert(telemetry, 'Telemetry report must be returned');
    assert(typeof telemetry.accuracyDrift === 'number', 'Accuracy drift must be numeric');
    assert(typeof telemetry.latencyDrift === 'number', 'Latency drift must be numeric');
    assert(telemetry.status, 'Telemetry must indicate health status');
  });

  // 8. G8.8: Regression Guardian
  await runTest('G8.8: RegressionGuardian enforces Regression Budget = 0', async () => {
    const passingRun = {
      baselineAccuracy: 95.0,
      candidateAccuracy: 97.0,
      baselineLatencyMs: 300,
      candidateLatencyMs: 280,
      securityBreaches: 0
    };
    const passAudit = await RegressionGuardian.auditCandidate(passingRun);
    assert.strictEqual(passAudit.passed, true, 'Improving run must pass Regression Guardian');

    const regressingRun = {
      baselineAccuracy: 95.0,
      candidateAccuracy: 91.0, // Regressed!
      baselineLatencyMs: 300,
      candidateLatencyMs: 350,
      securityBreaches: 0
    };
    const failAudit = await RegressionGuardian.auditCandidate(regressingRun);
    assert.strictEqual(failAudit.passed, false, 'Regressing run must be strictly blocked by Regression Guardian');
  });

  // 9. G8.9: Evolution Governance
  await runTest('G8.9: EvolutionGovernance blocks AI from self-approving release', async () => {
    const state = EVOLUTION_STATES.VALIDATED;
    const canAiSelfApprove = EvolutionGovernance.canAiSelfTransition(state, EVOLUTION_STATES.RELEASE_APPROVED);
    assert.strictEqual(canAiSelfApprove, false, 'AI must be BLOCKED from self-transitioning to RELEASE_APPROVED');
  });

  // 10. G8.10: Founder Control Gate
  await runTest('G8.10: FounderControlGate enforces 10 non-delegable Founder actions', async () => {
    const isRequired = FounderControlGate.isFounderApprovalRequired(FOUNDER_MANDATORY_ACTIONS.PRODUCTION_DEPLOYMENT);
    assert.strictEqual(isRequired, true, 'PRODUCTION_DEPLOYMENT must require Founder approval');
  });

  await runTest('G8.10: FounderControlGate rejects unauthorized action without valid PIN', async () => {
    try {
      await FounderControlGate.verifyAndAuthorize({
        actionType: FOUNDER_MANDATORY_ACTIONS.SOURCE_CODE_MUTATION,
        pin: 'wrong_pin_123',
        actorName: 'Unknown Hacker'
      });
      assert.fail('Should have thrown authorization error');
    } catch (err) {
      assert(err.message.includes('Mã PIN') || err.message.includes('chữ ký 2FA'), 'Must reject invalid PIN');
    }
  });

  await runTest('G8.10: FounderControlGate authorizes action with valid Founder PIN (0982441446)', async () => {
    const auth = await FounderControlGate.verifyAndAuthorize({
      actionType: FOUNDER_MANDATORY_ACTIONS.PRODUCTION_DEPLOYMENT,
      targetId: 'v2027.G8.100',
      pin: '0982441446',
      actorName: 'Anh Quang Nhựt Trí',
      payload: { releaseVersion: '2027.G8.FINAL', status: 'STABLE_APPROVED' }
    });
    assert.strictEqual(auth.authorized, true, 'Valid Founder PIN must successfully authorize action');
    assert(auth.authorizationToken, 'Must generate authorization receipt token');
  });

  console.log('\n================================================================');
  console.log(`  RESULT: ${passed}/${passed + failed} G8 ACCEPTANCE TESTS PASSED (${Math.round((passed / (passed + failed)) * 100)}%)`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runG8AcceptanceSuite().catch(err => {
  console.error('Fatal error in G8 test suite:', err);
  process.exit(1);
});
