import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';

/** Dashboard for Project Managers / Leads. */
export default function Dashboard() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/projects/${id}/dashboard`).then((r) => setD(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  if (error) return <div className="error">{error}</div>;
  if (!d) return <p className="muted">Loading…</p>;

  const statusBars = [
    { label: 'To Do', value: d.todo, cls: 'bar-todo' },
    { label: 'In Progress', value: d.inProgress, cls: 'bar-progress' },
    { label: 'Completed', value: d.completed, cls: 'bar-done' },
  ];
  const maxPrio = Math.max(1, ...Object.values(d.byPriority));
  const maxStatus = Math.max(1, d.todo, d.inProgress, d.completed);

  return (
    <>
      <p className="crumbs"><Link to={`/projects/${id}`}>← Back to board</Link></p>
      <h2>{d.projectName} – Dashboard</h2>

      <div className="stats">
        <Stat label="Total tasks" value={d.totalTasks} />
        <Stat label="In progress" value={d.inProgress} />
        <Stat label="Completed" value={`${d.completed} (${d.completionPercent}%)`} />
        <Stat label="Overdue" value={d.overdue} warn={d.overdue > 0} />
      </div>

      <div className="progress"><div style={{ width: `${d.completionPercent}%` }} /></div>

      <div className="two-col">
        <div className="card">
          <h3>Tasks by status</h3>
          {statusBars.map((b) => <Bar key={b.label} {...b} max={maxStatus} />)}
          <h3>Tasks by priority</h3>
          {Object.entries(d.byPriority).map(([k, v]) => <Bar key={k} label={k} value={v} max={maxPrio} cls={`bar-${k}`} />)}
        </div>

        <div className="card">
          <h3>Team workload</h3>
          <table>
            <thead><tr><th>Member</th><th>Open</th><th>Done</th></tr></thead>
            <tbody>
              {d.workload.map((w) => (
                <tr key={w.name}><td>{w.name}</td><td>{w.open}</td><td>{w.completed}</td></tr>
              ))}
            </tbody>
          </table>

          <h3>Due in the next 7 days / overdue</h3>
          {d.upcomingDeadlines.length === 0 && <p className="muted">Nothing due soon 🎉</p>}
          {d.upcomingDeadlines.map((t) => (
            <div key={t.id} className="member-row">
              <span>{t.title} <span className="muted small-text">({t.assignee?.name || 'Unassigned'})</span></span>
              <span className={t.overdue ? 'overdue' : 'muted'}>{t.dueDate}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, warn }) {
  return (
    <div className={`card stat ${warn ? 'warn' : ''}`}>
      <div className="stat-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  );
}

function Bar({ label, value, max, cls }) {
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar-track"><div className={`bar ${cls}`} style={{ width: `${(value / max) * 100}%` }} /></div>
      <span className="bar-value">{value}</span>
    </div>
  );
}
