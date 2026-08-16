import React, { useState } from 'react';
import { CheckSquare, Plus, ExternalLink, ShieldCheck, Tag } from 'lucide-react';
import { ActionItem } from '../types/ipc';

interface RightActionMatrixProps {
  actionItems: ActionItem[];
  onAddAction: (category: string, desc: string, owner: string, priority: string) => void;
}

export const RightActionMatrix: React.FC<RightActionMatrixProps> = ({
  actionItems,
  onAddAction,
}) => {
  const [desc, setDesc] = useState('');
  const [owner, setOwner] = useState('');
  const [priority, setPriority] = useState('P1');
  const [category, setCategory] = useState('prevention');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim() || !owner.trim()) return;
    onAddAction(category, desc, owner, priority);
    setDesc('');
    setOwner('');
  };

  return (
    <div className="w-[420px] bg-[#0f1218] border-l border-[#232d3e] flex flex-col shrink-0 overflow-y-auto p-5 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#06b6d4]">
          <CheckSquare className="w-4 h-4" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Preventative Action Matrix</h3>
        </div>
        <span className="text-xs font-mono text-[#10b981]">{actionItems.length} Items</span>
      </div>

      {/* Action Items List */}
      <div className="space-y-3">
        {actionItems.map((item) => (
          <div
            key={item.id}
            className="p-3.5 bg-[#161c26] border border-[#232d3e] rounded-xl space-y-2 text-xs"
          >
            <div className="flex items-center justify-between font-mono text-[11px]">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    item.priority === 'P0'
                      ? 'bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/40'
                      : 'bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/40'
                  }`}
                >
                  {item.priority}
                </span>
                <span className="text-[#06b6d4] font-bold">{item.jira_key}</span>
              </div>

              <span
                className={`text-[10px] uppercase font-bold ${
                  item.status === 'completed' ? 'text-[#10b981]' : 'text-[#94a3b8]'
                }`}
              >
                {item.status}
              </span>
            </div>

            <p className="text-[#f8fafc] leading-relaxed">{item.description}</p>

            <div className="flex items-center justify-between pt-1 border-t border-[#232d3e] text-[11px] text-[#94a3b8]">
              <span>Owner: {item.owner}</span>
              <span className="capitalize text-[#8b5cf6]">{item.category}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Action Item Form */}
      <form onSubmit={handleCreate} className="p-4 bg-[#08090c] border border-[#232d3e] rounded-xl space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-white">➕ New Preventative Action</h4>

        <input
          type="text"
          placeholder="Action item description..."
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full bg-[#161c26] border border-[#232d3e] rounded-lg px-3 py-2 text-xs text-white placeholder-[#94a3b8]/50 focus:outline-none focus:border-[#06b6d4]"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Owner (e.g. Sarah Lin)"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            className="bg-[#161c26] border border-[#232d3e] rounded-lg px-3 py-2 text-xs text-white placeholder-[#94a3b8]/50 focus:outline-none focus:border-[#06b6d4]"
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="bg-[#161c26] border border-[#232d3e] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#06b6d4]"
          >
            <option value="P0">P0 (Blocker)</option>
            <option value="P1">P1 (Critical)</option>
            <option value="P2">P2 (Normal)</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-[#08090c] text-xs font-bold rounded-lg transition-all cursor-pointer"
        >
          Create Jira Ticket & Link Action
        </button>
      </form>
    </div>
  );
};
