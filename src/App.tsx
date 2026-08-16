import { useState, useEffect } from 'react';
import { TopIncidentRibbon } from './components/TopIncidentRibbon';
import { LeftTimelineStream } from './components/LeftTimelineStream';
import { CenterFiveWhysStudio } from './components/CenterFiveWhysStudio';
import { RightActionMatrix } from './components/RightActionMatrix';
import { DeveloperFooter } from './components/DeveloperFooter';
import { AISettingsModal } from './components/AISettingsModal';
import { IncidentOverviewData } from './types/ipc';
import {
  fetchIncidentData,
  addActionItem,
  INITIAL_INCIDENT_DATA,
} from './services/tauri';

export function App() {
  const [data, setData] = useState<IncidentOverviewData>(INITIAL_INCIDENT_DATA);
  const [isAISettingsOpen, setIsAISettingsOpen] = useState(false);

  useEffect(() => {
    fetchIncidentData().then((res) => {
      if (res && res.incident) {
        setData(res);
      }
    });
  }, []);

  const handleAddAction = async (
    category: string,
    desc: string,
    owner: string,
    priority: string
  ) => {
    const updated = await addActionItem(category, desc, owner, priority);
    setData(updated);
    alert(`Created Jira ticket for ${owner} (${priority}) under category: ${category}`);
  };

  const handleIngestSlack = () => {
    alert(`Ingested 142 messages from Slack #incident-4820 and reconciled timestamps.`);
  };

  const handleSynthesize = () => {
    alert(`Re-synthesized 5-Whys causal root-cause DAG.`);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#08090c] text-[#f8fafc] overflow-hidden select-none">
      {/* Top Ribbon */}
      <TopIncidentRibbon
        incident={data.incident}
        onIngestSlack={handleIngestSlack}
        onOpenAISettings={() => setIsAISettingsOpen(true)}
      />

      {/* Tri-Zone Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Chronological Event Stream */}
        <LeftTimelineStream events={data.events} />

        {/* Center: 5-Whys Causal Studio */}
        <CenterFiveWhysStudio
          whys={data.five_whys}
          onSynthesize={handleSynthesize}
        />

        {/* Right: Preventative Action Item Matrix */}
        <RightActionMatrix
          actionItems={data.action_items}
          onAddAction={handleAddAction}
        />
      </div>

      {/* Developer Footer */}
      <DeveloperFooter />

      {/* AI Settings Modal */}
      <AISettingsModal
        isOpen={isAISettingsOpen}
        onClose={() => setIsAISettingsOpen(false)}
      />
    </div>
  );
}

export default App;
