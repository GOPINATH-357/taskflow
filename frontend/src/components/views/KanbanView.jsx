import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { IconPlus, StateIcon } from '../Icons.jsx';
import { AssigneeDropdown, DateRangeChip, DueDateInput, Labels, PriorityDropdown } from '../Properties.jsx';
import { STATES } from '../../utils';

export default function KanbanView({ tasks, members, keyPrefix, dragDisabled, onOpen, onUpdate, onMove, onAdd }) {
  const onDragEnd = ({ source, destination, draggableId }) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    onMove(Number(draggableId), destination.droppableId, destination.index);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="kanban">
        {STATES.map((s) => {
          const col = tasks.filter((t) => t.status === s.value).sort((a, b) => a.position - b.position);
          return (
            <div key={s.value} className="kb-col">
              <div className="kb-head">
                <StateIcon state={s.value} />
                <span className="group-name">{s.label}</span>
                <span className="group-count">{col.length}</span>
                <button className="icon-btn xs push" title="Add work item" onClick={() => onAdd(s.value)}><IconPlus size={14} /></button>
              </div>
              <Droppable droppableId={s.value} isDropDisabled={dragDisabled}>
                {(provided, snapshot) => (
                  <div className={`kb-body ${snapshot.isDraggingOver ? 'over' : ''}`} ref={provided.innerRef} {...provided.droppableProps}>
                    {col.map((t, i) => (
                      <Draggable key={t.id} draggableId={String(t.id)} index={i} isDragDisabled={dragDisabled}>
                        {(p, snap) => (
                          <div className={`kb-card ${snap.isDragging ? 'dragging' : ''}`} ref={p.innerRef}
                               {...p.draggableProps} {...p.dragHandleProps} onClick={() => onOpen(t)}>
                            <div className="item-id">{keyPrefix}-{t.id}</div>
                            <div className="kb-title">{t.title}</div>
                            <div className="kb-props">
                              <PriorityDropdown value={t.priority} compact onChange={(v) => onUpdate(t, { priority: v })} />
                              {t.startDate
                                ? <DateRangeChip start={t.startDate} due={t.dueDate} overdue={t.overdue} />
                                : <DueDateInput value={t.dueDate} overdue={t.overdue} compact onChange={(v) => onUpdate(t, { dueDate: v })} />}
                              <Labels labels={t.labels} />
                              <span className="push" />
                              <AssigneeDropdown assignee={t.assignee} members={members} compact onChange={(v) => onUpdate(t, { assigneeId: v })} />
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    <button className="kb-add" onClick={() => onAdd(s.value)}><IconPlus size={14} /> New work item</button>
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}