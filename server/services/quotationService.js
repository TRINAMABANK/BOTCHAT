/**
 * TRÍ AI ULTIMATE ROBOT - FORMAL QUOTATION SERVICE
 * Generates enterprise-grade quotations, calculates line items, VAT,
 * and maintains strict distinction between Reference vs Verified supplier pricing.
 */

import crypto from 'crypto';
import fs from 'fs';
import PDFDocument from 'pdfkit';
import { db } from '../db.js';
import { escapeHtml } from './seoEngine.js';

function resolveVietnameseFontPaths() {
  const regularCandidates = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    'C:\\Windows\\Fonts\\arial.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
  ];
  const boldCandidates = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    'C:\\Windows\\Fonts\\arialbd.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
  ];
  return {
    regular: regularCandidates.find((p) => fs.existsSync(p)) || null,
    bold: boldCandidates.find((p) => fs.existsSync(p)) || null
  };
}

let _runtimeFallbackQuoteSecret = null;
async function getQuoteSigningSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 8) {
    return process.env.JWT_SECRET.trim();
  }
  try {
    const row = await db.get("SELECT value FROM bot_settings WHERE key = 'auth_jwt_secret'");
    if (row?.value) return row.value;
  } catch {}
  if (!_runtimeFallbackQuoteSecret) {
    _runtimeFallbackQuoteSecret = crypto.randomBytes(32).toString('hex');
  }
  return _runtimeFallbackQuoteSecret;
}

export class QuotationService {
  static async signQuoteAccess(quoteCode = '') {
    const secret = await getQuoteSigningSecret();
    return crypto.createHmac('sha256', secret).update(`quote:${String(quoteCode)}`).digest('hex').slice(0, 32);
  }

  static async verifyQuoteAccess(quoteCode = '', sig = '') {
    if (!quoteCode || !sig || typeof sig !== 'string') return false;
    const expected = await this.signQuoteAccess(quoteCode);
    if (sig.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  }
  /**
   * Search approved crawled supplier products
   */
  static async searchSupplierCatalog({ query, category, brand, minPrice, maxPrice, limit = 8 }) {
    try {
      let sql = `
        SELECT p.*, s.name as supplier_name, w.name as website_name
        FROM crawled_products p
        JOIN supplier_organizations s ON p.supplier_id = s.id
        JOIN supplier_websites w ON p.website_id = w.id
        WHERE p.approval_status = 'APPROVED'
      `;
      const params = [];

      if (query && query.trim()) {
        const words = query.trim().split(/\s+/).filter(Boolean);
        for (const w of words) {
          sql += ` AND (p.name LIKE ? OR p.sku LIKE ? OR p.brand LIKE ? OR p.description LIKE ? OR p.specs_json LIKE ?)`;
          const param = `%${w}%`;
          params.push(param, param, param, param, param);
        }
      }

      if (category && category.trim()) {
        sql += ` AND p.category LIKE ?`;
        params.push(`%${category.trim()}%`);
      }

      if (brand && brand.trim()) {
        sql += ` AND p.brand LIKE ?`;
        params.push(`%${brand.trim()}%`);
      }

      if (minPrice && !isNaN(minPrice)) {
        sql += ` AND p.sale_price >= ?`;
        params.push(Number(minPrice));
      }

      if (maxPrice && !isNaN(maxPrice)) {
        sql += ` AND p.sale_price <= ?`;
        params.push(Number(maxPrice));
      }

      sql += ` ORDER BY p.data_confidence DESC, p.crawled_at DESC LIMIT ?`;
      params.push(parseInt(limit) || 8);

      const products = await db.all(sql, params);

      return products.map(p => {
        let specs = {};
        try {
          specs = JSON.parse(p.specs_json || '{}');
        } catch (e) {}

        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          brand: p.brand,
          category: p.category,
          specs,
          originalPrice: p.original_price,
          salePrice: p.sale_price,
          currency: p.currency,
          unit: p.unit || 'cái',
          availability: p.availability,
          imageUrl: p.image_url,
          productUrl: p.product_url,
          supplierName: p.supplier_name,
          websiteName: p.website_name,
          priceConfirmationLevel: p.price_confirmation_level, // REFERENCE_ONLY vs SUPPLIER_VERIFIED
          crawledAt: p.crawled_at
        };
      });
    } catch (err) {
      console.error('[QUOTATION SERVICE ERROR] Search failed:', err);
      return [];
    }
  }

