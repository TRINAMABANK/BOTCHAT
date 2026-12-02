/**
 * TRÍ AI – FINAL COMPLETION (G15 AUDIO, QUOTE PDF, G17 CAUSAL, G29 FINANCE) & SECURITY AUDIT SUITE
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import db, { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import CentralBrainService from '../server/services/centralBrainService.js';
import QuotationService from '../server/services/quotationService.js';
import G17G29FinancialCausalEngine from '../server/services/intelligence/g17G29FinancialCausalEngine.js';
import G15SensoryEngine from '../server/services/multimodal/g15SensoryEngine.js';

const { default: app } = await import('../server/index.js');

let passed = 0;
let total = 0;

async function runTest(name, fn) {
  total++;
  try {
    await fn();
    console.log(`  [PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] Test ${total}: ${name}`);
    console.error(err);
  }
}

await initDatabase();

const server = app.listen(0);
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;
const adminToken = await AuthService.generateToken({ id: 'usr_admin_fin', username: 'admin', role: 'owner', orgId: 'org_default' });

try {
  await runTest('1. Public /api/products NEVER leaks cost_price while Admin receives cost_price & stock_qty', async () => {
    const prodId = `prod_fin_${Date.now()}`;
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO products (id, field, group_name, name, slug, price, cost_price, stock_qty, price_formatted, is_approved, is_active, created_at, updated_at)
       VALUES (?, 'Máy Đếm Tiền', 'VIP', 'Xinda Test Margin', ?, 10000000, 6800000, 2, '10.000.000 ₫', 1, 1, ?, ?)`,
      [prodId, `xinda-test-margin-${Date.now()}`, now, now]
    );
    try {
      const pubRes = await fetch(`${baseUrl}/api/products`).then((r) => r.json());
      const pubItem = pubRes.products.find((p) => p.id === prodId);
      assert(pubItem, 'Public endpoint should return active product');
      assert.strictEqual(pubItem.cost_price, undefined, 'CRITICAL: cost_price MUST NEVER be exposed publicly');

      const admRes = await fetch(`${baseUrl}/api/products`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      }).then((r) => r.json());
      const admItem = admRes.products.find((p) => p.id === prodId);
      assert.strictEqual(admItem.cost_price, 6800000, 'Admin must see private cost_price');
      assert.strictEqual(admItem.stock_qty, 2, 'Admin must see stock_qty');
    } finally {
      await db.run('DELETE FROM products WHERE id = ?', [prodId]);
    }
  });

  await runTest('2. Printable Quotation PDF/HTML enforces HMAC signature or Admin auth (Anti-BOLA)', async () => {
    const q = await QuotationService.createQuotation({
      customerName: 'Ngân hàng Test <script>xss</script>',
      customerPhone: '0909111222',
      conversationId: 'conv_pdf_test',
      items: [{ productName: 'Máy Đếm Tiền MODUL', quantity: 2, unitPrice: 8000000, priceType: 'CONFIRMED' }],
      vatPercent: 10
    });
    try {
      assert(q.documentUrl && q.documentUrl.includes('?sig='), 'Quotation must issue HMAC signed documentUrl');

      const unauth = await fetch(`${baseUrl}/api/quotations/${encodeURIComponent(q.quoteCode)}/document`);
      assert.strictEqual(unauth.status, 401, 'Missing signature must be rejected HTTP 401');

      const badSig = await fetch(`${baseUrl}/api/quotations/${encodeURIComponent(q.quoteCode)}/document?sig=deadbeef`);
      assert.strictEqual(badSig.status, 401, 'Invalid signature must be rejected HTTP 401');

      const validDoc = await fetch(`${baseUrl}${q.documentUrl}`).then((r) => r.text());
      assert(validDoc.includes('BẢNG BÁO GIÁ CHÍNH THỨC') && validDoc.includes(q.quoteCode));
      assert(!validDoc.includes('<script>xss</script>'), 'Quotation HTML must escape customer XSS');

      // Also verify REAL binary .pdf download
      assert(q.pdfUrl && q.pdfUrl.includes('/pdf?sig='), 'Quotation must include binary pdfUrl');
      const unauthPdf = await fetch(`${baseUrl}/api/quotations/${encodeURIComponent(q.quoteCode)}/pdf`);
      assert.strictEqual(unauthPdf.status, 401);

      const pdfRes = await fetch(`${baseUrl}${q.pdfUrl}`);
      assert.strictEqual(pdfRes.status, 200);
      assert(pdfRes.headers.get('content-type')?.includes('application/pdf'), 'Must return application/pdf');
      assert(pdfRes.headers.get('content-disposition')?.includes('attachment'), 'Must trigger direct file download');
      const pdfBytes = Buffer.from(await pdfRes.arrayBuffer());
      assert(pdfBytes.subarray(0, 5).toString('utf8') === '%PDF-', 'Response body must be a real %PDF- binary file');

      // Also verify chat prompt directly resolves product & embeds pdfUrl
      const chatQuote = await CentralBrainService.processChat({
        conversationId: 'conv_direct_quote_pdf_test',
        message: 'Lập báo giá máy đếm tiền MODUL NQ-2021V giúp anh'
      });
      assert(String(chatQuote.reply).includes('/pdf?sig='), 'Chat quotation reply MUST embed downloadable PDF URL');
    } finally {
      await db.run("DELETE FROM quotation_items WHERE quotation_id IN (SELECT id FROM quotations WHERE conversation_id = 'conv_direct_quote_pdf_test')").catch(() => {});
      await db.run("DELETE FROM quotations WHERE conversation_id = 'conv_direct_quote_pdf_test'").catch(() => {});
      await db.run('DELETE FROM quotation_items WHERE quotation_id = ?', [q.quoteId]);
      await db.run('DELETE FROM quotations WHERE id = ?', [q.quoteId]);
    }
  });

  await runTest('3. G15 Universal Voice /api/chat/audio accepts codec MIME params & blocks invalid payloads', async () => {
    const parsedWithCodec = G15SensoryEngine.parseDataUrl('data:audio/webm;codecs=opus;base64,SGVsbG8=');
    assert(parsedWithCodec && parsedWithCodec.mimeType === 'audio/webm', 'Must strip ;codecs=... cleanly');

    const bad = await fetch(`${baseUrl}/api/chat/audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    assert.strictEqual(bad.status, 400);

    const ok = await fetch(`${baseUrl}/api/chat/audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Máy đếm tiền báo lỗi gấp lắm hỗ trợ anh ngay', conversationId: 'aud_test' })
    }).then((r) => r.json());
    assert.strictEqual(ok.success, true);
    assert.strictEqual(ok.emotionTone, 'URGENT');
  });

  await runTest('4. G17 Causal & G29 Financial Engine protected 401 & detects counterfactual floor violation', async () => {
    const unauth = await fetch(`${baseUrl}/api/central-brain/g17-g29/insights`);
    assert.strictEqual(unauth.status, 401, 'Financial insights must reject unauthenticated callers (401)');

    const insights = await fetch(`${baseUrl}/api/central-brain/g17-g29/insights`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    }).then((r) => r.json());
    assert.strictEqual(insights.success, true);
    assert(insights.financialSummary.minMarginFloorPercent === 15);
    assert(Array.isArray(insights.causalFactors));

    const sim = G17G29FinancialCausalEngine.simulateCounterfactual({
      unitPrice: 10000000,
      costPrice: 8000000,
      quantity: 5,
      proposedDiscountPercent: 10,
      valueAddCostVnd: 300000
    });
    assert.strictEqual(sim.scenarioDirectDiscount.violatesMarginFloor, true);
    assert(sim.recommendation.includes('CẢNH BÁO G29'));
  });
} finally {
  server.close();
}

console.log(`\nG17/G29 Completion & Security Audit Suite: ${passed}/${total} PASS`);
process.exit(passed === total ? 0 : 1);
