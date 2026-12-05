import assert from 'node:assert/strict';
import { calculateProductSimilarity, evaluateProductMatch } from '../server/salesEngine.js';
import { CentralBrainService } from '../server/services/centralBrainService.js';
import { initDatabase } from '../server/db.js';

const FAKE_LIVE_CATALOG = [
  { id: 'rc1', name: 'Nồi cơm điện tử Toshiba 1.8 lít RC-18DR4TVN(W)', field: 'Gia dụng', price: 2990000, description: 'Nồi cơm điện 1.8 lít' },
  { id: 'wd1', name: 'Cây nước nóng lạnh Toshiba RWF-W1664TV(W1) 670W', field: 'Gia dụng', price: 3690000, description: 'Cây nước nóng lạnh' },
  { id: 'tv1', name: 'Smart Tivi Crystal UHD Samsung 4K 65 inch UA65U8550F', field: 'Smart Tivi', price: 14990000, description: 'Smart Tivi Samsung 65 inch 4K' },
  { id: 'tv2', name: 'Smart Tivi Crystal UHD Samsung AI 4K 85 inch UA85U8500H', field: 'Tivi', price: 24990000, description: 'Smart Tivi Samsung 85 inch 4K' },
  { id: 'tv3', name: 'Smart Tivi QLED Samsung AI 4K 65 inch QA65Q8F5', field: 'Tivi & Âm thanh', price: 21500000, description: 'Smart Tivi QLED Samsung 65 inch' },
  { id: 'tv4', name: 'Smart Tivi QLED Samsung AI 4K 75 inch QA75Q7FA', field: 'Điện tử & Giải trí', price: 22990000, description: 'Smart Tivi QLED Samsung 75 inch' }
];

async function run() {
  console.log('🧪 Running Tivi short-query matching regression suite...');
  await initDatabase();

  // 1. Substring "tv" inside unrelated appliance SKUs must score 0
  assert.equal(calculateProductSimilarity('tivi', FAKE_LIVE_CATALOG[0], 'tivi', null, 'tivi'), 0, 'RC-18DR4TVN must not match "tivi"');
  assert.equal(calculateProductSimilarity('tv', FAKE_LIVE_CATALOG[1], 'tv', null, 'tv'), 0, 'W1664TV must not match "tv"');

  // 2. "tivi" ranks real Smart Tivi products even when Gia dụng sorts earlier
  const evTivi = evaluateProductMatch('tivi', 'tivi', FAKE_LIVE_CATALOG);
  assert.equal(evTivi.tier, 1, 'tivi should hit tier 1');
  assert.ok(/tivi/i.test(evTivi.topProduct?.name || ''), 'topProduct must be a real Tivi');
  assert.equal(evTivi.rankedProducts.length, 4, 'all 4 Smart Tivi variants across sibling fields must rank');

  // 3. Sibling Tivi category context must survive follow-up inch queries
  const sim75 = calculateProductSimilarity('loai 75 inch', FAKE_LIVE_CATALOG[5], '75 inch', 'Smart Tivi', 'loại 75 inch');
  assert.ok(sim75 >= 75, `expected 75-inch TV follow-up >= 75, got ${sim75}`);

  // 4. "tai nghe" (contains "ghe") must never score as a chair ("ghe")
  const chair = { id: 'ch1', name: 'Ghế giám đốc hòa phát', field: 'Nội thất', price: 5000000 };
  assert.equal(calculateProductSimilarity('tai nghe', chair, 'tai nghe', null, 'tai nghe'), 0, 'tai nghe must not match chair keyword ghe');

  // 5. End-to-end CentralBrainService.processChat("tivi") matching live /api/chat/message path
  const convId = 'test_tivi_short_' + Date.now();
  const res = await CentralBrainService.processChat({ conversationId: convId, message: 'tivi' });
  assert.equal(res.success, true);
  assert.equal(res.revealCatalog, true, 'tivi must open Column 2');
  assert.ok(/tivi/i.test(res.recommendedProduct?.name || ''), `recommendedProduct must be a Tivi, got ${res.recommendedProduct?.name}`);
  assert.ok(Array.isArray(res.products) && res.products.length > 0 && res.products.every(p => /tivi/i.test(p.name || '')), 'Column 2 products must contain only Tivi models');
  assert.ok(!/nồi cơm/i.test(res.reply || ''), 'reply must never pitch a rice cooker');

  // 6. Follow-up inch size query must route to Sales and pick the 75-inch Smart Tivi directly
  const res2 = await CentralBrainService.processChat({ conversationId: convId, message: 'loại 75 inch' });
  assert.equal(res2.success, true);
  assert.equal(res2.revealCatalog, true, 'follow-up 75 inch must stay in Sales and keep Column 2 open');
  assert.ok(/75\s*inch/i.test(res2.recommendedProduct?.name || ''), `expected 75-inch TV, got ${res2.recommendedProduct?.name}`);
  assert.ok(!/chưa có sẵn/i.test(res2.reply || ''), `exact in-stock 75-inch TV must not say chưa có sẵn: ${res2.reply}`);

  console.log('✅ ALL 6 TIVI SHORT-QUERY & FOLLOW-UP CHECKS PASSED');
  process.exit(0);
}

run().catch((err) => {
  console.error('❌ FAIL:', err);
  process.exit(1);
});
