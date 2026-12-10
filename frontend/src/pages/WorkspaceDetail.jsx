import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext.jsx';
import { useWorkspace } from '../WorkspaceContext.jsx';
import Dropdown from '../components/Dropdown.jsx';
import { Avatar } from '../components/Properties.jsx';
import { IconChart, IconLayers, IconPlus, IconTrash } from '../components/Icons.jsx';
import { projectKey } from '../utils';

const ROLES = ['ADMIN', 'MANAGER', 'MEMBER'];
const roleOptions = ROLES.map((r) => ({ value: r, label: r[0] + r.slice(1).toLowerCase() }));

export default function WorkspaceDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { setCurrentId, loadProjects, loadWorkspaces } = useWorkspace();
  const [ws, setWs] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState('projects');
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [memberForm, setMemberForm] = useState({ email: '', role: 'MEMBER' });
  const [error, setError] = useState('');

  useEffect(() => {
    setCurrentId(id);
    Promise.all([api.get(`/workspaces/${id}`), api.get(`/workspaces/${id}/projects`), api.get(`/workspaces/${id}/members`)])
      .then(([w, p, m]) => { setWs(w.data); setProjects(p.data); setMembers(m.data); })
      .catch((e) => setError(errorMessage(e)));
  }, [id, setCurrentId]);

  useEffect(() => {
    if (searchParams.get('new')) { setTab('projects'); setShowProjectForm(true); setSearchParams({}); }
  }, [searchParams, setSearchParams]);

  const run = async (fn) => { try { setError(''); await fn(); } catch (e) { setError(errorMessage(e)); } };

  const createProject = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post(`/workspaces/${id}/projects`, projectForm);
      setProjects([data, ...projects]);
      setProjectForm({ name: '', description: '' });
      setShowProjectForm(false);
      loadProjects();
    });
  };

  const addMember = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post(`/workspaces/${id}/members`, memberForm);
      setMembers([...members, data]);
      setMemberForm({ email: '', role: 'MEMBER' });
      loadWorkspaces();
    });
  };

  const changeRole = (userId, role) => run(async () => {
    await api.patch(`/workspaces/${id}/members/${userId}`, { role });
    setMembers(members.map((m) => (m.userId === userId ? { ...m, role } : m)));
  });

  const remove = (userId) => run(async () => {
    if (!confirm('Remove this member from the workspace?')) return;
    await api.delete(`/workspaces/${id}/members/${userId}`);
    setMembers(members.filter((m) => m.userId !== userId));
    loadWorkspaces();
  });

  if (!ws) return <div className="page">{error ? <div className="error">{error}</div> : <span className="muted">Loading…</span>}</div>;

  const isAdmin = ws.myRole === 'ADMIN';
  const canManage = ws.myRole !== 'MEMBER';

  return (
    <div className="page">
      <header className="page-head plain">
        <div>
          <h1>{ws.name} <span className={`role role-${ws.myRole}`}>{ws.myRole}</span></h1>
          <p className="muted">{ws.description || 'Workspace settings, projects and members'}</p>
        </div>
      </header>

      <div className="tabs">
        <button className={tab === 'projects' ? 'on' : ''} onClick={() => setTab('projects')}>Projects <span className="group-count">{projects.length}</span></button>
        <button className={tab === 'members' ? 'on' : ''} onClick={() => setTab('members')}>Members <span className="group-count">{members.length}</span></button>
      </div>

      {error && <div className="error">{error}</div>}

      {tab === 'projects' && (
        <>
          {canManage && !showProjectForm && (
            <button className="btn" onClick={() => setShowProjectForm(true)}><IconPlus size={15} /> New project</button>
          )}
          {showProjectForm && (
            <form className="panel form-row" onSubmit={createProject}>
              <input autoFocus placeholder="Project name" required value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} />
              <input placeholder="Description" value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} />
              <button className="btn">Create project</button>
              <button type="button" className="btn ghost" onClick={() => setShowProjectForm(false)}>Cancel</button>
            </form>
          )}
          <div className="cards mt">
            {projects.map((p) => (
              <div key={p.id} className="project-card">
                <div className="project-card-top">
                  <span className="proj-key lg">{projectKey(p.name)}</span>
                  <div>
                    <strong>{p.name}</strong>
                    <p className="muted small">{p.description || 'No description'}</p>
                  </div>
                </div>
                <div className="row">
                  <Link className="btn sm" to={`/projects/${p.id}`}><IconLayers size={14} /> Work items</Link>
                  {canManage && <Link className="btn sm ghost" to={`/projects/${p.id}/dashboard`}><IconChart size={14} /> Dashboard</Link>}
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="empty-state">
                <h3>No projects yet</h3>
                <p className="muted">{canManage ? 'Create a project to start tracking work items.' : 'Ask an admin or manager to create a project.'}</p>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'members' && (
        <>
          {isAdmin && (
            <form className="panel form-row" onSubmit={addMember}>
              <input type="email" placeholder="Email of a registered user" required value={memberForm.email}
                     onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
              <Dropdown value={memberForm.role} options={roleOptions} onChange={(r) => setMemberForm({ ...memberForm, role: r })}
                        trigger={<span className="chip">{memberForm.role}</span>} />
              <button className="btn"><IconPlus size={15} /> Add member</button>
            </form>
          )}
          <table className="sheet members-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th /></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.userId}>
                  <td><span className="row"><Avatar user={{ id: m.userId, name: m.name }} size={24} /> {m.name}{m.userId === user.id && <span className="muted">(you)</span>}</span></td>
                  <td className="muted">{m.email}</td>
                  <td>
                    {isAdmin && m.userId !== user.id ? (
                      <Dropdown value={m.role} options={roleOptions} onChange={(r) => changeRole(m.userId, r)}
                                trigger={<span className={`role role-${m.role}`}>{m.role} ▾</span>} />
                    ) : <span className={`role role-${m.role}`}>{m.role}</span>}
                  </td>
                  <td className="right">
                    {isAdmin && m.userId !== user.id && (
                      <button className="icon-btn danger" title="Remove" onClick={() => remove(m.userId)}><IconTrash size={15} /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="role-help">
            <div><span className="role role-ADMIN">ADMIN</span> Manage members and roles, plus everything a manager can do</div>
            <div><span className="role role-MANAGER">MANAGER</span> Create projects, delete any work item, view dashboards</div>
            <div><span className="role role-MEMBER">MEMBER</span> Create, update and move work items, and comment</div>
          </div>
        </>
      )}
    </div>
  );
}
