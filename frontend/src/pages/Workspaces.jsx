import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { IconPlus, IconUsers } from '../components/Icons.jsx';
import { avatarColor, initials, projectKey } from '../utils';

export default function Workspaces() {
  const { user } = useAuth();
  const { workspaces, current, projects, setCurrentId, openCreateWorkspace } = useWorkspace();
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const open = (w) => { setCurrentId(w.id); navigate(`/workspaces/${w.id}`); };

  return (
    <div className="page">
      <header className="home-hero">
        <div>
          <h1>{greeting}, {user.name.split(' ')[0]}</h1>
          <p className="muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <button className="btn" onClick={openCreateWorkspace}><IconPlus size={15} /> Create workspace</button>
      </header>

      {(workspaces.length === 0 || projects.length === 0) && <h3 className="section-title" style={{ marginTop: 0 }}>Get started</h3>}
      {(workspaces.length === 0 || projects.length === 0) && <div className="flow-steps">
        <div className="flow-step"><span className="flow-num">1</span><div><strong>Create a workspace</strong><span className="muted small">Your team or company</span></div></div>
        <div className="flow-step"><span className="flow-num">2</span><div><strong>Invite members</strong><span className="muted small">Admin, Manager or Member roles</span></div></div>
        <div className="flow-step"><span className="flow-num">3</span><div><strong>Create projects</strong><span className="muted small">Each project belongs to a workspace</span></div></div>
        <div className="flow-step"><span className="flow-num">4</span><div><strong>Plan work items</strong><span className="muted small">List, board or spreadsheet</span></div></div>
      </div>}

      {current && projects.length > 0 && (
        <>
          <h3 className="section-title">Projects in {current.name}</h3>
          <div className="cards">
            {projects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`} className="project-card">
                <div className="project-card-top">
                  <span className="proj-key lg">{projectKey(p.name)}</span>
                  <div><strong>{p.name}</strong><p className="muted small">{p.description || 'No description'}</p></div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      <h3 className="section-title">Your workspaces</h3>
      <div className="cards">
        {workspaces.map((w) => (
          <button key={w.id} className="ws-card" onClick={() => open(w)}>
            <span className="ws-logo lg" style={{ background: avatarColor(w.id) }}>{initials(w.name)}</span>
            <div className="ws-card-text">
              <strong>{w.name}</strong>
              <span className="muted ellipsis">{w.description || 'No description'}</span>
              <span className="row small muted"><IconUsers size={13} /> {w.memberCount} member{w.memberCount !== 1 && 's'}
                <span className={`role role-${w.myRole}`}>{w.myRole}</span></span>
            </div>
          </button>
        ))}
        {workspaces.length === 0 && (
          <div className="empty-state">
            <h3>Create your first workspace</h3>
            <p className="muted">Workspaces hold your projects and team members.</p>
            <button className="btn" onClick={openCreateWorkspace}><IconPlus size={15} /> Create workspace</button>
          </div>
        )}
      </div>
    </div>
  );
}
