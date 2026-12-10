export const STATES = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const PRIORITIES = [
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
];

export const stateLabel = (v) => STATES.find((s) => s.value === v)?.label ?? v;
export const priorityLabel = (v) => PRIORITIES.find((p) => p.value === v)?.label ?? v;

/** "Website Redesign" -> "WR", "Backend" -> "BAC" */
export const projectKey = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const key = words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] || 'TSK');
  return key.replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase() || 'TSK';
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase();

const AVATAR_COLORS = ['#3f76ff', '#16a34a', '#d97706', '#db2777', '#7c3aed', '#0891b2', '#dc2626'];
export const avatarColor = (id = 0) => AVATAR_COLORS[id % AVATAR_COLORS.length];

export const formatDate = (d) =>
  d ? new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';

export const formatRange = (start, due) =>
  start && due ? `${formatDate(start)} → ${formatDate(due)}` : start ? `From ${formatDate(start)}` : due ? formatDate(due) : '';

export const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

/** Builds the full PUT body from a task plus the fields being changed. */
export const toRequest = (task, patch = {}) => ({
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  startDate: task.startDate || null,
  dueDate: task.dueDate || null,
  assigneeId: task.assignee?.id ?? null,
  labels: task.labels || [],
  ...patch,
});