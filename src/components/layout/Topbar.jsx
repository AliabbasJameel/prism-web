import { useAppStore } from '../../stores/appStore';
import { PanelRight, Upload, Settings, PanelLeft } from 'lucide-react';

export default function Topbar() {
  const toggleLeftSidebar = useAppStore(s => s.toggleLeftSidebar);
  const toggleRightPanel = useAppStore(s => s.toggleRightPanel);
  const rightPanelOpen = useAppStore(s => s.rightPanelOpen);

  return (
    <header className="topbar">
      <button className="icon-btn" onClick={toggleLeftSidebar} title="Toggle sidebar (Cmd+B)">
        <PanelLeft size={16} />
      </button>
      <div className="breadcrumb">
        <span className="parent">Agents</span>
        <span className="sep">›</span>
        <span className="current">Designer</span>
      </div>
      <div className="topbar-spacer" />
      <button
        className={`icon-btn${rightPanelOpen ? ' panel-open' : ''}`}
        onClick={toggleRightPanel}
        title="Toggle right panel (Cmd+.)"
      >
        <PanelRight size={16} />
      </button>
      <div className="topbar-actions">
        <button className="icon-btn" title="Share">
          <Upload size={16} />
        </button>
        <button className="icon-btn" title="Settings">
          <Settings size={16} />
        </button>
      </div>
    </header>
  );
}
