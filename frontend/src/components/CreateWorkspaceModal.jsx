import { useState } from 'react';
import api, { errorMessage } from '../api';
import { initials } from '../utils';
import { IconX } from './Icons.jsx';

/** Dialog for creating a new workspace. The creator automatically becomes its ADMIN. */
export default function CreateWorkspaceModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.post('/workspaces', form);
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
            <h3>Create workspace</h3>
            <p className="muted small">A workspace is your team or company. Projects and members live inside it.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}><IconX size={18} /></button>
        </div>

        <div className="project-preview">
          <span className="ws-logo lg" style={{ background: 'var(--accent)' }}>{initials(form.name || 'New Workspace') || 'W'}</span>
          <span className="muted small">You'll be the <strong>Admin</strong> of this workspace and can invite members and create projects.</span>
        </div>

        <label>Workspace name
          <input autoFocus required maxLength={100} placeholder="e.g. Patton Labs" value={form.name}
                 onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>Description <span className="muted">(optional)</span>
          <textarea rows={3} maxLength={500} placeholder="What does this team work on?" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>

        {error && <div className="error">{error}</div>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy || !form.name.trim()}>{busy ? 'Creating…' : 'Create workspace'}</button>
        </div>
      </form>
    </div>
  );
}
