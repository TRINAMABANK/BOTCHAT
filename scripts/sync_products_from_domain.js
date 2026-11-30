/**
 * SYNC PRODUCTS FROM PRODUCTION DOMAIN (quangnhuttri.com) INTO LOCAL DATABASE
 * Ensures local database has all 108 products including Máy đếm tiền, Máy bó tiền, etc.
 */

import db from '../server/db.js';

async function syncProducts() {
  console.log('[SYNC] Đang kết nối tới https://quangnhuttri.com/api/products...');
  const res = await fetch('https://quangnhuttri.com/api/products');
  const data = await res.json();

  if (!data.success || !data.products) {
    console.error('[SYNC ERROR] Không thể tải danh sách sản phẩm từ domain quangnhuttri.com');
    process.exit(1);
  }

  console.log(`[SYNC] Tải thành công ${data.products.length} sản phẩm từ quangnhuttri.com.`);

  const insertSql = `
    INSERT OR REPLACE INTO products (
      id, field, group_name, name, slug, sku, price, price_formatted,
      specs_json, description, image_url, is_approved, is_active,
      created_at, updated_at, org_id, warranty_months, wholesale_price, business_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  let count = 0;
  for (const p of data.products) {
    await db.run(insertSql, [
      p.id,
      p.field || '',
      p.group_name || '',
      p.name || '',
      p.slug || '',
      p.sku || null,
      p.price || 0,
      p.price_formatted || '',
      typeof p.specs_json === 'object' ? JSON.stringify(p.specs_json) : (p.specs_json || '{}'),
      p.description || '',
      p.image_url || '',
      p.is_approved !== undefined ? p.is_approved : 1,
      p.is_active !== undefined ? p.is_active : 1,
      p.created_at || new Date().toISOString(),
      p.updated_at || new Date().toISOString(),
      p.org_id || 'org_default',
      p.warranty_months || 12,
      p.wholesale_price || null,
      p.business_status || 'active'
    ]);
    count++;
  }

  const row = await db.get('SELECT COUNT(*) as total FROM products');
  console.log(`[SYNC SUCCESS] Đã đồng bộ hoàn tất ${count} sản phẩm! Tổng sản phẩm hiện tại trong DB local: ${row.total}`);
  process.exit(0);
}

syncProducts().catch(err => {
  console.error('[SYNC FATAL]', err);
  process.exit(1);
});
