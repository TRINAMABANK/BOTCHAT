/**
 * TRÍ AI BOTCHAT – WARNING 03 ACCEPTANCE TEST SUITE
 * Token Security & API Access Control Hardening
 */

import assert from 'assert';
import { requireAdmin, optionalAuth } from '../server/middleware/authMiddleware.js';
import { AuthService } from '../server/services/authService.js';
import { initDatabase } from '../server/db.js';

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

// Mock Express req/res
function createMockReqRes({ headers = {}, query = {}, body = {}, params = {} } = {}) {
  const req = {
    headers: { ...headers },
    query: { ...query },
    body: { ...body },
    params: { ...params }
  };

  let statusCode = 200;
  let responseData = null;

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    },
    getStatusCode() {
      return statusCode;
    },
    getResponseData() {
      return responseData;
    }
  };

  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  return { req, res, next, wasNextCalled: () => nextCalled };
}

async function runWarning03Suite() {
  console.log('================================================================');
  console.log('  TESTING WARNING 03: TOKEN SECURITY & API ACCESS CONTROL');
  console.log('================================================================\n');

  await initDatabase();

  const validAdminToken = await AuthService.generateToken({
    username: 'SecurityAdmin',
    orgId: 'org_company_a',
    role: 'admin'
  });

  const customerToken = await AuthService.generateToken({
    username: 'RegularCustomer',
    orgId: 'org_company_a',
    role: 'customer'
  });

  // 1. Strict Query Parameter Rejection Guard
  await runTest('W03-1: Token in URL query string (admin_token) is STRICTLY REJECTED with HTTP 400', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      query: { admin_token: validAdminToken }
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called');
    assert.strictEqual(res.getStatusCode(), 400, 'Must return HTTP 400 Bad Request');
    assert(res.getResponseData()?.error?.includes('URL query parameter'), 'Must explain reason for rejection');
  });

  await runTest('W03-2: Token in URL query string (?token=...) is STRICTLY REJECTED with HTTP 400', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      query: { token: validAdminToken }
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called');
    assert.strictEqual(res.getStatusCode(), 400, 'Must return HTTP 400 Bad Request');
  });

  // 2. Valid Authorization: Bearer <token>
  await runTest('W03-3: Valid Bearer token in Authorization header is accepted and sets req.user and req.orgId', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      headers: { authorization: `Bearer ${validAdminToken}` }
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), true, 'next() must be called for valid token');
    assert.strictEqual(res.getStatusCode(), 200, 'Status code must remain 200');
    assert(req.user, 'req.user must be populated');
    assert.strictEqual(req.user.username, 'SecurityAdmin');
    assert.strictEqual(req.orgId, 'org_company_a');
  });

  // 3. Missing Token Rejection
  await runTest('W03-4: Missing token returns HTTP 401 Unauthorized', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      headers: {}
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called');
    assert.strictEqual(res.getStatusCode(), 401, 'Must return 401 Unauthorized');
  });

  // 4. Role-Based Access Control: Customer blocked from Admin API
  await runTest('W03-5: Customer token attempting to access Admin API is blocked with HTTP 403 Forbidden', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      headers: { authorization: `Bearer ${customerToken}` }
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called for non-admin');
    assert.strictEqual(res.getStatusCode(), 403, 'Must return 403 Forbidden');
    assert(res.getResponseData()?.error?.includes('403 Forbidden') || res.getResponseData()?.error?.includes('Quản trị viên'), 'Must explain lack of privileges');
  });

  // 5. Tenant Isolation & BOLA/IDOR Protection
  await runTest('W03-6: Tenant A attempting to access Tenant B via query parameter orgId is blocked with HTTP 403', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      headers: { authorization: `Bearer ${validAdminToken}` }, // orgId is org_company_a
      query: { orgId: 'org_company_b' } // Attacking / escaping to Tenant B
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called on tenant escaping attempt');
    assert.strictEqual(res.getStatusCode(), 403, 'Must return 403 Forbidden for tenant escaping');
    assert(res.getResponseData()?.error?.includes('Tenant Isolation Violation'), 'Must identify tenant violation');
  });

  await runTest('W03-7: Tenant A attempting to access Tenant B via request body orgId is blocked with HTTP 403', async () => {
    const { req, res, next, wasNextCalled } = createMockReqRes({
      headers: { authorization: `Bearer ${validAdminToken}` }, // orgId is org_company_a
      body: { orgId: 'org_company_b' } // Attacking / escaping to Tenant B
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called on tenant escaping attempt');
    assert.strictEqual(res.getStatusCode(), 403, 'Must return 403 Forbidden for tenant escaping');
  });

  // 6. Revoked Token Access Blocked
  await runTest('W03-8: Revoked token (after logout or password change) is blocked with HTTP 401', async () => {
    const disposableToken = await AuthService.generateToken({
      username: 'DisposableAdmin',
      orgId: 'org_test',
      role: 'admin'
    });

    // Revoke token
    await AuthService.revokeToken(disposableToken);

    const { req, res, next, wasNextCalled } = createMockReqRes({
      headers: { authorization: `Bearer ${disposableToken}` }
    });

    await requireAdmin(req, res, next);
    assert.strictEqual(wasNextCalled(), false, 'next() must NOT be called for revoked token');
    assert.strictEqual(res.getStatusCode(), 401, 'Must return 401 Unauthorized for revoked token');
  });

  console.log('\n================================================================');
  console.log(`  RESULT: ${passed}/${passed + failed} TESTS PASSED`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runWarning03Suite().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
