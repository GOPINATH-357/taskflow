import { useState } from 'react';
import { IconChevron, IconPlus, StateIcon } from '../Icons.jsx';
import { AssigneeDropdown, DueDateInput, Labels, PriorityDropdown, StartDateInput, StateDropdown } from '../Properties.jsx';
import { STATES } from '../../utils';

export default function ListView({ tasks, members, keyPrefix, onOpen, onUpdate, onAdd }) {
  const [collapsed, setCollapsed] = useState({});

  return (
    <div className="list-view">
      {STATES.map((s) => {
        const group = tasks.filter((t) => t.status === s.value).sort((a, b) => a.position - b.position);
        return (
          <div key={s.value} className="list-group">
            <div className="group-head" onClick={() => setCollapsed({ ...collapsed, [s.value]: !collapsed[s.value] })}>
              <IconChevron size={12} open={!collapsed[s.value]} />
              <StateIcon state={s.value} />
              <span className="group-name">{s.label}</span>
              <span className="group-count">{group.length}</span>
              <button className="icon-btn xs push" title="Add work item"
                      onClick={(e) => { e.stopPropagation(); onAdd(s.value); }}><IconPlus size={14} /></button>
            </div>
            {!collapsed[s.value] && group.map((t) => (
              <div key={t.id} className="list-row" onClick={() => onOpen(t)}>
                <span className="item-id">{keyPrefix}-{t.id}</span>
                <span className="item-title ellipsis">{t.title}</span>
                <div className="row-props">
                  <Labels labels={t.labels} />
                  <StateDropdown value={t.status} onChange={(v) => onUpdate(t, { status: v })} />
                  <PriorityDropdown value={t.priority} compact onChange={(v) => onUpdate(t, { priority: v })} />
                  <StartDateInput value={t.startDate} max={t.dueDate} compact onChange={(v) => onUpdate(t, { startDate: v })} />
                  <DueDateInput value={t.dueDate} min={t.startDate} overdue={t.overdue} onChange={(v) => onUpdate(t, { dueDate: v })} />
                  <AssigneeDropdown assignee={t.assignee} members={members} compact onChange={(v) => onUpdate(t, { assigneeId: v })} />
                </div>
              </div>
            ))}
            {!collapsed[s.value] && group.length === 0 && <div className="list-empty">No work items</div>}
          </div>
        );
      })}
    </div>
  );
}