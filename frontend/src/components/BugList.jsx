export default function BugList({
  issues,
  onGenerateFix
}) {
  if (issues === null) {
    return (
      <div className="result-empty">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" />
        </svg>
        No issues yet — run an analysis to see results here.
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="result-empty">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="1.5">
          <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" />
        </svg>
        No issues found. This file looks clean.
      </div>
    );
  }

  return (
    <>
      {issues.map((f, i) => (
        <div key={i} className={`issue-card${f.sev === 'warning' ? ' warning-issue' : ''}`}>
          <div className="issue-top">
            <span className="issue-title">{f.title}</span>
            <span className="issue-line">Line {f.line}</span>
          </div>
          <div className="issue-desc">{f.desc}</div>
          
        </div>
      ))}
    </>
  );
}
