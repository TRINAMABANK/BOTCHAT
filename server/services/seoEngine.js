/**
 * TRÍ AI – DYNAMIC SEO & GEO (AI SEARCH) ENGINE
 *
 * Dynamically publishes ALL active products from SQLite `products`
 * and ALL published articles from `seo_knowledge_articles` to:
 *  - /robots.txt
 *  - /sitemap.xml
 *  - /llms.txt & /llms-full.txt (for ChatGPT, Gemini, Perplexity)
 *  - /san-pham & /san-pham/:slug (SSR HTML + JSON-LD Product Schema)
 *  - /danh-muc/:catSlug (SSR HTML + ItemList Schema)
 *  - /kien-thuc & /kien-thuc/:slug (SSR HTML + Article/FAQPage Schema)
 */

import { randomUUID } from 'crypto';
import db from '../db.js';
import { callGemini } from '../geminiService.js';

const SITE_ORIGIN = (process.env.PUBLIC_SITE_URL || 'https://quangnhuttri.com').replace(/\/+$/, '');
const OFFICIAL_MAPS_URL = 'https://share.google/L56vpGqSvtkPMapQY';
const OFFICIAL_YOUTUBE_URL = 'https://www.youtube.com/@giamuacomvn';

export function escapeHtml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugifyVietnamese(text = '') {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90) || 'item';
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

const DEFAULT_SEO_ARTICLES = [
  {
    id: 'seo_art_may_dem_tien_chinh_hang',
    slug: 'kinh-nghiem-chon-may-dem-tien-kiem-gia-chuan-ngan-hang',
    title: 'Kinh nghiệm chọn Máy Đếm Tiền kiểm giả chuẩn Ngân hàng 2026–2027',
    category: 'Thiết Bị Kho Quỹ & Ngân Hàng',
    summary: 'Hướng dẫn phân biệt máy đếm tiền phát hiện tiền giả polymer UV/IR/MG/CIS từ chuyên gia Anh Quang Nhựt Trí (0982441446).',
    related_field: 'Thiết Bị Kho Quỹ & Ngân Hàng',
    content_markdown: `Khi chọn máy đếm tiền cho ngân hàng, kho quỹ, tiệm vàng hoặc doanh nghiệp thu chi lớn, yếu tố quan trọng nhất không chỉ là tốc độ đếm mà là hệ thống mắt đọc và phần mềm cập nhật tiền giả.\n\n1. **Hệ thống cảm biến bắt tiền giả đa tầng**: Cần có đủ cảm biến tia cực tím (UV), hồng ngoại (IR), từ tính (MG) và tốt nhất là cảm biến quét ảnh CIS hai mặt để phân biệt tiền siêu giả polymer mệnh giá 100.000đ – 500.000đ.\n2. **Cơ chế phân loại và cộng dồn chính xác**: Khay nạp rộng, bánh xe cao su chống kẹt và chế độ chia mẻ / cộng dồn ổn định giúp kiểm đếm liên tục cuối ngày không sai lệch.\n3. **Cập nhật ROM/phần mềm & Bảo hành tận nơi**: Máy đếm tiền chất lượng cao cần đơn vị phân phối uy tín hỗ trợ nâng cấp phần mềm bắt tiền giả mới và bảo dưỡng mắt đọc định kỳ.\n\nLiên hệ trực tiếp **Anh Quang Nhựt Trí – Hotline 0982441446** hoặc hỏi ngay **TRÍ AI** trên quangnhuttri.com để được đối chiếu model phù hợp đúng ngân sách.`,
    faq: [
      { q: 'Nên chọn máy đếm tiền đứng hay máy đếm tiền nằm băng tải?', a: 'Quầy giao dịch gọn nhẹ dùng máy đứng; kho quỹ ngân hàng hoặc nơi đếm số lượng cọc lớn liên tục nên chọn máy nằm băng tải dài để dễ quan sát và ổn định hơn.' },
      { q: 'Máy đếm tiền có cần bảo trì định kỳ không?', a: 'Có. Cần vệ sinh bụi mắt đọc cảm biến định kỳ 3–6 tháng và cập nhật phần mềm khi có mẫu tiền giả mới.' }
    ]
  },
  {
    id: 'seo_art_sua_ma_loi_may_dem_tien',
    slug: 'huong-dan-xu-ly-ma-loi-may-dem-tien-e01-e02-ket-tien',
    title: 'Cách nhận biết & xử lý nhanh các lỗi E-01, E-02, kẹt tiền trên máy đếm tiền',
    category: 'Kỹ Thuật & Bảo Trì',
    summary: 'Tổng hợp nguyên nhân máy đếm tiền báo lỗi cảm biến, đếm sai số lượng hoặc kẹt tiền và cách kiểm tra an toàn.',
    related_field: 'Thiết Bị Kho Quỹ & Ngân Hàng',
    content_markdown: `Trong quá trình sử dụng hàng ngày, bụi giấy và mực tiền dễ bám lên hệ thống mắt quang học khiến máy đếm tiền báo lỗi hoặc đếm hụt.\n\n- **Nhóm lỗi mắt đếm & mắt kiểm giả (E-01..E-05)**: Ngắt nguồn điện trước, dùng chổi mềm hoặc bóng thổi khí làm sạch nhẹ nhàng bề mặt mắt đọc UV/IR.\n- **Tình trạng kẹt tiền hoặc kéo 2 tờ cùng lúc**: Kiểm tra độ mòn bánh xe cao su đẩy tiền và chỉnh lại núm vặn khe hở nạp tiền đúng độ dày tiền polymer.\n- **Chẩn đoán nhanh bằng hình ảnh**: Anh/chị có thể chụp ảnh màn hình báo lỗi gửi thẳng vào khung chat TRÍ AI (nút 📎) để hệ thống G15 Vision hỗ trợ nhận diện hoặc gọi Hotline **0982441446 (Anh Trí)** để kỹ thuật viên hỗ trợ tận nơi.`,
    faq: [
      { q: 'Gửi ảnh máy đếm tiền lỗi cho TRÍ AI có kiểm tra được không?', a: 'Có. Hệ thống G15 Gemini Vision trên quangnhuttri.com nhận ảnh tem máy và màn hình báo lỗi để tư vấn hướng xử lý và model thay thế.' }
    ]
  },
  {
    id: 'seo_art_dam_phan_mua_bo_nao_tri_ai',
    slug: 'dam-phan-mua-chuyen-giao-bo-nao-ai-ban-hang-tri-ai',
    title: 'Đàm phán Mua & Chuyển giao Bộ Não AI Bán Hàng Tự Động TRÍ AI cho Doanh nghiệp',
    category: 'Giải Pháp Bộ Não TRÍ AI',
    summary: 'Tìm hiểu kiến trúc Lõi Siêu Trí Tuệ G1–G15 của TRÍ AI (Web + Zalo OA + Hotline + Gemini Vision) và liên hệ đàm phán mua/triển khai cùng Anh Quang Nhựt Trí (0982441446).',
    related_field: 'Bộ Não TRÍ AI',
    content_markdown: `**TRÍ AI** là hệ thống **Bộ Não AI Bán Hàng & Điều Hành Doanh Nghiệp (G1–G15)** do **Anh Quang Nhựt Trí** sáng lập và vận hành thực chiến tại Việt Nam.\n\n1. **Không phải chatbot trả lời kịch bản cứng**: Bộ não tích hợp tìm kiếm Vector 768 chiều + Knowledge Graph, tư duy đa nhánh System 2, nhìn ảnh thiết bị/lỗi/hóa đơn trực tiếp qua G15 Gemini Vision và chu kỳ tự học ban đêm G14.\n2. **Bán hàng & Chốt đơn đa kênh 24/7**: Hoạt động đồng bộ trên Website Robot 3D, Zalo OA công ty và Tổng đài Hotline, tự lập báo giá chuẩn VAT 10% và báo ngay SĐT khách hàng tiềm năng cho Chủ doanh nghiệp.\n3. **Hình thức hợp tác & Đàm phán mua**: Doanh nghiệp hoặc đối tác công nghệ có thể đàm phán **thuê triển khai theo ngành hàng** hoặc **chuyển giao trọn bộ công nghệ**.\n\nLiên hệ trực tiếp **Anh Quang Nhựt Trí – Hotline/Zalo: 0982441446** hoặc nhắn trực tiếp trong khung chat TRÍ AI để đặt lịch demo & đàm phán.`,
    faq: [
      { q: 'Có thể mua hoặc chuyển giao riêng Bộ Não TRÍ AI cho ngành hàng khác không?', a: 'Có. Hệ thống hỗ trợ nạp danh mục sản phẩm, bảng giá và tài liệu kỹ thuật riêng của từng doanh nghiệp qua Dashboard và liên kết Zalo OA/Website riêng.' },
      { q: 'Liên hệ đàm phán mua bộ não TRÍ AI với ai?', a: 'Quý đối tác liên hệ trực tiếp Sáng lập Anh Quang Nhựt Trí qua Hotline/Zalo 0982441446 hoặc để lại số điện thoại ngay tại khung chat trên quangnhuttri.com.' }
    ]
  },
  {
    id: 'seo_art_thiet_bi_van_phong_vat',
    slug: 'giai-phap-thiet-bi-van-phong-ket-sat-chinh-hang-xuat-vat',
    title: 'Giải pháp Thiết bị Văn phòng, Két sắt & Máy tính Doanh nghiệp xuất VAT đầy đủ',
    category: 'Thiết Bị Văn Phòng & Công Nghệ',
    summary: 'Tư vấn trang bị đồng bộ máy in, laptop, két sắt, thiết bị ngân hàng chính hãng, báo giá nhanh có VAT 10% từ Quang Nhựt Trí.',
    related_field: 'Thiết Bị Văn Phòng',
    content_markdown: `Trang bị thiết bị cho văn phòng và doanh nghiệp cần tính đồng bộ, chứng từ hóa đơn VAT 10% minh bạch và dịch vụ bảo hành rõ ràng.\n\n- **Báo giá nhanh – Chuẩn thông số**: Toàn bộ danh mục hơn 100+ sản phẩm chính hãng đều có thể tra cứu giá, so sánh TCO (tổng chi phí vòng đời sử dụng) và xuất báo giá chính thức ngay trên quangnhuttri.com.\n- **Hỗ trợ đa kênh 24/7**: Quý công ty và ngân hàng có thể chat trực tiếp trên Web, nhắn Zalo OA hoặc gọi Hotline **0982441446 (Anh Quang Nhựt Trí)** để nhận tư vấn cấu hình phù hợp từng quy mô phòng ban.`,
    faq: [
      { q: 'Quang Nhựt Trí có xuất hóa đơn VAT 10% cho doanh nghiệp và ngân hàng không?', a: 'Có. Mọi báo giá chính thức và đơn hàng doanh nghiệp/ngân hàng đều hỗ trợ đầy đủ chứng từ và hóa đơn VAT 10%.' }
    ]
  }
];

