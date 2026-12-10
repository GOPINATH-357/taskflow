import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext.jsx';

/** Create / edit a task, and read + add comments. task = {} means "new task". */
export default function TaskModal({ task, projectId, members, canDelete, onClose, onSaved }) {
  const { user } = useAuth();
  const isNew = !task.id;
  const [form, setForm] = useState({
    title: task.title || '',
    description: task.description || '',
    status: task.status || 'TODO',
    priority: task.priority || 'MEDIUM',
    dueDate: task.dueDate || '',
    assigneeId: task.assignee?.id ?? '',
    labels: (task.labels || []).join(', '),
  });
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isNew) api.get(`/tasks/${task.id}/comments`).then((r) => setComments(r.data));
  }, [task.id, isNew]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = {
      ...form,
      dueDate: form.dueDate || null,
      assigneeId: form.assigneeId === '' ? null : Number(form.assigneeId),
      labels: form.labels.split(',').map((l) => l.trim()).filter(Boolean),
    };
    try {
      if (isNew) await api.post(`/projects/${projectId}/tasks`, body);
      else await api.put(`/tasks/${task.id}`, body);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm('Delete this task permanently?')) return;
    try {
      await api.delete(`/tasks/${task.id}`);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await api.post(`/tasks/${task.id}/comments`, { content: comment });
      setComments([...comments, data]);
      setComment('');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const showDelete = !isNew && (canDelete || task.createdBy?.id === user.id);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{isNew ? 'New task' : 'Edit task'}</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={save} className="stack">
          <label>Title<input required maxLength={200} value={form.title} onChange={set('title')} /></label>
          <label>Description<textarea rows={3} value={form.description} onChange={set('description')} /></label>
          <div className="row">
            <label>Status
              <select value={form.status} onChange={set('status')}>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </label>
            <label>Priority
              <select value={form.priority} onChange={set('priority')}>
                <option>LOW</option><option>MEDIUM</option><option>HIGH</option>
              </select>
            </label>
          </div>
          <div className="row">
            <label>Due date<input type="date" value={form.dueDate} onChange={set('dueDate')} /></label>
            <label>Assignee
              <select value={form.assigneeId} onChange={set('assigneeId')}>
                <option value="">Unassigned</option>
                {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
              </select>
            </label>
          </div>
          <label>Labels (comma separated)<input placeholder="frontend, bug" value={form.labels} onChange={set('labels')} /></label>
          {error && <div className="error">{error}</div>}
          <div className="row end">
            {showDelete && <button type="button" className="btn danger" onClick={remove}>Delete</button>}
            <button className="btn" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Create task' : 'Save changes'}</button>
          </div>
        </form>

        {!isNew && (
          <div className="comments">
            <h4>Comments ({comments.length})</h4>
            {comments.map((c) => (
              <div key={c.id} className="comment">
                <strong>{c.author.name}</strong>
                <span className="muted small-text"> · {new Date(c.createdAt).toLocaleString()}</span>
                <p>{c.content}</p>
              </div>
            ))}
            <form onSubmit={addComment} className="row">
              <input placeholder="Write a comment…" value={comment} onChange={(e) => setComment(e.target.value)} />
              <button className="btn">Post</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
