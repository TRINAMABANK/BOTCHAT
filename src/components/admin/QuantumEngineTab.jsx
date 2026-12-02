import React, { useState, useEffect } from 'react';
import { adminAuthFetch as fetch } from '../../utils/adminAuthFetch';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Search,
  Sliders,
  CheckCircle,
  AlertTriangle,
  RotateCw,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';

export const QuantumEngineTab = ({ orgId = 'org_default' }) => {
  const [loading, setLoading] = useState(false);
  const [quantumData, setQuantumData] = useState(null);
  const [toggleLoading, setToggleLoading] = useState(false);

  const fetchQuantumStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/central-brain/quantum/status?orgId=${orgId}`);
      const data = await res.json();
      if (data.success) {
        setQuantumData(data.data);
      }
    } catch (err) {
      console.error('Error fetching quantum status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async () => {
    setToggleLoading(true);
    try {
      const newState = !quantumData?.isEnabled;
      const res = await fetch('/api/central-brain/quantum/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: newState })
      });
      const data = await res.json();
      if (data.success) {
        fetchQuantumStatus();
      }
    } catch (err) {
      console.error('Error toggling quantum engine:', err);
    } finally {
      setToggleLoading(false);
    }
  };

  useEffect(() => {
    fetchQuantumStatus();
  }, [orgId]);

  const capabilities = [
    {
      code: 'Q1',
      name: 'MULTI-HYPOTHESIS ENGINE',
      description: 'Phân tích đa giả thuyết độc lập (H1, H2...), bóc tách giả định ngầm, đối chiếu luận cứ Pro/Con.',
      icon: Layers,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      code: 'Q2',
      name: 'DEEP REASONING ENGINE',
      description: 'Mô hình hóa chuỗi nhân quả Causal DAG, tách biệt Fact vs Inference vs Assumption, phát hiện bước nhảy logic.',
      icon: Zap,
      color: 'from-indigo-500 to-purple-500'
    },
    {
      code: 'Q3',
      name: 'ADVERSARIAL REVIEW ENGINE',
      description: 'Phản biện độc lập (Red Team), rà soát 8 loại ngụy biện, kiểm tra tình huống ngoại lệ và đánh giá rủi ro.',
      icon: AlertTriangle,
      color: 'from-amber-500 to-orange-500'
    },
    {
      code: 'Q4',
      name: 'EVIDENCE VERIFICATION ENGINE',
      description: 'Đối chiếu Ground-truth thực tế, gắn nhãn NEED_MORE_EVIDENCE, chống tuyệt đối việc bịa đặt số liệu.',
      icon: ShieldCheck,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      code: 'Q5',
      name: 'DECISION OPTIMIZATION ENGINE',
      description: 'Ma trận tối ưu hóa đa tiêu chí (Cost, Benefit, Risk, Feasibility), xếp hạng phương án có giải trình.',
      icon: Sliders,
      color: 'from-pink-500 to-rose-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Control */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-bold text-white tracking-wide">TRÍ AI QUANTUM ENGINE V1</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                quantumData?.isEnabled 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}>
                {quantumData?.isEnabled ? 'ĐANG KÍCH HOẠT (ACTIVE)' : 'TẠM TẮT (STANDBY)'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Mô-đun tăng cường 5 năng lực tư duy (Q1–Q5) cho Central Brain 6 tầng. Smart calling thông minh, khống chế tối đa 2 vòng lặp và timeout 4.5s.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchQuantumStatus}
            disabled={loading}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold transition-all"
            title="Làm mới dữ liệu"
          >
            <RotateCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleToggle}
            disabled={toggleLoading}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
              quantumData?.isEnabled
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
            }`}
          >
            {quantumData?.isEnabled ? 'Tạm Dừng Quantum' : 'Kích Hoạt Quantum'}
          </button>
        </div>
      </div>

      {/* 4 Telemetry Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Tổng Lượt Phân Tích</span>
          <div className="text-2xl font-black text-white mt-1">
            {quantumData?.telemetry?.totalCalls || 0} <span className="text-xs text-slate-500 font-normal">lượt</span>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Độ Trễ Trung Bình</span>
          <div className="text-2xl font-black text-cyan-400 mt-1">
            {quantumData?.telemetry?.avgLatencyMs || 0} <span className="text-xs text-slate-500 font-normal">ms</span>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Chi Phí Ước Tính</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            ${quantumData?.telemetry?.totalCostUsd || '0.0000'}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
          <span className="text-xs text-slate-400 font-medium">Tỷ Lệ Kiểm Chứng Chuẩn</span>
          <div className="text-2xl font-black text-indigo-400 mt-1">
            {quantumData?.telemetry?.verifiedRatio || 100}%
          </div>
        </div>
      </div>

      {/* 5 Core Capabilities Status Cards */}
      <div>
        <h4 className="text-sm font-bold text-white mb-3 flex items-center space-x-2">
          <Layers size={16} className="text-indigo-400" />
          <span>5 NĂNG LỰC TƯ DUY QUANTUM ENGINE V1</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map(cap => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.code}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-mono">
                      {cap.code}
                    </span>
                    <span className="flex items-center space-x-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle size={12} />
                      <span>SẴN SÀNG</span>
                    </span>
                  </div>
                  <h5 className="text-sm font-bold text-white tracking-wide">{cap.name}</h5>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{cap.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Analysis History Ledger */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
        <h4 className="text-sm font-bold text-white mb-3 flex items-center space-x-2">
          <Clock size={16} className="text-cyan-400" />
          <span>NHẬT KÝ PHÂN TÍCH TƯ DUY GẦN NHẤT</span>
        </h4>

        {(!quantumData?.recentLogs || quantumData.recentLogs.length === 0) ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Chưa có yêu cầu phân tích tư duy chuyên sâu nào được ghi nhận. Khi người dùng đặt câu hỏi so sánh hoặc phân tích phức tạp, hệ thống sẽ tự động ghi nhận tại đây.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Thời gian</th>
                  <th className="py-3 px-4">Câu hỏi gốc</th>
                  <th className="py-3 px-4">Lý do kích hoạt</th>
                  <th className="py-3 px-4">Năng lực gọi</th>
                  <th className="py-3 px-4">Trạng thái kiểm chứng</th>
                  <th className="py-3 px-4">Độ trễ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {quantumData.recentLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleTimeString('vi-VN')}
                    </td>
                    <td className="py-3 px-4 font-medium text-white max-w-xs truncate" title={log.raw_query}>
                      {log.raw_query}
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {log.trigger_reason}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(log.capabilitiesCalled || []).map(c => (
                          <span key={c} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-indigo-500/20 text-indigo-300">
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        log.verification_status === 'VERIFIED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {log.verification_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-cyan-400">
                      {log.execution_time_ms} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
