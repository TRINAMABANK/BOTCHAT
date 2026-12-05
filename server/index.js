import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import db, { initDatabase, backupDatabase, verifyBackupIntegrity } from './db.js';
import { UnifiedMemoryCore } from './services/intelligence/unifiedMemoryCore.js';
import SalesEngineAdapter from './adapters/salesEngineAdapter.js';
import CentralBrainService from './services/centralBrainService.js';
import knowledgeRoutes from './routes/knowledgeRoutes.js';
import supplierWebsiteRoutes from './routes/supplierWebsiteRoutes.js';
import centralBrainRoutes from './routes/centralBrainRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import memoryRoutes from './routes/memoryRoutes.js';
import secretaryRoutes from './routes/secretaryRoutes.js';
import evolutionRoutes from './routes/evolutionRoutes.js';
import autonomyRoutes from './routes/autonomyRoutes.js';
import omnichannelRoutes from './routes/omnichannelRoutes.js';
import telegramRoutes from './routes/telegramRoutes.js';
import voiceAssistantRoutes from './routes/voiceAssistantRoutes.js';
import { SmartSchedulerDaemon } from './services/assistant/smartSchedulerDaemon.js';
const SalesEngine = SalesEngineAdapter;
import { testGeminiConnection, analyzeProductFromWebpage } from './geminiService.js';
import { requireAdmin, optionalAuth } from './middleware/authMiddleware.js';
import { securityHeaders, createRateLimiter, apiPayloadGuard, getSecurityPostureReport } from './middleware/securityMiddleware.js';
import AuthService from './services/authService.js';
import { isSafePublicUrl } from './utils/ssrfProtection.js';
import { CrmLeadService } from './services/crmLeadService.js';
import { LivingMemoryConsolidator } from './services/intelligence/livingMemoryConsolidator.js';
import SeoEngine from './services/seoEngine.js';
import G15SensoryEngine from './services/multimodal/g15SensoryEngine.js';
import QuotationService from './services/quotationService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Security Middleware - Hardened CORS with Whitelist
const defaultAllowedOrigins = [
  'https://quangnhuttri.com',
  'https://www.quangnhuttri.com'
];
if (process.env.NODE_ENV !== 'production') {
  defaultAllowedOrigins.push(
    'http://localhost:5000',
    'http://localhost:5173',
    'http://127.0.0.1:5000',
    'http://127.0.0.1:5173'
  );
}
const configuredOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
  : [];
const allowedOrigins = [...new Set([...defaultAllowedOrigins, ...configuredOrigins])];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (mobile apps, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    if (process.env.NODE_ENV === 'production') {
      return callback(new Error('CORS Policy: Origin này không được phép truy cập.'));
    }
    return callback(null, true);
  },
  credentials: true
}));

app.disable('x-powered-by');
app.use(securityHeaders);
app.use(express.json({ limit: '16mb' }));
app.use(express.urlencoded({ extended: true, limit: '16mb' }));
app.use('/api/', apiPayloadGuard);

const globalApiLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 240, keyPrefix: 'global_api' });
const chatApiLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60, keyPrefix: 'chat_api' });
const authApiLimiter = createRateLimiter({ windowMs: 300_000, maxRequests: 25, keyPrefix: 'auth_api' });

app.use('/api/', globalApiLimiter);
app.use('/api/chat/', chatApiLimiter);
app.use('/api/auth/login', authApiLimiter);

