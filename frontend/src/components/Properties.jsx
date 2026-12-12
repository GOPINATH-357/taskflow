import Dropdown from './Dropdown.jsx';
import { IconCalendar, IconUser, PriorityIcon, StateIcon } from './Icons.jsx';
import { PRIORITIES, STATES, avatarColor, formatDate, formatRange, initials, priorityLabel, stateLabel } from '../utils';

export function Avatar({ user, size = 20 }) {
  if (!user) return null;
  return (
    <span className="avatar" title={user.name}
          style={{ width: size, height: size, fontSize: size * 0.42, background: avatarColor(user.id) }}>
      {initials(user.name)}
    </span>
  );
}

/** compact = icon only (used in board cards / list rows) */
export function StateDropdown({ value, onChange, compact }) {
  return (
    <Dropdown
      value={value}
      onChange={onChange}
      title="State"
      options={STATES.map((s) => ({ ...s, icon: <StateIcon state={s.value} /> }))}
      trigger={<span className="chip"><StateIcon state={value} />{!compact && stateLabel(value)}</span>}
    />
  );
}

export function PriorityDropdown({ value, onChange, compact }) {
  return (
    <Dropdown
      value={value}
      onChange={onChange}
      title="Priority"
      options={PRIORITIES.map((p) => ({ ...p, icon: <PriorityIcon priority={p.value} /> }))}
      trigger={<span className="chip"><PriorityIcon priority={value} />{!compact && priorityLabel(value)}</span>}
    />
  );
}

export function AssigneeDropdown({ assignee, members, onChange, compact }) {
  const options = [
    { value: null, label: 'No assignee', icon: <IconUser size={14} /> },
    ...members.map((m) => ({ value: m.userId, label: m.name, icon: <Avatar user={{ id: m.userId, name: m.name }} size={18} /> })),
  ];
  return (
    <Dropdown
      value={assignee?.id ?? null}
      onChange={onChange}
      searchable
      title="Assignee"
      options={options}
      trigger={
        <span className="chip">
          {assignee ? <Avatar user={assignee} size={18} /> : <IconUser size={14} />}
          {!compact && (assignee ? assignee.name : 'Assignee')}
        </span>
      }
    />
  );
}

export function DateInput({ value, onChange, overdue, compact, placeholder, title, min, max }) {
  return (
    <label className={`chip date-chip ${overdue ? 'overdue' : ''}`} title={title}
           onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('dropdown:open', { detail: null })); }}>
      <IconCalendar size={14} />
      {value ? formatDate(value) : !compact && <span className="muted">{placeholder}</span>}
      <input type="date" value={value || ''} min={min || undefined} max={max || undefined}
             onChange={(e) => onChange(e.target.value || null)} />
    </label>
  );
}

/** min = start date, so the browser picker can't choose a due date before it */
export const DueDateInput = ({ min, ...p }) => <DateInput placeholder="Due date" title="Due date" min={min} {...p} />;
/** max = due date, so the start date can't be after it */
export const StartDateInput = ({ max, ...p }) => <DateInput placeholder="Start date" title="Start date" max={max} {...p} />;

/** Read-only "Dec 9 → Dec 13" chip used on board cards. */
export function DateRangeChip({ start, due, overdue }) {
  if (!start && !due) return null;
  return (
    <span className={`chip static ${overdue ? 'overdue-chip' : ''}`} title="Start → Due">
      <IconCalendar size={14} />{formatRange(start, due)}
    </span>
  );
}

export function Labels({ labels }) {
  if (!labels?.length) return null;
  return (
    <span className="labels">
      {labels.map((l) => (
        <span key={l} className="label-chip"><i style={{ background: labelColor(l) }} />{l}</span>
      ))}
    </span>
  );
}

const LABEL_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4'];
export const labelColor = (l) => LABEL_COLORS[[...l].reduce((a, c) => a + c.charCodeAt(0), 0) % LABEL_COLORS.length];
