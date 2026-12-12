import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { Avatar } from '../components/Properties.jsx';
import { PriorityIcon, StateIcon } from '../components/Icons.jsx';
import Loading from '../components/Loading.jsx';
import { formatDate, projectKey } from '../utils';

/** Dashboard for Project Managers / Leads (ADMIN and MANAGER only; enforced by the API). */
export default function Dashboard() {
  const { id } = useParams();
  const { projects } = useWorkspace();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setD(null);
    api.get(`/projects/${id}/dashboard`).then((r) => setD(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  if (error) return <div className="page"><div className="error">{error}</div></div>;
  if (!d) return <Loading />;

  const key = projectKey(d.projectName);
  const project = projects.find((p) => String(p.id) === id);
  const total = Math.max(1, d.totalTasks);
  const segments = [
    { k: 'TODO', label: 'To Do', v: d.todo, c: '#9ca3af' },
    { k: 'IN_PROGRESS', label: 'In Progress', v: d.inProgress, c: '#f59e0b' },
    { k: 'COMPLETED', label: 'Completed', v: d.completed, c: '#16a34a' },
  ];
  const maxPrio = Math.max(1, ...Object.values(d.byPriority));
  const maxLoad = Math.max(1, ...d.workload.map((w) => w.open + w.completed));

  return (
    <>
      <header className="page-head sticky">
        <div className="crumbs">
          {project && <Link to={`/workspaces/${project.workspaceId}`}>{project.workspaceName}</Link>}
          {project && <span>/</span>}
          <span className="proj-key">{key}</span>
          <Link to={`/projects/${id}`}><strong>{d.projectName}</strong></Link>
          <span>/</span><span>Dashboard</span>
        </div>
        <Link className="btn ghost" to={`/projects/${id}`}>Open work items</Link>
      </header>

      <div className="page">

      <div className="stat-grid">
        <Stat label="Total work items" value={d.totalTasks} />
        <Stat label="In progress" value={d.inProgress} color="#f59e0b" />
        <Stat label="Completed" value={d.completed} sub={`${d.completionPercent}% done`} color="#16a34a" />
        <Stat label="Overdue" value={d.overdue} color={d.overdue ? '#dc2626' : undefined} />
      </div>

      <div className="panel">
        <div className="panel-title">Progress <span className="muted">{d.completionPercent}%</span></div>
        <div className="stack-bar">
          {segments.map((s) => s.v > 0 && <div key={s.k} style={{ width: `${(s.v / total) * 100}%`, background: s.c }} title={`${s.label}: ${s.v}`} />)}
        </div>
        <div className="legend">
          {segments.map((s) => <span key={s.k}><StateIcon state={s.k} /> {s.label} <strong>{s.v}</strong></span>)}
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-title">Work items by priority</div>
          {Object.entries(d.byPriority).map(([p, v]) => (
            <div key={p} className="hbar">
              <span className="hbar-label"><PriorityIcon priority={p} /> {p[0] + p.slice(1).toLowerCase()}</span>
              <div className="hbar-track"><div className={`hbar-fill p-${p}`} style={{ width: `${(v / maxPrio) * 100}%` }} /></div>
              <strong>{v}</strong>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-title">Team workload</div>
          {d.workload.map((w) => (
            <div key={w.name} className="hbar">
              <span className="hbar-label"><Avatar user={{ id: w.name.length, name: w.name }} size={20} /> <span className="ellipsis">{w.name}</span></span>
              <div className="hbar-track split">
                <div style={{ width: `${(w.open / maxLoad) * 100}%`, background: '#3f76ff' }} title={`Open: ${w.open}`} />
                <div style={{ width: `${(w.completed / maxLoad) * 100}%`, background: '#16a34a' }} title={`Done: ${w.completed}`} />
              </div>
              <span className="small muted nowrap">{w.open} open · {w.completed} done</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">Due in the next 7 days and overdue</div>
        {d.upcomingDeadlines.length === 0 && <p className="muted">Nothing due soon 🎉</p>}
        <table className="sheet compact">
          <tbody>
            {d.upcomingDeadlines.map((t) => (
              <tr key={t.id}>
                <td className="item-id">{key}-{t.id}</td>
                <td><Link to={`/projects/${id}?task=${t.id}`}>{t.title}</Link></td>
                <td><span className="row"><StateIcon state={t.status} /><PriorityIcon priority={t.priority} /></span></td>
                <td>{t.assignee ? <span className="row"><Avatar user={t.assignee} size={18} /> {t.assignee.name}</span> : <span className="muted">Unassigned</span>}</td>
                <td className={`right ${t.overdue ? 'overdue-text' : 'muted'}`}>{t.overdue ? 'Overdue · ' : ''}{formatDate(t.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </>
  );
}

function Stat({ label, value, sub, color }) {
  return (
    <div className="stat">
      <span className="muted small">{label}</span>
      <span className="stat-value" style={{ color }}>{value}</span>
      {sub && <span className="muted small">{sub}</span>}
    </div>
  );
}
