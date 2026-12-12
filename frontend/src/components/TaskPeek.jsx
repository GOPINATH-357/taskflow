import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import { useAuth } from '../AuthContext.jsx';
import { IconCalendar, IconComment, IconTag, IconTrash, IconUser, IconX, PriorityIcon, StateIcon } from './Icons.jsx';
import { AssigneeDropdown, Avatar, DueDateInput, PriorityDropdown, StartDateInput, StateDropdown, labelColor } from './Properties.jsx';
import { timeAgo } from '../utils';
import ConfirmDialog from './ConfirmDialog.jsx';

/** Side panel that opens when a work item is clicked (like Plane's "peek overview"). */
export default function TaskPeek({ task, members, keyPrefix, canDelete, onClose, onUpdate, onDelete }) {
  const { user } = useAuth();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [labelInput, setLabelInput] = useState('');
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description || '');
  }, [task.id, task.title, task.description]);

  useEffect(() => {
    api.get(`/tasks/${task.id}/comments`).then((r) => setComments(r.data)).catch(() => {});
  }, [task.id]);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && !confirmDel && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose, confirmDel]);

  const save = async (patch) => {
    try { setError(''); await onUpdate(task, patch); } catch (e) { setError(errorMessage(e)); }
  };

  const saveTitle = () => {
    const t = title.trim();
    if (!t) return setTitle(task.title);
    if (t !== task.title) save({ title: t });
  };

  const saveDescription = () => {
    if (description !== (task.description || '')) save({ description });
  };

  const addLabel = (e) => {
    e.preventDefault();
    const l = labelInput.trim();
    if (l && !task.labels.includes(l)) save({ labels: [...task.labels, l] });
    setLabelInput('');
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

  const showDelete = canDelete || task.createdBy?.id === user.id;

  return (
    <>
      <div className="peek-backdrop" onClick={onClose} />
      <aside className="peek">
        <div className="peek-head">
          <span className="item-id">{keyPrefix}-{task.id}</span>
          <div className="row">
            {showDelete && (
              <button className="icon-btn danger" title="Delete" onClick={() => setConfirmDel(true)}>
                <IconTrash size={16} />
              </button>
            )}
            <button className="icon-btn" title="Close (Esc)" onClick={onClose}><IconX size={18} /></button>
          </div>
        </div>

        <div className="peek-body">
          <textarea className="peek-title" rows={1} value={title} maxLength={200}
                    onChange={(e) => setTitle(e.target.value)} onBlur={saveTitle}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), e.target.blur())} />
          <textarea className="peek-desc" rows={4} placeholder="Add a description…" value={description}
                    onChange={(e) => setDescription(e.target.value)} onBlur={saveDescription} />

          {error && <div className="error">{error}</div>}

          <div className="props-grid">
            <span className="prop-label"><StateIcon state="IN_PROGRESS" /> State</span>
            <StateDropdown value={task.status} onChange={(v) => save({ status: v })} />

            <span className="prop-label"><PriorityIcon priority="MEDIUM" /> Priority</span>
            <PriorityDropdown value={task.priority} onChange={(v) => save({ priority: v })} />

            <span className="prop-label"><IconUser size={14} /> Assignee</span>
            <AssigneeDropdown assignee={task.assignee} members={members} onChange={(v) => save({ assigneeId: v })} />

            <span className="prop-label"><IconCalendar size={14} /> Start date</span>
            <div className="row">
              <StartDateInput value={task.startDate} max={task.dueDate} onChange={(v) => save({ startDate: v })} />
              {task.startDate && <button className="link-btn" onClick={() => save({ startDate: null })}>Clear</button>}
            </div>

            <span className="prop-label"><IconCalendar size={14} /> Due date</span>
            <div className="row">
              <DueDateInput value={task.dueDate} min={task.startDate} overdue={task.overdue} onChange={(v) => save({ dueDate: v })} />
              {task.dueDate && <button className="link-btn" onClick={() => save({ dueDate: null })}>Clear</button>}
            </div>

            <span className="prop-label"><IconTag size={14} /> Labels</span>
            <div className="labels wrap">
              {task.labels.map((l) => (
                <span key={l} className="label-chip">
                  <i style={{ background: labelColor(l) }} />{l}
                  <button className="x" onClick={() => save({ labels: task.labels.filter((x) => x !== l) })}>×</button>
                </span>
              ))}
              <form onSubmit={addLabel}>
                <input className="label-input" placeholder="+ Add label" value={labelInput} onChange={(e) => setLabelInput(e.target.value)} />
              </form>
            </div>

            <span className="prop-label"><IconUser size={14} /> Created by</span>
            <span className="row"><Avatar user={task.createdBy} size={18} /> {task.createdBy?.name}</span>
          </div>

          <div className="activity">
            <h4><IconComment size={15} /> Comments <span className="group-count">{comments.length}</span></h4>
            {comments.map((c) => (
              <div key={c.id} className="comment">
                <Avatar user={c.author} size={24} />
                <div>
                  <div><strong>{c.author.name}</strong> <span className="muted">· {timeAgo(c.createdAt)}</span></div>
                  <p>{c.content}</p>
                </div>
              </div>
            ))}
            <form className="comment-box" onSubmit={addComment}>
              <textarea rows={2} placeholder="Add a comment…" value={comment} onChange={(e) => setComment(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.ctrlKey || e.metaKey) && addComment(e)} />
              <button className="btn sm" disabled={!comment.trim()}>Comment</button>
            </form>
          </div>
        </div>
      </aside>
      {confirmDel && (
        <ConfirmDialog
          title="Delete this work item?"
          message="This also removes its comments and can't be undone."
          confirmLabel="Delete"
          danger
          onConfirm={() => { setConfirmDel(false); onDelete(task); }}
          onCancel={() => setConfirmDel(false)}
        />
      )}
    </>
  );
}
