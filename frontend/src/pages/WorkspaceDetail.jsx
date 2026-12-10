import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext.jsx';

const ROLES = ['ADMIN', 'MANAGER', 'MEMBER'];

export default function WorkspaceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ws, setWs] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [memberForm, setMemberForm] = useState({ email: '', role: 'MEMBER' });
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get(`/workspaces/${id}`),
      api.get(`/workspaces/${id}/projects`),
      api.get(`/workspaces/${id}/members`),
    ])
      .then(([w, p, m]) => { setWs(w.data); setProjects(p.data); setMembers(m.data); })
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  const run = async (fn) => {
    try { setError(''); await fn(); } catch (e) { setError(errorMessage(e)); }
  };

  const createProject = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post(`/workspaces/${id}/projects`, projectForm);
      setProjects([data, ...projects]);
      setProjectForm({ name: '', description: '' });
    });
  };

  const addMember = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post(`/workspaces/${id}/members`, memberForm);
      setMembers([...members, data]);
      setMemberForm({ email: '', role: 'MEMBER' });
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
  });

  if (!ws) return error ? <div className="error">{error}</div> : <p className="muted">Loading…</p>;

  const isAdmin = ws.myRole === 'ADMIN';
  const canManage = isAdmin || ws.myRole === 'MANAGER';

  return (
    <>
      <p className="crumbs"><Link to="/">Workspaces</Link> / {ws.name}</p>
      <h2>{ws.name} <span className={`role role-${ws.myRole}`}>{ws.myRole}</span></h2>
      {ws.description && <p className="muted">{ws.description}</p>}
      {error && <div className="error">{error}</div>}

      <div className="two-col">
        <section>
          <h3>Projects</h3>
          {canManage && (
            <form className="inline-form card" onSubmit={createProject}>
              <input placeholder="Project name" required value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} />
              <input placeholder="Description" value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} />
              <button className="btn">+ Project</button>
            </form>
          )}
          <div className="grid">
            {projects.map((p) => (
              <div key={p.id} className="card tile">
                <h3>{p.name}</h3>
                <p className="muted">{p.description || 'No description'}</p>
                <div className="tile-foot">
                  <Link className="btn small" to={`/projects/${p.id}`}>Open board</Link>
                  {canManage && <Link className="btn small secondary" to={`/projects/${p.id}/dashboard`}>Dashboard</Link>}
                </div>
              </div>
            ))}
            {projects.length === 0 && <p className="muted">No projects yet.</p>}
          </div>
        </section>

        <section>
          <h3>Team members</h3>
          {isAdmin && (
            <form className="card stack" onSubmit={addMember}>
              <input type="email" placeholder="Registered user's email" required value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
              <div className="row">
                <select value={memberForm.role} onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
                <button className="btn">Add member</button>
              </div>
            </form>
          )}
          <div className="card">
            {members.map((m) => (
              <div key={m.userId} className="member-row">
                <div>
                  <strong>{m.name}</strong>{m.userId === user.id && ' (you)'}
                  <div className="muted small-text">{m.email}</div>
                </div>
                {isAdmin && m.userId !== user.id ? (
                  <div className="row">
                    <select value={m.role} onChange={(e) => changeRole(m.userId, e.target.value)}>
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                    <button className="icon-btn danger" title="Remove" onClick={() => remove(m.userId)}>✕</button>
                  </div>
                ) : (
                  <span className={`role role-${m.role}`}>{m.role}</span>
                )}
              </div>
            ))}
          </div>
          <p className="muted small-text">
            ADMIN: manage members · MANAGER: create projects, delete tasks, view dashboard · MEMBER: work on tasks and comment
          </p>
        </section>
      </div>
    </>
  );
}
