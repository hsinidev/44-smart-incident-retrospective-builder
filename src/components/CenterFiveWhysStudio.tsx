import React from 'react';
import { HelpCircle, Sparkles, ArrowDown, ShieldCheck } from 'lucide-react';
import { FiveWhyItem } from '../types/ipc';

interface CenterFiveWhysStudioProps {
  whys: FiveWhyItem[];
  onSynthesize: () => void;
}

export const CenterFiveWhysStudio: React.FC<CenterFiveWhysStudioProps> = ({
  whys,
  onSynthesize,
}) => {
  return (
    <div className="flex-1 bg-[#08090c] flex flex-col overflow-y-auto p-6 space-y-6">
      {/* 5-Whys Synthesis Banner */}
      <div className="bg-[#0f1218] border border-[#232d3e] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#06b6d4]">
            <Sparkles className="w-4 h-4" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-white">
              Blameless 5-Whys Root Cause Analysis
            </h3>
          </div>
          <span className="text-xs font-mono text-[#10b981] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Blameless Culture Verified</span>
          </span>
        </div>

        <p className="text-xs text-[#94a3b8] leading-relaxed">
          Tracing systemic architectural breakdowns from symptom to root cause without assigning individual blame.
        </p>

        <button
          onClick={onSynthesize}
          className="px-4 py-2.5 bg-[#0f1218] hover:bg-[#161c26] text-[#06b6d4] hover:text-white text-xs font-semibold rounded-xl border border-[#232d3e] flex items-center gap-2 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Re-synthesize Root Cause Tree</span>
        </button>
      </div>

      {/* 5-Whys Cascade Tree */}
      <div className="space-y-4">
        {whys.map((w, idx) => (
          <div key={w.level} className="space-y-2">
            <div className="bg-[#0f1218] border border-[#232d3e] rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-[#232d3e] text-[#f59e0b] font-bold">
                  Why #{w.level}
                </span>
                <span className="text-[#94a3b8] text-[11px] font-bold uppercase">Depth Tier {w.level}</span>
              </div>

              <div className="text-xs font-semibold text-white">
                {w.question}
              </div>

              <div className="p-3 bg-[#161c26] rounded-xl text-xs text-[#38bdf8] font-mono leading-relaxed border border-[#232d3e]">
                ➜ {w.answer}
              </div>
            </div>

            {idx < whys.length - 1 && (
              <div className="flex justify-center">
                <ArrowDown className="w-4 h-4 text-[#232d3e]" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