  /**
   * Generate formal quotation record & formatted markdown table
   */
  static async createQuotation({
    customerName = 'Quý Khách Hàng',
    customerPhone = '',
    customerEmail = '',
    customerCompany = '',
    conversationId = null,
    items = [],
    vatPercent = 10,
    validDays = 7,
    notes = ''
  }) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Báo giá phải bao gồm ít nhất một sản phẩm');
    }

    const now = new Date();
    const validUntil = new Date(now.getTime() + validDays * 24 * 60 * 60 * 1000).toISOString();
    const quoteCode = `BG-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const quoteId = `quote_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    let subtotal = 0;
    const lineItems = [];
    let hasReferencePrice = false;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const qty = Math.max(1, parseInt(it.quantity) || 1);
      const unitPrice = parseFloat(it.unitPrice || it.unit_price) || 0;
      const lineTotal = qty * unitPrice;
      subtotal += lineTotal;

      const priceType = it.priceType || it.price_type || 'REFERENCE_ONLY';
      if (unitPrice <= 0 && priceType === 'UNVERIFIED') {
        throw new Error(`Đơn giá sản phẩm "${it.productName || it.product_name}" chưa được xác thực hoặc không hợp lệ.`);
      }
      if (priceType === 'REFERENCE_ONLY') {
        hasReferencePrice = true;
      }

      lineItems.push({
        id: `qi_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 5)}`,
        quotation_id: quoteId,
        product_id: it.productId || it.product_id || null,
        product_name: it.productName || it.product_name || `Sản phẩm ${i + 1}`,
        sku: it.sku || '',
        specs_snippet: it.specsSnippet || it.specs_snippet || '',
        quantity: qty,
        unit: it.unit || 'cái',
        unit_price: unitPrice,
        price_type: priceType,
        total_price: lineTotal,
        notes: it.notes || ''
      });
    }

    const vatRate = parseFloat(vatPercent) || 0;
    const vatAmount = Math.round(subtotal * (vatRate / 100));
    const finalAmount = subtotal + vatAmount;

    // Persist header
    await db.run(`
      INSERT INTO quotations (
        id, quote_code, customer_name, customer_phone, customer_email, customer_company,
        conversation_id, total_amount, vat_percent, vat_amount, final_amount,
        status, notes, valid_until, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?, ?, 'Central Brain AI', ?, ?)
    `, [
      quoteId, quoteCode, customerName, customerPhone, customerEmail, customerCompany,
      conversationId, subtotal, vatRate, vatAmount, finalAmount,
      notes, validUntil, now.toISOString(), now.toISOString()
    ]);

    // Persist items
    for (const li of lineItems) {
      await db.run(`
        INSERT INTO quotation_items (
          id, quotation_id, product_id, product_name, sku, specs_snippet,
          quantity, unit, unit_price, price_type, total_price, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        li.id, li.quotation_id, li.product_id, li.product_name, li.sku, li.specs_snippet,
        li.quantity, li.unit, li.unit_price, li.price_type, li.total_price, li.notes
      ]);
    }

    const accessSig = await QuotationService.signQuoteAccess(quoteCode);
    const documentUrl = `/api/quotations/${encodeURIComponent(quoteCode)}/document?sig=${accessSig}`;
    const pdfUrl = `/api/quotations/${encodeURIComponent(quoteCode)}/pdf?sig=${accessSig}`;

    // Format Markdown Table
    const markdown = QuotationService.formatQuotationMarkdown({
      quoteCode,
      customerName,
      customerCompany,
      customerPhone,
      lineItems,
      subtotal,
      vatPercent: vatRate,
      vatAmount,
      finalAmount,
      validUntil,
      hasReferencePrice,
      notes,
      documentUrl,
      pdfUrl
    });

    return {
      quoteId,
      quoteCode,
      documentUrl,
      pdfUrl,
      customerName,
      subtotal,
      vatPercent: vatRate,
      vatAmount,
      finalAmount,
      validUntil,
      hasReferencePrice,
      items: lineItems,
      markdown
    };
  }

  /**
   * Format executive Markdown Table for chat response
   */
  static formatQuotationMarkdown({
    quoteCode,
    customerName,
    customerCompany,
    customerPhone,
    lineItems,
    subtotal,
    vatPercent,
    vatAmount,
    finalAmount,
    validUntil,
    hasReferencePrice,
    notes,
    documentUrl,
    pdfUrl
  }) {
    const validDateFormatted = new Date(validUntil).toLocaleDateString('vi-VN');
    const nowFormatted = new Date().toLocaleDateString('vi-VN');

    let md = `\n### 📋 BẢNG BÁO GIÁ SẢN PHẨM & THIẾT BỊ\n`;
    md += `**Mã Báo Giá:** \`${quoteCode}\` | **Ngày lập:** ${nowFormatted}\n`;
    md += `**Kính gửi:** ${customerName}${customerCompany ? ` - ${customerCompany}` : ''}${customerPhone ? ` (${customerPhone})` : ''}\n`;
    md += `**Hiệu lực báo giá:** 07 ngày (đến hết ngày ${validDateFormatted})\n\n`;

    md += `| STT | Tên Sản Phẩm | Mã Hàng (SKU) | ĐVT | SL | Đơn Giá (VNĐ) | Thành Tiền (VNĐ) | Tình Trạng Giá |\n`;
    md += `| :---: | :--- | :---: | :---: | :---: | ---: | ---: | :---: |\n`;

    lineItems.forEach((it, idx) => {
      const priceBadge = it.price_type === 'SUPPLIER_VERIFIED' ? 'Đã xác nhận' : 'Tham khảo web';
      const unitPriceStr = Number(it.unit_price).toLocaleString('vi-VN');
      const totalPriceStr = Number(it.total_price).toLocaleString('vi-VN');
      md += `| ${idx + 1} | **${it.product_name}**${it.specs_snippet ? `<br><small>_${it.specs_snippet}_</small>` : ''} | \`${it.sku || 'N/A'}\` | ${it.unit} | ${it.quantity} | ${unitPriceStr} | **${totalPriceStr}** | ${priceBadge} |\n`;
    });

    md += `\n`;
    md += `- **Cộng tiền hàng (chưa VAT):** **${Number(subtotal).toLocaleString('vi-VN')} VNĐ**\n`;
    if (vatPercent > 0) {
      md += `- **Thuế GTGT (VAT ${vatPercent}%):** ${Number(vatAmount).toLocaleString('vi-VN')} VNĐ\n`;
    }
    md += `- 💰 **TỔNG CỘNG THANH TOÁN:** **${Number(finalAmount).toLocaleString('vi-VN')} VNĐ**\n\n`;

    if (hasReferencePrice) {
      md += `> ⚠️ **LƯU Ý QUAN TRỌNG VỀ ĐƠN GIÁ:**\n`;
      md += `> Các sản phẩm có tình trạng **"Tham khảo web"** được thu thập tự động từ website bán hàng của nhà cung cấp tại thời điểm mới nhất. Đơn giá chính thức, chương trình chiết khấu số lượng lớn và chi phí vận chuyển sẽ được chuyên viên bán hàng hoặc đối tác xác nhận trước khi phát hành hợp đồng/đơn hàng chính thức.\n`;
    }

    if (notes && notes.trim()) {
      md += `\n**Ghi chú bổ sung:** ${notes.trim()}\n`;
    }
    if (pdfUrl || documentUrl) {
      md += `\n📄 **Tải Báo Giá Chính Thức:** `;
      if (pdfUrl) md += `[⬇️ Tải file PDF (${quoteCode})](${pdfUrl}) `;
      if (documentUrl) md += `· [👁️ Xem bản in](${documentUrl})`;
      md += `\n`;
    }

    return md;
  }

  /**
   * Generate genuine binary PDF Buffer with Vietnamese TrueType font support
   */
  static async renderPdfBuffer(quoteCode = '') {
    const header = await db.get('SELECT * FROM quotations WHERE quote_code = ?', [quoteCode]);
    if (!header) return null;
    const items = await db.all('SELECT * FROM quotation_items WHERE quotation_id = ?', [header.id]);

    const fonts = resolveVietnameseFontPaths();
    const doc = new PDFDocument({ size: 'A4', margin: 45 });
    const chunks = [];

    return await new Promise((resolve, reject) => {
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      if (fonts.regular) doc.registerFont('VNRegular', fonts.regular);
      if (fonts.bold) doc.registerFont('VNBold', fonts.bold);

      const fontRegular = fonts.regular ? 'VNRegular' : 'Helvetica';
      const fontBold = fonts.bold ? 'VNBold' : fontRegular;

      const createdDate = new Date(header.created_at || Date.now()).toLocaleDateString('vi-VN');
      const validDate = new Date(header.valid_until || Date.now()).toLocaleDateString('vi-VN');

      // Header
      doc.font(fontBold).fontSize(15).fillColor('#0369a1').text('TRÍ AI – HỆ THỐNG PHÂN PHỐI QUANG NHỰT TRÍ');
      doc.font(fontRegular).fontSize(9.5).fillColor('#334155')
        .text('Chuyên Máy Đếm Tiền, Thiết Bị Ngân Hàng, Văn Phòng & Giải Pháp AI')
        .text('Hotline / Zalo: 0982 441 446  |  Website: https://quangnhuttri.com');

      doc.moveTo(45, doc.y + 6).lineTo(550, doc.y + 6).strokeColor('#0284c7').lineWidth(1.5).stroke();
      doc.moveDown(1.2);

      // Title
      doc.font(fontBold).fontSize(18).fillColor('#0f172a').text('BẢNG BÁO GIÁ CHÍNH THỨC', { align: 'center' });
      doc.font(fontRegular).fontSize(10).fillColor('#475569')
        .text(`Số: ${header.quote_code}   |   Ngày lập: ${createdDate}   |   Hiệu lực đến: ${validDate}`, { align: 'center' });
      doc.moveDown(1);

      // Customer info box
      const boxTop = doc.y;
      doc.rect(45, boxTop, 505, 48).fillAndStroke('#f8fafc', '#cbd5e1');
      doc.fillColor('#0f172a').font(fontBold).fontSize(10)
        .text(`Kính gửi: ${header.customer_name || 'Quý Khách Hàng'}`, 55, boxTop + 9);
      doc.font(fontRegular).fontSize(9.5).fillColor('#334155')
        .text(`Đơn vị: ${header.customer_company || 'Doanh nghiệp / Cá nhân'}     |     Điện thoại: ${header.customer_phone || 'Theo liên hệ trực tiếp'}`, 55, boxTop + 26);
      doc.y = boxTop + 58;

      // Table Header
      const colX = [45, 78, 295, 345, 385, 465, 550];
      const thY = doc.y;
      doc.rect(45, thY, 505, 22).fill('#0284c7');
      doc.fillColor('#ffffff').font(fontBold).fontSize(9);
      doc.text('STT', colX[0] + 5, thY + 6, { width: 28, align: 'center' });
      doc.text('Tên Sản Phẩm', colX[1] + 5, thY + 6, { width: 210 });
      doc.text('ĐVT', colX[2] + 4, thY + 6, { width: 42, align: 'center' });
      doc.text('SL', colX[3] + 4, thY + 6, { width: 32, align: 'center' });
      doc.text('Đơn Giá', colX[4] + 4, thY + 6, { width: 72, align: 'right' });
      doc.text('Thành Tiền', colX[5] + 4, thY + 6, { width: 78, align: 'right' });

      let rowY = thY + 22;
      (items || []).forEach((it, idx) => {
        const nameText = `${it.product_name || 'Sản phẩm'}${it.sku ? ` (SKU: ${it.sku})` : ''}`;
        const rowH = Math.max(24, doc.heightOfString(nameText, { width: 205 }) + 10);
        doc.rect(45, rowY, 505, rowH).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
        doc.fillColor('#0f172a').font(fontRegular).fontSize(9);
        doc.text(String(idx + 1), colX[0] + 5, rowY + 6, { width: 28, align: 'center' });
        doc.font(fontBold).text(nameText, colX[1] + 5, rowY + 6, { width: 205 });
        doc.font(fontRegular);
        doc.text(it.unit || 'Cái', colX[2] + 4, rowY + 6, { width: 42, align: 'center' });
        doc.text(String(it.quantity || 1), colX[3] + 4, rowY + 6, { width: 32, align: 'center' });
        doc.text(`${Number(it.unit_price || 0).toLocaleString('vi-VN')} đ`, colX[4] + 4, rowY + 6, { width: 72, align: 'right' });
        doc.font(fontBold).text(`${Number(it.total_price || 0).toLocaleString('vi-VN')} đ`, colX[5] + 4, rowY + 6, { width: 78, align: 'right' });
        rowY += rowH;
      });

      doc.y = rowY + 14;
      doc.font(fontRegular).fontSize(10).fillColor('#0f172a')
        .text(`Cộng tiền hàng (chưa VAT):   ${Number(header.total_amount || 0).toLocaleString('vi-VN')} VNĐ`, { align: 'right' })
        .text(`Thuế GTGT (VAT ${Number(header.vat_percent || 0)}%):   ${Number(header.vat_amount || 0).toLocaleString('vi-VN')} VNĐ`, { align: 'right' });
      doc.moveDown(0.3);
      doc.font(fontBold).fontSize(12).fillColor('#b45309')
        .text(`TỔNG CỘNG THANH TOÁN:   ${Number(header.final_amount || 0).toLocaleString('vi-VN')} VNĐ`, { align: 'right' });

      doc.moveDown(1.2);
      const noteY = doc.y;
      doc.rect(45, noteY, 505, 44).fillAndStroke('#fffbeb', '#fde68a');
      doc.fillColor('#334155').font(fontRegular).fontSize(9)
        .text('Điều khoản & Bảo hành: Hàng chính hãng 100%, hỗ trợ xuất hóa đơn VAT 10% đầy đủ, giao hàng và hướng dẫn tận nơi. Liên hệ xác nhận đơn: Anh Quang Nhựt Trí – Hotline/Zalo 0982 441 446.', 54, noteY + 9, { width: 487 });

      doc.y = noteY + 62;
      doc.font(fontBold).fontSize(10).fillColor('#0f172a');
      const sigY = doc.y;
      doc.text('ĐẠI DIỆN KHÁCH HÀNG', 70, sigY, { width: 200, align: 'center' });
      doc.text('ĐẠI DIỆN ĐƠN VỊ BÁN HÀNG', 330, sigY, { width: 200, align: 'center' });
      doc.font(fontRegular).fontSize(9).fillColor('#64748b');
      doc.text('(Ký, ghi rõ họ tên)', 70, sigY + 16, { width: 200, align: 'center' });
      doc.text('Quang Nhựt Trí · 0982 441 446', 330, sigY + 16, { width: 200, align: 'center' });

      doc.end();
    });
  }

  /**
   * Render official printable HTML/PDF quotation document (with strict HTML escaping)
   */
  static async renderPrintableHtml(quoteCode = '') {
    const header = await db.get('SELECT * FROM quotations WHERE quote_code = ?', [quoteCode]);
    if (!header) return null;
    const items = await db.all('SELECT * FROM quotation_items WHERE quotation_id = ?', [header.id]);

    const rowsHtml = (items || []).map((it, idx) => `
      <tr>
        <td style="text-align:center">${idx + 1}</td>
        <td><strong>${escapeHtml(it.product_name)}</strong>${it.specs_snippet ? `<div style="font-size:12px;color:#475569;margin-top:2px">${escapeHtml(it.specs_snippet)}</div>` : ''}</td>
        <td style="text-align:center">${escapeHtml(it.sku || 'N/A')}</td>
        <td style="text-align:center">${escapeHtml(it.unit || 'Cái')}</td>
        <td style="text-align:center">${Number(it.quantity || 1)}</td>
        <td style="text-align:right">${Number(it.unit_price || 0).toLocaleString('vi-VN')} ₫</td>
        <td style="text-align:right"><strong>${Number(it.total_price || 0).toLocaleString('vi-VN')} ₫</strong></td>
      </tr>
    `).join('');

    const createdDate = new Date(header.created_at || Date.now()).toLocaleDateString('vi-VN');
    const validDate = new Date(header.valid_until || Date.now()).toLocaleDateString('vi-VN');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bảng Báo Giá ${escapeHtml(header.quote_code)} – Quang Nhựt Trí</title>
  <style>
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f1f5f9;color:#0f172a;margin:0;padding:24px}
    .sheet{max-width:860px;margin:0 auto;background:#fff;padding:34px 38px;border-radius:12px;box-shadow:0 8px 30px rgba(15,23,42,.08)}
    .top{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #0284c7;padding-bottom:16px;margin-bottom:20px;flex-wrap:wrap}
    .brand{font-size:20px;font-weight:800;color:#0369a1}.meta{font-size:13px;color:#334155;line-height:1.55}
    h1{text-align:center;font-size:22px;letter-spacing:.5px;margin:12px 0 6px;color:#0f172a}
    .code{text-align:center;font-size:13px;color:#475569;margin-bottom:20px}
    .cust{background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:12px 16px;font-size:14px;margin-bottom:18px;line-height:1.6}
    table{width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px}
    th,td{border:1px solid #cbd5e1;padding:9px 10px}th{background:#0284c7;color:#fff;font-weight:700}
    .totals{margin-left:auto;max-width:360px;font-size:14px;line-height:1.8}
    .totals .grand{font-size:18px;font-weight:800;color:#b45309;border-top:2px solid #cbd5e1;padding-top:6px;margin-top:6px}
    .sign{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:34px;text-align:center;font-size:14px}
    .actions{max-width:860px;margin:0 auto 14px;display:flex;justify-content:flex-end;gap:10px}
    .btn{padding:10px 18px;border-radius:8px;border:none;font-weight:700;cursor:pointer;background:#0284c7;color:#fff;font-size:14px}
    @media print{body{background:#fff;padding:0}.sheet{box-shadow:none;padding:10px}.actions{display:none}}
  </style>
</head>
<body>
  <div class="actions">
    <button id="printBtn" class="btn">🖨️ In Báo Giá / Lưu File PDF</button>
  </div>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">TRÍ AI – HỆ THỐNG PHÂN PHỐI QUANG NHỰT TRÍ</div>
        <div class="meta">Chuyên Máy Đếm Tiền, Thiết Bị Ngân Hàng, Văn Phòng & Giải Pháp AI<br/>Hotline / Zalo: <strong>0982 441 446</strong> · Website: <strong>quangnhuttri.com</strong></div>
      </div>
      <div class="meta" style="text-align:right">
        Ngày lập: <strong>${escapeHtml(createdDate)}</strong><br/>
        Hiệu lực đến: <strong>${escapeHtml(validDate)}</strong>
      </div>
    </div>

    <h1>BẢNG BÁO GIÁ CHÍNH THỨC</h1>
    <div class="code">Số: <strong>${escapeHtml(header.quote_code)}</strong> · Trạng thái: ${escapeHtml(header.status || 'DRAFT')}</div>

    <div class="cust">
      <strong>Kính gửi:</strong> ${escapeHtml(header.customer_name || 'Quý Khách Hàng')}
      ${header.customer_company ? ` · <strong>Đơn vị:</strong> ${escapeHtml(header.customer_company)}` : ''}
      ${header.customer_phone ? ` · <strong>Điện thoại:</strong> ${escapeHtml(header.customer_phone)}` : ''}
      ${header.notes ? `<div><strong>Ghi chú:</strong> ${escapeHtml(header.notes)}</div>` : ''}
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:42px">STT</th>
          <th>Tên Sản Phẩm & Thông Số</th>
          <th style="width:95px">SKU</th>
          <th style="width:65px">ĐVT</th>
          <th style="width:50px">SL</th>
          <th style="width:125px">Đơn Giá</th>
          <th style="width:135px">Thành Tiền</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="totals">
      <div style="display:flex;justify-content:space-between"><span>Cộng tiền hàng (chưa VAT):</span><strong>${Number(header.total_amount || 0).toLocaleString('vi-VN')} ₫</strong></div>
      <div style="display:flex;justify-content:space-between"><span>Thuế GTGT (VAT ${Number(header.vat_percent || 0)}%):</span><strong>${Number(header.vat_amount || 0).toLocaleString('vi-VN')} ₫</strong></div>
      <div class="grand" style="display:flex;justify-content:space-between"><span>TỔNG THANH TOÁN:</span><span>${Number(header.final_amount || 0).toLocaleString('vi-VN')} ₫</span></div>
    </div>

    <div class="meta" style="margin-top:20px;background:#fffbeb;border:1px solid #fde68a;padding:10px 14px;border-radius:8px">
      <strong>Điều khoản & Bảo hành:</strong> Sản phẩm chính hãng, hỗ trợ xuất hóa đơn VAT 10% đầy đủ, giao hàng và hướng dẫn tận nơi. Quý khách xác nhận đơn hàng vui lòng liên hệ Hotline/Zalo <strong>0982 441 446 (Anh Quang Nhựt Trí)</strong>.
    </div>

    <div class="sign">
      <div><strong>ĐẠI DIỆN KHÁCH HÀNG</strong><br/><span style="font-size:12px;color:#64748b">(Ký xác nhận)</span></div>
      <div><strong>ĐẠI DIỆN ĐƠN VỊ BÁN HÀNG</strong><br/><span style="font-size:12px;color:#64748b">Quang Nhựt Trí · 0982 441 446</span></div>
    </div>
  </div>
  <script>document.getElementById('printBtn').addEventListener('click', function(){ window.print(); });</script>
</body>
</html>`;
  }
}

export default QuotationService;
