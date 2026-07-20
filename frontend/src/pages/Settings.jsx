import { useState } from 'react';
import { useApp } from '../App.jsx';
import ThemeSwitcher from '../components/ThemeSwitcher.jsx';

const TOGGLE_LABELS = {
  autoanalyze: 'Auto-analyze on paste',
  strict: 'Strict mode',
  savehistory: 'Save analyzed files to History',
  alertcritical: 'Critical issue alerts',
  weeklyemail: 'Weekly summary email',
  fixready: 'Fix suggestion ready alerts',
  productupdates: 'Product updates',
};

function Toggle({ on, onClick }) {
  return (
    <button
      className={`toggle${on ? ' on' : ''}`}
      onClick={onClick}
      aria-pressed={on}
    />
  );
}

export default function Settings() {
  const {
    appSettings, toggleSetting, showToast,
    selectedFont, applyFont,
    selectedSize, applySize,
    clearAnalyses,
    profile, updateProfile,
  } = useApp();

  const [activeTab, setActiveTab] = useState('appearance');
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [emailDraft, setEmailDraft] = useState(profile.email);

  const handleSaveProfile = () => {
    updateProfile({ name: nameDraft.trim() || profile.name, email: emailDraft.trim() || profile.email });
    showToast('Profile saved');
  };

  const handleToggle = (key) => {
    toggleSetting(key);
    const newVal = !appSettings[key];
    showToast(`${TOGGLE_LABELS[key]} turned ${newVal ? 'on' : 'off'}`);
  };

  const handleFont = (name) => {
    applyFont(name);
    showToast(`Font style set to ${name}`);
  };

  const handleSize = (size, label) => {
    applySize(size);
    showToast(`Font size set to ${label}`);
  };

  const TABS = [
    { key: 'appearance', label: 'Appearance' },
    { key: 'scanning', label: 'Scanning' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'account', label: 'Account' },
  ];

  const FONTS = [
    { name: 'Inter', label: 'Inter', style: { fontFamily: "'Inter', sans-serif" } },
    { name: 'Space Grotesk', label: 'Grotesk', style: { fontFamily: "'Space Grotesk', sans-serif" } },
    { name: 'Source Serif 4', label: 'Serif', style: { fontFamily: "'Source Serif 4', serif" } },
    { name: 'JetBrains Mono', label: 'Mono', style: { fontFamily: "'JetBrains Mono', monospace" } },
  ];

  const SIZES = [
    { value: '0.85', label: 'Small' },
    { value: '1', label: 'Medium' },
    { value: '1.3', label: 'Large' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your appearance, scanning preferences, and account.</p>
      </div>
      <div className="page-inner">
        <div className="settings-layout">
          <div className="settings-nav">
            {TABS.map(t => (
              <button
                key={t.key}
                className={activeTab === t.key ? 'active' : ''}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="settings-main">

            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <div className="settings-tab">
                <div className="panel">
                  <div className="panel-header"><h3>Theme</h3></div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Color theme</div>
                      <div className="setting-desc">Choose how AI Bug Detector looks on your device.</div>
                    </div>
                    <ThemeSwitcher />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Font style</div>
                      <div className="setting-desc">Changes the typeface used across the whole app.</div>
                    </div>
                    <div className="font-options">
                      {FONTS.map(f => (
                        <button
                          key={f.name}
                          className={`font-option${selectedFont === f.name ? ' selected' : ''}`}
                          onClick={() => handleFont(f.name)}
                        >
                          <span className="fo-preview" style={f.style}>Ag</span>
                          <span>{f.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Font size</div>
                      <div className="setting-desc">Adjusts the base text size across the app for readability.</div>
                    </div>
                    <div className="size-options">
                      {SIZES.map(s => (
                        <button
                          key={s.value}
                          className={`size-option${selectedSize === s.value ? ' selected' : ''}`}
                          onClick={() => handleSize(s.value, s.label)}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Preview</div>
                      <div className="setting-desc">This sample text resizes immediately when you change the setting above.</div>
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', flexShrink: 0 }}>Aa Bb 123</div>
                  </div>
                </div>
              </div>
            )}

            {/* SCANNING TAB */}
            {activeTab === 'scanning' && (
              <div className="settings-tab">
                <div className="panel">
                  <div className="panel-header"><h3>Scanning preferences</h3></div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Default language</div>
                      <div className="setting-desc">Pre-select this language when opening the Analyze page.</div>
                    </div>
                    <select className="settings-select">
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="typescript">TypeScript</option>
                      <option value="java">Java</option>
                      <option value="go">Go</option>
                      <option value="c">C</option>
                    </select>
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Auto-analyze on paste</div>
                      <div className="setting-desc">Run a scan automatically the moment code is pasted into the editor, instead of waiting for you to click Analyze.</div>
                    </div>
                    <Toggle on={appSettings.autoanalyze} onClick={() => handleToggle('autoanalyze')} />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Strict mode</div>
                      <div className="setting-desc">Also flag style and best-practice issues (like console logging or var usage), not just bugs and security risks.</div>
                    </div>
                    <Toggle on={appSettings.strict} onClick={() => handleToggle('strict')} />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Save analyzed files to History</div>
                      <div className="setting-desc">Keep a record of every scan — filename, language, and severity — so you can revisit it later.</div>
                    </div>
                    <Toggle on={appSettings.savehistory} onClick={() => handleToggle('savehistory')} />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Max issues per rule</div>
                      <div className="setting-desc">Limit how many matches of the same issue type are reported in one scan, to keep results readable.</div>
                    </div>
                    <select className="settings-select">
                      <option>3</option>
                      <option defaultValue>5</option>
                      <option>10</option>
                      <option>No limit</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === 'notifications' && (
              <div className="settings-tab">
                <div className="panel">
                  <div className="panel-header"><h3>Notifications</h3></div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Critical issue alerts</div>
                      <div className="setting-desc">Get notified the moment a scan finds a critical-severity bug, like a hardcoded secret or unhandled exception.</div>
                    </div>
                    <Toggle on={appSettings.alertcritical} onClick={() => handleToggle('alertcritical')} />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Weekly summary email</div>
                      <div className="setting-desc">A digest of bugs found and fixes generated across all your files, sent every Monday morning.</div>
                    </div>
                    <Toggle on={appSettings.weeklyemail} onClick={() => handleToggle('weeklyemail')} />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Fix suggestion ready</div>
                      <div className="setting-desc">Notify when a fix suggestion has been generated for an issue found in your code.</div>
                    </div>
                    <Toggle on={appSettings.fixready} onClick={() => handleToggle('fixready')} />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Product updates</div>
                      <div className="setting-desc">Occasional news about new detection rules, supported languages, and features.</div>
                    </div>
                    <Toggle on={appSettings.productupdates} onClick={() => handleToggle('productupdates')} />
                  </div>
                </div>
              </div>
            )}

            {/* ACCOUNT TAB */}
            {activeTab === 'account' && (
              <div className="settings-tab">
                <div className="panel">
                  <div className="panel-header"><h3>Profile</h3></div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Name</div>
                      <div className="setting-desc">Shown on shared reports and exported PDFs.</div>
                    </div>
                    <input
                      className="settings-input"
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                    />
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Email</div>
                      <div className="setting-desc">Used for sign-in and notification delivery.</div>
                    </div>
                    <input
                      className="settings-input"
                      type="email"
                      value={emailDraft}
                      onChange={(e) => setEmailDraft(e.target.value)}
                    />
                  </div>
                  <div className="setting-row">
                    <div></div>
                    <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '8px 16px' }} onClick={handleSaveProfile}>
                      Save profile
                    </button>
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Plan</div>
                      <div className="setting-desc">You're on the Pro plan — unlimited scans, full history, and PDF export.</div>
                    </div>
                    <span className="plan-badge">★ Pro</span>
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">API key</div>
                      <div className="setting-desc">Use this key to run scans from your CI pipeline or CLI.</div>
                    </div>
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: '0.75rem', padding: '8px 14px' }}
                      onClick={() => showToast('API key regenerated')}
                    >
                      Regenerate key
                    </button>
                  </div>
                </div>
                <div className="panel">
                  <div className="panel-header"><h3 style={{ color: 'var(--critical)' }}>Danger zone</h3></div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Delete all analysis history</div>
                      <div className="setting-desc">Permanently remove every scan record, including saved errors and fix suggestions. This can't be undone.</div>
                    </div>
                    <button
                      className="btn danger-btn"
                      style={{ fontSize: '0.75rem', padding: '8px 14px' }}
                      onClick={() => { clearAnalyses(); showToast('History cleared'); }}
                    >
                      Delete history
                    </button>
                  </div>
                  <div className="setting-row">
                    <div>
                      <div className="setting-label">Delete account</div>
                      <div className="setting-desc">Permanently delete your account and all associated data.</div>
                    </div>
                    <button
                      className="btn danger-btn"
                      style={{ fontSize: '0.75rem', padding: '8px 14px' }}
                      onClick={() => showToast('Account deletion (demo only)')}
                    >
                      Delete account
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
