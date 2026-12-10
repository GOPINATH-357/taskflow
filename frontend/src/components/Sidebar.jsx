import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext.jsx';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { avatarColor, initials, projectKey } from '../utils';
import {
  IconBell, IconChart, IconChevron, IconDown, IconHome, IconLayers, IconLogout, IconPlus, IconSettings,
} from './Icons.jsx';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { workspaces, current, setCurrentId, projects } = useWorkspace();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [wsOpen, setWsOpen] = useState(false);
  const [expanded, setExpanded] = useState({});
  const wsRef = useRef(null);

  useEffect(() => {
    const load = () => api.get('/notifications/unread-count').then((r) => setUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [location.pathname]);

  useEffect(() => {
    const close = (e) => wsRef.current && !wsRef.current.contains(e.target) && setWsOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  // Auto-expand the project that is open
  useEffect(() => {
    const m = location.pathname.match(/^\/projects\/(\d+)/);
    if (m) setExpanded((e) => ({ ...e, [m[1]]: true }));
  }, [location.pathname]);

  const canManage = current && current.myRole !== 'MEMBER';

  return (
    <aside className="sidebar">
      <div className="ws-switch" ref={wsRef}>
        <button className="ws-btn" onClick={() => setWsOpen(!wsOpen)}>
          <span className="ws-logo">{current ? initials(current.name) || 'W' : 'T'}</span>
          <span className="ws-name">{current?.name || 'TaskFlow'}</span>
          <IconDown size={14} />
        </button>
        {wsOpen && (
          <div className="dd-menu ws-menu">
            <div className="dd-label">{user.email}</div>
            {workspaces.map((w) => (
              <button key={w.id} className={`dd-item ${w.id === current?.id ? 'active' : ''}`}
                      onClick={() => { setCurrentId(w.id); setWsOpen(false); navigate(`/workspaces/${w.id}`); }}>
                <span className="ws-logo sm">{initials(w.name)}</span><span>{w.name}</span>
                {w.id === current?.id && <span className="dd-check">✓</span>}
              </button>
            ))}
            <div className="dd-sep" />
            <button className="dd-item" onClick={() => { setWsOpen(false); navigate('/'); }}>
              <IconPlus size={14} /><span>Create or view workspaces</span>
            </button>
            <button className="dd-item danger" onClick={() => { logout(); navigate('/login'); }}>
              <IconLogout size={14} /><span>Sign out</span>
            </button>
          </div>
        )}
      </div>

      <nav className="side-nav">
        <NavLink to="/" end className="side-link"><IconHome /><span>Home</span></NavLink>
        <NavLink to="/notifications" className="side-link">
          <IconBell /><span>Inbox</span>{unread > 0 && <span className="side-badge">{unread}</span>}
        </NavLink>
        {current && (
          <NavLink to={`/workspaces/${current.id}`} className="side-link"><IconSettings /><span>Workspace settings</span></NavLink>
        )}
      </nav>

      <div className="side-section">
        <div className="side-title">
          <span>Projects</span>
          {canManage && (
            <button className="icon-btn xs" title="New project" onClick={() => navigate(`/workspaces/${current.id}?new=1`)}>
              <IconPlus size={14} />
            </button>
          )}
        </div>
        {projects.map((p) => (
          <div key={p.id}>
            <button className="side-project" onClick={() => setExpanded({ ...expanded, [p.id]: !expanded[p.id] })}>
              <span className="proj-key">{projectKey(p.name)}</span>
              <span className="ellipsis">{p.name}</span>
              <IconChevron size={12} open={expanded[p.id]} />
            </button>
            {expanded[p.id] && (
              <div className="side-sub">
                <NavLink to={`/projects/${p.id}`} end className="side-link sub"><IconLayers size={14} /><span>Work items</span></NavLink>
                {p.myRole !== 'MEMBER' && (
                  <NavLink to={`/projects/${p.id}/dashboard`} className="side-link sub"><IconChart size={14} /><span>Dashboard</span></NavLink>
                )}
              </div>
            )}
          </div>
        ))}
        {current && projects.length === 0 && <p className="side-empty">No projects yet</p>}
        {!current && <p className="side-empty">Create a workspace to get started</p>}
      </div>

      <div className="side-user">
        <span className="avatar" style={{ width: 26, height: 26, fontSize: 11, background: avatarColor(user.id) }}>{initials(user.name)}</span>
        <div className="side-user-text">
          <strong className="ellipsis">{user.name}</strong>
          <span className="ellipsis">{user.email}</span>
        </div>
        <button className="icon-btn xs" title="Sign out" onClick={() => { logout(); navigate('/login'); }}><IconLogout size={15} /></button>
      </div>
    </aside>
  );
}
