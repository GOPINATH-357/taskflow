import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { projectKey } from '../utils';
import { TaskFlowMark } from './AuthLayout.jsx';
import { IconBell, IconChart, IconChevron, IconHome, IconLayers, IconPlus, IconSettings } from './Icons.jsx';

/** Left navigation: Home, Inbox, workspace settings and the projects of the current workspace. */
export default function Sidebar({ open, unread, onNavigate }) {
  const { current, projects, openCreateWorkspace, openCreateProject } = useWorkspace();
  const location = useLocation();
  const [expanded, setExpanded] = useState({});

  // Auto-expand the project that is open
  useEffect(() => {
    const m = location.pathname.match(/^\/projects\/(\d+)/);
    if (m) setExpanded((e) => ({ ...e, [m[1]]: true }));
  }, [location.pathname]);

  const canManage = current && current.myRole !== 'MEMBER';

  return (
    <aside className={`sidebar ${open ? 'open' : 'closed'}`} aria-label="Sidebar" aria-hidden={!open}
           onClick={(e) => e.target.closest('a') && onNavigate?.()}>
      <nav className="side-nav">
        <NavLink to="/" end className="side-link"><IconHome /><span>Home</span></NavLink>
        <NavLink to="/notifications" className="side-link">
          <IconBell /><span>Inbox</span>{unread > 0 && <span className="side-badge">{unread}</span>}
        </NavLink>
        {current && (
          <NavLink to={`/workspaces/${current.id}`} className="side-link"><IconSettings /><span>Workspace settings</span></NavLink>
        )}
        <button className="side-link as-btn" onClick={() => { openCreateWorkspace(); onNavigate?.(); }}>
          <IconPlus /><span>Create workspace</span>
        </button>
      </nav>

      <div className="side-section">
        <div className="side-title">
          <span className="ellipsis">Projects{current ? ` · ${current.name}` : ''}</span>
          {canManage && (
            <button className="side-icon-btn" title={`New project in ${current.name}`} onClick={openCreateProject}>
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
        {canManage && (
          <button className="side-link as-btn sub-add" onClick={openCreateProject}>
            <IconPlus size={14} /><span>New project</span>
          </button>
        )}
        {current && !canManage && projects.length === 0 && <p className="side-empty">No projects yet</p>}
        {!current && <p className="side-empty">Create a workspace first, then add projects to it.</p>}
      </div>

      <Link to="/" className="side-brand" title="TaskFlow home">
        <TaskFlowMark size={26} /><span>TaskFlow</span>
      </Link>
    </aside>
  );
}