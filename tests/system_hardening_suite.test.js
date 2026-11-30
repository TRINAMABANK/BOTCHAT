/**
 * TRÍ AI SYSTEM HARDENING VERIFICATION TEST SUITE
 * 
 * Verifies P0 & P1 Remediation Deliverables:
 * 1. Product Category Consolidation (9 clean categories in `triai.db`)
 * 2. Lead Push Notifications (In-App alert creation & mock Telegram/Webhook dispatch)
 * 3. MultiDocParser Image OCR & Vision inspection (.png, .jpg, scanned PDF)
 * 4. QuantumThoughtCard parsing of Q1-Q5 cognitive reasoning blocks
 * 
 * Owner: Anh Quang Nhựt Trí (quangnhuttri.com | 0982441446)
 */

import { db } from '../server/db.js';
import { CrmLeadService } from '../server/services/crmLeadService.js';
import { MultiDocParser } from '../server/services/parsers/multiDocParser.js';
import { parseQuantumContent } from '../server/services/quantum/quantumParser.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function runHardeningTests() {
  console.log('================================================================');
  console.log('    TRÍ AI - SYSTEM HARDENING & REMEDIATION TEST SUITE          ');
  console.log('================================================================\n');

  // TEST 1: CATEGORY CONSOLIDATION
  console.log('--- TEST 1: PRODUCT CATEGORY CONSOLIDATION (triai.db) ---');
  const distinctFields = await db.all('SELECT DISTINCT field, count(*) as cnt FROM products GROUP BY field ORDER BY cnt DESC');
  assert(distinctFields.length === 9, `Products table must have exactly 9 consolidated fields (Actual: ${distinctFields.length})`);
  
  const hasLeadingSpace = distinctFields.some(f => f.field.startsWith(' ') || f.field.endsWith(' '));
  assert(!hasLeadingSpace, 'No category fields have leading or trailing whitespace');

  const teaField = distinctFields.find(f => f.field === 'Trà & Matcha Thượng Hạng');
  assert(teaField && teaField.cnt >= 30, `Trà & Matcha Thượng Hạng consolidated successfully (Count: ${teaField?.cnt})`);

  const coffeeField = distinctFields.find(f => f.field === 'Cà Phê Đặc Sản & Thức Uống');
  assert(coffeeField && coffeeField.cnt >= 14, `Cà Phê Đặc Sản & Thức Uống consolidated successfully (Count: ${coffeeField?.cnt})`);

  // TEST 2: LEAD PUSH NOTIFICATIONS
  console.log('\n--- TEST 2: CRM LEAD PUSH NOTIFICATION DISPATCH ---');
  const testLead = {
    id: `lead_test_${Date.now()}`,
    customer_name: 'Anh Trần Hữu Nghị',
    phone: '0988776655',
    email: 'nghi.tran@example.com',
    product_name: 'Máy đếm tiền MODUL 6688MD',
    quantity: 2,
    customer_requirement: 'Cần tư vấn báo giá gấp cho chi nhánh ngân hàng',
    website_source: 'TRÍ AI Hardening Test',
    conversation_summary: 'Khách hàng quan tâm máy đếm tiền chuyên dụng ngân hàng.',
    notes: 'Liên hệ trong giờ hành chính'
  };

  CrmLeadService.notifyLeadToOwner({ db, lead: testLead });

  // Wait 300ms for async background dispatch
  await new Promise(r => setTimeout(r, 300));

  const savedNotif = await db.get(
    'SELECT * FROM owner_notifications WHERE title LIKE ? ORDER BY created_at DESC LIMIT 1',
    [`%${testLead.phone}%`]
  );

  assert(Boolean(savedNotif), `In-app owner notification record created in owner_notifications for phone ${testLead.phone}`);
  assert(savedNotif && savedNotif.priority === 'HIGH', `Notification priority is set to HIGH for immediate attention`);
  assert(savedNotif && savedNotif.is_read === 0, `Notification is marked unread (is_read = 0)`);

  // Clean up test notification
  if (savedNotif) {
    await db.run('DELETE FROM owner_notifications WHERE notification_id = ?', [savedNotif.notification_id]);
  }

  // TEST 3: MULTIDOC PARSER IMAGE & OCR
  console.log('\n--- TEST 3: MULTIDOC PARSER IMAGE OCR & VISION ---');
  const dummyImageBuffer = Buffer.from('FAKE_PNG_BINARY_HEADER_1234567890');
  const imgResult = await MultiDocParser.parseDocument(dummyImageBuffer, 'png', 'so_do_tong_dai.png');

  assert(imgResult && imgResult.success === true, 'Image document parsed successfully with MultiDocParser');
  assert(imgResult && imgResult.fileType === 'png', 'FileType properly tagged as png');
  assert(imgResult && typeof imgResult.text === 'string' && imgResult.text.length > 50, `Image text extracted properly (Length: ${imgResult?.text?.length})`);

  // TEST 4: QUANTUM THOUGHT CARD PARSER
  console.log('\n--- TEST 4: QUANTUM THOUGHT CARD PARSING ---');
  const sampleQuantumText = `🔬 **Phân Tích Đa Giả Thuyết Độc Lập (Q1):**

• **Khả năng A:** Tối ưu chi phí ban đầu.
• **Khả năng B:** Nâng cao hiệu suất dài hạn.

---

🧠 **Suy Luận Nhân Quả Chuyên Sâu (Q2):**

• **Chuỗi Nhân Quả:** Vận hành từ nguyên nhân gốc rễ.

---

🛡️ **Góc Nhìn Phản Biện Độc Lập (Q3 Red-Team):**

• ⚠️ **Lỗi logic phát hiện (Ngụy biện rẽ đôi):** Giả định sai.

---

📋 **Kiểm Chứng Dữ Kiện Thực Tế (Q4):**

✅ Dữ liệu đã được đối chiếu và xác minh từ Kho Tri Thức.

---

🎯 **Tối Ưu Hóa Quyết Định (Q5 Decision Matrix):**

Phương án A đạt điểm cao nhất.`;

  const parsedQuantum = parseQuantumContent(sampleQuantumText);
  assert(parsedQuantum !== null, 'Quantum text recognized by parseQuantumContent');
  assert(parsedQuantum && parsedQuantum.blocks.length === 5, `Extracted all 5 Q blocks (Actual: ${parsedQuantum?.blocks?.length})`);

  const blockIds = parsedQuantum ? parsedQuantum.blocks.map(b => b.id) : [];
  assert(
    blockIds.includes('q1') && blockIds.includes('q2') && blockIds.includes('q3') && blockIds.includes('q4') && blockIds.includes('q5'),
    'All Q1 through Q5 engines cleanly isolated into discrete interactive thought cards'
  );

  // SUMMARY
  console.log('\n================================================================');
  console.log(`TOTAL HARDENING TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runHardeningTests().catch(err => {
  console.error('[TEST SUITE RUNNER ERROR]', err);
  process.exit(1);
});
