import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext.jsx';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { IconPlus, IconUsers } from '../components/Icons.jsx';
import { initials } from '../utils';

export default function Workspaces() {
  const { user } = useAuth();
  const { workspaces, loadWorkspaces, setCurrentId } = useWorkspace();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '' });
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const create = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/workspaces', form);
      await loadWorkspaces();
      setCurrentId(data.id);
      navigate(`/workspaces/${data.id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const open = (w) => { setCurrentId(w.id); navigate(`/workspaces/${w.id}`); };

  return (
    <div className="page">
      <header className="page-head plain">
        <div>
          <h1>{greeting}, {user.name.split(' ')[0]}</h1>
          <p className="muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <button className="btn" onClick={() => setShowForm(!showForm)}><IconPlus size={15} /> New workspace</button>
      </header>

      {showForm && (
        <form className="panel form-row" onSubmit={create}>
          <input autoFocus placeholder="Workspace name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="btn">Create</button>
        </form>
      )}
      {error && <div className="error">{error}</div>}

      <h3 className="section-title">Your workspaces</h3>
      <div className="cards">
        {workspaces.map((w) => (
          <button key={w.id} className="ws-card" onClick={() => open(w)}>
            <span className="ws-logo lg">{initials(w.name)}</span>
            <div className="ws-card-text">
              <strong>{w.name}</strong>
              <span className="muted ellipsis">{w.description || 'No description'}</span>
              <span className="row small muted"><IconUsers size={13} /> {w.memberCount} member{w.memberCount !== 1 && 's'}
                <span className={`role role-${w.myRole}`}>{w.myRole}</span></span>
            </div>
          </button>
        ))}
        {workspaces.length === 0 && !showForm && (
          <div className="empty-state">
            <h3>Create your first workspace</h3>
            <p className="muted">Workspaces hold your projects and team members.</p>
            <button className="btn" onClick={() => setShowForm(true)}><IconPlus size={15} /> New workspace</button>
          </div>
        )}
      </div>
    </div>
  );
}
