import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import api from './api';
import { useAuth } from './AuthContext.jsx';
import { WorkspaceProvider } from './WorkspaceContext.jsx';
import Topbar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import GlobalDialogs from './components/GlobalDialogs.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Workspaces from './pages/Workspaces.jsx';
import WorkspaceDetail from './pages/WorkspaceDetail.jsx';
import ProjectIssues from './pages/ProjectIssues.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Notifications from './pages/Notifications.jsx';

const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

/** Signed-in layout: top bar, collapsible sidebar and the page content. */
function Shell() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  // Sidebar: open on desktop (remembered), hidden drawer on phones
  const [navOpen, setNavOpen] = useState(() => !isMobile() && localStorage.getItem('sidebar') !== 'closed');

  const toggleNav = useCallback(() => setNavOpen((o) => {
    if (!isMobile()) localStorage.setItem('sidebar', o ? 'closed' : 'open');
    return !o;
  }), []);
  const closeNavOnMobile = useCallback(() => isMobile() && setNavOpen(false), []);

  useEffect(() => {
    const load = () => api.get('/notifications/unread-count').then((r) => setUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [location.pathname]);

  // Ctrl / ⌘ + K opens quick search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen((o) => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const signOut = () => {
    setConfirmSignOut(false);
    localStorage.removeItem('workspaceId');
    logout();
    navigate('/login');
  };

  return (
    <WorkspaceProvider>
      <div className="app">
        <Topbar onToggleNav={toggleNav} onOpenSearch={() => setSearchOpen(true)} unread={unread} onSignOut={() => setConfirmSignOut(true)} />
        <div className="app-body">
          <Sidebar open={navOpen} unread={unread} onNavigate={closeNavOnMobile} />
          {navOpen && <div className="nav-backdrop" onClick={() => setNavOpen(false)} />}
          <main className="main">
            <Routes>
              <Route path="/" element={<Workspaces />} />
              <Route path="/workspaces" element={<Workspaces />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/workspaces/:id" element={<WorkspaceDetail />} />
              <Route path="/projects/:id" element={<ProjectIssues />} />
              <Route path="/projects/:id/dashboard" element={<Dashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
      <GlobalDialogs />
      {searchOpen && <CommandPalette onClose={() => setSearchOpen(false)} />}
      {confirmSignOut && (
        <ConfirmDialog
          title="Sign out of TaskFlow?"
          message="You'll need to sign in again to access your workspaces."
          confirmLabel="Sign out"
          danger
          onConfirm={signOut}
          onCancel={() => setConfirmSignOut(false)}
        />
      )}
    </WorkspaceProvider>
  );
}

export default function App() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return <Shell />;
}
