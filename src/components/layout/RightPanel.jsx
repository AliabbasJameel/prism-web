import { useRef, useCallback, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import SummaryTab from './SummaryTab';
import DecksList from '../decks/DecksList';
import SettingsPanel from '../settings/SettingsPanel';

export default function RightPanel() {
  const width = useAppStore(s => s.rightPanelWidth);
  const setWidth = useAppStore(s => s.setRightPanelWidth);
  const activeTab = useAppStore(s => s.activeTab);
  const setActiveTab = useAppStore(s => s.setActiveTab);
  const toggleRightPanel = useAppStore(s => s.toggleRightPanel);
  const panelRef = useRef(null);
  const resizing = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const onMouseDown = useCallback((e) => {
    resizing.current = true;
    startX.current = e.clientX;
    startWidth.current = panelRef.current?.offsetWidth || width;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    e.preventDefault();
  }, [width]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!resizing.current) return;
      const delta = startX.current - e.clientX;
      setWidth(startWidth.current + delta);
    };
    const onMouseUp = () => {
      if (!resizing.current) return;
      resizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [setWidth]);

  const tabs = ['summary', 'decks', 'settings'];
  const tabLabels = { summary: 'Summary', decks: 'Decks', settings: 'Settings' };

  return (
    <aside className="right-panel" ref={panelRef} style={{ width: `${width}px` }}>
      <div className="resize-handle" onMouseDown={onMouseDown} />
      <div className="right-panel-header">
        <span className="panel-title">Designer</span>
        <button className="close-panel" onClick={toggleRightPanel}>&times;</button>
      </div>
      <div className="right-tab-bar">
        {tabs.map(tab => (
          <button
            key={tab}
            className={`right-tab${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tabLabels[tab]}
          </button>
        ))}
      </div>
      <div className="right-panel-content">
        <div className={`tab-panel${activeTab === 'summary' ? ' active' : ''}`}>
          <SummaryTab />
        </div>
        <div className={`tab-panel${activeTab === 'decks' ? ' active' : ''}`}>
          <DecksList />
        </div>
        <div className={`tab-panel${activeTab === 'settings' ? ' active' : ''}`}>
          <SettingsPanel />
        </div>
      </div>
    </aside>
  );
}
