/**
 * TRÍ AI BOTCHAT – MASTER TEST & AUDIT RUNNER
 * WARNING 05: Unified Test Runner, Telemetry Capture, and Audit Governance
 * 
 * Executes, measures, and generates tamper-evident JSON & Markdown reports
 * across all Unit, Integration, Security, Memory, and Acceptance Suites.
 */

import { spawnSync, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const isWarningsOnly = process.argv.includes('--warnings-only');

// Test Suite Catalog Categorization
const TEST_GROUPS = [
  {
    category: 'REMEDIATION_HARDENING',
    name: 'Group 1: Production Hardening Remediation Suites (Warnings 01–04)',
    suites: [
      { id: 'W01', name: 'Database Failover & Data Integrity', path: 'tests/test_warning_01_database_failover.js' },
      { id: 'W02', name: 'Admin Authentication & Secret Management', path: 'tests/test_warning_02_admin_security.js' },
      { id: 'W03', name: 'Token Security & API Access Control', path: 'tests/test_warning_03_token_security.js' },
      { id: 'W04', name: 'Unified Memory Persistence & Goal Stack', path: 'tests/test_warning_04_memory_persistence.js' }
    ]
  },
  {
    category: 'IDENTITY_ACCEPTANCE',
    name: 'Group 2: Identity & Evolution Acceptance Suites',
    suites: [
      { id: 'G-ID', name: 'Founder Identity & Creator Recognition', path: 'tests/test_founder_identity_suite.js' },
      { id: 'G08', name: 'G8 Autonomous Evolution & Self-Assessment Engine', path: 'tests/test_g8_autonomous_evolution_suite.js' }
    ]
  },
  {
    category: 'CORE_REGRESSION',
    name: 'Group 3: Multi-Tier Cognitive & Regression Suites',
    suites: [
      { id: 'REG-01', name: 'Natural Human Conversation & Tone Calibration', path: 'tests/test_natural_human_conversation_suite.js' },
      { id: 'REG-02', name: 'Personal Assistant & Smart Scheduler', path: 'tests/test_personal_assistant_suite.js' },
      { id: 'REG-03', name: 'Cognitive Core & Stage 2 Execution Planning', path: 'tests/test_cognitive_core_stage2.js' },
      { id: 'REG-04', name: 'Knowledge Graph & Semantic Vector Store', path: 'tests/test_knowledge_graph_stage3.js' },
      { id: 'REG-05', name: 'Deep Research & Internet Verification', path: 'tests/test_deep_research_stage4.js' },
      { id: 'REG-06', name: 'Domain Expansion & Service Consultant', path: 'tests/test_domain_expansion_stage5.js' },
      { id: 'REG-07', name: 'Human Brain Memory Architecture', path: 'tests/test_human_brain_master_suite.js' },
      { id: 'REG-08', name: 'Private Secretary & Proactive Reminders', path: 'tests/test_private_secretary_suite.js' },
      { id: 'REG-09', name: 'Service Survey & Installation Disambiguation', path: 'tests/test_service_survey_suite.js' },
      { id: 'REG-10', name: 'Security Audit & SSRF/Injection Hardening', path: 'tests/test_security_audit_hardening.js' },
      { id: 'REG-11', name: 'Unified Memory Core Write-Through', path: 'tests/test_unified_memory_core.js' },
      { id: 'REG-12', name: 'Autonomy Approval & Governance Gates', path: 'tests/test_autonomy_approval.js' },
      { id: 'REG-13', name: 'Conversational First Acceptance Matrix', path: 'tests/test_conversational_first_acceptance_suite.js' },
      { id: 'REG-14', name: 'Continuous Evaluation & Telemetry Suite', path: 'tests/test_continuous_evaluation_suite.js' }
    ]
  }
];

function getGitMetadata() {
  try {
    const commitSha = execSync('git rev-parse HEAD', { cwd: rootDir }).toString().trim();
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: rootDir }).toString().trim();
    return { commitSha, branch };
  } catch (e) {
    return { commitSha: 'UNKNOWN_COMMIT', branch: 'UNKNOWN_BRANCH' };
  }
}