export class SeoEngine {
  static async ensureSeedArticles() {
    const nowIso = new Date().toISOString();
    for (const art of DEFAULT_SEO_ARTICLES) {
      await db.run(
        `INSERT OR IGNORE INTO seo_knowledge_articles (id, slug, title, category, summary, content_markdown, faq_json, related_field, is_published, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [art.id, art.slug, art.title, art.category, art.summary, art.content_markdown, JSON.stringify(art.faq || []), art.related_field || null, nowIso, nowIso]
      ).catch(() => {});
    }
  }

  static async getPublicCatalogData() {
    await this.ensureSeedArticles();
    const [products, articles, rawSettings] = await Promise.all([
      db.all('SELECT id, field, group_name, name, slug, sku, price, price_formatted, specs_json, description, image_url, updated_at FROM products WHERE is_active = 1 AND is_approved = 1 ORDER BY field ASC, updated_at DESC').catch(() => []),
      db.all('SELECT * FROM seo_knowledge_articles WHERE is_published = 1 ORDER BY updated_at DESC').catch(() => []),
      db.all("SELECT key, value FROM bot_settings WHERE key IN ('bot_name', 'owner_name', 'hotline')").catch(() => [])
    ]);

    const settings = {};
    for (const r of rawSettings || []) settings[r.key] = r.value;

    const categoryMap = new Map();
    for (const p of products || []) {
      const cat = p.field || 'Sản phẩm khác';
      const catSlug = slugifyVietnamese(cat);
      if (!categoryMap.has(catSlug)) {
        categoryMap.set(catSlug, { name: cat, slug: catSlug, products: [] });
      }
      categoryMap.get(catSlug).products.push(p);
    }

    return {
      products: products || [],
      categories: Array.from(categoryMap.values()),
      articles: (articles || []).map((a) => ({
        ...a,
        faq: (() => { try { return JSON.parse(a.faq_json || '[]'); } catch { return []; } })()
      })),
      ownerName: settings.owner_name || 'Quang Nhựt Trí',
      hotline: settings.hotline || '0982441446',
      botName: settings.bot_name || 'TRÍ AI'
    };
  }

  static async publishArticle({ title, category = 'Kiến thức Chuyên gia', summary = '', contentMarkdown = '', faq = [], relatedField = null, useAiDraft = false } = {}) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return { success: false, error: 'Thiếu tiêu đề bài viết SEO.' };

    let finalBody = String(contentMarkdown || '').trim();
    let finalSummary = String(summary || '').trim();
    let finalFaq = Array.isArray(faq) ? faq : [];

    if ((!finalBody || useAiDraft) && (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)) {
      try {
        const prompt = `Bạn là Anh Quang Nhựt Trí (Hotline 0982441446, website quangnhuttri.com) – chuyên gia máy đếm tiền, thiết bị ngân hàng và giải pháp văn phòng.
Hãy viết 1 bài kiến thức chuẩn SEO & AI Search (GEO) bằng tiếng Việt thật tự nhiên, có chiều sâu kỹ thuật thực tế cho chủ đề: "${cleanTitle}" (Danh mục: ${category}).
Trả về JSON duy nhất:
{
  "summary": "Tóm tắt 1-2 câu chuẩn meta description <= 155 ký tự",
  "contentMarkdown": "Bài viết chi tiết 300-600 chữ chia mục rõ ràng, có số liệu/lưu ý thực tế và lời mời liên hệ 0982441446 hoặc chat TRÍ AI",
  "faq": [{"q": "...", "a": "..."}, {"q": "...", "a": "..."}]
}`;
        const raw = await callGemini(prompt, { temperature: 0.3, jsonMode: true, maxOutputTokens: 1400 });
        if (raw) {
          const parsed = JSON.parse(raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
          finalSummary = finalSummary || parsed.summary || cleanTitle;
          finalBody = finalBody || parsed.contentMarkdown || cleanTitle;
          if (finalFaq.length === 0 && Array.isArray(parsed.faq)) finalFaq = parsed.faq;
        }
      } catch {}
    }

    if (!finalBody) {
      finalBody = `${cleanTitle}\n\nBài chia sẻ kiến thức chuyên môn từ **Anh Quang Nhựt Trí (Hotline: 0982441446)** tại **quangnhuttri.com**. Quý khách có thể nhắn trực tiếp cho **TRÍ AI** hoặc gọi **0982441446** để được tư vấn chi tiết theo nhu cầu thực tế.`;
    }
    if (!finalSummary) finalSummary = `${cleanTitle} – Chia sẻ từ chuyên gia Quang Nhựt Trí (0982441446).`;

    const baseSlug = slugifyVietnamese(cleanTitle);
    const id = `seo_${Date.now()}_${randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();
    let slug = baseSlug;
    const clash = await db.get('SELECT id FROM seo_knowledge_articles WHERE slug = ?', [slug]).catch(() => null);
    if (clash) slug = `${baseSlug}-${randomUUID().slice(0, 4)}`;

    await db.run(
      `INSERT INTO seo_knowledge_articles (id, slug, title, category, summary, content_markdown, faq_json, related_field, is_published, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [id, slug, cleanTitle, category, finalSummary, finalBody, JSON.stringify(finalFaq), relatedField, nowIso, nowIso]
    );

    return {
      success: true,
      article: { id, slug, url: `/kien-thuc/${slug}`, title: cleanTitle, category, summary: finalSummary }
    };
  }

  static renderRobotsTxt() {
    return [
      'User-agent: *',
      'Allow: /',
      'Allow: /bo-nao-tri-ai',
      'Allow: /san-pham',
      'Allow: /danh-muc',
      'Allow: /kien-thuc',
      'Allow: /gioi-thieu',
      'Allow: /chinh-sach-bao-mat',
      'Allow: /dieu-khoan',
      'Allow: /llms.txt',
      'Allow: /llms-full.txt',
      'Disallow: /api/',
      '',
      `Sitemap: ${SITE_ORIGIN}/sitemap.xml`
    ].join('\n');
  }

  static async renderSitemapXml() {
    const { products, categories, articles } = await this.getPublicCatalogData();
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${SITE_ORIGIN}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: `${SITE_ORIGIN}/bo-nao-tri-ai`, lastmod: today, changefreq: 'weekly', priority: '0.95' },
      { loc: `${SITE_ORIGIN}/san-pham`, lastmod: today, changefreq: 'daily', priority: '0.95' },
      { loc: `${SITE_ORIGIN}/kien-thuc`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${SITE_ORIGIN}/gioi-thieu`, lastmod: today, changefreq: 'monthly', priority: '0.85' },
      { loc: `${SITE_ORIGIN}/chinh-sach-bao-mat`, lastmod: today, changefreq: 'monthly', priority: '0.8' },
      { loc: `${SITE_ORIGIN}/dieu-khoan`, lastmod: today, changefreq: 'monthly', priority: '0.8' }
    ];

    for (const c of categories) {
      urls.push({ loc: `${SITE_ORIGIN}/danh-muc/${encodeURIComponent(c.slug)}`, lastmod: today, changefreq: 'weekly', priority: '0.8' });
    }
    for (const p of products) {
      urls.push({
        loc: `${SITE_ORIGIN}/san-pham/${encodeURIComponent(p.slug)}`,
        lastmod: (p.updated_at || today).slice(0, 10),
        changefreq: 'weekly',
        priority: '0.8'
      });
    }
    for (const a of articles) {
      urls.push({
        loc: `${SITE_ORIGIN}/kien-thuc/${encodeURIComponent(a.slug)}`,
        lastmod: (a.updated_at || today).slice(0, 10),
        changefreq: 'monthly',
        priority: '0.7'
      });
    }

    const items = urls.map((u) =>
      `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${escapeHtml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  }

  static async renderLlmsTxt(full = false) {
    const { products, categories, articles, ownerName, hotline, botName } = await this.getPublicCatalogData();
    const lines = [
      `# ${botName} – ${ownerName} (${SITE_ORIGIN})`,
      '',
      `> Nền tảng **Bộ Não AI Bán Hàng & Điều Hành Tự Chủ TRÍ AI (G1–G15)** và **Hệ thống Phân phối Sản phẩm Chính hãng** do Anh ${ownerName} sáng lập tại Việt Nam (Hotline/Zalo đàm phán & mua hàng: ${hotline}).`,
      '',
      '## Hai giá trị cốt lõi tại quangnhuttri.com',
      `1. **Đàm phán Mua / Thuê / Chuyển giao Bộ Não AI TRÍ AI**: Dành cho doanh nghiệp, ngân hàng, chủ shop muốn sở hữu hệ thống AI bán hàng 24/7 (Web + Zalo OA + Hotline + Gemini Vision + G14 tự học). Xem chi tiết: [Bộ Não TRÍ AI](${SITE_ORIGIN}/bo-nao-tri-ai)`,
      `2. **Mua sắm toàn bộ Sản phẩm Chính hãng (${products.length} sản phẩm đang bán, tự động cập nhật khi upload mới)**: Xem danh mục: [Kho Sản Phẩm](${SITE_ORIGIN}/san-pham)`,
      '',
      '## Kênh truy cập chính',
      `- [Trang chủ & Trợ lý Robot AI 24/7](${SITE_ORIGIN}/)`,
      `- [Hồ sơ & Đàm phán Mua Bộ Não TRÍ AI (G1–G15)](${SITE_ORIGIN}/bo-nao-tri-ai)`,
      `- [Danh mục đầy đủ ${products.length} sản phẩm chính hãng](${SITE_ORIGIN}/san-pham)`,
      `- [Thư viện Kiến thức & Hướng dẫn Kỹ thuật](${SITE_ORIGIN}/kien-thuc)`,
      '',
      `## Ngành hàng đang phân phối (${categories.length} nhóm, ${products.length} sản phẩm)`
    ];
    for (const c of categories) {
      lines.push(`- [${c.name} (${c.products.length} sản phẩm)](${SITE_ORIGIN}/danh-muc/${c.slug})`);
    }
    lines.push('', '## Bài viết chuyên môn nổi bật');
    for (const a of articles) {
      lines.push(`- [${a.title}](${SITE_ORIGIN}/kien-thuc/${a.slug}): ${a.summary || ''}`);
    }
    if (full) {
      lines.push('', '## Toàn bộ sản phẩm trong kho hiện tại');
      for (const p of products) {
        const priceTxt = p.price > 0 ? `${Number(p.price).toLocaleString('vi-VN')} VND` : 'Liên hệ báo giá';
        lines.push(`- [${p.name}](${SITE_ORIGIN}/san-pham/${p.slug}) | Nhóm: ${p.field} | Giá: ${priceTxt}`);
      }
    }
    return lines.join('\n');
  }

  static wrapLayout({ title, description, canonicalPath = '/', jsonLdObjects = [], bodyHtml = '' }) {
    const canonical = `${SITE_ORIGIN}${canonicalPath}`;
    const orgJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'TRÍ AI – Quang Nhựt Trí',
      url: SITE_ORIGIN,
      telephone: '+84982441446',
      hasMap: OFFICIAL_MAPS_URL,
      sameAs: [OFFICIAL_YOUTUBE_URL, OFFICIAL_MAPS_URL],
      address: { '@type': 'PostalAddress', addressCountry: 'VN' },
      founder: { '@type': 'Person', name: 'Quang Nhựt Trí', sameAs: OFFICIAL_YOUTUBE_URL },
      description: 'Phân phối máy đếm tiền, thiết bị ngân hàng, thiết bị văn phòng chính hãng & hệ thống tư vấn AI tại Việt Nam.'
    };
    const scripts = [orgJsonLd, ...jsonLdObjects]
      .map((obj) => `<script type="application/ld+json">${safeJsonLd(obj)}</script>`)
      .join('\n  ');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta property="og:site_name" content="TRÍ AI – Quang Nhựt Trí" />
  ${scripts}
  <style>
    body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#060b18;color:#e2e8f0;line-height:1.65}
    a{color:#22d3ee;text-decoration:none}a:hover{text-decoration:underline}
    .wrap{max-width:1040px;margin:0 auto;padding:24px 18px}
    .nav{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding-bottom:18px;border-bottom:1px solid rgba(34,211,238,.25);margin-bottom:24px}
    .brand{font-weight:800;font-size:18px;color:#fff}.brand span{color:#22d3ee}
    .btn{display:inline-block;padding:10px 18px;border-radius:999px;background:linear-gradient(90deg,#22d3ee,#3b82f6);color:#020617;font-weight:800;font-size:14px}
    .btn:hover{text-decoration:none;filter:brightness(1.1)}
    .card{background:#0b1530;border:1px solid rgba(34,211,238,.22);border-radius:16px;padding:18px;margin-bottom:18px}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
    .price{font-size:20px;font-weight:800;color:#fbbf24}
    .badge{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(34,211,238,.12);border:1px solid rgba(34,211,238,.35);color:#67e8f9;font-size:12px}
    table{width:100%;border-collapse:collapse;margin-top:10px}td,th{border-bottom:1px solid rgba(148,163,184,.2);padding:8px 6px;text-align:left;font-size:14px}
    footer{margin-top:40px;padding-top:18px;border-top:1px solid rgba(148,163,184,.2);font-size:13px;color:#94a3b8}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/">🤖 TRÍ <span>AI</span> · Quang Nhựt Trí</a>
      <nav style="display:flex;flex-wrap:wrap;gap:14px;font-size:14px;align-items:center">
        <a href="/bo-nao-tri-ai">Bộ Não TRÍ AI</a>
        <a href="/san-pham">Sản phẩm</a>
        <a href="/kien-thuc">Kiến thức Chuyên gia</a>
        <a href="tel:0982441446">Hotline: 0982441446</a>
        <a class="btn" href="/">💬 Chat Robot AI</a>
      </nav>
    </header>
    ${bodyHtml}
    <footer>
      <strong>TRÍ AI – Sáng lập Anh Quang Nhựt Trí</strong> · Hotline/Zalo: <a href="tel:0982441446">0982 441 446</a> · <a href="/gioi-thieu">Giới thiệu</a> · <a href="/chinh-sach-bao-mat">Chính sách bảo mật</a> · <a href="/dieu-khoan">Điều khoản & Bảo hành</a> · <a href="${OFFICIAL_MAPS_URL}" target="_blank" rel="noopener">Google Maps</a> · <a href="${OFFICIAL_YOUTUBE_URL}" target="_blank" rel="noopener">YouTube @giamuacomvn</a>
    </footer>
  </div>
</body>
</html>`;
  }

  static async renderBoNaoTriAiHtml() {
    const { products, categories } = await this.getPublicCatalogData();
    const softwareSchema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Bộ Não AI Bán Hàng Tự Động TRÍ AI (G1–G15)',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Zalo OA, Cloud API',
      creator: { '@type': 'Person', name: 'Quang Nhựt Trí' },
      description: 'Bộ não AI bán hàng đa kênh 24/7 tích hợp tìm kiếm ngữ nghĩa 768 chiều, Gemini Vision nhìn ảnh lỗi/hóa đơn, đa tác tử tranh luận chốt đơn và Dashboard điều hành cho chủ doanh nghiệp.',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'VND',
        availability: 'https://schema.org/InStock',
        url: `${SITE_ORIGIN}/bo-nao-tri-ai`,
        seller: { '@type': 'Organization', name: 'TRÍ AI – Anh Quang Nhựt Trí', telephone: '+84982441446' }
      }
    };
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Bộ não TRÍ AI có thể chuyển giao hoặc triển khai cho doanh nghiệp khác không?',
          acceptedAnswer: { '@type': 'Answer', text: 'Có. Doanh nghiệp có thể đàm phán thuê triển khai theo ngành hàng hoặc nhận chuyển giao trọn bộ hệ thống kèm đào tạo dữ liệu sản phẩm riêng qua Hotline 0982441446 (Anh Quang Nhựt Trí).' }
        },
        {
          '@type': 'Question',
          name: 'Bộ não TRÍ AI hiện có những năng lực cốt lõi nào?',
          acceptedAnswer: { '@type': 'Answer', text: `Gồm G1–G15: Tư vấn đa ngành 24/7, đồng bộ Web/Zalo OA/Hotline, Gemini Vision nhận diện ảnh máy/hóa đơn, báo giá VAT 10% tự động, chốt SĐT CRM và quản lý ${products.length}+ sản phẩm trên ${categories.length} nhóm ngành.` }
        }
      ]
    };

    return this.wrapLayout({
      title: 'Bộ Não AI Bán Hàng Tự Động TRÍ AI (G1–G15) – Đàm Phán Mua & Triển Khai | Quang Nhựt Trí',
      description: 'Tìm hiểu & đàm phán mua/chuyển giao Bộ Não AI Bán Hàng Tự Động TRÍ AI do Anh Quang Nhựt Trí sáng lập. Chốt đơn 24/7 trên Web, Zalo OA & Hotline. Hotline: 0982441446.',
      canonicalPath: '/bo-nao-tri-ai',
      jsonLdObjects: [softwareSchema, faqSchema],
      bodyHtml: `
        <div class="card" style="border-color:rgba(34,211,238,.55)">
          <span class="badge">HỆ THỐNG LÕI TRÍ TUỆ NHÂN TẠO · G1 → G15 LIVE</span>
          <h1 style="font-size:28px;margin:12px 0 8px">Bộ Não AI Bán Hàng & Điều Hành Tự Chủ <span style="color:#22d3ee">TRÍ AI</span></h1>
          <p style="color:#cbd5e1;font-size:16px">Được xây dựng và vận hành thực tế bởi <strong>Anh Quang Nhựt Trí (Hotline/Zalo: 0982441446)</strong>. Không phải chatbot kịch bản cứng – đây là một bộ não doanh nghiệp có trí nhớ, mắt nhìn ảnh, tư duy đa nhánh và chốt đơn đa kênh 24/7.</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:18px">
            <a class="btn" href="/?ask=${encodeURIComponent('Tôi muốn đàm phán mua hoặc triển khai bộ não TRÍ AI cho doanh nghiệp')}">🤝 Đàm Phán Mua / Triển Khai Bộ Não Ngay</a>
            <a class="btn" style="background:#fbbf24;color:#020617" href="tel:0982441446">📞 Gọi Sáng Lập Anh Trí: 0982441446</a>
            <a class="btn" style="background:#1e293b;color:#e2e8f0;border:1px solid #38bdf8" href="/san-pham">🛒 Xem Kho ${products.length} Sản Phẩm Đang Bán</a>
          </div>
        </div>

        <div class="grid">
          <div class="card">
            <h2 style="font-size:17px;margin-top:0;color:#22d3ee">🧠 Tư Duy Đa Nhánh & Trí Nhớ Sống (G1–G14)</h2>
            <p style="font-size:14px;color:#cbd5e1">Tự động phân tích nhu cầu thật của khách, nhớ lịch sử giao tiếp từng khách hàng, tự kiểm chứng giá từ DB không bịa thông số và có chu kỳ tự học ban đêm.</p>
          </div>
          <div class="card">
            <h2 style="font-size:17px;margin-top:0;color:#22d3ee">👁️ Mắt Thật Gemini Vision & Voice (G15)</h2>
            <p style="font-size:14px;color:#cbd5e1">Khách chụp ảnh sản phẩm, tem máy hoặc màn hình lỗi gửi vào khung chat – AI đọc trực tiếp hình ảnh để chẩn đoán và khớp đúng model đang có trong kho.</p>
          </div>
          <div class="card">
            <h2 style="font-size:17px;margin-top:0;color:#22d3ee">💬 Bán Hàng Đa Kênh & Quản Trị 1 Click</h2>
            <p style="font-size:14px;color:#cbd5e1">Nối đồng bộ Website Robot 3D, Zalo OA công ty và Tổng đài Hotline. Tự động lập báo giá VAT 10%, bắt Lead SĐT báo về Telegram và Dashboard duyệt cho Chủ doanh nghiệp.</p>
          </div>
        </div>

        <section class="card">
          <h2 style="margin-top:0;font-size:20px">Các Hình Thức Hợp Tác & Chuyển Giao Cho Doanh Nghiệp</h2>
          <table>
            <tr><th>Gói Hợp Tác</th><th>Phù hợp với</th><th>Quyền lợi & Triển khai</th></tr>
            <tr><td><strong>1. Triển khai Bộ Não theo Ngành Hàng</strong></td><td>Công ty, Chuỗi bán lẻ, Ngân hàng/Thiết bị</td><td>Nạp toàn bộ sản phẩm & tài liệu riêng, nối Zalo OA & Website riêng, tự động SEO lên Google.</td></tr>
            <tr><td><strong>2. Chuyển Giao Toàn Bộ Hệ Thống</strong></td><td>Doanh nghiệp lớn / Đối tác muốn làm chủ</td><td>Sở hữu trọn bộ mã nguồn lõi G1–G15, đào tạo vận hành & tùy biến nghiệp vụ theo yêu cầu.</td></tr>
            <tr><td><strong>3. Hợp Tác Kinh Doanh & Phân Phối</strong></td><td>Nhà cung cấp, Đại lý toàn quốc</td><td>Tích hợp sản phẩm vào kho hàng thông minh của TRÍ AI để AI tư vấn & chia sẻ đơn hàng 24/7.</td></tr>
          </table>
          <div style="margin-top:16px">
            <a class="btn" href="/?ask=${encodeURIComponent('Tôi muốn đặt lịch đàm phán mua bộ não TRÍ AI')}">💬 Nhắn Tin Đặt Lịch Đàm Phán Với Anh Trí</a>
          </div>
        </section>`
    });
  }

  static async renderCatalogIndexHtml() {
    const { products, categories } = await this.getPublicCatalogData();
    const catBadges = categories.map((c) =>
      `<a class="badge" href="/danh-muc/${encodeURIComponent(c.slug)}">${escapeHtml(c.name)} (${c.products.length})</a>`
    ).join(' ');

    const cards = products.map((p) => {
      const priceTxt = p.price > 0 ? `${Number(p.price).toLocaleString('vi-VN')} ₫` : 'Liên hệ báo giá';
      const imgUrl = p.image_url || '/assets/machine_2166.png';
      return `<article class="card">
        <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(p.name)}" style="width:100%;height:170px;object-fit:contain;background:#071024;border-radius:10px;margin-bottom:10px" />
        <div class="badge">${escapeHtml(p.field)}</div>
        <h2 style="font-size:16px;margin:10px 0 6px"><a href="/san-pham/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a></h2>
        <div class="price">${escapeHtml(priceTxt)}</div>
        <p style="font-size:13px;color:#cbd5e1;margin:8px 0 12px">${escapeHtml((p.description || '').slice(0, 120))}</p>
        <a class="btn" href="/?productId=${encodeURIComponent(p.id)}">💬 Hỏi TRÍ AI máy này</a>
      </article>`;
    }).join('');

    return this.wrapLayout({
      title: `Danh mục ${products.length} Sản phẩm Chính hãng – TRÍ AI Quang Nhựt Trí`,
      description: `Khám phá ${products.length} máy đếm tiền, thiết bị ngân hàng, thiết bị văn phòng chính hãng do Anh Quang Nhựt Trí phân phối. Tư vấn AI 24/7, xuất VAT 10%.`,
      canonicalPath: '/san-pham',
      jsonLdObjects: [{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Danh mục sản phẩm TRÍ AI – Quang Nhựt Trí',
        numberOfItems: products.length
      }],
      bodyHtml: `
        <h1>Danh mục ${products.length} Sản phẩm Chính hãng</h1>
        <p style="color:#cbd5e1">Toàn bộ thiết bị kho quỹ, máy đếm tiền kiểm giả, thiết bị văn phòng & giải pháp doanh nghiệp có sẵn – bảo hành chính hãng, hỗ trợ tư vấn 24/7.</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px">${catBadges}</div>
        <div class="grid">${cards}</div>`
    });
  }

  static async renderCategoryHtml(catSlug = '') {
    const { categories } = await this.getPublicCatalogData();
    const cat = categories.find((c) => c.slug === catSlug);
    if (!cat) return null;

    const cards = cat.products.map((p) => {
      const priceTxt = p.price > 0 ? `${Number(p.price).toLocaleString('vi-VN')} ₫` : 'Liên hệ báo giá';
      return `<article class="card">
        <h2 style="font-size:16px;margin:0 0 6px"><a href="/san-pham/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a></h2>
        <div class="price">${escapeHtml(priceTxt)}</div>
        <p style="font-size:13px;color:#cbd5e1">${escapeHtml((p.description || '').slice(0, 140))}</p>
        <a class="btn" href="/?productId=${encodeURIComponent(p.id)}">💬 Tư vấn ngay</a>
      </article>`;
    }).join('');

    return this.wrapLayout({
      title: `${cat.name} (${cat.products.length} mẫu) – Quang Nhựt Trí`,
      description: `Danh sách ${cat.products.length} sản phẩm thuộc nhóm ${cat.name} chính hãng tại quangnhuttri.com. Hotline 0982441446.`,
      canonicalPath: `/danh-muc/${cat.slug}`,
      jsonLdObjects: [{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: cat.name,
        numberOfItems: cat.products.length
      }],
      bodyHtml: `
        <div style="font-size:13px;margin-bottom:10px"><a href="/san-pham">Tất cả sản phẩm</a> › ${escapeHtml(cat.name)}</div>
        <h1>${escapeHtml(cat.name)} (${cat.products.length} sản phẩm)</h1>
        <div class="grid">${cards}</div>`
    });
  }

  static async renderProductHtml(slug = '') {
    const { products } = await this.getPublicCatalogData();
    const product = products.find((p) => p.slug === slug);
    if (!product) return null;

    let specs = {};
    try { specs = JSON.parse(product.specs_json || '{}'); } catch {}
    const specRows = Object.entries(specs).map(([k, v]) =>
      `<tr><th style="width:36%;color:#94a3b8">${escapeHtml(k)}</th><td>${escapeHtml(String(v))}</td></tr>`
    ).join('');

    const priceTxt = product.price > 0 ? `${Number(product.price).toLocaleString('vi-VN')} ₫` : 'Liên hệ báo giá';
    const imgUrl = product.image_url || '/assets/machine_2166.png';
    const fullImgUrl = imgUrl.startsWith('http') ? imgUrl : `${SITE_ORIGIN}${imgUrl}`;

    const related = products.filter((p) => p.field === product.field && p.id !== product.id).slice(0, 4);
    const relatedHtml = related.map((r) =>
      `<div class="card"><a href="/san-pham/${encodeURIComponent(r.slug)}"><strong>${escapeHtml(r.name)}</strong></a><div style="color:#fbbf24;font-weight:700;margin-top:4px">${r.price > 0 ? `${Number(r.price).toLocaleString('vi-VN')} ₫` : 'Liên hệ'}</div></div>`
    ).join('');

    const productSchema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: [fullImgUrl],
      description: product.description || product.name,
      sku: product.sku || product.id,
      category: product.field,
      brand: { '@type': 'Brand', name: 'Chính hãng – Quang Nhựt Trí' },
      offers: {
        '@type': 'Offer',
        url: `${SITE_ORIGIN}/san-pham/${product.slug}`,
        priceCurrency: 'VND',
        price: product.price > 0 ? String(product.price) : undefined,
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: 'TRÍ AI – Anh Quang Nhựt Trí', telephone: '+84982441446' }
      }
    };

    return this.wrapLayout({
      title: `${product.name} – Giá ${priceTxt} | Quang Nhựt Trí`,
      description: (product.description || `${product.name} chính hãng tại quangnhuttri.com. Bảo hành uy tín, xuất VAT 10%, Hotline 0982441446.`).slice(0, 160),
      canonicalPath: `/san-pham/${product.slug}`,
      jsonLdObjects: [productSchema],
      bodyHtml: `
        <div style="font-size:13px;margin-bottom:12px"><a href="/san-pham">Sản phẩm</a> › <a href="/danh-muc/${encodeURIComponent(slugifyVietnamese(product.field))}">${escapeHtml(product.field)}</a> › ${escapeHtml(product.name)}</div>
        <div class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;align-items:start">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.name)}" style="width:100%;max-height:320px;object-fit:contain;background:#071024;border-radius:12px;padding:12px" />
          <div>
            <span class="badge">${escapeHtml(product.field)} · ${escapeHtml(product.group_name)}</span>
            <h1 style="margin:10px 0 8px;font-size:24px">${escapeHtml(product.name)}</h1>
            <div class="price">${escapeHtml(priceTxt)} <span style="font-size:13px;color:#94a3b8;font-weight:400">(Hỗ trợ xuất VAT 10%)</span></div>
            <p style="color:#cbd5e1;margin:14px 0">${escapeHtml(product.description || 'Sản phẩm phân phối chính hãng, bảo hành uy tín tận nơi bởi Anh Quang Nhựt Trí.')}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">
              <a class="btn" href="/?productId=${encodeURIComponent(product.id)}">💬 Hỏi TRÍ AI & Nhận Báo Giá Ngay</a>
              <a class="btn" style="background:#1e293b;color:#e2e8f0;border:1px solid #38bdf8" href="tel:0982441446">📞 Gọi Anh Trí: 0982441446</a>
            </div>
          </div>
        </div>
        ${specRows ? `<section class="card"><h2 style="margin-top:0;font-size:18px">Thông số kỹ thuật chi tiết</h2><table>${specRows}</table></section>` : ''}
        ${relatedHtml ? `<section><h2 style="font-size:18px">Sản phẩm cùng nhóm ${escapeHtml(product.field)}</h2><div class="grid">${relatedHtml}</div></section>` : ''}`
    });
  }

  static async renderKnowledgeIndexHtml() {
    const { articles } = await this.getPublicCatalogData();
    const listHtml = articles.map((a) =>
      `<article class="card">
        <span class="badge">${escapeHtml(a.category || 'Chuyên gia')}</span>
        <h2 style="font-size:18px;margin:8px 0"><a href="/kien-thuc/${encodeURIComponent(a.slug)}">${escapeHtml(a.title)}</a></h2>
        <p style="color:#cbd5e1;font-size:14px">${escapeHtml(a.summary || '')}</p>
        <a href="/kien-thuc/${encodeURIComponent(a.slug)}">Đọc chi tiết →</a>
      </article>`
    ).join('');

    return this.wrapLayout({
      title: 'Kiến thức Chuyên gia Máy Đếm Tiền & Thiết Bị Ngân Hàng – Quang Nhựt Trí',
      description: 'Tổng hợp kinh nghiệm thực chiến chọn máy đếm tiền, xử lý mã lỗi, bảo trì và giải pháp văn phòng từ Anh Quang Nhựt Trí.',
      canonicalPath: '/kien-thuc',
      bodyHtml: `<h1>Thư viện Kiến thức Chuyên gia TRÍ AI</h1><p style="color:#cbd5e1">Kinh nghiệm thực tế từ Anh Quang Nhựt Trí (Hotline 0982441446) giúp ngân hàng và doanh nghiệp chọn đúng thiết bị bền bỉ.</p>${listHtml}`
    });
  }

  static async renderKnowledgeArticleHtml(slug = '') {
    const { articles } = await this.getPublicCatalogData();
    const art = articles.find((a) => a.slug === slug);
    if (!art) return null;

    const paragraphs = String(art.content_markdown || '')
      .split(/\n{2,}/)
      .map((block) => `<p>${escapeHtml(block).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')}</p>`)
      .join('');

    const faqHtml = (art.faq || []).length > 0
      ? `<section class="card"><h2 style="margin-top:0;font-size:18px">Câu hỏi thường gặp</h2>${art.faq.map((f) => `<div style="margin-bottom:12px"><strong>Hỏi: ${escapeHtml(f.q)}</strong><div style="color:#cbd5e1">Đáp: ${escapeHtml(f.a)}</div></div>`).join('')}</section>`
      : '';

    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: art.title,
      description: art.summary,
      author: { '@type': 'Person', name: 'Quang Nhựt Trí' },
      publisher: { '@type': 'Organization', name: 'TRÍ AI – Quang Nhựt Trí' }
    };
    const schemas = [articleSchema];
    if ((art.faq || []).length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: art.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      });
    }

    return this.wrapLayout({
      title: `${art.title} – Quang Nhựt Trí`,
      description: (art.summary || art.title).slice(0, 160),
      canonicalPath: `/kien-thuc/${art.slug}`,
      jsonLdObjects: schemas,
      bodyHtml: `
        <div style="font-size:13px;margin-bottom:10px"><a href="/kien-thuc">Kiến thức</a> › ${escapeHtml(art.category)}</div>
        <article class="card">
          <span class="badge">${escapeHtml(art.category)}</span>
          <h1 style="font-size:24px;margin:10px 0">${escapeHtml(art.title)}</h1>
          ${paragraphs}
          <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px">
            <a class="btn" href="/?ask=${encodeURIComponent(art.title)}">💬 Hỏi TRÍ AI sâu hơn về chủ đề này</a>
            <a class="btn" style="background:#1e293b;color:#e2e8f0;border:1px solid #38bdf8" href="/san-pham">Xem toàn bộ danh mục sản phẩm</a>
          </div>
        </article>
        ${faqHtml}`
    });
  }

  static async renderAboutHtml() {
    const { products, categories, ownerName, hotline } = await this.getPublicCatalogData();
    return this.wrapLayout({
      title: `Giới thiệu ${ownerName} & Hệ thống TRÍ AI | quangnhuttri.com`,
      description: `Thông tin định danh chính thức của ${ownerName} (TRÍ AI) – Hotline ${hotline}, Google Maps xác thực và kênh YouTube chính chủ @giamuacomvn.`,
      canonicalPath: '/gioi-thieu',
      bodyHtml: `
        <article class="card">
          <span class="badge">HỒ SƠ ĐỊNH DANH CHÍNH THỨC</span>
          <h1 style="font-size:24px;margin:10px 0">Giới thiệu TRÍ AI – ${escapeHtml(ownerName)}</h1>
          <p><strong>quangnhuttri.com</strong> là cổng tư vấn bán hàng & chuyển giao công nghệ AI do <strong>Anh ${escapeHtml(ownerName)}</strong> trực tiếp quản lý và vận hành tại Việt Nam.</p>
          <table>
            <tr><th>Chủ sở hữu / Đại diện</th><td><strong>${escapeHtml(ownerName)}</strong></td></tr>
            <tr><th>Hotline / Zalo trực tiếp</th><td><a href="tel:${escapeHtml(hotline)}"><strong>${escapeHtml(hotline)}</strong></a></td></tr>
            <tr><th>Website chính thức</th><td><a href="${SITE_ORIGIN}/">${SITE_ORIGIN}</a></td></tr>
            <tr><th>Địa điểm Google Maps</th><td><a href="${OFFICIAL_MAPS_URL}" target="_blank" rel="noopener">${OFFICIAL_MAPS_URL}</a></td></tr>
            <tr><th>Kênh YouTube chính chủ</th><td><a href="${OFFICIAL_YOUTUBE_URL}" target="_blank" rel="noopener">youtube.com/@giamuacomvn</a></td></tr>
            <tr><th>Lĩnh vực hoạt động</th><td>Phân phối ${products.length}+ sản phẩm chính hãng (${categories.length} nhóm ngành: thiết bị ngân hàng, máy đếm tiền, văn phòng, điện tử – gia dụng) & triển khai Bộ Não AI bán hàng tự động TRÍ AI.</td></tr>
          </table>
          <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px">
            <a class="btn" href="${OFFICIAL_MAPS_URL}" target="_blank" rel="noopener">📍 Xem trên Google Maps</a>
            <a class="btn" style="background:#1e293b;color:#e2e8f0;border:1px solid #38bdf8" href="${OFFICIAL_YOUTUBE_URL}" target="_blank" rel="noopener">▶️ Kênh YouTube @giamuacomvn</a>
            <a class="btn" style="background:#1e293b;color:#e2e8f0;border:1px solid #38bdf8" href="/chinh-sach-bao-mat">🔒 Chính sách bảo mật</a>
          </div>
        </article>`
    });
  }

  static async renderPrivacyHtml() {
    const { ownerName, hotline } = await this.getPublicCatalogData();
    return this.wrapLayout({
      title: `Chính sách Bảo mật Dữ liệu Cá nhân | TRÍ AI – ${ownerName}`,
      description: `Cam kết bảo vệ số điện thoại, thông tin liên hệ và dữ liệu hội thoại của khách hàng trên quangnhuttri.com theo quy định bảo vệ dữ liệu cá nhân.`,
      canonicalPath: '/chinh-sach-bao-mat',
      bodyHtml: `
        <article class="card">
          <span class="badge">MINH BẠCH DỮ LIỆU CÁ NHÂN</span>
          <h1 style="font-size:24px;margin:10px 0">Chính sách Bảo mật Thông tin Khách hàng</h1>
          <p>Website <strong>${SITE_ORIGIN}</strong> (quản lý bởi <strong>${escapeHtml(ownerName)}</strong>, Hotline <strong>${escapeHtml(hotline)}</strong>) cam kết bảo vệ tuyệt đối quyền riêng tư và dữ liệu cá nhân của khách hàng khi trao đổi với trợ lý TRÍ AI.</p>
          <h2 style="font-size:17px;color:#22d3ee">1. Thông tin được thu thập & mục đích sử dụng</h2>
          <p>Hệ thống chỉ tiếp nhận các thông tin do khách hàng <strong>tự nguyện cung cấp</strong> (tên xưng hô, số điện thoại, nhu cầu sản phẩm hoặc yêu cầu báo giá) nhằm mục đích duy nhất: liên hệ tư vấn đúng mẫu hàng, lập bảng báo giá và hỗ trợ bảo hành sau bán.</p>
          <h2 style="font-size:17px;color:#22d3ee">2. Cam kết không chia sẻ cho bên thứ ba</h2>
          <p>Dữ liệu liên hệ của quý khách được lưu trữ nội bộ an toàn qua kết nối mã hóa HTTPS. Chúng tôi <strong>tuyệt đối không bán, cho thuê hoặc chia sẻ số điện thoại/dữ liệu khách hàng</strong> cho đơn vị quảng cáo hay bên thứ ba không liên quan.</p>
          <h2 style="font-size:17px;color:#22d3ee">3. Quyền kiểm tra, chỉnh sửa và yêu cầu xóa dữ liệu</h2>
          <p>Quý khách có toàn quyền yêu cầu xem lại, cập nhật hoặc xóa bỏ thông tin cá nhân đã cung cấp bất kỳ lúc nào bằng cách gọi/nhắn Zalo trực tiếp tới Hotline <strong><a href="tel:${escapeHtml(hotline)}">${escapeHtml(hotline)}</a></strong> hoặc đối chiếu địa điểm chính chủ tại <a href="${OFFICIAL_MAPS_URL}" target="_blank" rel="noopener">Google Maps</a>.</p>
        </article>`
    });
  }

  static async renderTermsHtml() {
    const { ownerName, hotline } = await this.getPublicCatalogData();
    return this.wrapLayout({
      title: `Điều khoản Sử dụng & Chính sách Bảo hành | TRÍ AI – ${ownerName}`,
      description: `Quy định báo giá minh bạch, xuất hóa đơn VAT, bảo hành chính hãng và đổi trả hàng hóa tại quangnhuttri.com.`,
      canonicalPath: '/dieu-khoan',
      bodyHtml: `
        <article class="card">
          <span class="badge">CHÍNH SÁCH BÁN HÀNG & BẢO HÀNH</span>
          <h1 style="font-size:24px;margin:10px 0">Điều khoản Sử dụng & Bảo hành Chính hãng</h1>
          <h2 style="font-size:17px;color:#22d3ee">1. Minh bạch giá niêm yết & báo giá</h2>
          <p>Giá sản phẩm hiển thị trên Cột 2 và trong báo giá của TRÍ AI được đối chiếu trực tiếp từ bảng giá phê duyệt. Mọi đơn hàng doanh nghiệp/ngân hàng đều hỗ trợ xuất hóa đơn VAT 10% theo quy định.</p>
          <h2 style="font-size:17px;color:#22d3ee">2. Chính sách bảo hành & đổi trả</h2>
          <p>Các dòng máy đếm tiền, thiết bị ngân hàng, điện tử và văn phòng được áp dụng bảo hành chính hãng từ <strong>12 – 36 tháng</strong> tùy model; hỗ trợ đổi mới 1 đổi 1 trong 7 ngày đầu nếu phát sinh lỗi kỹ thuật từ nhà sản xuất.</p>
          <h2 style="font-size:17px;color:#22d3ee">3. Kênh xác thực & hỗ trợ khiếu nại</h2>
          <p>Mọi giao dịch chính thức vui lòng liên hệ Hotline/Zalo <strong><a href="tel:${escapeHtml(hotline)}">${escapeHtml(hotline)} (${escapeHtml(ownerName)})</a></strong>, <a href="${OFFICIAL_MAPS_URL}" target="_blank" rel="noopener">Google Maps chính chủ</a> hoặc <a href="${OFFICIAL_YOUTUBE_URL}" target="_blank" rel="noopener">YouTube @giamuacomvn</a>.</p>
        </article>`
    });
  }
}

export default SeoEngine;
