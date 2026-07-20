export default function ReportModal({ open, body, onClose }) {
  if (!open) return null;

  const handleExport = () => {
    if (!body) return;
    const blob = new Blob([body.reportText || ''], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code-report-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-overlay show" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{body?.title || 'Code Report'}</h3>
          <button className="modal-close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="modal-body" dangerouslySetInnerHTML={{ __html: body?.html || '' }} />
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          {body?.reportText && (
            <button className="btn btn-primary" onClick={handleExport}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="M7 10l5 5 5-5" />
                <path d="M12 15V3" />
              </svg>
              Export PDF
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
