import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { projectKey } from '../utils';
import { IconBell, IconChart, IconGrid, IconHome, IconSearch } from './Icons.jsx';
import { WsLogo } from './WorkspaceSwitcher.jsx';

/** Quick search (Ctrl/⌘ + K): jump to a page, workspace or project. */
export default function CommandPalette({ onClose }) {
  const { workspaces, projects, current, setCurrentId } = useWorkspace();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  const items = useMemo(() => {
    const all = [
      { group: 'Pages', label: 'Home', icon: <IconHome size={15} />, to: '/' },
      { group: 'Pages', label: 'Inbox', icon: <IconBell size={15} />, to: '/notifications' },
      { group: 'Pages', label: 'All workspaces', icon: <IconGrid size={15} />, to: '/workspaces' },
      ...projects.flatMap((p) => [
        { group: 'Projects', label: p.name, hint: p.workspaceName, icon: <span className="proj-key">{projectKey(p.name)}</span>, to: `/projects/${p.id}` },
        ...(p.myRole !== 'MEMBER'
          ? [{ group: 'Projects', label: `${p.name} · Dashboard`, hint: p.workspaceName, icon: <IconChart size={15} />, to: `/projects/${p.id}/dashboard` }]
          : []),
      ]),
      ...workspaces.map((w) => ({
        group: 'Workspaces', label: w.name, hint: w.id === current?.id ? 'Current' : w.myRole.toLowerCase(),
        icon: <WsLogo ws={w} size="xs" />, to: `/workspaces/${w.id}`, workspaceId: w.id,
      })),
    ];
    const needle = q.trim().toLowerCase();
    return needle ? all.filter((i) => i.label.toLowerCase().includes(needle)) : all;
  }, [q, projects, workspaces, current]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item) => {
    if (!item) return;
    if (item.workspaceId) setCurrentId(item.workspaceId);
    navigate(item.to);
    onClose();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(items[active]); }
  };

  let lastGroup = null;
  return (
    <div className="modal-backdrop palette-backdrop" onMouseDown={onClose}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <IconSearch size={17} />
          <input autoFocus placeholder="Search projects, workspaces and pages…" value={q}
                 onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} />
          <kbd>Esc</kbd>
        </div>
        <div className="palette-list" ref={listRef}>
          {items.map((item, i) => {
            const header = item.group !== lastGroup ? <div className="palette-group">{item.group}</div> : null;
            lastGroup = item.group;
            return (
              <div key={`${item.to}-${i}`}>
                {header}
                <button className={`palette-item ${i === active ? 'active' : ''}`} data-active={i === active}
                        onMouseEnter={() => setActive(i)} onClick={() => go(item)}>
                  <span className="palette-icon">{item.icon}</span>
                  <span className="ellipsis">{item.label}</span>
                  {item.hint && <span className="muted small push nowrap">{item.hint}</span>}
                </button>
              </div>
            );
          })}
          {items.length === 0 && <div className="palette-empty">No results for “{q}”</div>}
        </div>
      </div>
    </div>
  );
}
