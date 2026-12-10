import { useState } from 'react';
import api, { errorMessage } from '../api';
import { AssigneeDropdown, DueDateInput, PriorityDropdown, StartDateInput, StateDropdown } from './Properties.jsx';
import { IconTag, IconX } from './Icons.jsx';

export default function CreateTaskModal({ projectId, projectName, keyPrefix, members, defaultStatus = 'TODO', onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '', description: '', status: defaultStatus, priority: 'MEDIUM', startDate: null, dueDate: null, assigneeId: null, labels: '',
  });
  const [another, setAnother] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const assignee = members.find((m) => m.userId === form.assigneeId);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (form.startDate && form.dueDate && form.startDate > form.dueDate) {
      setError('Start date cannot be after the due date');
      return;
    }
    setBusy(true);
    try {
      const body = { ...form, labels: form.labels.split(',').map((l) => l.trim()).filter(Boolean) };
      await api.post(`/projects/${projectId}/tasks`, body);
      onCreated();
      if (another) setForm({ ...form, title: '', description: '' });
      else onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal create-modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <span className="chip static"><span className="proj-key">{keyPrefix}</span>{projectName}</span>
          <button type="button" className="icon-btn" onClick={onClose}><IconX size={18} /></button>
        </div>
        <input autoFocus className="create-title" placeholder="Title" maxLength={200} value={form.title}
               onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="create-desc" rows={4} placeholder="Click to add description" value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="create-props">
          <StateDropdown value={form.status} onChange={(v) => setForm({ ...form, status: v })} />
          <PriorityDropdown value={form.priority} onChange={(v) => setForm({ ...form, priority: v })} />
          <AssigneeDropdown assignee={assignee ? { id: assignee.userId, name: assignee.name } : null}
                            members={members} onChange={(v) => setForm({ ...form, assigneeId: v })} />
          <StartDateInput value={form.startDate} max={form.dueDate} onChange={(v) => setForm({ ...form, startDate: v })} />
          <DueDateInput value={form.dueDate} min={form.startDate} onChange={(v) => setForm({ ...form, dueDate: v })} />
          <label className="chip label-field"><IconTag size={14} />
            <input placeholder="Labels, comma separated" value={form.labels} onChange={(e) => setForm({ ...form, labels: e.target.value })} />
          </label>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="modal-foot">
          <label className="toggle"><input type="checkbox" checked={another} onChange={(e) => setAnother(e.target.checked)} /> Create more</label>
          <div className="row">
            <button type="button" className="btn ghost" onClick={onClose}>Discard</button>
            <button className="btn" disabled={busy || !form.title.trim()}>{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}