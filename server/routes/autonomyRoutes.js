/**
 * TRÍ AI AUTONOMOUS ACTION & APPROVAL ROUTES
 *
 * Exposes persistent Tier 1–3 action lifecycle with RBAC Admin protection:
 * - GET  /api/autonomy/actions
 * - POST /api/autonomy/actions
 * - POST /api/autonomy/actions/:actionId/approve
 * - POST /api/autonomy/actions/:actionId/cancel
 * - POST /api/autonomy/actions/:actionId/rollback
 */

import express from 'express';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { AutonomyApprovalEngine } from '../services/intelligence/autonomyApprovalEngine.js';

const router = express.Router();
router.use(requireAdmin);

router.get('/actions', async (req, res) => {
  try {
    const status = req.query.status || null;
    const limit = Math.min(parseInt(req.query.limit || '50', 10) || 50, 200);
    const actions = await AutonomyApprovalEngine.listActions({
      orgId: req.orgId || 'org_default',
      status,
      limit
    });
    res.json({ success: true, total: actions.length, actions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/actions', async (req, res) => {
  try {
    const { sessionId, actionType, description, payload, tier, autoExecuteTier1 } = req.body || {};
    if (!actionType) {
      return res.status(400).json({ success: false, error: 'Thiếu actionType.' });
    }
    const evaluatedTier = tier !== undefined ? Number(tier) : AutonomyApprovalEngine.evaluateActionTier(actionType, payload);
    const action = AutonomyApprovalEngine.registerPendingAction(sessionId || `admin_sess_${Date.now()}`, {
      orgId: req.orgId || 'org_default',
      actionType,
      tier: evaluatedTier,
      description: description || actionType,
      payload: payload || {}
    });

    if (evaluatedTier >= 3) {
      return res.status(403).json({
        success: false,
        blocked: true,
        tier: 3,
        action,
        error: 'Hành động Tier 3 bị chặn tự động theo chính sách an toàn tài chính & hệ thống lõi.'
      });
    }

    if (evaluatedTier <= 1 && autoExecuteTier1) {
      const execRes = await AutonomyApprovalEngine.executeApprovedAction(action.actionId, req.user?.username || 'admin');
      return res.json(execRes);
    }

    res.json({ success: true, action });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/actions/:actionId/approve', async (req, res) => {
  try {
    const result = await AutonomyApprovalEngine.executeApprovedAction(req.params.actionId, req.user?.username || 'admin');
    if (result.blocked) {
      return res.status(403).json(result);
    }
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/actions/:actionId/cancel', async (req, res) => {
  try {
    const result = await AutonomyApprovalEngine.cancelAction(
      req.params.actionId,
      req.user?.username || 'admin',
      req.body?.reason || 'Cancelled via admin API'
    );
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/actions/:actionId/rollback', async (req, res) => {
  try {
    const result = await AutonomyApprovalEngine.rollbackAction(
      req.params.actionId,
      req.user?.username || 'admin',
      req.body?.reason || 'Rollback via admin API'
    );
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
