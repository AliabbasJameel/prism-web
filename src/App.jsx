import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import LeftSidebar from './components/layout/LeftSidebar';
import Topbar from './components/layout/Topbar';
import ChatArea from './components/chat/ChatArea';
import SuggestionChips from './components/chat/SuggestionChips';
import ChatInputBar from './components/chat/ChatInputBar';
import RightPanel from './components/layout/RightPanel';
import SlideViewer from './components/decks/SlideViewer';

export default function App() {
  const leftSidebarOpen = useAppStore(s => s.leftSidebarOpen);
  const rightPanelOpen = useAppStore(s => s.rightPanelOpen);
  const toggleLeftSidebar = useAppStore(s => s.toggleLeftSidebar);
  const toggleRightPanel = useAppStore(s => s.toggleRightPanel);
  const messages = useAppStore(s => s.messages);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        toggleLeftSidebar();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '.') {
        e.preventDefault();
        toggleRightPanel();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [toggleLeftSidebar, toggleRightPanel]);

  return (
    <div className="app-layout">
      <LeftSidebar />
      <main className="main">
        <Topbar />
        <ChatArea />
        {messages.length > 0 && <SuggestionChips variant="inline" />}
        <ChatInputBar />
      </main>
      {rightPanelOpen && <RightPanel />}
      <SlideViewer />
    </div>
  );
}
