export default function About() {
  return (
    <div>
      <div className="page-header">
        <h1>About</h1>
        <p>What AI Bug Detector is, how it works, and what's under the hood.</p>
      </div>
      <div className="page-inner">

        <div className="panel">
          <div className="panel-body">
            <div className="about-hero">
              <div className="about-hero-icon">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="8" y="6" width="8" height="12" rx="4" />
                  <path d="M8 10H4M16 10h4M8 15H4M16 15h4M10 6V4M14 6V4" />
                </svg>
              </div>
              <div>
                <h2>AI Bug Detector &amp; Fix Suggester</h2>
                <p>A lightweight static-analysis tool that scans source code for common bugs, security risks, and style issues — then suggests a concrete fix for each one, right next to the problem it solves.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="about-grid">
          <div className="panel about-card">
            <div className="panel-body">
              <h3>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
                </svg>
                How it works
              </h3>
              <p>Paste code into the Analyze page, pick a language, and run a scan. The engine checks the code against a set of known bug patterns — things like unhandled exceptions, hardcoded secrets, loose equality, and unchecked errors — and reports each match with its line number and a suggested rewrite.</p>
            </div>
          </div>
          <div className="panel about-card">
            <div className="panel-body">
              <h3>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m9 11 3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                What it checks for
              </h3>
              <ul>
                <li>Unhandled or silently swallowed exceptions</li>
                <li>Hardcoded credentials and secrets</li>
                <li>Unsafe patterns (eval, loose equality, unchecked casts)</li>
                <li>Missing null/nil checks after lookups</li>
                <li>Resource handling (files left open, leaks)</li>
                <li>Style issues when strict mode is on</li>
              </ul>
            </div>
          </div>
          <div className="panel about-card">
            <div className="panel-body">
              <h3>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 17l6-6-6-6" /><path d="M12 19h8" />
                </svg>
                Supported languages
              </h3>
              <div className="tech-pills">
                <span className="tech-pill">Python</span>
                <span className="tech-pill">JavaScript</span>
                <span className="tech-pill">TypeScript</span>
                <span className="tech-pill">Java</span>
                <span className="tech-pill">Go</span>
              </div>
              <p style={{ marginTop: 12 }}>More languages are added as detection rules are written and tested against real-world code samples.</p>
            </div>
          </div>
        </div>

        <div className="about-grid">
          <div className="panel about-card" style={{ flex: 1.4 }}>
            <div className="panel-header"><h3 style={{ margin: 0 }}>Release notes</h3></div>
            <div className="panel-body" style={{ paddingTop: 8 }}>
              <div className="version-row">
                <div>
                  <div className="setting-label" style={{ marginBottom: 2 }}>Reports &amp; Export</div>
                  <div className="setting-desc">Per-scan insights modal and PDF export from the Analyze page.</div>
                </div>
                <span className="version-tag">v2.4</span>
              </div>
              <div className="version-row">
                <div>
                  <div className="setting-label" style={{ marginBottom: 2 }}>One-click Fix</div>
                  <div className="setting-desc">Apply every suggested fix to the editor in a single click.</div>
                </div>
                <span className="version-tag">v2.3</span>
              </div>
              <div className="version-row">
                <div>
                  <div className="setting-label" style={{ marginBottom: 2 }}>History filters</div>
                  <div className="setting-desc">Filter and search past scans by severity and filename.</div>
                </div>
                <span className="version-tag">v2.2</span>
              </div>
              <div className="version-row">
                <div>
                  <div className="setting-label" style={{ marginBottom: 2 }}>Initial release</div>
                  <div className="setting-desc">Dashboard, Analyze, and History pages.</div>
                </div>
                <span className="version-tag">v2.0</span>
              </div>
            </div>
          </div>

          <div className="panel about-card">
            <div className="panel-header"><h3 style={{ margin: 0 }}>Built by</h3></div>
            <div className="panel-body" style={{ paddingTop: 8 }}>
              <div className="team-row">
                <div className="team-avatar" style={{ background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)' }}>AN</div>
                <div><div className="team-name">Anbarasu</div><div className="team-role">Product &amp; Design</div></div>
              </div>
              <div className="team-row">
                <div className="team-avatar" style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)' }}>DH</div>
                <div><div className="team-name">Dhakshitha</div><div className="team-role">Detection Engine</div></div>
              </div>
              <div className="team-row">
                <div className="team-avatar" style={{ background: 'linear-gradient(135deg,#F59E0B,#D97706)' }}>EL</div>
                <div><div className="team-name">Elakiya</div><div className="team-role">Platform &amp; Infra</div></div>
              </div>
              <div className="team-row">
                <div className="team-avatar" style={{ background: 'linear-gradient(135deg,#EF4444,#DC2626)' }}>GO</div>
                <div><div className="team-name">Gowtham</div><div className="team-role">QA &amp; Rule Testing</div></div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
