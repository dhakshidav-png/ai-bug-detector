import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App.jsx';

function notifIconSvg(type) {
  if (type === 'critical') return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
  if (type === 'warning') return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="8" y="6" width="8" height="12" rx="4" />
      <path d="M8 10H4M16 10h4M8 15H4M16 15h4" />
    </svg>
  );
  if (type === 'success') return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { notifications, markAllRead, showToast } = useApp();

  const unreadCount = notifications.filter(n => n.unread).length;

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const handleMarkAllRead = (e) => {
    e.stopPropagation();
    markAllRead();
    showToast('All notifications marked as read');
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate('/history');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className={`icon-btn${open ? ' open' : ''}`}
        aria-label="Notifications"
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && <span className="notif-dot" />}
      </button>

      <div className={`dropdown-panel${open ? ' show' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="dropdown-header">
          <h4>Notifications</h4>
          <button className="link-btn" onClick={handleMarkAllRead}>Mark all read</button>
        </div>
        <div className="notif-list">
          {notifications.map(n => (
            <div key={n.id} className={`notif-item${n.unread ? ' unread' : ''}`}>
              <div className={`notif-icon ${n.icon}`}>{notifIconSvg(n.icon)}</div>
              <div>
                <div className="notif-text" dangerouslySetInnerHTML={{ __html: n.text }} />
                <div className="notif-time">{n.time}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="dropdown-footer">
          <button onClick={handleViewAll}>View all activity</button>
        </div>
      </div>
    </div>
  );
}
