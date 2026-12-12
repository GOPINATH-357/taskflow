import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { projectKey, toRequest } from '../utils';
import Dropdown from '../components/Dropdown.jsx';
import ListView from '../components/views/ListView.jsx';
import KanbanView from '../components/views/KanbanView.jsx';
import SpreadsheetView from '../components/views/SpreadsheetView.jsx';
import TaskPeek from '../components/TaskPeek.jsx';
import Loading from '../components/Loading.jsx';
import CreateTaskModal from '../components/CreateTaskModal.jsx';
import { Avatar } from '../components/Properties.jsx';
import {
  IconChart, IconKanban, IconList, IconPlus, IconSearch, IconTable, IconUser, IconX, PriorityIcon,
} from '../components/Icons.jsx';

const LAYOUTS = [
  { key: 'list', label: 'List', icon: IconList },
  { key: 'kanban', label: 'Board', icon: IconKanban },
  { key: 'spreadsheet', label: 'Spreadsheet', icon: IconTable },
];

export default function ProjectIssues() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { setCurrentId } = useWorkspace();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [layout, setLayout] = useState(() => localStorage.getItem('layout') || 'kanban');
  const [peekId, setPeekId] = useState(null);
  const [createStatus, setCreateStatus] = useState(null);
  const [filter, setFilter] = useState({ text: '', priority: null, assignee: undefined });
  const [error, setError] = useState('');

  const loadTasks = useCallback(() => api.get(`/projects/${id}/tasks`).then((r) => setTasks(r.data)), [id]);

  useEffect(() => {
    setProject(null);
    setPeekId(null);
    (async () => {
      try {
        const { data: p } = await api.get(`/projects/${id}`);
        setProject(p);
        setCurrentId(p.workspaceId);
        const [, m] = await Promise.all([loadTasks(), api.get(`/workspaces/${p.workspaceId}/members`)]);
        setMembers(m.data);
      } catch (e) {
        setError(errorMessage(e));
      }
    })();
  }, [id, loadTasks, setCurrentId]);

  // Open a task from a notification link: /projects/3?task=12
  useEffect(() => {
    const t = Number(searchParams.get('task'));
    if (t) setPeekId(t);
  }, [searchParams]);

  const chooseLayout = (l) => { setLayout(l); localStorage.setItem('layout', l); };

  const closePeek = useCallback(() => {
    setPeekId(null);
    if (searchParams.get('task')) setSearchParams({});
  }, [searchParams, setSearchParams]);

  /** Optimistic inline update used by every layout and the side panel. */
  const updateTask = async (task, patch) => {
    const optimistic = { ...task, ...patch };
    if ('assigneeId' in patch) {
      const m = members.find((x) => x.userId === patch.assigneeId);
      optimistic.assignee = m ? { id: m.userId, name: m.name, email: m.email } : null;
    }
    setTasks((ts) => ts.map((t) => (t.id === task.id ? optimistic : t)));
    try {
      const { data } = await api.put(`/tasks/${task.id}`, toRequest(task, patch));
      if (patch.status && patch.status !== task.status) await loadTasks();
      else setTasks((ts) => ts.map((t) => (t.id === task.id ? data : t)));
    } catch (e) {
      setError(errorMessage(e));
      loadTasks();
      throw e;
    }
  };

  const moveTask = async (taskId, status, index) => {
    const moved = tasks.find((t) => t.id === taskId);
    const others = tasks.filter((t) => t.id !== taskId);
    const col = others.filter((t) => t.status === status).sort((a, b) => a.position - b.position);
    col.splice(index, 0, { ...moved, status });
    setTasks([...others.filter((t) => t.status !== status), ...col.map((t, i) => ({ ...t, position: i }))]);
    try {
      await api.patch(`/tasks/${taskId}/status`, { status, position: index });
    } catch (e) {
      setError(errorMessage(e));
    }
    loadTasks();
  };

  const deleteTask = async (task) => {
    try {
      await api.delete(`/tasks/${task.id}`);
      closePeek();
      loadTasks();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  if (!project) return error ? <div className="page"><div className="error">{error}</div></div> : <Loading />;

  const key = projectKey(project.name);
  const canManage = project.myRole !== 'MEMBER';
  const q = filter.text.toLowerCase();
  const visible = tasks.filter((t) =>
    (!q || t.title.toLowerCase().includes(q) || `${key}-${t.id}`.toLowerCase().includes(q) || t.labels.some((l) => l.toLowerCase().includes(q))) &&
    (!filter.priority || t.priority === filter.priority) &&
    (filter.assignee === undefined || (t.assignee?.id ?? null) === filter.assignee)
  );
  const isFiltered = !!(filter.text || filter.priority || filter.assignee !== undefined);
  const peekTask = tasks.find((t) => t.id === peekId);
  const filterAssignee = members.find((m) => m.userId === filter.assignee);

  const shared = { tasks: visible, members, keyPrefix: key, onOpen: (t) => setPeekId(t.id), onUpdate: updateTask, onAdd: setCreateStatus };

  return (
    <div className="page full">
      <header className="page-head">
        <div className="crumbs">
          <Link to={`/workspaces/${project.workspaceId}`}>{project.workspaceName}</Link>
          <span>/</span>
          <span className="proj-key">{key}</span>
          <strong>{project.name}</strong>
          <span>/</span>
          <span>Work items</span>
          <span className="group-count">{tasks.length}</span>
        </div>
        <div className="row">
          <div className="seg">
            {LAYOUTS.map(({ key: k, label, icon: Icon }) => (
              <button key={k} className={layout === k ? 'on' : ''} title={label} onClick={() => chooseLayout(k)}>
                <Icon size={15} /><span>{label}</span>
              </button>
            ))}
          </div>
          {canManage && (
            <Link className="btn ghost" to={`/projects/${id}/dashboard`}><IconChart size={15} /> Dashboard</Link>
          )}
          <button className="btn" onClick={() => setCreateStatus('TODO')}><IconPlus size={15} /> Add work item</button>
        </div>
      </header>

      <div className="toolbar">
        <label className="search">
          <IconSearch size={14} />
          <input placeholder="Search by title, ID or label" value={filter.text} onChange={(e) => setFilter({ ...filter, text: e.target.value })} />
        </label>
        <Dropdown
          value={filter.priority}
          onChange={(v) => setFilter({ ...filter, priority: v })}
          options={[{ value: null, label: 'Any priority' }, ...['HIGH', 'MEDIUM', 'LOW'].map((p) => ({ value: p, label: p[0] + p.slice(1).toLowerCase(), icon: <PriorityIcon priority={p} /> }))]}
          trigger={<span className={`chip ${filter.priority ? 'on' : ''}`}>{filter.priority ? <PriorityIcon priority={filter.priority} /> : null}Priority{filter.priority ? `: ${filter.priority.toLowerCase()}` : ''}</span>}
        />
        <Dropdown
          value={filter.assignee}
          searchable
          onChange={(v) => setFilter({ ...filter, assignee: v })}
          options={[
            { value: undefined, label: 'Anyone' },
            { value: null, label: 'No assignee', icon: <IconUser size={14} /> },
            ...members.map((m) => ({ value: m.userId, label: m.name, icon: <Avatar user={{ id: m.userId, name: m.name }} size={18} /> })),
          ]}
          trigger={<span className={`chip ${filter.assignee !== undefined ? 'on' : ''}`}><IconUser size={14} />
            {filter.assignee === undefined ? 'Assignee' : filter.assignee === null ? 'No assignee' : filterAssignee?.name}</span>}
        />
        {isFiltered && (
          <button className="link-btn" onClick={() => setFilter({ text: '', priority: null, assignee: undefined })}><IconX size={12} /> Clear filters</button>
        )}
        {isFiltered && layout === 'kanban' && <span className="muted small">Drag-and-drop is paused while filters are on</span>}
      </div>

      {error && <div className="error inset">{error} <button className="link-btn" onClick={() => setError('')}>Dismiss</button></div>}

      <div className="view-area">
        {layout === 'list' && <ListView {...shared} />}
        {layout === 'kanban' && <KanbanView {...shared} dragDisabled={isFiltered} onMove={moveTask} />}
        {layout === 'spreadsheet' && <SpreadsheetView {...shared} />}
      </div>

      {peekTask && (
        <TaskPeek task={peekTask} members={members} keyPrefix={key} canDelete={canManage}
                  onClose={closePeek} onUpdate={updateTask} onDelete={deleteTask} />
      )}
      {createStatus && (
        <CreateTaskModal projectId={id} projectName={project.name} keyPrefix={key} members={members}
                         defaultStatus={createStatus} onClose={() => setCreateStatus(null)} onCreated={loadTasks} />
      )}
    </div>
  );
}
