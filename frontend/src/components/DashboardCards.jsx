import { useApp } from '../App.jsx';

export default function DashboardCards() {
  const { dashStats } = useApp();

  return (
    <section className="stats-grid">
      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon red">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="8" y="6" width="8" height="12" rx="4" />
              <path d="M8 10H4M16 10h4M8 15H4M16 15h4M10 6V4M14 6V4" />
            </svg>
          </div>
        </div>
        <div className="stat-label">Bugs Found</div>
        <div className="stat-value">{dashStats.bugsFound.toLocaleString()}</div>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
          </div>
        </div>
        <div className="stat-label">Files Analyzed</div>
        <div className="stat-value">{dashStats.filesAnalyzed.toLocaleString()}</div>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon amber">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
          </div>
        </div>
        <div className="stat-label">Critical Issues</div>
        <div className="stat-value">{dashStats.criticalIssues.toLocaleString()}</div>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <div className="stat-icon green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 11 3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
        </div>
        <div className="stat-label">Fixes Generated</div>
        <div className="stat-value">{dashStats.fixesGenerated.toLocaleString()}</div>
      </div>
    </section>
  );
}
