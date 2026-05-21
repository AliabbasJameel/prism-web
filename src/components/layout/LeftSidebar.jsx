import { useAppStore } from '../../stores/appStore';
import {
  Home, Target, CheckSquare, FolderKanban,
  BookOpen, Brain, Monitor, Calendar, Mic,
  Workflow, Users, MessageSquare, Activity, BarChart3
} from 'lucide-react';

export default function LeftSidebar() {
  const open = useAppStore(s => s.leftSidebarOpen);

  return (
    <aside className={`sidebar${open ? '' : ' collapsed'}`}>
      <div className="sidebar-header">
        <div className="avatar">AH</div>
        <span className="workspace-name">ahsun.iqbal's Workspace</span>
        <span className="member-badge">Member</span>
      </div>

      <nav className="sidebar-nav">
        <a className="nav-item" href="#"><Home size={15} /> Home</a>

        <div className="nav-section-label">Main</div>
        <a className="nav-item" href="#"><Target size={15} /> Goals</a>
        <a className="nav-item" href="#"><CheckSquare size={15} /> Tasks <span className="badge">4</span></a>
        <a className="nav-item" href="#"><FolderKanban size={15} /> Projects</a>

        <div className="nav-section-label">Knowledge</div>
        <a className="nav-item" href="#"><BookOpen size={15} /> Knowledge Base</a>
        <a className="nav-item" href="#"><Brain size={15} /> Brain</a>

        <div className="nav-section-label">Personal Cockpit</div>
        <a className="nav-item" href="#"><Monitor size={15} /> Email</a>
        <a className="nav-item" href="#"><Calendar size={15} /> Calendar</a>
        <a className="nav-item" href="#"><Mic size={15} /> Transcripts</a>

        <div className="nav-section-label">Agents</div>
        <a className="nav-item active" href="#"><Workflow size={15} /> Workbench</a>
        <a className="nav-item" href="#"><Users size={15} /> Agents <span className="badge">3</span></a>
        <a className="nav-item" href="#"><MessageSquare size={15} /> Agent Inbox</a>
        <a className="nav-item" href="#"><Activity size={15} /> Activity</a>
        <a className="nav-item" href="#"><BarChart3 size={15} /> Analytics</a>
      </nav>

      <div className="sidebar-footer">
        <div className="user-avatar">AJ</div>
        <div className="user-info">
          <div className="user-name">ali.jameel</div>
          <div className="user-tier">
            alijar <span className="tier-badge">FREE</span> 377/50.0K
          </div>
        </div>
      </div>
    </aside>
  );
}
