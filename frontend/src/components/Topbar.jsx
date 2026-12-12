import { Link } from 'react-router-dom';
import { IconBell, IconPanel, IconSearch } from './Icons.jsx';
import { ThemeToggle } from './ThemeSwitch.jsx';
import UserMenu from './UserMenu.jsx';
import WorkspaceSwitcher from './WorkspaceSwitcher.jsx';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** Top bar: workspace switcher, sidebar toggle, quick search, theme switch, inbox and profile. */
export default function Topbar({ onToggleNav, onOpenSearch, unread, onSignOut }) {
  return (
    <header className="topbar">
      <div className="tb-left">
        <WorkspaceSwitcher />
        <button className="tb-btn" onClick={onToggleNav} title="Toggle sidebar" aria-label="Toggle sidebar"><IconPanel size={17} /></button>
      </div>

      <button className="tb-search" onClick={onOpenSearch} aria-label="Search">
        <IconSearch size={15} />
        <span>Search projects and workspaces</span>
        <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      <div className="tb-right">
        <button className="tb-btn tb-search-icon" onClick={onOpenSearch} aria-label="Search"><IconSearch size={17} /></button>
        <ThemeToggle />
        <Link to="/notifications" className="tb-btn" title="Inbox" aria-label={`Inbox${unread ? `, ${unread} unread` : ''}`}>
          <IconBell size={17} />
          {unread > 0 && <span className="tb-dot">{unread > 9 ? '9+' : unread}</span>}
        </Link>
        <UserMenu onSignOut={onSignOut} />
      </div>
    </header>
  );
}