import { useState, useCallback, useRef, useEffect, createContext, useContext } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Toast from './components/Toast.jsx';
import ReportModal from './components/ReportModal.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Analyze from './pages/Analyze.jsx';
import History from './pages/History.jsx';
import About from './pages/About.jsx';
import Settings from './pages/Settings.jsx';
import Login from './pages/Login.jsx';

// ─── Global App Context ───────────────────────────────────────────────────────
export const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}

// ─── Per-account history persistence (localStorage, keyed by username) ───────
// Each logged-in account (e.g. each Gmail-style username) gets its own
// isolated history list, saved locally in the browser.
function analysesStorageKey(username) {
  return `bugdetector_analyses_${username}`;
}

function loadAnalysesFor(username) {
  if (!username) return [];
  try {
    const saved = localStorage.getItem(analysesStorageKey(username));
    if (saved) return JSON.parse(saved);
  } catch { /* ignore corrupt/inaccessible storage */ }
  return [];
}

function saveAnalysesFor(username, analyses) {
  if (!username) return;
  try {
    localStorage.setItem(analysesStorageKey(username), JSON.stringify(analyses));
  } catch { /* ignore write errors (e.g. private browsing) */ }
}

function nextIdFor(analyses) {
  return analyses.reduce((max, a) => Math.max(max, a.id || 0), 0) + 1;
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Toast
  const [toastText, setToastText] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef(null);

  const showToast = useCallback((text) => {
    setToastText(text);
    setToastVisible(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2600);
  }, []);

  // History records - scoped per logged-in account, persisted to localStorage
  const currentUserRef = useRef(null);
  const [analyses, setAnalyses] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('bugdetector_user') || 'null');
      return loadAnalysesFor(savedUser?.username);
    } catch {
      return [];
    }
  });
  const nextId = useRef(nextIdFor(analyses));

  const addAnalysis = useCallback((record) => {
    const id = nextId.current++;
    const entry = { ...record, id };
    setAnalyses(prev => {
      const next = [entry, ...prev];
      saveAnalysesFor(currentUserRef.current?.username, next);
      return next;
    });
    return id;
  }, []);

  const deleteAnalysis = useCallback((id) => {
    setAnalyses(prev => {
      const next = prev.filter(r => r.id !== id);
      saveAnalysesFor(currentUserRef.current?.username, next);
      return next;
    });
  }, []);

  const clearAnalyses = useCallback(() => {
    setAnalyses([]);
    saveAnalysesFor(currentUserRef.current?.username, []);
  }, []);

  // Dashboard stats
  const [dashStats, setDashStats] = useState({
    bugsFound: 0,
    filesAnalyzed: 0,
    criticalIssues: 0,
    fixesGenerated: 0,
  });

  const [profileStats, setProfileStats] = useState({
    filesScanned: 0,
    fixesApplied: 0,
    projects: 0,
  });

  const addScanStats = useCallback((found) => {
    const critical = found.filter(f => f.sev === 'critical').length;
    setDashStats(prev => ({
      bugsFound: prev.bugsFound + found.length,
      filesAnalyzed: prev.filesAnalyzed + 1,
      criticalIssues: prev.criticalIssues + critical,
      fixesGenerated: prev.fixesGenerated,
    }));
    setProfileStats(prev => ({ ...prev, filesScanned: prev.filesScanned + 1 }));
  }, []);

  const addFixesApplied = useCallback((count) => {
    setDashStats(prev => ({ ...prev, fixesGenerated: prev.fixesGenerated + count }));
    setProfileStats(prev => ({ ...prev, fixesApplied: prev.fixesApplied + count }));
  }, []);

  // Auth - DEMO ONLY (see backend/AuthService.java). Persists only the
  // public profile (no password) so a refresh keeps you logged in.
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('bugdetector_user');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore corrupt/inaccessible storage */ }
    return null;
  });

  const login = useCallback((user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('bugdetector_user', JSON.stringify(user));
    } catch { /* ignore write errors */ }
    // Sync the editable profile shown in Settings/Navbar with the account.
    updateProfile({ name: user.name, email: user.email });
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('bugdetector_user');
    } catch { /* ignore */ }
  }, []);

  // Keep the history list in sync with whichever account is currently logged in.
  useEffect(() => {
    currentUserRef.current = currentUser;
    const loaded = loadAnalysesFor(currentUser?.username);
    setAnalyses(loaded);
    nextId.current = nextIdFor(loaded);
  }, [currentUser]);

  // Profile (name/email) - persisted in localStorage since there's no login system yet
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('bugdetector_profile');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore corrupt/inaccessible storage */ }
    return { name: 'Jordan Diaz', email: 'jordan@example.com' };
  });

  const updateProfile = useCallback((updates) => {
    setProfile(prev => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem('bugdetector_profile', JSON.stringify(next));
      } catch { /* ignore write errors (e.g. private browsing) */ }
      return next;
    });
  }, []);

  // Settings
  const [appSettings, setAppSettings] = useState({
    autoanalyze: false,
    strict: true,
    savehistory: true,
    alertcritical: true,
    weeklyemail: true,
    fixready: true,
    productupdates: false,
  });

  const toggleSetting = useCallback((key) => {
    setAppSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Theme / font / size
  const [theme, setTheme] = useState('dark');
  const [fontBody, setFontBody] = useState('Inter');
  const [fontScale, setFontScale] = useState('1');
  const [selectedFont, setSelectedFont] = useState('Inter');
  const [selectedSize, setSelectedSize] = useState('1');

  const applyTheme = useCallback((mode) => {
    setTheme(mode);
    document.body.setAttribute('data-theme', mode);
  }, []);

  const applyFont = useCallback((name) => {
    setSelectedFont(name);
    document.documentElement.style.setProperty('--font-body', `'${name}', sans-serif`);
  }, []);

  const applySize = useCallback((size) => {
    setSelectedSize(size);
    document.documentElement.style.setProperty('--font-scale', size);
  }, []);

  // Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, icon: 'critical', text: 'Critical bug found in <b>main.py</b> — hardcoded credential on line 9.', time: '2 minutes ago', unread: true },
    { id: 2, icon: 'success', text: 'Fix suggestions generated for <b>auth.service.ts</b> (2 issues).', time: '18 minutes ago', unread: true },
    { id: 3, icon: 'warning', text: '<b>UserController.java</b> flagged 8 issues, 3 of them critical.', time: '3 hours ago', unread: true },
    { id: 4, icon: 'info', text: 'Weekly summary report is ready to view.', time: 'Yesterday', unread: false },
    { id: 5, icon: 'success', text: '<b>api_routes.go</b> scanned clean — no issues found.', time: 'Yesterday', unread: false },
  ]);
  const notifId = useRef(100);

  const pushNotification = useCallback((icon, text) => {
    const id = notifId.current++;
    setNotifications(prev => [{ id, icon, text, time: 'Just now', unread: true }, ...prev]);
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  }, []);

  // Report modal
  const [reportModal, setReportModal] = useState({ open: false, body: null });

  const openReportModal = useCallback((body) => setReportModal({ open: true, body }), []);
  const closeReportModal = useCallback(() => setReportModal({ open: false, body: null }), []);

  // Navigation helper
  const goTo = useCallback((path, state) => {
    navigate(path, { state });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [navigate]);

  const currentPage = location.pathname === '/'
    ? 'dashboard'
    : location.pathname.slice(1);

  const ctx = {
    showToast,
    currentUser, login, logout,
    analyses, addAnalysis, deleteAnalysis, clearAnalyses,
    dashStats, profileStats, addScanStats, addFixesApplied,
    appSettings, toggleSetting,
    profile, updateProfile,
    theme, applyTheme,
    selectedFont, applyFont,
    selectedSize, applySize,
    notifications, pushNotification, markAllRead,
    openReportModal, closeReportModal,
    goTo, currentPage,
  };

  if (!currentUser) {
    return (
      <AppContext.Provider value={ctx}>
        <div className="canvas">
          <Login />
        </div>
        <Toast text={toastText} visible={toastVisible} />
      </AppContext.Provider>
    );
  }

  return (
    <AppContext.Provider value={ctx}>
      <div className="canvas">
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analyze" element={<Analyze />} />
          <Route path="/history" element={<History />} />
          <Route path="/about" element={<About />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
        <footer>AI Bug Detector &amp; Fix Suggester · v2.4 · All systems operational</footer>
      </div>
      <ReportModal
        open={reportModal.open}
        body={reportModal.body}
        onClose={closeReportModal}
      />
      <Toast text={toastText} visible={toastVisible} />
    </AppContext.Provider>
  );
}
