import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import api, { errorMessage } from '../api';
import TaskModal from '../components/TaskModal.jsx';

export const COLUMNS = [
  { key: 'TODO', title: 'To Do' },
  { key: 'IN_PROGRESS', title: 'In Progress' },
  { key: 'COMPLETED', title: 'Completed' },
];

export default function Board() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [modalTask, setModalTask] = useState(null); // null = closed, {} = new task
  const [filter, setFilter] = useState({ text: '', priority: '', assignee: '' });
  const [error, setError] = useState('');

  const loadTasks = useCallback(
    () => api.get(`/projects/${id}/tasks`).then((r) => setTasks(r.data)),
    [id]
  );

  useEffect(() => {
    (async () => {
      try {
        const { data: p } = await api.get(`/projects/${id}`);
        setProject(p);
        const [, m] = await Promise.all([loadTasks(), api.get(`/workspaces/${p.workspaceId}/members`)]);
        setMembers(m.data);
      } catch (e) {
        setError(errorMessage(e));
      }
    })();
  }, [id, loadTasks]);

  // Open a task directly from a notification link: /projects/3?task=12
  useEffect(() => {
    const taskId = Number(searchParams.get('task'));
    if (taskId && tasks.length) {
      const t = tasks.find((x) => x.id === taskId);
      if (t) setModalTask(t);
    }
  }, [searchParams, tasks]);

  const closeModal = () => {
    setModalTask(null);
    if (searchParams.get('task')) setSearchParams({});
  };

  const onDragEnd = async ({ source, destination, draggableId }) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const taskId = Number(draggableId);
    const status = destination.droppableId;

    // Optimistic update: move the card in the UI first, then tell the server
    const moved = tasks.find((t) => t.id === taskId);
    const others = tasks.filter((t) => t.id !== taskId);
    const targetCol = others.filter((t) => t.status === status).sort((a, b) => a.position - b.position);
    targetCol.splice(destination.index, 0, { ...moved, status });
    const renumbered = targetCol.map((t, i) => ({ ...t, position: i }));
    setTasks([...others.filter((t) => t.status !== status), ...renumbered]);

    try {
      await api.patch(`/tasks/${taskId}/status`, { status, position: destination.index });
      loadTasks();
    } catch (e) {
      setError(errorMessage(e));
      loadTasks(); // roll back to server state
    }
  };

  const onSaved = () => { closeModal(); loadTasks(); };

  if (!project) return error ? <div className="error">{error}</div> : <p className="muted">Loading…</p>;

  const canManage = project.myRole !== 'MEMBER';
  const visible = tasks.filter((t) =>
    (!filter.text || t.title.toLowerCase().includes(filter.text.toLowerCase()) ||
      t.labels.some((l) => l.toLowerCase().includes(filter.text.toLowerCase()))) &&
    (!filter.priority || t.priority === filter.priority) &&
    (!filter.assignee || String(t.assignee?.id ?? 'none') === filter.assignee)
  );
  const isFiltered = filter.text || filter.priority || filter.assignee;

  return (
    <>
      <p className="crumbs">
        <Link to="/">Workspaces</Link> / <Link to={`/workspaces/${project.workspaceId}`}>{project.workspaceName}</Link> / {project.name}
      </p>
      <div className="board-head">
        <h2>{project.name}</h2>
        <div className="row">
          {canManage && <Link className="btn secondary" to={`/projects/${id}/dashboard`}>📊 Dashboard</Link>}
          <button className="btn" onClick={() => setModalTask({})}>+ New task</button>
        </div>
      </div>

      <div className="filters">
        <input placeholder="Search title or label…" value={filter.text} onChange={(e) => setFilter({ ...filter, text: e.target.value })} />
        <select value={filter.priority} onChange={(e) => setFilter({ ...filter, priority: e.target.value })}>
          <option value="">All priorities</option>
          <option>HIGH</option><option>MEDIUM</option><option>LOW</option>
        </select>
        <select value={filter.assignee} onChange={(e) => setFilter({ ...filter, assignee: e.target.value })}>
          <option value="">All assignees</option>
          <option value="none">Unassigned</option>
          {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
        </select>
        {isFiltered && <span className="muted small-text">Clear filters to drag and reorder freely</span>}
      </div>

      {error && <div className="error">{error}</div>}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {COLUMNS.map((col) => {
            const colTasks = visible.filter((t) => t.status === col.key).sort((a, b) => a.position - b.position);
            return (
              <Droppable droppableId={col.key} key={col.key} isDropDisabled={!!isFiltered}>
                {(provided, snapshot) => (
                  <div className={`column ${snapshot.isDraggingOver ? 'over' : ''}`} ref={provided.innerRef} {...provided.droppableProps}>
                    <div className="column-head">
                      <span>{col.title}</span>
                      <span className="count">{colTasks.length}</span>
                    </div>
                    {colTasks.map((t, index) => (
                      <Draggable draggableId={String(t.id)} index={index} key={t.id} isDragDisabled={!!isFiltered}>
                        {(p, s) => (
                          <div
                            className={`task-card ${s.isDragging ? 'dragging' : ''}`}
                            ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}
                            onClick={() => setModalTask(t)}
                          >
                            <div className="card-top">
                              <span className={`prio prio-${t.priority}`}>{t.priority}</span>
                              {t.overdue && <span className="overdue">Overdue</span>}
                            </div>
                            <div className="task-title">{t.title}</div>
                            {t.labels.length > 0 && (
                              <div className="labels">{t.labels.map((l) => <span key={l} className="label">{l}</span>)}</div>
                            )}
                            <div className="card-foot">
                              <span>{t.dueDate ? `📅 ${t.dueDate}` : ''}</span>
                              {t.assignee && <span className="avatar" title={t.assignee.name}>{initials(t.assignee.name)}</span>}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>

      {modalTask && (
        <TaskModal
          task={modalTask}
          projectId={id}
          members={members}
          canDelete={canManage}
          onClose={closeModal}
          onSaved={onSaved}
        />
      )}
    </>
  );
}

export const initials = (name) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
