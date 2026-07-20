import { useNavigate } from 'react-router-dom';
import DashboardCards from '../components/DashboardCards.jsx';
import UsageWidget from '../components/UsageWidget.jsx';

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div>
      <section className="hero">
        <h1>AI Bug Detector <span>&amp; Fix Suggester</span></h1>
        <p>Detect bugs, analyze code quality, and generate intelligent fixes instantly.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => navigate('/analyze')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            Analyze Code
          </button>
        </div>
      </section>
      <div className="page-inner" style={{ paddingTop: 'var(--space-4)' }}>
        <UsageWidget />
        <DashboardCards />
      </div>
    </div>
  );
}
