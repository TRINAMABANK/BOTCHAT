import React, { useState } from 'react';
import {
  Brain,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Target,
  ChevronDown,
  ChevronUp,
  Layers,
  Search
} from 'lucide-react';
import { parseQuantumContent } from '../../server/services/quantum/quantumParser.js';

export { parseQuantumContent };

export const QuantumThoughtCard = ({ text }) => {
  const parsed = parseQuantumContent(text);
  const [expandedBlock, setExpandedBlock] = useState('all'); // 'all', none, or specific id

  if (!parsed || parsed.blocks.length === 0) return null;

  const toggleBlock = (id) => {
    setExpandedBlock(prev => (prev === id ? null : id));
  };

  return (
    <div className="mt-2 mb-2 space-y-3">
      {/* Quantum Header Badge */}
      <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-950/60 via-slate-900/90 to-cyan-950/60 border border-purple-500/40 shadow-inner">
        <div className="flex items-center space-x-2">
          <div className="w-5 h-5 rounded-lg bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300 animate-pulse">
            <Sparkles size={12} />
          </div>
          <span className="text-xs font-bold bg-gradient-to-r from-purple-300 via-cyan-200 to-emerald-300 bg-clip-text text-transparent">
            TRÍ AI QUANTUM ENGINE V1
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300 border border-slate-700">
            Cấp độ 4 – Suy Luận & Tham Mưu
          </span>
        </div>

        <button
          onClick={() => setExpandedBlock(prev => (prev === 'all' ? null : 'all'))}
          className="text-[11px] text-purple-300 hover:text-purple-200 transition-colors flex items-center space-x-1"
        >
          <span>{expandedBlock === 'all' ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}</span>
          {expandedBlock === 'all' ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* Render each Q Block */}
      <div className="space-y-2">
        {parsed.blocks.map(block => {
          const Icon = block.icon;
          const isExpanded = expandedBlock === 'all' || expandedBlock === block.id;

          return (
            <div
              key={block.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${block.borderClass} ${block.bgClass}`}
            >
              {/* Block Header Button */}
              <button
                type="button"
                onClick={() => toggleBlock(block.id)}
                className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <div className={`p-1 rounded-md border ${block.badgeClass}`}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-semibold ${block.textClass}`}>
                        {block.name}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded border uppercase font-medium ${block.badgeClass}`}>
                        {block.badge}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {block.subtitle}
                    </div>
                  </div>
                </div>

                <div className="text-slate-400 pl-2">
                  {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </div>
              </button>

              {/* Collapsible Content */}
              {isExpanded && (
                <div className="px-3.5 py-2.5 border-t border-slate-800/60 bg-slate-900/50 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                  {block.content}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Remainder Standard Text if any */}
      {parsed.standardText && (
        <div className="mt-2 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
          {parsed.standardText}
        </div>
      )}
    </div>
  );
};

export default QuantumThoughtCard;
