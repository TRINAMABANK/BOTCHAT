/**
 * SCHEMA MIGRATION: TRÍ AI G8 AUTONOMOUS EVOLUTION & G3 WORKING MEMORY PERSISTENCE
 * 
 * Non-destructive, idempotent migration:
 * 1. `ai_working_context`: Persistent SQLite WAL store for Working Memory & Goal Stack
 * 2. `g8_self_assessments`: Self-assessment logs across 10 cognitive dimensions
 * 3. `g8_issue_records`: Weakness detection and P0-P3 issue tracking
 * 4. `g8_rca_records`: 6-tier Root Cause Analysis records
 * 5. `g8_improvement_proposals`: Autonomous improvement plans with multi-option trade-offs
 * 6. `g8_experiments`: Isolated sandbox benchmark and A/B experiment records
 * 7. `g8_daily_metrics`: Continuous telemetry metrics & drift detection
 * 8. `g8_guardian_audits`: Regression Guardian 9-checkpoint audit logs
 * 9. `g8_version_ledger`: Evolution lifecycle version history with SHA-256 integrity
 * 10. `g8_founder_actions`: Audit trail for Founder Anh Quang Nhựt Trí's 2FA approvals
 */

export async function runG8EvolutionMigration(db) {
  console.log('[MIGRATION] Running G8 Autonomous Evolution & Working Memory Schema...');

  // 1. Working Memory Persistence (G3)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ai_working_context (
      session_id TEXT PRIMARY KEY,
      tenant_id TEXT DEFAULT 'org_default',
      user_id TEXT,
      active_goal TEXT,
      goal_stack_json TEXT,
      context_data_json TEXT,
      last_accessed_at TEXT,
      created_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_working_ctx_session ON ai_working_context(session_id);
    CREATE INDEX IF NOT EXISTS idx_working_ctx_user ON ai_working_context(user_id);
  `);

  try {
    await db.run(`ALTER TABLE ai_working_context ADD COLUMN tenant_id TEXT DEFAULT 'org_default';`);
  } catch {}

  try {
    await db.exec(`CREATE INDEX IF NOT EXISTS idx_working_ctx_tenant ON ai_working_context(tenant_id);`);
  } catch {}

  // 2. Self-Assessments (G8.1)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_self_assessments (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      dimension TEXT NOT NULL,
      metric_name TEXT NOT NULL,
      score REAL NOT NULL,
      sample_size INTEGER NOT NULL,
      input_data_summary TEXT,
      evidence_json TEXT NOT NULL,
      confidence_score REAL NOT NULL,
      assessment_limitations TEXT,
      evaluator_model TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_g8_assess_dim ON g8_self_assessments(dimension, timestamp);
  `);

  // 3. Weakness & Issue Records (G8.2)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_issue_records (
      issue_id TEXT PRIMARY KEY,
      detected_at TEXT NOT NULL,
      severity TEXT NOT NULL,
      category TEXT NOT NULL,
      affected_module TEXT NOT NULL,
      symptom_description TEXT NOT NULL,
      evidence_trace_json TEXT NOT NULL,
      recurrence_count INTEGER DEFAULT 1,
      status TEXT DEFAULT 'OPEN',
      resolved_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_g8_issue_sev_status ON g8_issue_records(severity, status);
  `);

  // 4. Root Cause Analysis Records (G8.3)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_rca_records (
      rca_id TEXT PRIMARY KEY,
      issue_id TEXT NOT NULL,
      symptom TEXT NOT NULL,
      direct_cause TEXT NOT NULL,
      root_cause TEXT NOT NULL,
      impact_assessment TEXT NOT NULL,
      blast_radius_json TEXT NOT NULL,
      five_whys_breakdown_json TEXT,
      proposed_strategy TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_g8_rca_issue ON g8_rca_records(issue_id);
  `);

  // 5. Improvement Proposals (G8.4)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_improvement_proposals (
      proposal_id TEXT PRIMARY KEY,
      rca_id TEXT NOT NULL,
      title TEXT NOT NULL,
      target_metric TEXT NOT NULL,
      recommended_option_json TEXT NOT NULL,
      alternative_options_json TEXT NOT NULL,
      risk_assessment TEXT NOT NULL,
      cost_forecast_json TEXT NOT NULL,
      affected_files_json TEXT NOT NULL,
      affected_apis_json TEXT NOT NULL,
      affected_db_json TEXT NOT NULL,
      rollback_strategy TEXT NOT NULL,
      acceptance_criteria_json TEXT NOT NULL,
      status TEXT DEFAULT 'PROPOSED',
      created_at TEXT NOT NULL,
      approved_by TEXT,
      approved_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_g8_prop_status ON g8_improvement_proposals(status);
  `);

  // 6. Sandbox Experiments (G8.5)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_experiments (
      experiment_id TEXT PRIMARY KEY,
      proposal_id TEXT NOT NULL,
      experiment_type TEXT NOT NULL,
      baseline_metrics_json TEXT NOT NULL,
      candidate_metrics_json TEXT NOT NULL,
      diff_analysis_json TEXT NOT NULL,
      synthetic_dataset_id TEXT NOT NULL,
      status TEXT DEFAULT 'COMPLETED',
      started_at TEXT,
      completed_at TEXT,
      safety_audit_passed INTEGER DEFAULT 1
    );
    CREATE INDEX IF NOT EXISTS idx_g8_exp_prop ON g8_experiments(proposal_id);
  `);

  // 7. Daily Continuous Telemetry Metrics (G8.7)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_daily_metrics (
      metric_date TEXT PRIMARY KEY,
      total_requests INTEGER DEFAULT 0,
      avg_latency_ms REAL,
      p95_latency_ms REAL,
      accuracy_rate REAL,
      hallucination_rate REAL,
      rag_mrr_score REAL,
      task_success_rate REAL,
      total_tokens_consumed INTEGER,
      estimated_cost_usd REAL,
      security_blocks_count INTEGER DEFAULT 0,
      csat_average REAL,
      drift_flag INTEGER DEFAULT 0
    );
  `);

  // 8. Regression Guardian Audits (G8.8)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_guardian_audits (
      audit_id TEXT PRIMARY KEY,
      candidate_version TEXT NOT NULL,
      baseline_version TEXT NOT NULL,
      legacy_suites_passed INTEGER NOT NULL,
      legacy_suites_total INTEGER NOT NULL,
      candidate_suites_passed INTEGER NOT NULL,
      api_compat_passed INTEGER DEFAULT 1,
      tenant_isolation_passed INTEGER DEFAULT 1,
      product_isolation_passed INTEGER DEFAULT 1,
      security_audit_passed INTEGER DEFAULT 1,
      cost_envelope_passed INTEGER DEFAULT 1,
      final_decision TEXT NOT NULL,
      rejection_reason TEXT,
      audited_at TEXT NOT NULL
    );
  `);

  // 9. Evolution Version Ledger (G8.9)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_version_ledger (
      version_id TEXT PRIMARY KEY,
      previous_version_hash TEXT NOT NULL,
      current_version_hash TEXT NOT NULL,
      proposal_id TEXT NOT NULL,
      git_commit_sha TEXT NOT NULL,
      approved_by TEXT NOT NULL,
      approval_signature TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // 10. Founder Actions Audit (G8.10)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS g8_founder_actions (
      action_id TEXT PRIMARY KEY,
      action_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      actor_name TEXT NOT NULL DEFAULT 'Anh Quang Nhựt Trí',
      phone_number TEXT NOT NULL DEFAULT '0982441446',
      approval_pin_verified INTEGER DEFAULT 1,
      payload_json TEXT,
      ip_address TEXT,
      timestamp TEXT NOT NULL
    );
  `);

  console.log('[MIGRATION] G8 Autonomous Evolution & Working Memory Schema completed successfully.');
}