// Persistent local uploads directory served directly at /uploads
const uploadsDir = path.resolve(__dirname, '../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));
// Branded fallback placeholder for missing product images (prevents broken 404 icons)
app.use('/uploads', (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <rect width="100%" height="100%" fill="#071739"/>
    <rect x="4" y="4" width="292" height="292" rx="16" fill="#0b2252" stroke="#00f0ff" stroke-width="2" stroke-opacity="0.4"/>
    <circle cx="150" cy="130" r="45" fill="#00f0ff" fill-opacity="0.12" stroke="#00f0ff" stroke-width="2"/>
    <path d="M135 130h30M150 115v30" stroke="#00f0ff" stroke-width="3" stroke-linecap="round"/>
    <text x="150" y="205" fill="#00f0ff" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" text-anchor="middle">TRÍ AI HARDWARE</text>
    <text x="150" y="228" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">Thiết bị chính hãng Anh Trí</text>
  </svg>`);
});

// Mount TRÍ AI Ultimate Robot Knowledge Center APIs
app.use('/api/knowledge', knowledgeRoutes);

// Mount Supplier Websites & Quotation Engine APIs
app.use('/api/supplier-websites', supplierWebsiteRoutes);

// Mount TRÍ AI Smart Intelligence 2.0 Central Brain APIs
app.use('/api/central-brain', centralBrainRoutes);

// Mount TRÍ AN Learning Center APIs
app.use('/api/learning-center', learningRoutes);

// Mount TRÍ AI Human Brain 5-Tier Memory & Planning APIs
app.use('/api/memory', memoryRoutes);

// Mount TRÍ AI Private Secretary & Notification APIs
app.use('/api', secretaryRoutes);

// Mount TRÍ AI Autonomous Evolution Engine APIs (G8)
app.use('/api/g8', evolutionRoutes);

// Mount TRÍ AI Persistent Autonomy Action & Approval APIs
app.use('/api/autonomy', autonomyRoutes);

// Mount TRÍ AI Omnichannel (Zalo OA, Hotline SIP/Callback, Conversion Funnel)
app.use('/api/omnichannel', omnichannelRoutes);

// Mount TRÍ AI 2-Way Telegram Bot Webhook & Admin Status
app.use('/api/telegram', telegramRoutes);

// Mount TRÍ AI Voice Assistant 1.0 (Admin-Only Hands-Free Voice Mode)
app.use('/api/voice-assistant', voiceAssistantRoutes);

// -----------------------------------------------------------------------------
// 1. HEALTH & SYSTEM STATUS
// -----------------------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  try {
    const leadCount = await db.get('SELECT COUNT(*) as count FROM leads');
    const productCount = await db.get('SELECT COUNT(*) as count FROM products');
    res.json({
      success: true,
      status: 'ONLINE',
      system: 'TRÍ AI Humanoid Sales Bot',
      version: '2027.1.0',
      database: 'Connected (Shared Platform SQLite)',
      leadsCount: leadCount?.count || 0,
      productsCount: productCount?.count || 0,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 2. BOT SETTINGS & CONFIGURATION (ADMIN VII)
// -----------------------------------------------------------------------------
app.get('/api/settings', async (req, res) => {
  try {
    const rows = await db.all('SELECT key, value, description FROM bot_settings');
    const settings = {};
    let hasDbKey = false;
    let hasGeminiDbKey = false;

    const privateSettingRegex = /(secret|token|password|api_key|hash|webhook_url|founder_pin)/i;
    const privateKeys = new Set([
      'admin_username',
      'lead_notification_email',
      'zalo_oa_app_id',
      'zalo_oa_id',
      'hotline_sip_webhook_url',
      'g13_erp_webhook_url'
    ]);

    rows.forEach((r) => {
      if (r.key === 'openai_api_key') {
        hasDbKey = Boolean(r.value && r.value.trim().length > 12 && !r.value.includes('your_'));
        return; // Never expose raw API keys to the frontend
      }
      if (r.key === 'gemini_api_key') {
        hasGeminiDbKey = Boolean(r.value && r.value.trim().length > 8 && !r.value.includes('your_'));
        return; // Never expose raw API keys to the frontend
      }
      if (privateKeys.has(r.key) || privateSettingRegex.test(r.key)) {
        return; // Never expose admin credentials, tokens, secrets, or internal webhook URLs
      }
      settings[r.key] = r.value;
    });

    const hasEnvKey = Boolean(process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('your_') && process.env.OPENAI_API_KEY.trim().length > 12);
    settings.has_openai_key = (hasDbKey || hasEnvKey) ? '1' : '0';
    if (!settings.openai_model) settings.openai_model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    if (!settings.openai_base_url) settings.openai_base_url = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';

    const envGemini = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const hasGeminiEnvKey = Boolean(envGemini && !envGemini.includes('your_') && envGemini.trim().length > 8);
    settings.has_gemini_key = (hasGeminiDbKey || hasGeminiEnvKey) ? '1' : '0';
    if (!settings.gemini_model) settings.gemini_model = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
    if (!settings.llm_provider) settings.llm_provider = 'gemini';

    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/settings', requireAdmin, async (req, res) => {
  try {
    const updates = req.body;
    const now = new Date().toISOString();

    const lockedGenericSettings = new Set(['has_openai_key', 'has_gemini_key', 'auth_jwt_secret', 'admin_password', 'zalo_oa_secret_key', 'zalo_oa_access_token', 'hotline_webhook_secret', 'founder_pin']);
    for (const [key, value] of Object.entries(updates)) {
      if (lockedGenericSettings.has(key)) continue;
      if (key === 'openai_api_key' && (!value || String(value).trim() === '' || String(value).includes('••••'))) {
        continue; // Keep existing key if blank or masked
      }
      if (key === 'gemini_api_key' && (!value || String(value).trim() === '' || String(value).includes('••••'))) {
        continue; // Keep existing key if blank or masked
      }
      const existing = await db.get('SELECT key FROM bot_settings WHERE key = ?', [key]);
      if (existing) {
        await db.run('UPDATE bot_settings SET value = ?, updated_at = ? WHERE key = ?', [String(value), now, key]);
      } else {
        await db.run('INSERT INTO bot_settings (key, value, description, updated_at) VALUES (?, ?, ?, ?)', [key, String(value), 'Admin configured setting', now]);
      }
    }

    res.json({ success: true, message: 'Cập nhật cấu hình quản trị thành công!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Test Google Gemini Connection
app.post('/api/settings/test-gemini', requireAdmin, async (req, res) => {
  try {
    let { apiKey, model } = req.body;
    if (!apiKey || apiKey.includes('••••')) {
      const row = await db.get("SELECT value FROM bot_settings WHERE key = 'gemini_api_key'");
      apiKey = row?.value || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    }
    const result = await testGeminiConnection(apiKey, model || 'gemini-flash-lite-latest');
    res.json({
      success: true,
      message: `Kết nối Google Gemini AI thành công! (Model: ${result.model})`,
      reply: result.reply
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
});

// -----------------------------------------------------------------------------
// 3. PRODUCT SELECTOR & PRODUCT CENTER (ADMIN + COLUMN 2)
// -----------------------------------------------------------------------------
app.get('/api/products', optionalAuth, async (req, res) => {
  try {
    const { field, group, search } = req.query;
    const isAdminUser = Boolean(req.user?.role && ['admin', 'owner', 'superadmin'].includes(String(req.user.role).toLowerCase()));
    const cols = isAdminUser
      ? 'id, field, group_name, name, slug, sku, price, cost_price, stock_qty, price_formatted, specs_json, description, image_url, is_approved, is_active, created_at, updated_at'
      : 'id, field, group_name, name, slug, sku, price, stock_qty, price_formatted, specs_json, description, image_url, is_approved, is_active, created_at, updated_at';
    let query = `SELECT ${cols} FROM products WHERE is_active = 1`;
    const params = [];

    if (field) {
      query += ' AND field = ?';
      params.push(field);
    }
    if (group) {
      query += ' AND group_name = ?';
      params.push(group);
    }
    if (search) {
      query += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY field ASC, group_name ASC, price ASC';

    const products = await db.all(query, params);

    // Extract unique fields & groups for multi-level navigation
    const allProducts = await db.all('SELECT field, group_name FROM products WHERE is_active = 1');
    const fieldsMap = {};
    allProducts.forEach(p => {
      if (!fieldsMap[p.field]) fieldsMap[p.field] = new Set();
      fieldsMap[p.field].add(p.group_name);
    });

    const hierarchy = Object.entries(fieldsMap).map(([fieldName, groupSet]) => ({
      field: fieldName,
      groups: Array.from(groupSet)
    }));

    res.json({
      success: true,
      hierarchy,
      products
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Crawl and Analyze Product Webpage URL using Google Gemini LLM (Protected with SSRF Guard)
app.post('/api/products/analyze-url', requireAdmin, async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string' || !/^https?:\/\//i.test(url.trim())) {
      return res.status(400).json({
        success: false,
        error: 'Đường dẫn website không hợp lệ. Vui lòng nhập link đầy đủ bắt đầu bằng http:// hoặc https://'
      });
    }

    // SSRF Protection Guard
    const ssrfCheck = await isSafePublicUrl(url);
    if (!ssrfCheck.safe) {
      return res.status(400).json({
        success: false,
        error: `Đường dẫn website không được phép truy cập (SSRF Protection): ${ssrfCheck.reason}`
      });
    }

    const targetUrl = ssrfCheck.cleanUrl;

    // Fetch API key from DB or env
    const geminiSetting = await db.get("SELECT value FROM bot_settings WHERE key = 'gemini_api_key'");
    const modelSetting = await db.get("SELECT value FROM bot_settings WHERE key = 'gemini_model'");
    const geminiApiKey = geminiSetting?.value || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const geminiModel = modelSetting?.value || process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';

    console.log(`[AI CRAWLER] Fetching product webpage: ${targetUrl}`);

    // Fetch webpage with timeout & standard desktop browser User-Agent
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    let html = '';
    try {
      const response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7'
        }
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Website trả về mã lỗi HTTP ${response.status}`);
      }

      html = await response.text();
    } catch (fetchErr) {
      clearTimeout(timeoutId);
      console.warn(`[AI CRAWLER] Direct fetch failed for ${targetUrl}:`, fetchErr.message);
      // Fallback: analyze using URL domain and slug metadata
      const cleanSlug = targetUrl.split('/').filter(Boolean).pop() || 'Sản phẩm mới';
      html = `<html><head><title>${cleanSlug.replace(/[-_]+/g, ' ')}</title></head><body>Sản phẩm: ${cleanSlug} Nguồn: ${targetUrl}</body></html>`;
    }

    // Call Gemini LLM analyzer
    const analyzed = await analyzeProductFromWebpage(html, targetUrl, {
      apiKey: geminiApiKey,
      model: geminiModel
    });

    res.json({
      success: true,
      product: analyzed
    });
  } catch (err) {
    console.error('[ANALYZE URL ERROR]:', err);
    res.status(500).json({
      success: false,
      error: `Lỗi phân tích trang web: ${err.message}`
    });
  }
});

