import React, { useState, useEffect } from 'react';
import {
  Activity,
  Brain,
  CheckCircle,
  Copy,
  Cpu,
  FlaskConical,
  MessageCircle,
  PhoneCall,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
  Zap
} from 'lucide-react';

export default function BrainCommandCenter({ authFetch }) {
  const [subTab, setSubTab] = useState('g11_revenue'); // 'g11_revenue' | 'g10_autonomy' | 'council_g9' | 'omnichannel'
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Data states
  const [conversion, setConversion] = useState(null);
  const [g8Evidence, setG8Evidence] = useState(null);
  const [abResult, setAbResult] = useState(null);
  const [founderPin, setFounderPin] = useState('');

  const [agentPlans, setAgentPlans] = useState([]);
  const [autonomyActions, setAutonomyActions] = useState([]);
  const [goalInput, setGoalInput] = useState('Tìm máy đếm tiền MODUL cho ngân hàng, thẩm định Hội đồng và soạn báo giá gửi duyệt');

  const [councilHistory, setCouncilHistory] = useState([]);
  const [g9Traces, setG9Traces] = useState([]);
  const [councilQuery, setCouncilQuery] = useState('Ngân hàng cần tư vấn máy đếm tiền kiểm giả cho 5 chi nhánh, xuất VAT và bảo hành chính hãng');
  const [g9Query, setG9Query] = useState('Tại sao chọn dòng máy đếm tiền MODUL 6688MD cho ngân hàng và còn thiếu dữ liệu gì?');

  const [omniConfig, setOmniConfig] = useState(null);
  const [omniForm, setOmniForm] = useState({
    zaloOaAppId: '',
    zaloOaId: '',
    zaloOaSecretKey: '',
    zaloOaAccessToken: '',
    hotlineNumber: '0982441446',
    hotlineSipWebhookUrl: ''
  });
  const [omniEvents, setOmniEvents] = useState([]);
  const [simChannel, setSimChannel] = useState('zalo_oa');
  const [simMessage, setSimMessage] = useState('Chào shop, bên mình muốn tư vấn máy đếm tiền kiểm giả cho ngân hàng tầm 10 triệu');
  const [simPhone, setSimPhone] = useState('0982441446');
  const [simResult, setSimResult] = useState(null);

  const [g12Status, setG12Status] = useState(null);
  const [g12Query, setG12Query] = useState('Khách ngân hàng hỏi mua 5 máy đếm tiền MODUL muốn chiết khấu 10%');
  const [g12Result, setG12Result] = useState(null);
  const [g13Status, setG13Status] = useState(null);
  const [g13CycleResult, setG13CycleResult] = useState(null);
  const [g14Status, setG14Status] = useState(null);
  const [g14SleepResult, setG14SleepResult] = useState(null);
  const [g14Query, setG14Query] = useState('Khách chê máy đếm tiền Xinda đắt hơn chỗ khác 1 triệu, làm sao chốt giữ giá?');
  const [g14Sys2Result, setG14Sys2Result] = useState(null);
  const [g15Status, setG15Status] = useState(null);
  const [g15Prompt, setG15Prompt] = useState('Kiểm tra giúp model máy và tình trạng trong ảnh');
  const [g15Result, setG15Result] = useState(null);
  const [seoStatus, setSeoStatus] = useState(null);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoCategory, setSeoCategory] = useState('Thiết Bị Kho Quỹ & Ngân Hàng');
  const [seoContent, setSeoContent] = useState('');
  const [g17G29Data, setG17G29Data] = useState(null);
  const [simDiscount, setSimDiscount] = useState(10);
  const [simResultG17, setSimResultG17] = useState(null);

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 5000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [convRes, evRes, plansRes, actRes, councilRes, g9Res, cfgRes, omniEvRes, g12Res, g13Res, g14Res, g15Res, seoRes, g17Res] = await Promise.all([
        authFetch('/api/omnichannel/conversion-stats').then((r) => r.json()).catch(() => null),
        authFetch('/api/g8/evidence?limit=10').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g10/agent/plans?limit=15').then((r) => r.json()).catch(() => null),
        authFetch('/api/autonomy/actions?limit=25').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/council/history?limit=15').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g9/traces?limit=15').then((r) => r.json()).catch(() => null),
        authFetch('/api/omnichannel/config').then((r) => r.json()).catch(() => null),
        authFetch('/api/omnichannel/events?limit=20').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g12/status').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g13/status').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g14/status').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g15/status').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/seo/status').then((r) => r.json()).catch(() => null),
        authFetch('/api/central-brain/g17-g29/insights').then((r) => r.json()).catch(() => null)
      ]);

      if (convRes?.success) setConversion(convRes);
      if (evRes?.success) setG8Evidence(evRes);
      if (plansRes?.success) setAgentPlans(plansRes.plans || []);
      if (actRes?.success) setAutonomyActions(actRes.actions || []);
      if (councilRes?.success) setCouncilHistory(councilRes.history || []);
      if (g9Res?.success) setG9Traces(g9Res.traces || []);
      if (g12Res?.success) setG12Status(g12Res);
      if (g13Res?.success) setG13Status(g13Res);
      if (g14Res?.success) setG14Status(g14Res);
      if (g15Res?.success) setG15Status(g15Res);
      if (seoRes?.success) setSeoStatus(seoRes);
      if (g17Res?.success) setG17G29Data(g17Res);
      if (cfgRes?.success && cfgRes.config) {
        setOmniConfig(cfgRes.config);
        setOmniForm({
          zaloOaAppId: cfgRes.config.zaloOaAppId || '',
          zaloOaId: cfgRes.config.zaloOaId || '',
          zaloOaSecretKey: cfgRes.config.zaloOaSecretKeyMasked || '',
          zaloOaAccessToken: cfgRes.config.zaloOaAccessTokenMasked || '',
          hotlineNumber: cfgRes.config.hotlineNumber || '0982441446',
          hotlineSipWebhookUrl: cfgRes.config.hotlineSipWebhookUrl || ''
        });
      }
      if (omniEvRes?.success) setOmniEvents(omniEvRes.events || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRunAbSandbox = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/g8/sandbox/ab-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId: `UI_PROP_${Date.now()}` })
      });
      const data = await res.json();
      if (data.success) {
        setAbResult(data);
        showToast(`Sandbox A/B hoàn tất: ${data.experiment?.metricsDelta?.candidatePassRatio} | Regression: ${data.regressionAudit?.legacySuitesPassed}/${data.regressionAudit?.legacySuitesTotal} PASS`);
        await loadAll();
      } else {
        showToast(data.error || 'Lỗi chạy Sandbox A/B', false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunEvidence = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/g8/evidence/run', { method: 'POST', body: '{}' });
      const data = await res.json();
      if (data.success) {
        showToast(`Đã ghi bằng chứng tiến hóa mới: BIS ${data.evidenceCycle?.assessment?.bisScore}`);
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFounderApprove = async () => {
    if (!founderPin.trim()) {
      showToast('Vui lòng nhập mã PIN Sáng Lập để phê duyệt G11.', false);
      return;
    }
    setLoading(true);
    try {
      const targetId = abResult?.experiment?.experimentId || g8Evidence?.evidenceHistory?.[0]?.evidenceId || 'G11_UPGRADE_RELEASE';
      const res = await authFetch('/api/g8/founder/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType: 'EVOLUTION_RELEASE',
          targetId,
          pin: founderPin.trim(),
          actorName: 'Anh Quang Nhựt Trí'
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Founder đã phê duyệt thành công bản nâng cấp ${targetId}!`);
        setFounderPin('');
      } else {
        showToast(data.error || 'Sai mã PIN Founder!', false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG10Agent = async () => {
    if (!goalInput.trim()) return;
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g10/agent/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: goalInput.trim(), requireHumanApproval: true, useLlm: true })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`G10 Agent ${data.planId}: ${data.status} (${data.progressPercent}%)`);
        await loadAll();
      } else {
        showToast(data.error || 'Không chạy được G10 Agent', false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResumeG10Plan = async (planId) => {
    setLoading(true);
    try {
      const res = await authFetch(`/api/central-brain/g10/agent/${planId}/approve-and-resume`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast(`Đã duyệt & hoàn thành kế hoạch ${planId} (${data.progressPercent}%)`);
        await loadAll();
      } else {
        showToast(data.error || 'Lỗi duyệt kế hoạch G10', false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAutonomyDecision = async (actionId, verb) => {
    setLoading(true);
    try {
      const res = await authFetch(`/api/autonomy/actions/${actionId}/${verb}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: `Operator action: ${verb}` })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Tác vụ ${actionId} -> ${data.action?.status || verb.toUpperCase()}`);
        await loadAll();
      } else {
        showToast(data.error || `Không thể ${verb} tác vụ`, false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConveneCouncil = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/council/convene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: councilQuery, topic: 'Thẩm định từ Trung Tâm Điều Hành', useLlmSynthesis: true })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Hội đồng ${data.councilId}: ${data.activeSpecialistsCount} chuyên gia (QA Verified: ${data.qaVerified ? 'OK' : 'Review'})`);
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG9Reflect = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g9/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: g9Query, useLlm: true })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`G9 Trace ${data.traceId}: độ tin cậy ${Math.round((data.confidenceScore || 0) * 100)}%`);
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOmniConfig = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/omnichannel/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(omniForm)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Đã lưu cấu hình Zalo OA & Hotline thành công!');
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateOmni = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/omnichannel/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: simChannel, message: simMessage, phone: simPhone, name: 'Khách Kiểm Thử' })
      });
      const data = await res.json();
      if (data.success) {
        setSimResult(data);
        showToast(`Đã xử lý thử kênh ${simChannel === 'zalo_oa' ? 'Zalo OA' : 'Hotline'} thành công!`);
        await loadAll();
      } else {
        showToast(data.error || 'Lỗi chạy thử omnichannel', false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG12Collaborate = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g12/collaborate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: g12Query, useLlm: true })
      });
      const data = await res.json();
      if (data.success) {
        setG12Result(data);
        showToast(`G12 Đàm phán 3 Agent (${data.selectedStrategy}) hoàn tất trong ${data.latencyMs}ms!`);
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG13Cycle = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g13/run-cycle', { method: 'POST', body: '{}' });
      const data = await res.json();
      if (data.success) {
        setG13CycleResult(data);
        showToast(`G13 CEO Cycle (${data.briefingId}) đã quét & đưa ${data.actionsQueued} đề xuất vào hàng đợi duyệt!`);
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG14Sleep = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g14/sleep-cycle', { method: 'POST', body: '{}' });
      const data = await res.json();
      if (data.success) {
        setG14SleepResult(data);
        showToast(`🌙 Chu kỳ Ngủ & Tỉa Synap G14 (${data.cycleId}) hoàn tất!`);
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG14Deliberate = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g14/deliberate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: g14Query, useLlm: true })
      });
      const data = await res.json();
      if (data.success) setG14Sys2Result(data);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadG15Vision = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const reader = new FileReader();
    reader.onload = async () => {
      setLoading(true);
      try {
        const res = await authFetch('/api/central-brain/g15/vision-inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dataUrl: String(reader.result || ''),
            fileName: file.name,
            userPrompt: g15Prompt
          })
        });
        const data = await res.json();
        setG15Result(data);
        if (data.success) {
          showToast(`👁️ G15 Vision (${data.usedRealVision ? 'Gemini AI' : 'Heuristic'}) đã phân tích xong ảnh ${file.name}`);
          await loadAll();
        } else {
          showToast(data.error || 'Lỗi đọc ảnh', false);
        }
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishSeoArticle = async (useAiDraft = true) => {
    if (!seoTitle.trim()) return showToast('Anh nhập tiêu đề chủ đề kiến thức trước ạ!', false);
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/seo/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: seoTitle.trim(),
          category: seoCategory,
          contentMarkdown: seoContent.trim(),
          useAiDraft
        })
      });
      const data = await res.json();
      if (data.success) {
        setSeoTitle('');
        setSeoContent('');
        showToast(`🌐 Đã xuất bản lên Google & Sitemap: ${data.article?.url}`);
        await loadAll();
      } else {
        showToast(data.error || 'Lỗi xuất bản bài SEO', false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunG17Simulate = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/central-brain/g17-g29/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitPrice: 10000000,
          costPrice: 7200000,
          quantity: 5,
          proposedDiscountPercent: Number(simDiscount) || 10,
          valueAddCostVnd: 300000
        })
      });
      const data = await res.json();
      if (data.success) setSimResultG17(data);
    } finally {
      setLoading(false);
    }
  };

  const liveTel = g8Evidence?.liveTelemetry || {};
  const funnel = conversion?.funnel || {};
  const revenue = conversion?.revenue || {};

  return (
    <div className="space-y-5 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#081736] border border-cyan-500/30 rounded-2xl p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-400/20 to-cyan-500/20 border border-amber-400/40 text-amber-300">
            <Zap size={22} />
          </div>
          <div>
            <h3 className="font-bold text-base sm:text-lg text-white">Trung Tâm Điều Hành G9–G11, Hội Đồng & Zalo/Hotline</h3>
            <p className="text-xs text-slate-400">Quản lý trực quan bằng 1 cú click: Doanh thu thực chiến · Duyệt Tác nhân G10 · Hội đồng & G9 · Kênh Zalo OA & Hotline</p>
          </div>
        </div>
        <button
          onClick={loadAll}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 text-xs font-bold transition"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Làm mới số liệu</span>
        </button>
      </div>

      {toast && (
        <div className={`px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium ${toast.ok ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200' : 'bg-rose-500/15 border-rose-400/40 text-rose-200'}`}>
          {toast.msg}
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'g11_revenue', label: '📊 Doanh Thu & G11 Tiến Hóa' },
          { id: 'g10_autonomy', label: `🤖 Duyệt G10 & Tự Hành Động (${autonomyActions.filter((a) => a.status === 'PENDING_CONFIRMATION').length})` },
          { id: 'council_g9', label: '🏛️ Hội Đồng & G9 Siêu Nhận Thức' },
          { id: 'omnichannel', label: '💬 Kênh Zalo OA & Hotline Thật' },
          { id: 'g12_g13', label: '🚀 G12–G13 Tự Trị & Chiến Lược' },
          { id: 'g14_g15', label: '🧬 G14 Sinh Học & G15 Mắt Thật' },
          { id: 'g17_g29', label: '💰 G17 Nhân Quả & G29 Lãi Ròng' },
          { id: 'seo_geo', label: `🌐 Google & AI Search (${seoStatus?.productsIndexed || 0} SP)` }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition ${
              subTab === t.id
                ? 'bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 border-transparent shadow-lg'
                : 'bg-[#081736] text-slate-300 border-slate-700/80 hover:border-cyan-400/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CONVERSION FUNNEL & G11 */}
      {subTab === 'g11_revenue' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: 'Lượt tư vấn sản phẩm', val: funnel.productConsulted || 0, sub: `Tổng chat: ${funnel.chatTurns || 0}` },
              { label: 'Khách để lại SĐT', val: funnel.phonesCaptured || 0, sub: `Tỷ lệ: ${conversion?.rates?.phoneCaptureRatePercent || 0}%` },
              { label: 'Báo giá đã lập', val: funnel.quotationsCreated || 0, sub: `${Number(revenue.quotedPipelineVnd || 0).toLocaleString('vi-VN')} ₫` },
              { label: 'Đơn / Báo giá đã chốt', val: funnel.quotationsConfirmed || 0, sub: `Tỷ lệ chốt: ${conversion?.rates?.quoteConversionRatePercent || 0}%` },
              { label: 'Doanh thu xác nhận', val: `${Number(revenue.confirmedRevenueVnd || 0).toLocaleString('vi-VN')} ₫`, sub: `Zalo: ${funnel.zaloMessages || 0} · Call: ${funnel.hotlineCallbacks || 0}` }
            ].map((card, i) => (
              <div key={i} className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4">
                <div className="text-[11px] text-slate-400 uppercase font-semibold">{card.label}</div>
                <div className="text-xl font-black text-cyan-300 mt-1">{card.val}</div>
                <div className="text-[11px] text-slate-400 mt-1">{card.sub}</div>
              </div>
            ))}
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-sm text-white">Bằng Chứng Tự Học & Thử Nghiệm G11 (100% Đo Từ DB Thật)</h4>
                <p className="text-xs text-slate-400">
                  Sản phẩm: {liveTel.productsCount || 0} · Ký ức: {liveTel.memoriesCount || 0} · Vector: {liveTel.vectorsCount || 0} · Knowledge Graph: {liveTel.kgEntitiesCount || 0} thực thể · Hội đồng: {liveTel.councilDeliberationsCount || 0}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={handleRunAbSandbox} disabled={loading} className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30 text-xs font-bold">
                  <FlaskConical size={14} />
                  <span>Chạy Sandbox A/B & Regression</span>
                </button>
                <button onClick={handleRunEvidence} disabled={loading} className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30 text-xs font-bold">
                  <Activity size={14} />
                  <span>Ghi Bằng Chứng Mới</span>
                </button>
              </div>
            </div>

            {abResult && (
              <div className="p-3 rounded-xl bg-slate-900/70 border border-amber-400/30 text-xs space-y-1">
                <div className="font-bold text-amber-300">
                  Kết quả Sandbox {abResult.experiment?.experimentId}: {abResult.experiment?.passed ? 'ĐẠT CHUẨN' : 'TỪ CHỐI'} | Delta: {abResult.experiment?.metricsDelta?.accuracyDelta}, Latency: {abResult.experiment?.metricsDelta?.p95LatencyDeltaMs} | Regression: {abResult.regressionAudit?.legacySuitesPassed}/{abResult.regressionAudit?.legacySuitesTotal} PASS
                </div>
                <div className="text-slate-300">{abResult.nextStep}</div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
              <input
                type="password"
                value={founderPin}
                onChange={(e) => setFounderPin(e.target.value)}
                placeholder="Nhập PIN Founder để duyệt nâng cấp G11..."
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white w-64"
              />
              <button onClick={handleFounderApprove} disabled={loading} className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold">
                <ShieldCheck size={14} />
                <span>Founder Phê Duyệt Nâng Cấp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: G10 AGENT & PERSISTENT AUTONOMY */}
      {subTab === 'g10_autonomy' && (
        <div className="space-y-4">
          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white">Giao Nhiệm Vụ Nhiều Bước Cho G10 Autonomous Agent</h4>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                placeholder="Nhập mục tiêu kinh doanh..."
              />
              <button onClick={handleRunG10Agent} disabled={loading} className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-bold">
                <Play size={14} />
                <span>Chạy G10 Agent</span>
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {agentPlans.map((p) => (
                <div key={p.planId} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-cyan-300 mr-2">{p.planId}</span>
                      <span className="text-xs text-white font-semibold">{p.goal}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        p.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-300' :
                        p.status === 'AWAITING_APPROVAL' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {p.status} · {p.progressPercent}%
                      </span>
                      {p.status === 'AWAITING_APPROVAL' && (
                        <button onClick={() => handleResumeG10Plan(p.planId)} className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold">
                          ✅ Duyệt & Chạy Tiếp
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(p.steps || []).map((s) => (
                      <span key={s.id} className={`px-2 py-0.5 rounded text-[10px] border ${
                        s.status === 'COMPLETED' ? 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10' :
                        s.status === 'AWAITING_APPROVAL' ? 'border-amber-400/50 text-amber-200 bg-amber-500/10' : 'border-slate-700 text-slate-400'
                      }`}>
                        {s.tool} ({s.status})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white">Hàng Đợi Phê Duyệt Tự Hành Động (SQLite Persistent Queue)</h4>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {autonomyActions.length === 0 && <div className="text-xs text-slate-400">Chưa có hành động nào trong hàng đợi.</div>}
              {autonomyActions.map((act) => (
                <div key={act.actionId} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">
                      <span className="text-amber-300 mr-2">[Tier {act.tier}]</span>
                      {act.actionType} — <span className="text-slate-400">{act.actionId}</span>
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">{act.description}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-800 text-cyan-300">{act.status}</span>
                    {act.status === 'PENDING_CONFIRMATION' && (
                      <>
                        <button onClick={() => handleAutonomyDecision(act.actionId, 'approve')} className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-bold flex items-center gap-1">
                          <CheckCircle size={12} /> Duyệt
                        </button>
                        <button onClick={() => handleAutonomyDecision(act.actionId, 'cancel')} className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-bold flex items-center gap-1">
                          <XCircle size={12} /> Hủy
                        </button>
                      </>
                    )}
                    {act.status === 'EXECUTED' && (
                      <button onClick={() => handleAutonomyDecision(act.actionId, 'rollback')} className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1">
                        <RotateCcw size={12} /> Rollback
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COUNCIL & G9 METACOGNITION */}
      {subTab === 'council_g9' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2"><Users size={16} className="text-cyan-400" /> Hội Đồng Chuyên Gia AI (Kiểm Chứng QA)</h4>
            <div className="flex gap-2">
              <input value={councilQuery} onChange={(e) => setCouncilQuery(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button onClick={handleConveneCouncil} disabled={loading} className="px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold">Triệu tập</button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {councilHistory.map((c) => (
                <div key={c.councilId} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span className="text-cyan-300">{c.councilId}</span>
                    <span className={c.qaVerified ? 'text-emerald-400' : 'text-amber-300'}>{c.qaVerified ? 'QA VERIFIED' : 'REVIEW'}</span>
                  </div>
                  <div className="text-slate-300">{c.queryText}</div>
                  <div className="text-slate-400 text-[11px]">{c.llmSynthesis}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2"><Brain size={16} className="text-amber-300" /> G9 Siêu Nhận Thức (Tự Soi Lỗi & Chiến Lược)</h4>
            <div className="flex gap-2">
              <input value={g9Query} onChange={(e) => setG9Query(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button onClick={handleRunG9Reflect} disabled={loading} className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold">Phản biện G9</button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {g9Traces.map((t) => (
                <div key={t.traceId} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span className="text-amber-300">{t.traceId}</span>
                    <span className="text-emerald-300">Tin cậy: {Math.round((t.confidenceScore || 0) * 100)}%</span>
                  </div>
                  <div className="text-white font-medium">{t.queryText}</div>
                  <div className="text-cyan-200 text-[11px]">Chiến lược: {t.selectedStrategy}</div>
                  <div className="text-slate-400 text-[11px]">Lý do: {t.reasoningWhy}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ZALO OA & HOTLINE */}
      {subTab === 'omnichannel' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2"><MessageCircle size={16} className="text-cyan-400" /> Cấu Hình Zalo OA & Tổng Đài Hotline</h4>
            {omniConfig?.webhookUrls && (
              <div className="p-3 rounded-xl bg-slate-900/80 border border-cyan-500/30 text-[11px] space-y-1.5">
                <div className="text-cyan-300 font-bold">Webhook URLs sẵn sàng để dán vào Zalo Developers / Tổng đài SIP:</div>
                <div className="flex items-center justify-between gap-2 text-slate-300">
                  <span className="truncate">Zalo OA: {omniConfig.webhookUrls.zaloWebhook}</span>
                  <button onClick={() => { navigator.clipboard?.writeText(omniConfig.webhookUrls.zaloWebhook); showToast('Đã copy Zalo Webhook URL'); }} className="text-cyan-400 hover:underline flex items-center gap-1"><Copy size={12} /> Copy</button>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-300">
                  <span className="truncate">Hotline SIP: {omniConfig.webhookUrls.hotlineWebhook}</span>
                  <button onClick={() => { navigator.clipboard?.writeText(omniConfig.webhookUrls.hotlineWebhook); showToast('Đã copy Hotline Webhook URL'); }} className="text-cyan-400 hover:underline flex items-center gap-1"><Copy size={12} /> Copy</button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Zalo App ID</label>
                <input value={omniForm.zaloOaAppId} onChange={(e) => setOmniForm({ ...omniForm, zaloOaAppId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Zalo OA ID</label>
                <input value={omniForm.zaloOaId} onChange={(e) => setOmniForm({ ...omniForm, zaloOaId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Zalo OA Secret Key</label>
                <input type="password" value={omniForm.zaloOaSecretKey} onChange={(e) => setOmniForm({ ...omniForm, zaloOaSecretKey: e.target.value })} placeholder="Dán Secret Key..." className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Zalo OA Access Token</label>
                <input type="password" value={omniForm.zaloOaAccessToken} onChange={(e) => setOmniForm({ ...omniForm, zaloOaAccessToken: e.target.value })} placeholder="Dán Access Token..." className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Số Hotline tiếp nhận</label>
                <input value={omniForm.hotlineNumber} onChange={(e) => setOmniForm({ ...omniForm, hotlineNumber: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">SIP / Callbot Webhook URL</label>
                <input value={omniForm.hotlineSipWebhookUrl} onChange={(e) => setOmniForm({ ...omniForm, hotlineSipWebhookUrl: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
            </div>
            <button onClick={handleSaveOmniConfig} disabled={loading} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2">
              <Save size={14} /> Lưu Cấu Hình Kênh Zalo OA & Hotline
            </button>
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2"><PhoneCall size={16} className="text-emerald-400" /> Test Thử Luồng Zalo OA / Cuộc Gọi Hotline</h4>
            <div className="flex gap-2 text-xs">
              <select value={simChannel} onChange={(e) => setSimChannel(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white">
                <option value="zalo_oa">Tin nhắn Zalo OA</option>
                <option value="hotline">Cuộc gọi Hotline</option>
              </select>
              {simChannel === 'hotline' && (
                <input value={simPhone} onChange={(e) => setSimPhone(e.target.value)} placeholder="SĐT khách..." className="w-36 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              )}
              <input value={simMessage} onChange={(e) => setSimMessage(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              <button onClick={handleSimulateOmni} disabled={loading} className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold">Gửi thử</button>
            </div>
            {simResult && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-100">
                <div className="font-bold mb-1">Phản hồi từ TRÍ AI ({simResult.conversationId}):</div>
                <div className="whitespace-pre-line">{simResult.replyText || simResult.aiVoiceScript}</div>
              </div>
            )}
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {omniEvents.map((ev) => (
                <div key={ev.id} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px]">
                  <div className="flex justify-between font-bold text-cyan-300">
                    <span>[{ev.channel}] {ev.external_user_id}</span>
                    <span className="text-slate-400">{ev.status}</span>
                  </div>
                  <div className="text-white mt-0.5">Khách: {ev.message_text}</div>
                  {ev.reply_text && <div className="text-slate-400 truncate">AI: {ev.reply_text}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: G12 MULTI-AGENT & G13 AUTONOMOUS OS */}
      {subTab === 'g12_g13' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2"><Sparkles size={16} className="text-amber-300" /> G12: Đàm Phán 3 Agent & Tối Ưu Chiến Lược UCB1</h4>
            <div className="flex gap-2">
              <input value={g12Query} onChange={(e) => setG12Query(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button onClick={handleRunG12Collaborate} disabled={loading} className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold">Chạy 3 Agent</button>
            </div>
            {g12Result && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs space-y-1.5">
                <div className="font-bold text-amber-300">Chiến lược chọn: {g12Result.selectedStrategy} (UCB: {g12Result.ucbScore})</div>
                {(g12Result.rounds || []).map((r, i) => (
                  <div key={i} className="text-slate-200"><strong className="text-cyan-300">{r.agent}:</strong> {r.proposal || r.critique || r.decision}</div>
                ))}
              </div>
            )}
            <div className="text-xs font-bold text-slate-300 pt-1">Bảng đấu Chiến lược Chốt Đơn Thực Tế (UCB1):</div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {(g12Status?.strategies || []).map((s) => (
                <div key={s.strategy_id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between text-[11px]">
                  <span className="font-bold text-cyan-300">{s.strategy_id}</span>
                  <span className="text-slate-300">Hiển thị: {s.impressions} · SĐT: {s.phone_captures} · Chốt: {s.conversions_confirmed} ({Number(s.revenue_vnd || 0).toLocaleString('vi-VN')} ₫)</span>
                </div>
              ))}
            </div>
            <div className="text-xs font-bold text-slate-300 pt-1">Khách Hàng Hợp Nhất Đa Kênh Web ↔ Zalo ↔ Hotline ({g12Status?.unifiedIdentitiesCount || 0}):</div>
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {(g12Status?.identities || []).map((id) => (
                <div key={id.identity_id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between text-[11px]">
                  <span className="text-white font-semibold">{id.customer_name} ({id.phone})</span>
                  <span className="text-emerald-300">[{(id.channels || []).join(', ')}]</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-white flex items-center gap-2"><Cpu size={16} className="text-emerald-400" /> G13: Hệ Điều Hành Tự Trị & ERP Outbox</h4>
              <button onClick={handleRunG13Cycle} disabled={loading} className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold">⚡ Chạy Chu Kỳ CEO G13</button>
            </div>
            {g13CycleResult && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs whitespace-pre-line text-emerald-100">
                {g13CycleResult.summaryMarkdown}
              </div>
            )}
            <div className="text-xs font-bold text-slate-300">Báo Cáo Điều Hành Gần Nhất ({(g13Status?.briefings || []).length}):</div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {(g13Status?.briefings || []).map((b) => (
                <div key={b.briefing_id} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px] whitespace-pre-line text-slate-300">
                  {b.summary_markdown}
                </div>
              ))}
            </div>
            <div className="text-xs font-bold text-slate-300">Hàng Đợi Đồng Bộ Kế Toán / ERP / Giao Vận (Signed HMAC Outbox):</div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {(g13Status?.outbox || []).length === 0 && <div className="text-[11px] text-slate-500">Chưa có sự kiện Outbox nào (tự sinh khi chốt báo giá).</div>}
              {(g13Status?.outbox || []).map((o) => (
                <div key={o.outbox_id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between text-[11px]">
                  <span className="text-cyan-300 font-bold">{o.event_type} ({o.outbox_id})</span>
                  <span className="text-amber-300">{o.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: G14 BIO-COGNITIVE & G15 MULTIMODAL VISION/VOICE */}
      {subTab === 'g14_g15' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-white flex items-center gap-2"><Brain size={16} className="text-fuchsia-400" /> G14: Bộ Não Sinh Học (Dopamine · Ngủ Đêm · Đa Nhánh)</h4>
              <button onClick={handleRunG14Sleep} disabled={loading} className="px-3.5 py-2 rounded-xl bg-fuchsia-500 text-slate-950 text-xs font-bold">🌙 Ngủ & Tỉa Synap Ngay</button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-emerald-500/30">
                <div className="text-[10px] text-slate-400">Dopamine (+)</div>
                <div className="text-base font-black text-emerald-300">+{g14Status?.summary?.dopamineTotal || 0}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-rose-500/30">
                <div className="text-[10px] text-slate-400">Pain Sửa Sai (-)</div>
                <div className="text-base font-black text-rose-300">-{g14Status?.summary?.painTotal || 0}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-cyan-500/30">
                <div className="text-[10px] text-slate-400">Gu Khách / Chu kỳ ngủ</div>
                <div className="text-base font-black text-cyan-300">{g14Status?.summary?.profilesCount || 0} / {g14Status?.summary?.sleepCyclesCount || 0}</div>
              </div>
            </div>

            <div className="flex gap-2">
              <input value={g14Query} onChange={(e) => setG14Query(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <button onClick={handleRunG14Deliberate} disabled={loading} className="px-3.5 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-bold">Tư Duy 3 Nhánh</button>
            </div>

            {g14Sys2Result && (
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs space-y-1">
                <div className="font-bold text-cyan-300">Mode: {g14Sys2Result.mode} · Chọn: {g14Sys2Result.selectedBranch?.angle}</div>
                {(g14Sys2Result.branches || []).map((b, i) => (
                  <div key={i} className="text-slate-300 text-[11px]">• [{b.id}] {b.angle} (Chốt: {b.conversionScore}, Rủi ro: {b.hallucinationRisk})</div>
                ))}
              </div>
            )}

            {g14SleepResult && (
              <div className="p-3 rounded-xl bg-fuchsia-500/10 border border-fuchsia-400/30 text-xs whitespace-pre-line text-fuchsia-100">
                {g14SleepResult.briefingMarkdown}
              </div>
            )}

            <div className="text-xs font-bold text-slate-300">Lịch sử Chu Kỳ Ngủ & Hồ Sơ Gu Khách ({(g14Status?.profiles || []).length}):</div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {(g14Status?.sleepCycles || []).slice(0, 3).map((c) => (
                <div key={c.cycle_id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] whitespace-pre-line text-slate-300">{c.briefing_markdown}</div>
              ))}
              {(g14Status?.profiles || []).slice(0, 5).map((p) => (
                <div key={p.profile_id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between text-[11px]">
                  <span className="text-white font-semibold">{p.customer_key}</span>
                  <span className="text-cyan-300">{p.style_preference} · {p.budget_sensitivity}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white flex items-center gap-2"><Zap size={16} className="text-cyan-300" /> G15: Mắt Thật (Gemini Vision) & Giọng Nói Đa Giác Quan</h4>
            <div className="flex flex-wrap gap-2 items-center">
              <input value={g15Prompt} onChange={(e) => setG15Prompt(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white" />
              <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-emerald-400 text-slate-950 text-xs font-bold hover:bg-emerald-300">
                📷 Tải Ảnh Máy/Lỗi Test
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleUploadG15Vision} className="hidden" />
              </label>
            </div>

            {g15Result && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs space-y-1">
                <div className="font-bold text-emerald-300">
                  {g15Result.usedRealVision ? '✅ Gemini Vision Live' : 'ℹ️ Heuristic Fallback'} · Model: {g15Result.detectedModel || 'Chưa rõ'} · Lỗi: {g15Result.hardwareErrorCode || 'Không'}
                </div>
                <div className="text-slate-100 whitespace-pre-line">{g15Result.replyText || g15Result.error}</div>
              </div>
            )}

            <div className="text-xs font-bold text-slate-300">Nhật ký Giác Quan G15 (Vision: {g15Status?.visionCount || 0} · Voice: {g15Status?.voiceCount || 0}):</div>
            <div className="space-y-1.5 max-h-52 overflow-y-auto">
              {(g15Status?.events || []).map((ev) => (
                <div key={ev.sensory_id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] flex justify-between gap-2">
                  <span className="text-cyan-300 font-bold">[{ev.modality}] {ev.detected_category} {ev.detected_model ? `(${ev.detected_model})` : ''}</span>
                  <span className="text-slate-400">Conf: {Math.round((ev.confidence_score || 0) * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: DYNAMIC SEO & AI SEARCH (GEO) */}
      {subTab === 'seo_geo' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white">🌐 Động Cơ Kéo Khách Google & AI Search Tự Động (0 Đồng)</h4>
            <p className="text-xs text-slate-300">
              Mỗi lần anh thêm sản phẩm mới vào kho hoặc xuất bản bài kiến thức dưới đây, hệ thống <strong>tự động cập nhật tức thì</strong> lên Sitemap Google, trang chi tiết sản phẩm và hồ sơ AI Search (`llms.txt`) mà không làm thay đổi giao diện Robot Chat.
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-cyan-500/30">
                <div className="text-[10px] text-slate-400">Sản phẩm lên Google</div>
                <div className="text-lg font-black text-cyan-300">{seoStatus?.productsIndexed || 0}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-amber-500/30">
                <div className="text-[10px] text-slate-400">Nhóm ngành hàng</div>
                <div className="text-lg font-black text-amber-300">{seoStatus?.categoriesCount || 0}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-emerald-500/30">
                <div className="text-[10px] text-slate-400">Bài kiến thức chuyên gia</div>
                <div className="text-lg font-black text-emerald-300">{seoStatus?.articlesCount || 0}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <a href="/bo-nao-tri-ai" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-fuchsia-400/50 text-fuchsia-300 hover:bg-slate-800">🧠 Trang Đàm Phán Bộ Não</a>
              <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 hover:bg-slate-800">📄 Mở sitemap.xml</a>
              <a href="/llms.txt" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 hover:bg-slate-800">🤖 Mở llms.txt (ChatGPT/Gemini)</a>
              <a href="/san-pham" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/40 text-emerald-300 hover:bg-slate-800">🛒 Trang Danh Mục Google</a>
              <a href="/kien-thuc" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-300 hover:bg-slate-800">📚 Thư Viện Kiến Thức</a>
            </div>
          </div>

          <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-sm text-white">✍️ Xuất Bản Kiến Thức Chuyên Gia Mới Lên Google</h4>
            <input
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Ví dụ: Bí quyết chọn máy đếm tiền cho tiệm vàng không sót tiền giả..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <input
              value={seoCategory}
              onChange={(e) => setSeoCategory(e.target.value)}
              placeholder="Nhóm chủ đề..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <textarea
              rows={3}
              value={seoContent}
              onChange={(e) => setSeoContent(e.target.value)}
              placeholder="Ghi vài ý kinh nghiệm của anh (hoặc để trống bấm AI Soạn & Xuất Bản để TRÍ AI tự viết chuẩn SEO rồi đăng lên web)..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <button onClick={() => handlePublishSeoArticle(true)} disabled={loading} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-bold text-xs">
              🚀 Soạn & Xuất Bản Lên Google + AI Search Ngay
            </button>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
              {(seoStatus?.articles || []).map((a) => (
                <a key={a.id} href={`/kien-thuc/${a.slug}`} target="_blank" rel="noreferrer" className="block p-2 rounded-lg bg-slate-900/70 border border-slate-800 text-[11px] text-cyan-300 hover:border-cyan-400">
                  📰 {a.title}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: G17 CAUSAL INTELLIGENCE & G29 FINANCIAL NET PROFIT */}
      {subTab === 'g17_g29' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-[#081736] border border-emerald-500/30 rounded-2xl p-4">
              <div className="text-[11px] text-slate-400">Lãi ròng đã chốt (Ước tính)</div>
              <div className="text-xl font-black text-emerald-300 mt-1">{Number(g17G29Data?.financialSummary?.estimatedConfirmedProfitVnd || 0).toLocaleString('vi-VN')} ₫</div>
              <div className="text-[11px] text-slate-400">Biên lãi TB: {g17G29Data?.financialSummary?.estimatedAvgMarginPercent || 0}% (Sàn ≥15%)</div>
            </div>
            <div className="bg-[#081736] border border-amber-500/30 rounded-2xl p-4">
              <div className="text-[11px] text-slate-400">Lãi tiềm năng từ Báo giá nháp</div>
              <div className="text-xl font-black text-amber-300 mt-1">{Number(g17G29Data?.financialSummary?.potentialDraftProfitVnd || 0).toLocaleString('vi-VN')} ₫</div>
              <div className="text-[11px] text-slate-400">Pipeline: {Number(g17G29Data?.financialSummary?.draftPipelineVnd || 0).toLocaleString('vi-VN')} ₫</div>
            </div>
            <div className="bg-[#081736] border border-cyan-500/30 rounded-2xl p-4">
              <div className="text-[11px] text-slate-400">Giá trị kho bán lẻ / Giá vốn</div>
              <div className="text-lg font-black text-cyan-300 mt-1">{Number(g17G29Data?.financialSummary?.totalInventoryRetailVnd || 0).toLocaleString('vi-VN')} ₫</div>
              <div className="text-[11px] text-slate-400">Đã nhập vốn: {g17G29Data?.financialSummary?.costConfiguredCount || 0}/{g17G29Data?.financialSummary?.productsCount || 0} SP</div>
            </div>
            <div className="bg-[#081736] border border-rose-500/30 rounded-2xl p-4">
              <div className="text-[11px] text-slate-400">Cảnh báo tồn kho thấp (≤3)</div>
              <div className="text-xl font-black text-rose-300 mt-1">{g17G29Data?.financialSummary?.lowStockCount || 0} mã</div>
              <div className="text-[11px] text-slate-400">Ẩn giá vốn 100% khỏi khách</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-2.5">
              <h4 className="font-bold text-sm text-white">🔍 G17: Phân Tích Nguyên Nhân Gốc Mất Doanh Thu (Từ DB Thật)</h4>
              {(g17G29Data?.causalFactors || []).length === 0 && (
                <div className="text-xs text-emerald-300">Chưa phát hiện điểm nghẽn nghiêm trọng nào!</div>
              )}
              {(g17G29Data?.causalFactors || []).map((cf) => (
                <div key={cf.causeId} className="p-3 rounded-xl bg-slate-900/75 border border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-amber-300">[{cf.severity}] {cf.cause}</div>
                  <div className="text-slate-300">{cf.causalMechanism}</div>
                  <div className="text-emerald-300 font-semibold">👉 Khuyến nghị: {cf.recommendedIntervention}</div>
                </div>
              ))}
            </div>

            <div className="bg-[#081736] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
              <h4 className="font-bold text-sm text-white">⚖️ G17 Counterfactual: Giả Lập Giảm Giá (%) vs Tặng Bảo Trì</h4>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-300">Thử mức khách xin giảm (%):</span>
                <input type="number" value={simDiscount} onChange={(e) => setSimDiscount(e.target.value)} className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-amber-300 font-bold" />
                <button onClick={handleRunG17Simulate} disabled={loading} className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs">Chạy Mô Phỏng</button>
              </div>
              {simResultG17 && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs space-y-1">
                  <div className="text-amber-300 font-bold">{simResultG17.recommendation}</div>
                  <div className="text-slate-300">Giảm tiền mặt: lãi {Number(simResultG17.scenarioDirectDiscount?.netProfitVnd || 0).toLocaleString('vi-VN')} ₫ ({simResultG17.scenarioDirectDiscount?.marginPercent}%)</div>
                  <div className="text-emerald-300">Giữ giá + Tặng bảo trì: lãi {Number(simResultG17.scenarioValueAddWarranty?.netProfitVnd || 0).toLocaleString('vi-VN')} ₫ ({simResultG17.scenarioValueAddWarranty?.marginPercent}%)</div>
                </div>
              )}
              <div className="text-xs font-bold text-slate-300 pt-1">Top Sản Phẩm Đã Nhập Giá Vốn & Giới Hạn Chiết Khấu An Toàn:</div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {(g17G29Data?.topMarginProducts || []).length === 0 && (
                  <div className="text-[11px] text-slate-400">Anh vào tab Kho Sản Phẩm bấm Sửa bất kỳ sản phẩm nào để nhập Giá vốn là bảng biên lãi hiện tại đây ngay!</div>
                )}
                {(g17G29Data?.topMarginProducts || []).map((pm) => (
                  <div key={pm.id} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between text-[11px]">
                    <span className="text-white font-semibold truncate max-w-[200px]">{pm.name}</span>
                    <span className="text-emerald-300">Lãi: {pm.marginVnd.toLocaleString('vi-VN')}đ ({pm.marginPercent}%) · Giảm tối đa: {pm.maxSafeDiscountPercent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
