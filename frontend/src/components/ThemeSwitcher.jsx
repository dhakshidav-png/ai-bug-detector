import { useApp } from '../App.jsx';

export default function ThemeSwitcher() {
  const { theme, applyTheme, showToast } = useApp();

  const handleTheme = (mode) => {
    applyTheme(mode);
    showToast(`Theme set to ${mode === 'light' ? 'Light' : 'Dark'}`);
  };

  return (
    <div className="theme-options">
      <button
        className={`theme-option${theme === 'dark' ? ' selected' : ''}`}
        onClick={() => handleTheme('dark')}
      >
        <div className="theme-preview">
          <div className="tp-side" style={{ background: '#1E293B' }} />
          <div className="tp-main" style={{ background: '#0F172A' }} />
        </div>
        <span>Dark</span>
      </button>
      <button
        className={`theme-option${theme === 'light' ? ' selected' : ''}`}
        onClick={() => handleTheme('light')}
      >
        <div className="theme-preview">
          <div className="tp-side" style={{ background: '#E2E8F0' }} />
          <div className="tp-main" style={{ background: '#F1F5F9' }} />
        </div>
        <span>Light</span>
      </button>
    </div>
  );
}