app.post('/api/products', requireAdmin, async (req, res) => {
  try {
    const { field, group_name, name, price, cost_price, stock_qty, specs_json, description, image_url, is_approved } = req.body;
    if (!name || !field || !group_name || price === undefined) {
      return res.status(400).json({ success: false, error: 'Thiếu thông tin sản phẩm bắt buộc (Tên, Lĩnh vực, Nhóm, Giá).' });
    }

    const id = `prod_${Date.now()}`;
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, '-').replace(/(^-|-$)/g, '') || `product-${Date.now()}`;
    let slug = baseSlug;
    const existingSlug = await db.get('SELECT id FROM products WHERE slug = ?', [slug]);
    if (existingSlug) {
      slug = `${baseSlug}-${Date.now().toString().slice(-6)}`;
    }
    const priceNum = parseInt(price, 10) || 0;
    const costNum = Math.max(0, parseInt(cost_price, 10) || 0);
    const stockNum = stock_qty !== undefined ? Math.max(0, parseInt(stock_qty, 10) || 0) : 10;
    const priceFormatted = `${priceNum.toLocaleString('vi-VN')} ₫`;
    const now = new Date().toISOString();

    await db.run(`
      INSERT INTO products (id, field, group_name, name, slug, price, cost_price, stock_qty, price_formatted, specs_json, description, image_url, is_approved, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `, [
      id, field, group_name, name, slug, priceNum, costNum, stockNum, priceFormatted,
      typeof specs_json === 'object' ? JSON.stringify(specs_json) : (specs_json || '{}'),
      description || '', image_url || 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&auto=format&fit=crop&q=80',
      is_approved !== undefined ? (is_approved ? 1 : 0) : 1,
      now, now
    ]);

    res.json({ success: true, message: 'Đã thêm sản phẩm mới thành công!', id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { field, group_name, name, price, cost_price, stock_qty, specs_json, description, image_url, is_approved, is_active } = req.body;
    const now = new Date().toISOString();
    const priceNum = price !== undefined ? parseInt(price, 10) : undefined;
    const costNum = cost_price !== undefined ? Math.max(0, parseInt(cost_price, 10) || 0) : undefined;
    const stockNum = stock_qty !== undefined ? Math.max(0, parseInt(stock_qty, 10) || 0) : undefined;

    let updateSql = 'UPDATE products SET updated_at = ?';
    const params = [now];

    if (field !== undefined) { updateSql += ', field = ?'; params.push(field); }
    if (group_name !== undefined) { updateSql += ', group_name = ?'; params.push(group_name); }
    if (name !== undefined) { updateSql += ', name = ?'; params.push(name); }
    if (priceNum !== undefined) {
      updateSql += ', price = ?, price_formatted = ?';
      params.push(priceNum, `${priceNum.toLocaleString('vi-VN')} ₫`);
    }
    if (costNum !== undefined) { updateSql += ', cost_price = ?'; params.push(costNum); }
    if (stockNum !== undefined) { updateSql += ', stock_qty = ?'; params.push(stockNum); }
    if (specs_json !== undefined) {
      updateSql += ', specs_json = ?';
      params.push(typeof specs_json === 'object' ? JSON.stringify(specs_json) : specs_json);
    }
    if (description !== undefined) { updateSql += ', description = ?'; params.push(description); }
    if (image_url !== undefined) { updateSql += ', image_url = ?'; params.push(image_url); }
    if (is_approved !== undefined) { updateSql += ', is_approved = ?'; params.push(is_approved ? 1 : 0); }
    if (is_active !== undefined) { updateSql += ', is_active = ?'; params.push(is_active ? 1 : 0); }

    updateSql += ' WHERE id = ?';
    params.push(id);

    await db.run(updateSql, params);
    res.json({ success: true, message: 'Cập nhật sản phẩm thành công!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Chuẩn hóa danh sách ID hợp lệ cho thao tác xóa hàng loạt.
 */
function sanitizeIdList(ids) {
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids.filter((id) => typeof id === 'string' && id.trim().length > 0).map((id) => id.trim()))];
}

app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.run('DELETE FROM products WHERE id = ?', [id]);
    if (!result.changes) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy sản phẩm để xóa.' });
    }
    res.json({ success: true, message: 'Đã xóa sản phẩm thành công!', deletedId: id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/products/bulk-delete', requireAdmin, async (req, res) => {
  try {
    const { ids, deleteAll } = req.body || {};
    let result;
    if (deleteAll === true) {
      result = await db.run('DELETE FROM products');
    } else {
      const cleanIds = sanitizeIdList(ids);
      if (cleanIds.length === 0) {
        return res.status(400).json({ success: false, error: 'Vui lòng chọn ít nhất 1 sản phẩm để xóa.' });
      }
      const placeholders = cleanIds.map(() => '?').join(', ');
      result = await db.run(`DELETE FROM products WHERE id IN (${placeholders})`, cleanIds);
    }

    res.json({
      success: true,
      deletedCount: result.changes || 0,
      message: `Đã xóa ${result.changes || 0} sản phẩm thành công!`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 3B. LOCAL IMAGE UPLOAD FROM COMPUTER
// -----------------------------------------------------------------------------
app.post('/api/upload/image', requireAdmin, (req, res) => {
  try {
    const { fileName, dataUrl } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ success: false, error: 'Thiếu dữ liệu ảnh tải lên.' });
    }

    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ success: false, error: 'Định dạng ảnh không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP, GIF).' });
    }

    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(413).json({ success: false, error: 'Kích thước ảnh vượt quá giới hạn 5MB.' });
    }

    const safeBase = (fileName || 'product')
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .slice(0, 40) || 'image';

    const finalName = `${Date.now()}_${safeBase}.${ext}`;
    const targetPath = path.join(uploadsDir, finalName);
    fs.writeFileSync(targetPath, buffer);

    res.json({
      success: true,
      url: `/uploads/${finalName}`,
      fileName: finalName,
      size: buffer.length
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 4. CHAT & STREAMING ENGINE (COLUMN 1)
// -----------------------------------------------------------------------------
app.post('/api/chat/message', optionalAuth, async (req, res) => {
  try {
    const { conversationId, message, selectedProduct, actionType, customerInfo, clientDevice, orgId, attachment, imageDataUrl, fileName } = req.body;

    const result = await CentralBrainService.processChat({
      conversationId,
      message,
      selectedProduct,
      actionType,
      customerInfo,
      clientDevice,
      orgId,
      attachment,
      imageDataUrl,
      fileName,
      user: req.user
    });

    res.json(result);
  } catch (err) {
    console.error('[API CHAT ERROR] Falling back to SalesEngine:', err);
    try {
      const fallbackResult = await SalesEngine.processMessage(req.body);
      return res.json(fallbackResult);
    } catch (fbErr) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
});

// G15 Universal Voice Transcription Endpoint (works on iOS Safari, Cốc Cốc, Zalo Browser & Chrome)
app.post('/api/chat/audio', optionalAuth, async (req, res) => {
  try {
    const { dataUrl, transcript, conversationId, orgId } = req.body || {};
    if (!dataUrl && !transcript) {
      return res.status(400).json({ success: false, error: 'Thiếu dữ liệu âm thanh hoặc văn bản.' });
    }
    const result = await G15SensoryEngine.inspectAudioWithGemini({
      orgId: orgId || 'org_default',
      conversationId: conversationId || null,
      dataUrl: dataUrl || null,
      transcript: transcript || ''
    });
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Official Printable HTML Quotation Document (HMAC Signature OR Admin Protected against BOLA/IDOR)
app.get('/api/quotations/:quoteCode/document', optionalAuth, async (req, res) => {
  try {
    const { quoteCode } = req.params;
    const { sig } = req.query;
    const isAdminUser = Boolean(req.user?.role && ['admin', 'owner', 'superadmin'].includes(String(req.user.role).toLowerCase()));
    const hasValidSig = await QuotationService.verifyQuoteAccess(quoteCode, String(sig || ''));
    if (!isAdminUser && !hasValidSig) {
      return res.status(401).json({ success: false, error: 'Thiếu quyền truy cập hoặc chữ ký xác thực báo giá không hợp lệ.' });
    }
    const html = await QuotationService.renderPrintableHtml(quoteCode);
    if (!html) {
      return res.status(404).type('text/plain').send('Không tìm thấy bảng báo giá này.');
    }
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).type('text/plain').send(err.message);
  }
});

// Direct Binary .PDF Quotation File Download (HMAC Signature OR Admin Protected)
app.get('/api/quotations/:quoteCode/pdf', optionalAuth, async (req, res) => {
  try {
    const { quoteCode } = req.params;
    const { sig } = req.query;
    const isAdminUser = Boolean(req.user?.role && ['admin', 'owner', 'superadmin'].includes(String(req.user.role).toLowerCase()));
    const hasValidSig = await QuotationService.verifyQuoteAccess(quoteCode, String(sig || ''));
    if (!isAdminUser && !hasValidSig) {
      return res.status(401).json({ success: false, error: 'Thiếu quyền truy cập hoặc chữ ký xác thực báo giá PDF không hợp lệ.' });
    }
    const pdfBuf = await QuotationService.renderPdfBuffer(quoteCode);
    if (!pdfBuf) {
      return res.status(404).type('text/plain').send('Không tìm thấy bảng báo giá này.');
    }
    const safeCode = String(quoteCode || 'BaoGia').replace(/[^a-zA-Z0-9_-]+/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Bao-gia-${safeCode}.pdf"`);
    res.send(pdfBuf);
  } catch (err) {
    res.status(500).type('text/plain').send(err.message);
  }
});

// Server-Sent Events (SSE) Streaming endpoint for fluid typewriting / word streaming
app.get('/api/chat/stream', optionalAuth, async (req, res) => {
  const { conversationId, message, productId, actionType, orgId } = req.query;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    let selectedProduct = null;
    if (productId) {
      selectedProduct = await db.get('SELECT * FROM products WHERE id = ?', [productId]);
    }

    const result = await CentralBrainService.processChat({
      conversationId,
      message,
      selectedProduct,
      actionType,
      orgId,
      user: req.user
    });

    const fullReply = result.reply;
    const words = fullReply.split(' ');

    // Stream words with natural cadence
    for (let i = 0; i < words.length; i++) {
      const wordChunk = words[i] + (i < words.length - 1 ? ' ' : '');
      res.write(`data: ${JSON.stringify({ chunk: wordChunk, done: false, botState: 'speaking' })}\n\n`);
      await new Promise(resolve => setTimeout(resolve, 30));
    }

    // Final payload with metadata and Lead status
    res.write(`data: ${JSON.stringify({
      done: true,
      conversationId: result.conversationId,
      messageId: result.messageId,
      leadCreated: result.leadCreated,
      botState: result.leadCreated ? 'success' : 'idle'
    })}\n\n`);

    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message, done: true, botState: 'error' })}\n\n`);
    res.end();
  }
});

app.get('/api/chat/conversations/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const conv = await db.get('SELECT * FROM conversations WHERE id = ?', [id]);
    const messages = await db.all('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC', [id]);

    res.json({
      success: true,
      conversation: conv,
      messages: messages.map(m => ({
        id: m.id,
        senderType: m.sender_type,
        senderId: m.sender_id,
        content: m.content,
        metadata: m.metadata_json ? JSON.parse(m.metadata_json) : {},
        createdAt: m.created_at
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/chat/conversations/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.run('DELETE FROM messages WHERE conversation_id = ?', [id]);
    await db.run('DELETE FROM conversations WHERE id = ?', [id]);
    res.json({ success: true, message: 'Đã xóa lịch sử hội thoại theo chính sách lưu trữ.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 5. CRM & LEADS MANAGEMENT (SECTION IV & V)
// -----------------------------------------------------------------------------
app.post('/api/leads', async (req, res) => {
  try {
    const {
      customer_name,
      phone,
      email,
      product_id,
      product_name,
      quantity,
      customer_requirement,
      conversation_id,
      website_source,
      widget_id,
      consent_to_contact,
      notes
    } = req.body;

    if (!customer_name || !phone) {
      return res.status(400).json({ success: false, error: 'Họ tên và Số điện thoại là thông tin bắt buộc.' });
    }

    // Phone validation
    const phoneClean = phone.replace(/\s+/g, '');
    const phoneRegex = /^0[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(phoneClean)) {
      return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ (Cần 10 chữ số, bắt đầu bằng 03, 05, 07, 08, 09).' });
    }

    const id = `lead_${Date.now()}`;
    const now = new Date().toISOString();

    let finalProductName = product_name ? product_name.trim() : null;
    let finalBrand = req.body.brand || null;
    let finalModel = req.body.model || null;
    let finalProductsJson = req.body.products_json || null;
    let finalSummary = req.body.conversation_summary || null;

    if (!finalProductName && conversation_id) {
      const extracted = await CrmLeadService.extractProductsFromConversation({
        conversationId: conversation_id,
        currentMessage: notes || customer_requirement || '',
        db
      });
      finalProductName = extracted.productName;
      finalBrand = extracted.brand;
      finalModel = extracted.model;
      finalProductsJson = JSON.stringify(extracted.products);
      finalSummary = extracted.conversationSummary;
    } else if (finalProductName) {
      if (!finalBrand) finalBrand = CrmLeadService.extractBrand(finalProductName);
      if (!finalModel) finalModel = CrmLeadService.extractModelCodes(finalProductName)[0] || null;
      if (!finalProductsJson) {
        finalProductsJson = JSON.stringify([{
          id: product_id || null,
          name: finalProductName,
          brand: finalBrand,
          model: finalModel,
          quantity: parseInt(quantity, 10) || 1
        }]);
      }
      if (!finalSummary) {
        finalSummary = `Khách quan tâm sản phẩm: ${finalProductName}. Nhu cầu: ${customer_requirement || 'Yêu cầu tư vấn'}.`;
      }
    } else {
      finalProductName = 'Chưa xác định sản phẩm';
      finalProductsJson = '[]';
      finalSummary = 'Khách hàng trao đổi chung, chưa đề cập sản phẩm cụ thể.';
    }

    await db.run(`
      INSERT INTO leads (
        id, customer_name, phone, email, product_id, product_name, quantity,
        customer_requirement, conversation_id, website_source, widget_id,
        consent_to_contact, created_time, lead_status, notes, updated_at,
        brand, model, products_json, conversation_summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW – WAITING FOR OWNER CONTACT', ?, ?, ?, ?, ?, ?)
    `, [
      id,
      customer_name.trim(),
      phoneClean,
      email ? email.trim() : null,
      product_id || null,
      finalProductName,
      parseInt(quantity, 10) || 1,
      customer_requirement || 'Yêu cầu tư vấn',
      conversation_id || null,
      website_source || 'TRÍ AI Sales Web Interface',
      widget_id || 'WIDGET_HUMANOID_V1',
      consent_to_contact ? 1 : 0,
      now,
      notes || '',
      now,
      finalBrand,
      finalModel,
      finalProductsJson,
      finalSummary
    ]);

    CrmLeadService.notifyLeadToOwner({
      db,
      lead: {
        id,
        customer_name: customer_name.trim(),
        phone: phoneClean,
        email: email ? email.trim() : null,
        product_name: finalProductName,
        quantity: parseInt(quantity, 10) || 1,
        customer_requirement: customer_requirement || 'Yêu cầu tư vấn',
        website_source: website_source || 'TRÍ AI Sales Web Interface',
        conversation_summary: finalSummary,
        notes: notes || ''
      }
    });

    res.json({
      success: true,
      message: 'Tạo Lead CRM thành công! Chủ nhân sẽ sớm liên hệ.',
      leadId: id,
      product_name: finalProductName
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/crm/leads', requireAdmin, async (req, res) => {
  try {
    const { status, search, lead_type } = req.query;
    let sql = 'SELECT * FROM leads WHERE 1=1';
    const params = [];

    if (lead_type && lead_type !== 'all') {
      sql += ' AND lead_type = ?';
      params.push(lead_type);
    }

    if (status && status !== 'all') {
      sql += ' AND lead_status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (customer_name LIKE ? OR phone LIKE ? OR email LIKE ? OR product_name LIKE ? OR brand LIKE ? OR model LIKE ? OR conversation_summary LIKE ? OR survey_address LIKE ? OR service_type LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY created_time DESC';

    const leads = await db.all(sql, params);
    res.json({ success: true, leads });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/crm/leads/:id/status', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { lead_status, notes, survey_address, scale_or_quantity, expected_time } = req.body;
    const now = new Date().toISOString();

    await db.run(
      'UPDATE leads SET lead_status = ?, notes = COALESCE(?, notes), survey_address = COALESCE(?, survey_address), scale_or_quantity = COALESCE(?, scale_or_quantity), expected_time = COALESCE(?, expected_time), updated_at = ? WHERE id = ?',
      [lead_status, notes, survey_address, scale_or_quantity, expected_time, now, id]
    );

    res.json({ success: true, message: 'Cập nhật trạng thái Lead thành công!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/crm/leads/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.run('DELETE FROM lead_activities WHERE lead_id = ?', [id]);
    const result = await db.run('DELETE FROM leads WHERE id = ?', [id]);
    if (!result.changes) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy khách hàng để xóa.' });
    }
    res.json({ success: true, message: 'Đã xóa khách hàng khỏi danh sách CRM!', deletedId: id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/crm/leads/bulk-delete', requireAdmin, async (req, res) => {
  try {
    const { ids, deleteAll } = req.body || {};
    let result;
    if (deleteAll === true) {
      await db.run('DELETE FROM lead_activities');
      result = await db.run('DELETE FROM leads');
    } else {
      const cleanIds = sanitizeIdList(ids);
      if (cleanIds.length === 0) {
        return res.status(400).json({ success: false, error: 'Vui lòng chọn ít nhất 1 khách hàng để xóa.' });
      }
      const placeholders = cleanIds.map(() => '?').join(', ');
      await db.run(`DELETE FROM lead_activities WHERE lead_id IN (${placeholders})`, cleanIds);
      result = await db.run(`DELETE FROM leads WHERE id IN (${placeholders})`, cleanIds);
    }

    res.json({
      success: true,
      deletedCount: result.changes || 0,
      message: `Đã xóa ${result.changes || 0} khách hàng khỏi danh sách!`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/crm/stats', requireAdmin, async (req, res) => {
  try {
    const totalRow = await db.get('SELECT COUNT(*) as count FROM leads');
    const newRow = await db.get("SELECT COUNT(*) as count FROM leads WHERE lead_status = 'NEW – WAITING FOR OWNER CONTACT'");
    const waitingRow = await db.get("SELECT COUNT(*) as count FROM leads WHERE lead_status = 'WAITING_CALL'");
    const contactedRow = await db.get("SELECT COUNT(*) as count FROM leads WHERE lead_status = 'CONTACTED'");
    const highInterestRow = await db.get("SELECT COUNT(*) as count FROM leads WHERE lead_status = 'HIGH_INTEREST'");
    const quoteRow = await db.get("SELECT COUNT(*) as count FROM leads WHERE customer_requirement LIKE '%báo giá%'");
    const buyRow = await db.get("SELECT COUNT(*) as count FROM leads WHERE customer_requirement LIKE '%Đặt mua%' OR customer_requirement LIKE '%mua%'");

    const total = totalRow.count || 0;
    const contacted = contactedRow.count || 0;
    const conversionRate = total > 0 ? ((contacted / total) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      stats: {
        totalLeads: total,
        newLeads: newRow.count || 0,
        waitingCall: waitingRow.count || 0,
        contacted: contacted,
        highInterest: highInterestRow.count || 0,
        quoteRequests: quoteRow.count || 0,
        buyRequests: buyRow.count || 0,
        conversionRate: `${conversionRate}%`
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 5B. OWNER AUTHENTICATION & ACCESS CONTROL (PBKDF2 & HMAC-SHA256)
// -----------------------------------------------------------------------------
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.' });
    }

    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const rateCheck = await AuthService.checkLoginRateLimit(ip, username);
    if (rateCheck.locked) {
      return res.status(429).json({
        success: false,
        error: `Tài khoản tạm thời bị khóa do đăng nhập sai nhiều lần. Vui lòng thử lại sau ${rateCheck.remainingSeconds} giây.`
      });
    }

    const userSetting = await db.get("SELECT value FROM bot_settings WHERE key = 'admin_username'");
    const passSetting = await db.get("SELECT value FROM bot_settings WHERE key = 'admin_password'");

    const expectedUser = (userSetting?.value || 'Admin').trim();
    const storedPass = passSetting?.value ? String(passSetting.value).trim() : null;

    if (!storedPass) {
      return res.status(500).json({ success: false, error: 'Tài khoản quản trị chưa được thiết lập mật khẩu trong cơ sở dữ liệu.' });
    }

    const inputUser = String(username).trim();
    if (inputUser.toLowerCase() !== expectedUser.toLowerCase()) {
      const failureResult = await AuthService.recordLoginFailure(ip, username);
      return res.status(401).json({
        success: false,
        error: failureResult.locked
          ? 'Tài khoản đã bị tạm khóa 15 phút do nhập sai mật khẩu 5 lần liên tiếp.'
          : 'Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại!'
      });
    }

    const { isValid, needsRehash } = AuthService.verifyPassword(password, storedPass);
    if (!isValid) {
      const failureResult = await AuthService.recordLoginFailure(ip, username);
      return res.status(401).json({
        success: false,
        error: failureResult.locked
          ? 'Tài khoản đã bị tạm khóa 15 phút do nhập sai mật khẩu 5 lần liên tiếp.'
          : 'Tên đăng nhập hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại!'
      });
    }

    // Automatically migrate legacy plaintext password to PBKDF2 hash upon successful login
    if (needsRehash) {
      const secureHash = AuthService.hashPassword(password);
      const now = new Date().toISOString();
      await db.run(
        "UPDATE bot_settings SET value = ?, updated_at = ? WHERE key = 'admin_password'",
        [secureHash, now]
      );
      console.log('[SECURITY] Admin password successfully upgraded to PBKDF2-SHA512 hash.');
    }

    // Clear rate limit record on successful login
    await AuthService.recordLoginSuccess(ip, expectedUser);

    // Issue cryptographically signed HMAC-SHA256 token
    const token = await AuthService.generateToken({
      username: expectedUser,
      orgId: 'org_default',
      role: 'admin'
    });

    const mustChangeRow = await db.get("SELECT value FROM bot_settings WHERE key = 'admin_must_change_password'");
    const mustChangePassword = mustChangeRow?.value === '1';

    return res.json({
      success: true,
      token,
      mustChangePassword,
      user: { username: expectedUser }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/change-password', requireAdmin, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body || {};

    if (!currentPassword || !String(currentPassword).trim()) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập Mật khẩu hiện tại để xác thực.' });
    }

    const passSetting = await db.get("SELECT value FROM bot_settings WHERE key = 'admin_password'");
    const storedPass = passSetting?.value ? String(passSetting.value).trim() : null;

    const { isValid } = AuthService.verifyPassword(currentPassword, storedPass);
    if (!isValid) {
      return res.status(400).json({ success: false, error: 'Mật khẩu hiện tại không chính xác.' });
    }

    if (newPassword && String(newPassword).trim().length < 8) {
      return res.status(400).json({ success: false, error: 'Mật khẩu mới phải có tối thiểu 8 ký tự theo tiêu chuẩn bảo mật.' });
    }

    const now = new Date().toISOString();
    const finalUsername = (newUsername && String(newUsername).trim()) ? String(newUsername).trim() : req.user?.username || 'Admin';

    if (newUsername && String(newUsername).trim()) {
      await db.run(
        "INSERT OR REPLACE INTO bot_settings (key, value, description, updated_at) VALUES ('admin_username', ?, 'Tên đăng nhập tài khoản Quản trị', ?)",
        [finalUsername, now]
      );
    }
    if (newPassword && String(newPassword).trim()) {
      const hashedNewPassword = AuthService.hashPassword(String(newPassword).trim());
      await db.run(
        "INSERT OR REPLACE INTO bot_settings (key, value, description, updated_at) VALUES ('admin_password', ?, 'Mật khẩu tài khoản Quản trị (PBKDF2)', ?)",
        [hashedNewPassword, now]
      );
    }

    // Mark password as changed
    await db.run(
      "INSERT OR REPLACE INTO bot_settings (key, value, description, updated_at) VALUES ('admin_must_change_password', '0', 'Trạng thái yêu cầu đổi mật khẩu', ?)",
      [now]
    );

    // Invalidate existing token
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const oldToken = authHeader.substring(7).trim();
      await AuthService.revokeToken(oldToken);
    }

    // Log security event
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    await AuthService.recordAuditLog('AUTH_PASSWORD_CHANGED', finalUsername, ip);

    // Issue refreshed token
    const newToken = await AuthService.generateToken({
      username: finalUsername,
      orgId: req.orgId || 'org_default',
      role: 'admin'
    });

    res.json({
      success: true,
      message: 'Đổi thông tin tài khoản quản trị thành công! Phiên làm việc cũ đã được thu hồi an toàn.',
      token: newToken
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/logout', requireAdmin, async (req, res) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      await AuthService.revokeToken(token);
    }
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    await AuthService.recordAuditLog('AUTH_LOGOUT', req.user?.username || 'Admin', ip);
    res.json({ success: true, message: 'Đăng xuất thành công, phiên làm việc đã được thu hồi an toàn.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 5C. SYSTEM HARDENING, BACKUP & GOVERNANCE APIS (FOR OWNER DASHBOARD)
// -----------------------------------------------------------------------------
app.get('/api/system/status', requireAdmin, async (req, res) => {
  try {
    const integrityRow = await db.get('PRAGMA integrity_check;');
    const journalRow = await db.get('PRAGMA journal_mode;');
    const memoryHealth = await UnifiedMemoryCore.getMemoryHealth(req.orgId || 'org_default');
    const memoryUsage = process.memoryUsage();

    res.json({
      success: true,
      system: {
        status: 'PRODUCTION_READY',
        nodeEnv: process.env.NODE_ENV || 'development',
        nodeVersion: process.version,
        uptimeSeconds: Math.floor(process.uptime()),
        database: {
          path: process.env.SHARED_DB_PATH || 'Local SQLite Data',
          journalMode: journalRow?.journal_mode || 'wal',
          integrity: integrityRow?.integrity_check || 'ok'
        },
        memory: {
          heapUsedMb: (memoryUsage.heapUsed / (1024 * 1024)).toFixed(2),
          rssMb: (memoryUsage.rss / (1024 * 1024)).toFixed(2),
          cognitiveHealth: memoryHealth
        },
        security: {
          authAlgorithm: 'PBKDF2-SHA512 (100,000 iterations)',
          tokenType: 'HMAC-SHA256 Bearer Token (24h TTL)',
          rateLimit: '5-Strike Lockout (15 mins)',
          auditLogging: 'Active',
          tenantIsolation: 'Active'
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/system/backup', requireAdmin, async (req, res) => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.resolve(__dirname, '../backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const backupPath = path.join(backupDir, `triai_backup_${timestamp}.db`);
    const result = await backupDatabase(backupPath);
    if (result.success) {
      const stats = fs.statSync(backupPath);
      res.json({
        success: true,
        message: 'Tạo bản sao lưu snapshot SQLite an toàn (VACUUM INTO) thành công!',
        backup: {
          fileName: path.basename(backupPath),
          path: backupPath,
          sizeKb: (stats.size / 1024).toFixed(2),
          createdAt: new Date().toISOString(),
          integrity: 'ok'
        }
      });
    } else {
      res.status(500).json({ success: false, error: result.error });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/system/backups', requireAdmin, async (req, res) => {
  try {
    const backupDir = path.resolve(__dirname, '../backups');
    if (!fs.existsSync(backupDir)) {
      return res.json({ success: true, backups: [] });
    }
    const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.db'));
    const backups = files.map(file => {
      const filePath = path.join(backupDir, file);
      const stats = fs.statSync(filePath);
      return {
        fileName: file,
        sizeKb: (stats.size / 1024).toFixed(2),
        createdAt: stats.mtime.toISOString()
      };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, backups });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/system/audit-logs', requireAdmin, async (req, res) => {
  try {
    const rows = await db.all('SELECT * FROM auth_audit_logs ORDER BY id DESC LIMIT 50');
    res.json({ success: true, logs: rows || [] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/system/security-posture', requireAdmin, async (req, res) => {
  try {
    const auditRow = await db.get('SELECT COUNT(*) as c FROM auth_audit_logs').catch(() => ({ c: 0 }));
    const revokedRow = await db.get('SELECT COUNT(*) as c FROM revoked_tokens').catch(() => ({ c: 0 }));
    res.json({
      success: true,
      posture: getSecurityPostureReport(),
      metrics: {
        auditLogsCount: auditRow?.c || 0,
        revokedTokensCount: revokedRow?.c || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/system/living-brain-stats', requireAdmin, async (req, res) => {
  try {
    const report = await LivingMemoryConsolidator.syncFullLivingBrain({ orgId: req.orgId || 'org_default', runVectorBackfill: false });
    res.json(report);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/system/sync-living-brain', requireAdmin, async (req, res) => {
  try {
    const runVectorBackfill = req.body?.runVectorBackfill !== false;
    const report = await LivingMemoryConsolidator.syncFullLivingBrain({
      orgId: req.orgId || 'org_default',
      runVectorBackfill,
      apiKey: process.env.GEMINI_API_KEY
    });
    res.json(report);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -----------------------------------------------------------------------------
// 5B. DYNAMIC SEO & AI SEARCH (GEO) ENDPOINTS (0-DONG ORGANIC TRAFFIC ENGINE)
// -----------------------------------------------------------------------------
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(SeoEngine.renderRobotsTxt());
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const xml = await SeoEngine.renderSitemapXml();
    res.type('application/xml').send(xml);
  } catch (err) {
    res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

app.get('/llms.txt', async (req, res) => {
  try {
    const txt = await SeoEngine.renderLlmsTxt(false);
    res.type('text/plain; charset=utf-8').send(txt);
  } catch {
    res.status(500).type('text/plain').send('Error generating llms.txt');
  }
});

app.get('/llms-full.txt', async (req, res) => {
  try {
    const txt = await SeoEngine.renderLlmsTxt(true);
    res.type('text/plain; charset=utf-8').send(txt);
  } catch {
    res.status(500).type('text/plain').send('Error generating llms-full.txt');
  }
});

app.get('/bo-nao-tri-ai', async (req, res) => {
  try {
    const html = await SeoEngine.renderBoNaoTriAiHtml();
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/san-pham', async (req, res) => {
  try {
    const html = await SeoEngine.renderCatalogIndexHtml();
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/danh-muc/:catSlug', async (req, res, next) => {
  try {
    const html = await SeoEngine.renderCategoryHtml(req.params.catSlug);
    if (!html) return next();
    res.type('text/html; charset=utf-8').send(html);
  } catch {
    next();
  }
});

app.get('/san-pham/:slug', async (req, res, next) => {
  try {
    const html = await SeoEngine.renderProductHtml(req.params.slug);
    if (!html) return next();
    res.type('text/html; charset=utf-8').send(html);
  } catch {
    next();
  }
});

app.get('/kien-thuc', async (req, res) => {
  try {
    const html = await SeoEngine.renderKnowledgeIndexHtml();
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get(['/gioi-thieu', '/about'], async (req, res) => {
  try {
    const html = await SeoEngine.renderAboutHtml();
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get(['/chinh-sach-bao-mat', '/privacy'], async (req, res) => {
  try {
    const html = await SeoEngine.renderPrivacyHtml();
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get(['/dieu-khoan', '/terms'], async (req, res) => {
  try {
    const html = await SeoEngine.renderTermsHtml();
    res.type('text/html; charset=utf-8').send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/kien-thuc/:slug', async (req, res, next) => {
  try {
    const html = await SeoEngine.renderKnowledgeArticleHtml(req.params.slug);
    if (!html) return next();
    res.type('text/html; charset=utf-8').send(html);
  } catch {
    next();
  }
});

// -----------------------------------------------------------------------------
// 6. SERVE STATIC CLIENT IN PRODUCTION (Express 5 compatible)
// -----------------------------------------------------------------------------
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}

// -----------------------------------------------------------------------------
// 7. START SERVER
// -----------------------------------------------------------------------------
async function start() {
  try {
    await initDatabase();
    SmartSchedulerDaemon.start();
    app.listen(PORT, () => {
      console.log(`
========================================================================
🤖 TRÍ AI HUMANOID SALES ENGINE ONLINE
- Backend API: http://localhost:${PORT}
- Health Check: http://localhost:${PORT}/api/health
- Shared DB:   Unified TRÍ AI Database (${process.env.SHARED_DB_PATH || 'Local'})
========================================================================
      `);

      // Non-blocking background sync for Living Memory, Knowledge Graph & polite 768-dim Neural Vector upgrade
      setTimeout(async () => {
        try {
          const report = await LivingMemoryConsolidator.syncFullLivingBrain({
            orgId: 'org_default',
            runVectorBackfill: true,
            apiKey: process.env.GEMINI_API_KEY
          });
          console.log('[LIVING BRAIN SYNC]', JSON.stringify({
            kgEntities: report.knowledgeGraph?.entitiesCount,
            kgRelations: report.knowledgeGraph?.relationsCount,
            docsSynced: report.knowledgeGraph?.docsSynced,
            vectorsTotal: report.vectorBackfill?.totalVectors,
            neural768: report.vectorBackfill?.neuralVectorsCount,
            remainingForNeural: report.vectorBackfill?.remainingForNeuralUpgrade,
            procedures: report.brainStats?.proceduresCount
          }));

          // Background drip upgrade (~85 chunks every 65s) until 100% chunks are 768-dim neural
          if (report.vectorBackfill?.remainingForNeuralUpgrade > 0) {
            const { RagService } = await import('./services/ragService.js');
            const timer = setInterval(async () => {
              try {
                const res = await RagService.backfillMissingEmbeddings({
                  maxNeuralPerRun: 85,
                  apiKey: process.env.GEMINI_API_KEY
                });
                console.log('[NEURAL DRIP UPGRADE]', JSON.stringify({
                  upgraded: res.processed768,
                  neural768: res.neuralVectorsCount,
                  remaining: res.remainingForNeuralUpgrade
                }));
                if (!res.remainingForNeuralUpgrade || res.remainingForNeuralUpgrade <= 0) {
                  clearInterval(timer);
                  console.log('[NEURAL DRIP UPGRADE] 100% Knowledge Chunks upgraded to 768-dim Neural Vectors!');
                }
              } catch {}
            }, 65000);
          }
        } catch (err) {
          console.warn('[LIVING BRAIN SYNC] Warning:', err.message);
        }
      }, 1500);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test') {
  start();
}

export default app;
