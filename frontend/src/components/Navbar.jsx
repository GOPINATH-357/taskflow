import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const panelRef = useRef(null);

  // Poll the unread count every 15 seconds
  useEffect(() => {
    const load = () => api.get('/notifications/unread-count').then((r) => setCount(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const close = (e) => panelRef.current && !panelRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const toggle = async () => {
    if (!open) {
      const { data } = await api.get('/notifications');
      setItems(data);
    }
    setOpen(!open);
  };

  const openItem = async (n) => {
    if (!n.read) {
      await api.patch(`/notifications/${n.id}/read`);
      setCount((c) => Math.max(0, c - 1));
    }
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  const readAll = async () => {
    await api.patch('/notifications/read-all');
    setItems(items.map((i) => ({ ...i, read: true })));
    setCount(0);
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">▦ TaskFlow</Link>
      <div className="nav-right">
        <div className="bell-wrap" ref={panelRef}>
          <button className="icon-btn" onClick={toggle} aria-label="Notifications">
            🔔{count > 0 && <span className="badge">{count}</span>}
          </button>
          {open && (
            <div className="notif-panel">
              <div className="notif-head">
                <strong>Notifications</strong>
                {items.some((i) => !i.read) && <button className="link-btn" onClick={readAll}>Mark all read</button>}
              </div>
              {items.length === 0 && <p className="muted pad">No notifications yet</p>}
              {items.map((n) => (
                <div key={n.id} className={`notif ${n.read ? '' : 'unread'}`} onClick={() => openItem(n)}>
                  <div>{n.message}</div>
                  <small className="muted">{new Date(n.createdAt).toLocaleString()}</small>
                </div>
              ))}
            </div>
          )}
        </div>
        <span className="muted">{user?.name}</span>
        <button className="btn secondary" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
      </div>
    </header>
  );
}
