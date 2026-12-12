import { useRef, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { useDismiss } from '../hooks.js';
import { avatarColor, initials } from '../utils';
import { IconLogout } from './Icons.jsx';
import { ThemeSegmented } from './ThemeSwitch.jsx';

/** Profile menu: who you are, the theme selector, and sign out. */
export default function UserMenu({ onSignOut }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(ref, open, () => setOpen(false));

  return (
    <div className="user-menu" ref={ref}>
      <button className="user-btn" onClick={() => setOpen(!open)} title={user.name} aria-haspopup="menu" aria-expanded={open}>
        <span className="avatar" style={{ width: 28, height: 28, fontSize: 11, background: avatarColor(user.id) }}>{initials(user.name)}</span>
      </button>
      {open && (
        <div className="menu user-pop" role="menu">
          <div className="user-pop-head">
            <span className="avatar" style={{ width: 36, height: 36, fontSize: 13, background: avatarColor(user.id) }}>{initials(user.name)}</span>
            <div className="user-pop-text">
              <strong className="ellipsis">{user.name}</strong>
              <span className="muted small ellipsis">{user.email}</span>
            </div>
          </div>
          <div className="dd-sep" />
          <div className="menu-label">Appearance</div>
          <div className="menu-pad"><ThemeSegmented /></div>
          <div className="dd-sep" />
          <button className="ws-item action danger" onClick={() => { setOpen(false); onSignOut(); }}>
            <span className="ws-item-icon"><IconLogout size={14} /></span><span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
