import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { IconBell } from '../components/Icons.jsx';
import Loading from '../components/Loading.jsx';
import { timeAgo } from '../utils';

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [tab, setTab] = useState('all');

  useEffect(() => { api.get('/notifications').then((r) => setItems(r.data)); }, []);

  const open = async (n) => {
    if (!n.read) await api.patch(`/notifications/${n.id}/read`);
    if (n.link) navigate(n.link);
    else setItems(items.map((i) => (i.id === n.id ? { ...i, read: true } : i)));
  };

  const readAll = async () => {
    await api.patch('/notifications/read-all');
    setItems(items.map((i) => ({ ...i, read: true })));
  };

  if (!items) return <Loading />;
  const shown = tab === 'unread' ? items.filter((i) => !i.read) : items;
  const unread = items.filter((i) => !i.read).length;

  return (
    <div className="page narrow">
      <header className="page-head plain">
        <h1>Inbox</h1>
        {unread > 0 && <button className="btn ghost" onClick={readAll}>Mark all as read</button>}
      </header>
      <div className="tabs">
        <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All</button>
        <button className={tab === 'unread' ? 'on' : ''} onClick={() => setTab('unread')}>Unread <span className="group-count">{unread}</span></button>
      </div>
      <div className="inbox">
        {shown.map((n) => (
          <button key={n.id} className={`inbox-item ${n.read ? '' : 'unread'}`} onClick={() => open(n)}>
            <span className="inbox-dot" />
            <span className="inbox-msg">{n.message}</span>
            <span className="muted small">{timeAgo(n.createdAt)}</span>
          </button>
        ))}
        {shown.length === 0 && (
          <div className="empty-state"><IconBell size={28} /><h3>You're all caught up</h3><p className="muted">New notifications will show up here.</p></div>
        )}
      </div>
    </div>
  );
}
