import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext.jsx';
import { useWorkspace } from '../WorkspaceContext.jsx';
import Dropdown from '../components/Dropdown.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loading from '../components/Loading.jsx';
import { Avatar } from '../components/Properties.jsx';
import { IconChart, IconLayers, IconPlus, IconTrash } from '../components/Icons.jsx';
import { projectKey } from '../utils';

const ROLES = ['ADMIN', 'MANAGER', 'MEMBER'];
const roleOptions = ROLES.map((r) => ({ value: r, label: r[0] + r.slice(1).toLowerCase() }));

/** Workspace page: its projects (create via the shared dialog) and member management. */
export default function WorkspaceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { setCurrentId, projects: allProjects, loadWorkspaces, openCreateProject } = useWorkspace();
  const [ws, setWs] = useState(null);
  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState('projects');
  const [memberForm, setMemberForm] = useState({ email: '', role: 'MEMBER' });
  const [error, setError] = useState('');
  const [removeId, setRemoveId] = useState(null);

  useEffect(() => {
    setCurrentId(id);
    Promise.all([api.get(`/workspaces/${id}`), api.get(`/workspaces/${id}/members`)])
      .then(([w, m]) => { setWs(w.data); setMembers(m.data); })
      .catch((e) => setError(errorMessage(e)));
  }, [id, setCurrentId]);

  const run = async (fn) => { try { setError(''); await fn(); } catch (e) { setError(errorMessage(e)); } };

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
    await api.delete(`/workspaces/${id}/members/${userId}`);
    setMembers(members.filter((m) => m.userId !== userId));
    loadWorkspaces();
  });

  if (!ws) return error ? <div className="page"><div className="error">{error}</div></div> : <Loading />;

  // Projects come from the shared workspace context, so a project created in the sidebar shows up here instantly
  const projects = allProjects.filter((p) => String(p.workspaceId) === String(id));
  const isAdmin = ws.myRole === 'ADMIN';
  const canManage = ws.myRole !== 'MEMBER';

  return (
    <div className="page">
      <header className="page-head plain">
        <div>
          <h1>{ws.name} <span className={`role role-${ws.myRole}`}>{ws.myRole}</span></h1>
          <p className="muted">{ws.description || 'Workspace settings, projects and members'}</p>
        </div>
        {canManage && <button className="btn" onClick={openCreateProject}><IconPlus size={15} /> Create project</button>}
      </header>

      <div className="tabs">
        <button className={tab === 'projects' ? 'on' : ''} onClick={() => setTab('projects')}>Projects <span className="group-count">{projects.length}</span></button>
        <button className={tab === 'members' ? 'on' : ''} onClick={() => setTab('members')}>Members <span className="group-count">{members.length}</span></button>
      </div>

      {error && <div className="error">{error}</div>}

      {tab === 'projects' && (
        <div className="cards">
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
              <p className="muted">{canManage ? 'Projects group the work items of one product, client or goal.' : 'Ask an admin or manager to create a project.'}</p>
              {canManage && <button className="btn" onClick={openCreateProject}><IconPlus size={15} /> Create project</button>}
            </div>
          )}
        </div>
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
                      <button className="icon-btn danger" title="Remove" onClick={() => setRemoveId(m.userId)}><IconTrash size={15} /></button>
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
      {removeId !== null && (
        <ConfirmDialog
          title="Remove member?"
          message="They will lose access to this workspace and its projects."
          confirmLabel="Remove"
          danger
          onConfirm={() => { const uid = removeId; setRemoveId(null); remove(uid); }}
          onCancel={() => setRemoveId(null)}
        />
      )}
    </div>
  );
}
