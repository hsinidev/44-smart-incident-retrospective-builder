import React from 'react';
import { AlertOctagon, Clock, DollarSign, Download, Sliders, Sparkles, MessageSquare, CheckCircle2 } from 'lucide-react';
import { IncidentDetails } from '../types/ipc';

interface TopIncidentRibbonProps {
  incident: IncidentDetails;
  onIngestSlack: () => void;
  onOpenAISettings: () => void;
}

export const TopIncidentRibbon: React.FC<TopIncidentRibbonProps> = ({
  incident,
  onIngestSlack,
  onOpenAISettings,
}) => {
  return (
    <div className="h-[72px] bg-[#0f1218] border-b border-[#232d3e] px-6 flex items-center justify-between shrink-0">
      {/* Left: Branding & Incident Title */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#ef4444]/20 border border-[#ef4444]/50 flex items-center justify-center text-[#ef4444]">
          <AlertOctagon className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-white text-base tracking-tight">{incident.title}</h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/40 font-bold uppercase">
              {incident.severity} Outage
            </span>
          </div>
          <p className="text-xs text-[#94a3b8] font-mono">
            {incident.id} • IC: {incident.commander}
          </p>
        </div>
      </div>

      {/* Center: Incident Telemetry */}
      <div className="hidden lg:flex items-center gap-6 bg-[#08090c] px-4 py-2 rounded-lg border border-[#232d3e]">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#f59e0b]" />
          <span className="text-xs text-[#94a3b8]">TTD:</span>
          <span className="text-xs font-mono font-bold text-white">{incident.ttd_minutes}m</span>
        </div>
        <div className="w-[1px] h-4 bg-[#232d3e]" />
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
          <span className="text-xs text-[#94a3b8]">MTTR:</span>
          <span className="text-xs font-mono font-bold text-white">{incident.mttr_minutes}m</span>
        </div>
        <div className="w-[1px] h-4 bg-[#232d3e]" />
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-[#ef4444]" />
          <span className="text-xs text-[#94a3b8]">Est. Loss:</span>
          <span className="text-xs font-mono font-bold text-white">${incident.loss_estimate.toLocaleString()}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={onIngestSlack}
          className="flex items-center gap-2 px-3.5 py-2 bg-[#161c26] hover:bg-[#232d3e] text-[#f8fafc] text-xs font-semibold rounded-lg border border-[#232d3e] transition-all cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#06b6d4]" />
          <span>Ingest War Room</span>
        </button>

        <button
          onClick={() => alert('Exported Blameless Postmortem to PDF and Notion / Confluence Markdown.')}
          className="flex items-center gap-2 px-3.5 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold rounded-lg shadow-lg shadow-red-950/30 transition-all cursor-pointer active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>Export Postmortem</span>
        </button>

        <button
          onClick={onOpenAISettings}
          className="p-2 bg-[#161c26] hover:bg-[#232d3e] text-[#94a3b8] hover:text-white rounded-lg border border-[#232d3e] transition-all cursor-pointer"
          title="AI Model Settings"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
