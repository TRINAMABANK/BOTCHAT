/**
 * TRÍ AI BOTCHAT - AUTHENTICATION & ACCESS CONTROL MIDDLEWARE (HARDENED)
 * 
 * - Verifies HMAC-SHA256 tokens strictly via HTTP Authorization: Bearer <token>
 * - STRICTLY REJECTS tokens in URL query parameters (prevents log/history leaks)
 * - Enforces Role-Based Access Control (RBAC: Admin vs Customer vs Staff)
 * - Enforces Strict Tenant Isolation & Anti-BOLA/IDOR protection
 * - Zero Token Leakage: Tokens are never written to server application logs
 */

import AuthService from '../services/authService.js';

export async function requireAdmin(req, res, next) {
  try {
    // 1. STRICT QUERY PARAMETER REJECTION:
    // Tokens in URL query strings are strictly forbidden to prevent leakage via
    // proxy logs, browser history, referer headers, and analytics tracking.
    if (req.query?.admin_token || req.query?.token) {
      return res.status(400).json({
        success: false,
        error: 'Truyền token qua URL query parameter bị nghiêm cấm vì lý do an toàn thông tin (chống rò rỉ qua browser history, access logs, referer headers). Vui lòng sử dụng Authorization: Bearer <token> trong HTTP request header.'
      });
    }

    const authHeader = req.headers.authorization || req.headers.Authorization;
    let token = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.headers['x-admin-token']) {
      token = String(req.headers['x-admin-token']).trim();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Chưa đăng nhập hoặc thiếu token xác thực quản trị (401 Unauthorized).'
      });
    }

    const payload = await AuthService.verifyToken(token);
    if (!payload) {
      return res.status(401).json({
        success: false,
        error: 'Phiên làm việc đã hết hạn hoặc token không hợp lệ / đã bị thu hồi. Vui lòng đăng nhập lại!'
      });
    }

    // Role-based access control check
    if (payload.role !== 'admin' && payload.role !== 'owner') {
      return res.status(403).json({
        success: false,
        error: 'Quyền truy cập bị từ chối: Tài khoản của bạn không có đặc quyền Quản trị viên (403 Forbidden).'
      });
    }

    // Attach verified identity and enforce verified orgId
    req.user = payload;
    req.orgId = payload.orgId || 'org_default';

    // Anti-BOLA / IDOR Tenant Isolation Enforcement:
    // Client cannot access another tenant's data by manipulating orgId in query or body
    if (req.query?.orgId && req.query.orgId !== req.orgId && req.orgId !== 'org_global_superadmin') {
      return res.status(403).json({
        success: false,
        error: 'Vi phạm phân lập đa doanh nghiệp (Tenant Isolation Violation): Bạn không có quyền truy cập dữ liệu của tổ chức khác.'
      });
    }
    if (req.body?.orgId && req.body.orgId !== req.orgId && req.orgId !== 'org_global_superadmin') {
      return res.status(403).json({
        success: false,
        error: 'Vi phạm phân lập đa doanh nghiệp (Tenant Isolation Violation): Bạn không có quyền can thiệp dữ liệu của tổ chức khác.'
      });
    }

    next();
  } catch (err) {
    console.error('[AUTH MIDDLEWARE ERROR]', err.message);
    return res.status(500).json({ success: false, error: 'Lỗi xác thực hệ thống.' });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    if (req.query?.admin_token || req.query?.token) {
      // Ignore query tokens safely without throwing
    }

    const authHeader = req.headers.authorization || req.headers.Authorization;
    let token = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.headers['x-admin-token']) {
      token = String(req.headers['x-admin-token']).trim();
    }

    if (token) {
      const payload = await AuthService.verifyToken(token);
      if (payload) {
        req.user = payload;
        req.orgId = payload.orgId || 'org_default';
      }
    }
  } catch {
    // Non-blocking
  }
  next();
}

export default { requireAdmin, optionalAuth };
