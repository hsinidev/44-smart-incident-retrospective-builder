import React from 'react';
import { Clock, MessageSquare, AlertCircle, GitCommit, ShieldAlert, Star } from 'lucide-react';
import { TimelineEvent } from '../types/ipc';

interface LeftTimelineStreamProps {
  events: TimelineEvent[];
}

export const LeftTimelineStream: React.FC<LeftTimelineStreamProps> = ({ events }) => {
  return (
    <div className="w-[450px] bg-[#0f1218] border-r border-[#232d3e] flex flex-col shrink-0">
      {/* Header */}
      <div className="p-4 border-b border-[#232d3e] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#f59e0b]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">Chronological Incident Timeline</h2>
        </div>
        <span className="text-xs font-mono text-[#94a3b8]">{events.length} Events</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {events.map((e, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-xl border transition-all ${
              e.is_milestone
                ? 'bg-[#161c26] border-[#f59e0b]/50 shadow-md shadow-amber-950/20'
                : 'bg-[#08090c] border-[#232d3e]'
            }`}
          >
            <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
              <div className="flex items-center gap-1.5">
                {e.source === 'slack' && <MessageSquare className="w-3.5 h-3.5 text-[#06b6d4]" />}
                {e.source === 'pagerduty' && <ShieldAlert className="w-3.5 h-3.5 text-[#ef4444]" />}
                {e.source === 'github' && <GitCommit className="w-3.5 h-3.5 text-[#8b5cf6]" />}
                <span className="font-bold text-white">{e.author}</span>
              </div>

              <div className="flex items-center gap-1">
                {e.is_milestone && <Star className="w-3 h-3 text-[#f59e0b] fill-[#f59e0b]" />}
                <span className="text-[#94a3b8]">{e.timestamp}</span>
              </div>
            </div>

            <p className="text-xs text-[#f8fafc] leading-relaxed">{e.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
