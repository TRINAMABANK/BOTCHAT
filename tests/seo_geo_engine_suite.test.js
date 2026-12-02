/**
 * TRÍ AI – DYNAMIC SEO & AI SEARCH (GEO) ENGINE SUITE
 */

process.env.NODE_ENV = 'test';

import assert from 'assert';
import http from 'http';
import db, { initDatabase } from '../server/db.js';
import AuthService from '../server/services/authService.js';
import CentralBrainService from '../server/services/centralBrainService.js';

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
const adminToken = await AuthService.generateToken({ id: 'usr_admin_seo', username: 'admin', role: 'owner', orgId: 'org_default' });

try {
  await runTest('1. robots.txt, dynamic sitemap.xml, and llms.txt serve live products without internal leaks', async () => {
    const robots = await fetch(`${baseUrl}/robots.txt`).then((r) => r.text());
    assert(robots.includes('Sitemap:') && robots.includes('/sitemap.xml'));

    const sitemap = await fetch(`${baseUrl}/sitemap.xml`).then((r) => r.text());
    assert(sitemap.includes('<urlset') && sitemap.includes('/san-pham/') && sitemap.includes('/kien-thuc/'));
    assert(!sitemap.includes('Alpha'), 'Internal private docs must NEVER appear in public sitemap');

    const llms = await fetch(`${baseUrl}/llms.txt`).then((r) => r.text());
    assert(llms.includes('Quang Nhựt Trí') && llms.includes('0982441446'));
    assert(!llms.includes('Bí mật kinh doanh nội bộ Công Ty Alpha'), 'Internal secret docs must NEVER leak to llms.txt');
  });

  await runTest('2. Dynamic SSR Product & Category pages scale automatically when a new product is added', async () => {
    const testId = `prod_seo_${Date.now()}`;
    const testSlug = `may-test-seo-dong-${Date.now()}`;
    const nowIso = new Date().toISOString();
    await db.run(
      `INSERT INTO products (id, field, group_name, name, slug, sku, price, price_formatted, specs_json, description, image_url, is_approved, is_active, created_at, updated_at)
       VALUES (?, 'Máy Test Động SEO', 'Dòng Test', 'Máy Đếm Tiền Test Động SEO <script>alert(1)</script>', ?, 'SKU-SEO', 9900000, '9.900.000 ₫', '{"Cảm biến":"UV/IR/MG"}', 'Mô tả test động', '/assets/machine_2166.png', 1, 1, ?, ?)`,
      [testId, testSlug, nowIso, nowIso]
    );

    try {
      const sitemap = await fetch(`${baseUrl}/sitemap.xml`).then((r) => r.text());
      assert(sitemap.includes(testSlug), 'Newly added product must appear immediately in /sitemap.xml');

      const prodHtml = await fetch(`${baseUrl}/san-pham/${testSlug}`).then((r) => r.text());
      assert(prodHtml.includes('application/ld+json') && prodHtml.includes('9.900.000'));
      assert(!prodHtml.includes('<script>alert(1)</script>'), 'XSS script tags in product names must be HTML-escaped');

      const catHtml = await fetch(`${baseUrl}/danh-muc/may-test-dong-seo`).then((r) => r.text());
      assert(catHtml.includes(testSlug), 'Category hub must dynamically list newly added product');
    } finally {
      await db.run('DELETE FROM products WHERE id = ?', [testId]);
    }
  });

  await runTest('3. Admin publishing a new SEO Knowledge Article appears immediately in /kien-thuc and /sitemap.xml', async () => {
    const res = await fetch(`${baseUrl}/api/central-brain/seo/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: `Bài viết SEO kiểm chứng ${Date.now()}`,
        category: 'Hướng dẫn Thực chiến',
        contentMarkdown: 'Nội dung hướng dẫn chọn máy đếm tiền chuẩn ngân hàng từ Anh Trí.',
        useAiDraft: false
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);

    try {
      const artHtml = await fetch(`${baseUrl}${data.article.url}`).then((r) => r.text());
      assert(artHtml.includes('application/ld+json') && artHtml.includes('Anh Trí'));
      const sitemap = await fetch(`${baseUrl}/sitemap.xml`).then((r) => r.text());
      assert(sitemap.includes(data.article.slug));
    } finally {
      await db.run('DELETE FROM seo_knowledge_articles WHERE id = ?', [data.article.id]);
    }
  });

  await runTest('4. /bo-nao-tri-ai landing page & chat negotiation handler work seamlessly for Brain Acquisition leads', async () => {
    const brainHtml = await fetch(`${baseUrl}/bo-nao-tri-ai`).then((r) => r.text());
    assert(brainHtml.includes('SoftwareApplication') && brainHtml.includes('0982441446'));

    const sitemap = await fetch(`${baseUrl}/sitemap.xml`).then((r) => r.text());
    assert(sitemap.includes('/bo-nao-tri-ai'));

    const chatRes = await CentralBrainService.processChat({
      conversationId: 'conv_brain_buy_test',
      message: 'Tôi muốn đàm phán mua bộ não TRÍ AI về triển khai cho công ty'
    });
    assert.strictEqual(chatRes.success, true);
    assert.strictEqual(chatRes.stage, 'BRAIN_ACQUISITION_NEGOTIATION');
    assert(chatRes.reply.includes('0982441446') && !chatRes.reply.includes('chưa tìm thấy trong dữ liệu'));
  });
} finally {
  server.close();
}

console.log(`\nSEO & GEO Engine Suite Result: ${passed}/${total} PASS`);
process.exit(passed === total ? 0 : 1);
