import { useState } from 'react';
import api, { errorMessage } from '../api';
import { projectKey } from '../utils';
import { IconX } from './Icons.jsx';

/** Dialog for creating a project in the current workspace (ADMIN / MANAGER only). */
export default function CreateProjectModal({ workspace, onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/workspaces/${workspace.id}/projects`, form);
      onCreated(data);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop confirm-backdrop" onMouseDown={onClose}>
      <form className="modal project-modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <div>
            <h3>Create project</h3>
            <p className="muted small">in {workspace.name}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}><IconX size={18} /></button>
        </div>

        <div className="project-preview">
          <span className="proj-key lg">{projectKey(form.name || 'New Project')}</span>
          <span className="muted small">Work items will be numbered like <strong>{projectKey(form.name || 'New Project')}-1</strong></span>
        </div>

        <label>Project name
          <input autoFocus required maxLength={100} placeholder="e.g. Website Redesign" value={form.name}
                 onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>Description <span className="muted">(optional)</span>
          <textarea rows={3} maxLength={500} placeholder="What is this project about?" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>

        {error && <div className="error">{error}</div>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy || !form.name.trim()}>{busy ? 'Creating…' : 'Create project'}</button>
        </div>
      </form>
    </div>
  );
}