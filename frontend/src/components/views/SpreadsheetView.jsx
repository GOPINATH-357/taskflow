import { useState } from 'react';
import { IconDown } from '../Icons.jsx';
import { AssigneeDropdown, DueDateInput, Labels, PriorityDropdown, StartDateInput, StateDropdown } from '../Properties.jsx';
import { formatDate } from '../../utils';

const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const STATE_ORDER = { TODO: 0, IN_PROGRESS: 1, COMPLETED: 2 };

const COLUMNS = [
  { key: 'id', label: 'ID', sort: (t) => t.id },
  { key: 'title', label: 'Work item', sort: (t) => t.title.toLowerCase() },
  { key: 'status', label: 'State', sort: (t) => STATE_ORDER[t.status] },
  { key: 'priority', label: 'Priority', sort: (t) => PRIORITY_ORDER[t.priority] },
  { key: 'assignee', label: 'Assignee', sort: (t) => t.assignee?.name ?? '~' },
  { key: 'labels', label: 'Labels', sort: (t) => t.labels.join(',') || '~' },
  { key: 'startDate', label: 'Start date', sort: (t) => t.startDate ?? '9999' },
  { key: 'dueDate', label: 'Due date', sort: (t) => t.dueDate ?? '9999' },
  { key: 'createdAt', label: 'Created on', sort: (t) => t.createdAt },
];

/** Spreadsheet layout: every property is editable in place. Click a header to sort. */
export default function SpreadsheetView({ tasks, members, keyPrefix, onOpen, onUpdate }) {
  const [sort, setSort] = useState({ key: 'id', dir: 1 });
  const col = COLUMNS.find((c) => c.key === sort.key);
  const rows = [...tasks].sort((a, b) => {
    const x = col.sort(a), y = col.sort(b);
    return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
  });

  const clickHeader = (key) => setSort(sort.key === key ? { key, dir: -sort.dir } : { key, dir: 1 });

  return (
    <div className="sheet-wrap">
      <table className="sheet">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} onClick={() => clickHeader(c.key)} className={c.key === 'title' ? 'col-title' : ''}>
                {c.label}
                {sort.key === c.key && <IconDown size={12} style={{ transform: sort.dir < 0 ? 'rotate(180deg)' : 'none' }} />}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <td className="item-id">{keyPrefix}-{t.id}</td>
              <td className="col-title"><button className="link-cell ellipsis" onClick={() => onOpen(t)}>{t.title}</button></td>
              <td><StateDropdown value={t.status} onChange={(v) => onUpdate(t, { status: v })} /></td>
              <td><PriorityDropdown value={t.priority} onChange={(v) => onUpdate(t, { priority: v })} /></td>
              <td><AssigneeDropdown assignee={t.assignee} members={members} onChange={(v) => onUpdate(t, { assigneeId: v })} /></td>
              <td>{t.labels.length ? <Labels labels={t.labels} /> : <span className="muted">—</span>}</td>
              <td><StartDateInput value={t.startDate} max={t.dueDate} onChange={(v) => onUpdate(t, { startDate: v })} /></td>
              <td><DueDateInput value={t.dueDate} min={t.startDate} overdue={t.overdue} onChange={(v) => onUpdate(t, { dueDate: v })} /></td>
              <td className="muted">{formatDate(t.createdAt.slice(0, 10))}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={COLUMNS.length} className="list-empty">No work items match</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}