import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';

export default function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/workspaces').then((r) => setWorkspaces(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/workspaces', form);
      setWorkspaces([...workspaces, data]);
      setForm({ name: '', description: '' });
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <h2>Your workspaces</h2>
      <form className="inline-form card" onSubmit={create}>
        <input placeholder="New workspace name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn">+ Create workspace</button>
      </form>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {workspaces.map((w) => (
          <Link key={w.id} to={`/workspaces/${w.id}`} className="card tile">
            <h3>{w.name}</h3>
            <p className="muted">{w.description || 'No description'}</p>
            <div className="tile-foot">
              <span className={`role role-${w.myRole}`}>{w.myRole}</span>
              <span className="muted">{w.memberCount} member{w.memberCount !== 1 && 's'}</span>
            </div>
          </Link>
        ))}
        {workspaces.length === 0 && <p className="muted">No workspaces yet. Create your first one above.</p>}
      </div>
    </>
  );
}
