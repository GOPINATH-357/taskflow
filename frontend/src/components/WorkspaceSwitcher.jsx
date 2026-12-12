import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../WorkspaceContext.jsx';
import { useDismiss } from '../hooks.js';
import { avatarColor, initials } from '../utils';
import { IconDown, IconGrid, IconPlus } from './Icons.jsx';

/** Square workspace logo with initials, coloured per workspace. */
export function WsLogo({ ws, size = 'md' }) {
  return (
    <span className={`ws-logo ${size}`} style={{ background: avatarColor(ws?.id ?? 0) }}>
      {ws ? initials(ws.name) || 'W' : 'T'}
    </span>
  );
}

const plural = (n) => `${n} member${n !== 1 ? 's' : ''}`;

/** Workspace picker in the top-left of the top bar (like Plane). */
export default function WorkspaceSwitcher() {
  const { workspaces, current, setCurrentId, openCreateWorkspace } = useWorkspace();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(ref, open, () => setOpen(false));

  return (
    <div className="ws-switch" ref={ref}>
      <button className={`ws-btn ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open}>
        <WsLogo ws={current} size="xs" />
        <span className="ws-name">{current?.name || 'TaskFlow'}</span>
        <IconDown size={14} />
      </button>

      {open && (
        <div className="ws-menu menu" role="menu">
          <div className="menu-label">Workspaces</div>
          {workspaces.map((w) => (
            <button key={w.id} className={`ws-item ${w.id === current?.id ? 'active' : ''}`}
                    onClick={() => { setCurrentId(w.id); setOpen(false); navigate(`/workspaces/${w.id}`); }}>
              <WsLogo ws={w} size="sm" />
              <span className="ws-item-text">
                <span className="ws-item-name">{w.name}</span>
                <span className="ws-item-sub">{plural(w.memberCount)} · {w.myRole.toLowerCase()}</span>
              </span>
              {w.id === current?.id && <span className="ws-check">✓</span>}
            </button>
          ))}
          {workspaces.length === 0 && <div className="menu-empty">No workspaces yet</div>}
          <div className="dd-sep" />
          <button className="ws-item action" onClick={() => { setOpen(false); openCreateWorkspace(); }}>
            <span className="ws-item-icon"><IconPlus size={14} /></span><span>Create workspace</span>
          </button>
          <button className="ws-item action" onClick={() => { setOpen(false); navigate('/workspaces'); }}>
            <span className="ws-item-icon"><IconGrid size={14} /></span><span>View all workspaces</span>
          </button>
        </div>
      )}
    </div>
  );
}
