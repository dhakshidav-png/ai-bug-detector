export default function SuggestionPanel({ issues }) {
  if (issues === null) {
    return (
      <div className="result-empty">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        Fix suggestions will appear next to each detected issue.
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="result-empty">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="1.5">
          <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" />
        </svg>
        Nothing to fix — great work.
      </div>
    );
  }

  return (
    <>
      {issues.map((f, i) => (
        <div key={i} className="fix-card">
          <div className="fix-top">
            <span className="fix-title">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {f.fixTitle}
            </span>
            <span className="issue-line">Line {f.line}</span>
          </div>
          <div className="fix-code">{f.fix}</div>
        </div>
      ))}
    </>
  );
}