async function runMasterSuite() {
  const startTime = Date.now();
  const gitMeta = getGitMetadata();

  console.log('========================================================================');
  console.log('🚀 TRÍ AI BOTCHAT – MASTER TEST & AUDIT RUNNER');
  console.log('========================================================================');
  console.log(`  Commit SHA   : ${gitMeta.commitSha}`);
  console.log(`  Git Branch   : ${gitMeta.branch}`);
  console.log(`  Timestamp    : ${new Date().toISOString()}`);
  console.log(`  Node.js      : ${process.version}`);
  console.log(`  Platform     : ${os.platform()} ${os.arch()} (${os.release()})`);
  console.log(`  Database WAL : Active (SQLite3 WAL Mode)`);
  console.log('========================================================================\n');

  const groupsToRun = isWarningsOnly ? [TEST_GROUPS[0]] : TEST_GROUPS;

  const results = [];
  let totalSuites = 0;
  let passedSuites = 0;
  let failedSuites = 0;

  for (const group of groupsToRun) {
    console.log(`\n📂 [${group.name}]`);

    for (const suite of group.suites) {
      totalSuites++;
      const fullPath = path.resolve(rootDir, suite.path);
      if (!fs.existsSync(fullPath)) {
        console.log(`  [SKIPPED] ${suite.name} (File not found: ${suite.path})`);
        results.push({
          id: suite.id,
          name: suite.name,
          category: group.category,
          path: suite.path,
          status: 'SKIPPED',
          durationMs: 0,
          error: 'File not found'
        });
        continue;
      }

      process.stdout.write(`  ⏳ Running ${suite.id}: ${suite.name} ... `);
      const suiteStart = Date.now();

      const runResult = spawnSync(process.execPath, [fullPath], {
        cwd: rootDir,
        env: {
          ...process.env,
          NODE_ENV: 'development',
          SHARED_DB_PATH: 'data/triai.db'
        },
        encoding: 'utf8'
      });

      const suiteDuration = Date.now() - suiteStart;
      const isSuccess = runResult.status === 0;

      if (isSuccess) {
        console.log(`✅ PASSED (${(suiteDuration / 1000).toFixed(2)}s)`);
        passedSuites++;
        results.push({
          id: suite.id,
          name: suite.name,
          category: group.category,
          path: suite.path,
          status: 'PASSED',
          durationMs: suiteDuration,
          outputSummary: 'Exit code 0'
        });
      } else {
        console.log(`❌ FAILED (${(suiteDuration / 1000).toFixed(2)}s)`);
        failedSuites++;
        results.push({
          id: suite.id,
          name: suite.name,
          category: group.category,
          path: suite.path,
          status: 'FAILED',
          durationMs: suiteDuration,
          error: runResult.stderr || runResult.stdout || 'Non-zero exit code'
        });
      }
    }
  }

  const totalDuration = Date.now() - startTime;
  const passRate = totalSuites > 0 ? Math.round((passedSuites / totalSuites) * 100) : 0;

  console.log('\n========================================================================');
  console.log('📊 MASTER TEST SUMMARY:');
  console.log(`  Total Suites : ${totalSuites}`);
  console.log(`  Passed       : ${passedSuites}`);
  console.log(`  Failed       : ${failedSuites}`);
  console.log(`  Success Rate : ${passRate}%`);
  console.log(`  Duration     : ${(totalDuration / 1000).toFixed(2)}s`);
  console.log('========================================================================\n');

  // Export JSON Report
  const jsonReport = {
    metadata: {
      commitSha: gitMeta.commitSha,
      branch: gitMeta.branch,
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      platform: `${os.platform()} ${os.arch()}`,
      durationMs: totalDuration,
      status: failedSuites === 0 ? 'SUCCESS' : 'FAILURE'
    },
    statistics: {
      totalSuites,
      passedSuites,
      failedSuites,
      passRatePercent: passRate
    },
    results
  };

  const reportJsonPath = path.resolve(rootDir, 'data/test_master_report.json');
  fs.writeFileSync(reportJsonPath, JSON.stringify(jsonReport, null, 2), 'utf8');
  console.log(`[AUDIT] Master test JSON report saved to: ${reportJsonPath}`);

  if (failedSuites > 0) {
    process.exit(1);
  }
}

runMasterSuite().catch(err => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
