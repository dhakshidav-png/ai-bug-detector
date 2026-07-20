import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../App.jsx';
import NotificationBell from './NotificationBell.jsx';

const NAV_LINKS = [
  { label: 'Dashboard', path: '/', key: 'dashboard' },
  { label: 'Analyze', path: '/analyze', key: 'analyze' },
  { label: 'History', path: '/history', key: 'history' },
  { label: 'About', path: '/about', key: 'about' },
  { label: 'Settings', path: '/settings', key: 'settings' },
];

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map(p => p[0]?.toUpperCase() ?? '').join('');
  return initials || '?';
}

function ProfileDropdown({ profile, profileStats, onGoto, showToast, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const initials = getInitials(profile.name);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className={`avatar${open ? ' open' : ''}`}
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
      >
        {initials}
      </button>
      <div
        className={`dropdown-panel profile-panel${open ? ' show' : ''}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="profile-top">
          <div className="profile-avatar-lg">{initials}</div>
          <div>
            <div className="profile-name">{profile.name}</div>
            <div className="profile-email">{profile.email}</div>
          </div>
        </div>
        <div className="profile-stats">
          <div className="profile-stat">
            <div className="profile-stat-value">{profileStats.filesScanned.toLocaleString()}</div>
            <div className="profile-stat-label">Files scanned</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat-value">{profileStats.fixesApplied.toLocaleString()}</div>
            <div className="profile-stat-label">Fixes applied</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat-value">{profileStats.projects.toLocaleString()}</div>
            <div className="profile-stat-label">Projects</div>
          </div>
        </div>
        <div className="profile-plan">
          <div>
            <div className="setting-label" style={{ marginBottom: 2 }}>Pro plan</div>
            <div className="setting-desc">Unlimited scans · renews Jul 24, 2026</div>
          </div>
          <span className="plan-badge">★ Pro</span>
        </div>
        <div className="profile-menu">
          <button
            className="profile-menu-item"
            onClick={() => { setOpen(false); onGoto('/settings'); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3" />
              <path d="M7 20.5a5 5 0 0 1 10 0" />
            </svg>
            Manage account
          </button>
          <button
            className="profile-menu-item"
            onClick={() => { setOpen(false); onGoto('/settings'); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v6m0 10v6M4.2 4.2l4.2 4.2m7.2 7.2 4.2 4.2M1 12h6m10 0h6M4.2 19.8l4.2-4.2m7.2-7.2 4.2-4.2" />
            </svg>
            Appearance
          </button>
          <button
            className="profile-menu-item"
            onClick={() => { setOpen(false); onGoto('/history'); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3v18h18" /><path d="M18.7 8 13 13.7l-4-4L3 16" />
            </svg>
            My scan history
          </button>
          <button
            className="profile-menu-item"
            onClick={() => { setOpen(false); onGoto('/about'); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
            </svg>
            About this app
          </button>
          <button
            className="profile-menu-item danger"
            onClick={() => { setOpen(false); onLogout(); showToast('Signed out'); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" /><path d="M21 12H9" />
            </svg>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast, profileStats, profile, logout } = useApp();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleGoto = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <div className="logo" style={{ cursor: 'pointer' }} onClick={() => handleGoto('/')}>
          <div className="logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="8" y="6" width="8" height="12" rx="4" />
              <path d="M8 10H4M16 10h4M8 15H4M16 15h4M10 6V4M14 6V4" />
            </svg>
          </div>
          <span>AI Bug Detector</span>
        </div>
        <div className="nav-links">
          {NAV_LINKS.map(link => (
            <button
              key={link.key}
              className={`nav-link${isActive(link.path) ? ' active' : ''}`}
              onClick={() => handleGoto(link.path)}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
      <div className="nav-right">
        <NotificationBell />
        <ProfileDropdown
          profile={profile}
          profileStats={profileStats}
          onGoto={handleGoto}
          showToast={showToast}
          onLogout={logout}
        />
      </div>
    </nav>
  );
}
