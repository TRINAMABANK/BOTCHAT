/**
 * SCHEMA MIGRATION: TRÍ AI QUANTUM ENGINE V1
 * 
 * Non-destructive, idempotent migration:
 * 1. `quantum_execution_logs`: Records all Q1-Q5 analysis runs, smart calling triggers, latency & costs.
 * 2. `quantum_hypotheses`: Granular storage of hypotheses, assumptions, pro/con evidence.
 * 
 * Strict Multi-Tenant Isolation with indexed `tenant_id`.
 */

export async function runQuantumEngineMigration(db) {
  console.log('[MIGRATION] Running TRÍ AI Quantum Engine V1 Schema Migration...');

  // 1. Quantum Execution Logs
  await db.exec(`
    CREATE TABLE IF NOT EXISTS quantum_execution_logs (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL,
      conversation_id TEXT NOT NULL,
      tenant_id TEXT DEFAULT 'org_default',
      user_id TEXT,
      raw_query TEXT NOT NULL,
      trigger_reason TEXT,
      capabilities_called_json TEXT NOT NULL,
      hypotheses_json TEXT,
      causal_dag_json TEXT,
      adversarial_review_json TEXT,
      verification_status TEXT DEFAULT 'VERIFIED',
      evidence_sources_json TEXT,
      decision_matrix_json TEXT,
      recommended_option TEXT,
      cycles_count INTEGER DEFAULT 1,
      execution_time_ms REAL DEFAULT 0,
      cost_estimate_usd REAL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_quantum_exec_conv ON quantum_execution_logs(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_quantum_exec_tenant ON quantum_execution_logs(tenant_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_quantum_exec_req ON quantum_execution_logs(request_id);
  `);

  // 2. Quantum Hypotheses Records (Granular tracking for Q1 & Q5)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS quantum_hypotheses (
      id TEXT PRIMARY KEY,
      execution_id TEXT NOT NULL,
      tenant_id TEXT DEFAULT 'org_default',
      hypothesis_code TEXT NOT NULL,
      statement TEXT NOT NULL,
      assumptions_json TEXT,
      supporting_evidence_json TEXT,
      counter_evidence_json TEXT,
      epistemic_status TEXT DEFAULT 'HYPOTHETICAL',
      confidence_score REAL DEFAULT 0.5,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_quantum_hypo_exec ON quantum_hypotheses(execution_id);
    CREATE INDEX IF NOT EXISTS idx_quantum_hypo_tenant ON quantum_hypotheses(tenant_id);
  `);

  console.log('[MIGRATION COMPLETE] TRÍ AI Quantum Engine V1 Schema successfully applied.');
}
