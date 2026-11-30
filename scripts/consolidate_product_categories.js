/**
 * PRODUCT CATEGORY & FIELD CONSOLIDATION SCRIPT
 * 
 * Standardizes 36 fragmented `field` values and noisy `group_name` values in `data/triai.db`
 * into 9 unified, professional product categories.
 * 
 * Owner: Anh Quang Nhựt Trí (quangnhuttri.com | 0982441446)
 */

import { db } from '../server/db.js';

const FIELD_MAPPING = {
  // 1. Trà & Matcha Thượng Hạng
  'Trà cao cấp': 'Trà & Matcha Thượng Hạng',
  'Trà đạo thượng hạng': 'Trà & Matcha Thượng Hạng',
  ' BỘT MATCHA': 'Trà & Matcha Thượng Hạng',
  'BỘT MATCHA': 'Trà & Matcha Thượng Hạng',

  // 2. Cà Phê Đặc Sản & Thức Uống
  'Cà phê': 'Cà Phê Đặc Sản & Thức Uống',
  'Cà phê cao cấp': 'Cà Phê Đặc Sản & Thức Uống',
  'Cà phê hòa tan': 'Cà Phê Đặc Sản & Thức Uống',
  'Cà phê & Đồ uống': 'Cà Phê Đặc Sản & Thức Uống',
  'Cà phê (cafe)': 'Cà Phê Đặc Sản & Thức Uống',
  'Cà phê & Thức uống': 'Cà Phê Đặc Sản & Thức Uống',

  // 3. Máy Tính & Linh Kiện
  'LAPTOP': 'Máy Tính & Linh Kiện',
  'Laptop & Công nghệ': 'Máy Tính & Linh Kiện',
  'CPU': 'Máy Tính & Linh Kiện',
  'MAN HINH VI TINH': 'Máy Tính & Linh Kiện',
  'Màn hình máy tính': 'Máy Tính & Linh Kiện',
  'TABLET': 'Máy Tính & Linh Kiện',

  // 4. Thiết Bị Văn Phòng & In Ấn
  'Thiết bị văn phòng': 'Thiết Bị Văn Phòng & In Ấn',
  'MAY IN': 'Thiết Bị Văn Phòng & In Ấn',
  'MAY SCAN': 'Thiết Bị Văn Phòng & In Ấn',
  'MUC IN': 'Thiết Bị Văn Phòng & In Ấn',

  // 5. Thiết Bị Kho Quỹ & Ngân Hàng
  'Máy đếm tiền': 'Thiết Bị Kho Quỹ & Ngân Hàng',
  'Máy bó tiền': 'Thiết Bị Kho Quỹ & Ngân Hàng',
  'Máy soi tiền': 'Thiết Bị Kho Quỹ & Ngân Hàng',
  'XE ĐẨY TIỀN': 'Thiết Bị Kho Quỹ & Ngân Hàng',

  // 6. Âm Thanh & Thiết Bị Điện Tử
  'Loa': 'Âm Thanh & Thiết Bị Điện Tử',
  'Loa & Thiết bị âm thanh': 'Âm Thanh & Thiết Bị Điện Tử',
  'Thiết bị âm thanh': 'Âm Thanh & Thiết Bị Điện Tử',
  'Smart Tivi': 'Âm Thanh & Thiết Bị Điện Tử',
  'Tivi': 'Âm Thanh & Thiết Bị Điện Tử',
  'Tivi & Âm thanh': 'Âm Thanh & Thiết Bị Điện Tử',
  'Điện tử & Giải trí': 'Âm Thanh & Thiết Bị Điện Tử',

  // 7. Điện Thoại & Thiết Bị Di Động
  'Điện thoại & Công nghệ': 'Điện Thoại & Thiết Bị Di Động',
  'Điện thoại & Thiết bị di động': 'Điện Thoại & Thiết Bị Di Động',

  // 8. Nước Hoa & Mỹ Phẩm
  'Nước hoa': 'Nước Hoa & Mỹ Phẩm',
  'Nước hoa & Mỹ phẩm': 'Nước Hoa & Mỹ Phẩm',
  'Tẩy tế bào da chết': 'Nước Hoa & Mỹ Phẩm',

  // 9. Đồ Gia Dụng
  'Gia dụng': 'Đồ Gia Dụng'
};

const GROUP_NAME_CLEANUPS = [
  { from: 'LATTOP LENOVO U7', to: 'LAPTOP LENOVO U7' },
  { from: 'Laptop HP ', to: 'Laptop HP' },
  { from: 'Máy soi tiền giả  ARGUS  ', to: 'Máy soi tiền giả ARGUS' },
  { from: 'Máy bó tiền cọc MODUL – 996V ', to: 'Máy bó tiền cọc MODUL – 996V' },
  { from: 'Tẩy tế bào da chết Dưỡng sáng da Hương nước hoa Cindy Bloom - Aroma Flower, 220g', to: 'Tẩy tế bào da chết Cindy Bloom' }
];

async function runConsolidation() {
  console.log('=== TRÍ AI: BẮT ĐẦU CHUẨN HÓA DANH MỤC SẢN PHẨM (triai.db) ===');

  const beforeFields = await db.all('SELECT DISTINCT field, count(*) as count FROM products GROUP BY field ORDER BY count DESC');
  console.log(`\n[TRƯỚC CHUẨN HÓA] Số lượng ngành hàng (field): ${beforeFields.length}`);

  let updatedFieldCount = 0;
  for (const [oldField, newField] of Object.entries(FIELD_MAPPING)) {
    const res = await db.run('UPDATE products SET field = ? WHERE field = ?', [newField, oldField]);
    if (res.changes > 0) {
      console.log(`  -> Gộp: "${oldField}" => "${newField}" (${res.changes} sản phẩm)`);
      updatedFieldCount += res.changes;
    }
  }

  // Trim whitespace for all fields and group_names
  await db.run('UPDATE products SET field = trim(field), group_name = trim(group_name)');

  // Clean specific group names
  let updatedGroupCount = 0;
  for (const item of GROUP_NAME_CLEANUPS) {
    const res = await db.run('UPDATE products SET group_name = ? WHERE group_name = ?', [item.to, item.from]);
    if (res.changes > 0) {
      console.log(`  -> Chuẩn hóa group_name: "${item.from}" => "${item.to}" (${res.changes} sản phẩm)`);
      updatedGroupCount += res.changes;
    }
  }

  const afterFields = await db.all('SELECT DISTINCT field, count(*) as count FROM products GROUP BY field ORDER BY count DESC');
  console.log(`\n[SAU CHUẨN HÓA] Số lượng ngành hàng (field): ${afterFields.length}`);
  console.table(afterFields);

  console.log(`\n=== HOÀN TẤT: Cập nhật ${updatedFieldCount} dòng field, ${updatedGroupCount} dòng group_name. ===\n`);
  process.exit(0);
}

runConsolidation().catch(err => {
  console.error('[CONSOLIDATION ERROR]', err);
  process.exit(1);
});
