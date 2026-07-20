import { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../App.jsx';
import { escapeHtml } from '../services/analysisEngine.js';

const SEVERITY_LABEL = { critical: 'Critical', warning: 'Warning', success: 'Clean' };

function FileIconSvg() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-sec)" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

export default function History() {
  const { analyses, deleteAnalysis, showToast, openReportModal } = useApp();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const highlightedId = useRef(null);
  const rowRefs = useRef({});

  // Handle ?id= navigation from notifications
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (id) {
      highlightedId.current = parseInt(id);
      setTimeout(() => {
        const el = rowRefs.current[id];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('highlighted-row');
          setTimeout(() => el.classList.remove('highlighted-row'), 3000);
        }
      }, 200);
    }
  }, [location.search]);

  const filtered = useMemo(() => {
    let rows = analyses.slice();
    if (filter !== 'all') rows = rows.filter(r => r.severity === filter);
    if (search.trim()) rows = rows.filter(r => r.file.toLowerCase().includes(search.toLowerCase()));
    return rows;
  }, [analyses, filter, search]);

  const handleView = (record) => {
    const code = record.code || '(No code stored for this entry)';
    const issues = record.issues || [];
    const counts = { critical: 0, warning: 0 };
    issues.forEach(f => { counts[f.sev] = (counts[f.sev] || 0) + 1; });

    const issueHtml = issues.length === 0
      ? `<div style="color:var(--success);font-size:0.8125rem;">✓ No issues found — code looks clean.</div>`
      : issues.map(f => `
        <div style="margin-bottom:12px;padding:12px;background:var(--bg);border-radius:var(--radius-sm);border-left:3px solid var(--${f.sev === 'critical' ? 'critical' : 'warning'});">
          <div style="font-weight:700;font-size:0.8125rem;margin-bottom:4px;">[${f.sev.toUpperCase()}] ${escapeHtml(f.title)} — Line ${f.line}</div>
          <div style="font-size:0.8125rem;color:var(--text-sec);margin-bottom:6px;">${escapeHtml(f.desc)}</div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--success);margin-bottom:4px;">Fix: ${escapeHtml(f.fixTitle)}</div>
          <pre style="font-family:'JetBrains Mono',monospace;font-size:0.75rem;background:var(--card);padding:8px;border-radius:6px;overflow-x:auto;white-space:pre-wrap;">${escapeHtml(f.fix)}</pre>
        </div>`).join('');

    const html = `
      <div style="margin-bottom:16px;">
        <div style="display:flex;gap:16px;margin-bottom:16px;flex-wrap:wrap;">
          <div style="flex:1;min-width:120px;text-align:center;padding:12px;background:var(--bg);border-radius:var(--radius-sm);">
            <div style="font-size:1.25rem;font-weight:800;">${code.split('\n').length}</div>
            <div style="font-size:0.75rem;color:var(--text-sec);">Lines</div>
          </div>
          <div style="flex:1;min-width:120px;text-align:center;padding:12px;background:var(--bg);border-radius:var(--radius-sm);">
            <div style="font-size:1.25rem;font-weight:800;color:var(--critical);">${counts.critical || 0}</div>
            <div style="font-size:0.75rem;color:var(--text-sec);">Critical</div>
          </div>
          <div style="flex:1;min-width:120px;text-align:center;padding:12px;background:var(--bg);border-radius:var(--radius-sm);">
            <div style="font-size:1.25rem;font-weight:800;color:var(--warning);">${counts.warning || 0}</div>
            <div style="font-size:0.75rem;color:var(--text-sec);">Warnings</div>
          </div>
          <div style="flex:1;min-width:120px;text-align:center;padding:12px;background:var(--bg);border-radius:var(--radius-sm);">
            <div style="font-size:1.25rem;font-weight:800;">${issues.length}</div>
            <div style="font-size:0.75rem;color:var(--text-sec);">Total Issues</div>
          </div>
        </div>
      </div>
      <div style="margin-bottom:16px;">
        <h4 style="font-size:0.8125rem;font-weight:700;margin-bottom:8px;">Source Code — ${escapeHtml(record.file)}</h4>
        <pre style="font-family:'JetBrains Mono',monospace;font-size:0.75rem;background:var(--bg);padding:12px;border-radius:var(--radius-sm);overflow-x:auto;max-height:260px;overflow-y:auto;white-space:pre-wrap;">${escapeHtml(code)}</pre>
      </div>
      <div>
        <h4 style="font-size:0.8125rem;font-weight:700;margin-bottom:8px;">Issues &amp; Fix Suggestions</h4>
        ${issueHtml}
      </div>
    `;
    openReportModal({ title: `Report — ${record.file}`, html });
    showToast(`Viewing ${record.file}`);
  };

  const handleDownload = (record) => {
    const code = record.code || '(No code stored for this entry)';
    const issues = record.issues || [];
    const counts = { critical: 0, warning: 0 };
    issues.forEach(f => { counts[f.sev] = (counts[f.sev] || 0) + 1; });
    const dateStr = new Date().toLocaleString();
    let report = `AI BUG DETECTOR — CODE REPORT\nGenerated: ${dateStr}\nFile: ${record.file}\nLanguage: ${record.langLabel}\nLines of code: ${code.split('\n').length}\nTotal issues found: ${issues.length}  (Critical: ${counts.critical || 0}, Warning: ${counts.warning || 0})\n\n${'='.repeat(60)}\nSOURCE CODE\n${'='.repeat(60)}\n\n${code}\n\n${'='.repeat(60)}\nISSUES & FIX SUGGESTIONS\n${'='.repeat(60)}\n\n`;
    if (issues.length === 0) {
      report += 'No issues found — code looks clean.\n';
    } else {
      issues.forEach((f, i) => {
        report += `${i + 1}. [${f.sev.toUpperCase()}] ${f.title} (Line ${f.line})\n   ${f.desc}\n   Suggested fix: ${f.fixTitle}\n   ${f.fix.split('\n').join('\n   ')}\n\n`;
      });
    }
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${record.file}-report.txt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded report for ${record.file}`);
  };

  const handleShare = (record) => {
    handleDownload(record); // share as download for now
    showToast(`Shared report for ${record.file} — file downloaded`);
  };

  const handleDelete = (id, filename) => {
    deleteAnalysis(id);
    showToast(`${filename} deleted from history`);
  };

  return (
    <div>
      <div className="page-header">
        <h1>History</h1>
        <p>Every file you've analyzed, with results and severity at a glance.</p>
      </div>
      <div className="page-inner">
        <div className="panel">
          <div className="panel-header">
            <div className="history-toolbar" style={{ width: '100%' }}>
              <div className="search-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by filename..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="filter-tabs">
                {['all', 'critical', 'warning', 'success'].map(f => (
                  <button
                    key={f}
                    className={`filter-tab${filter === f ? ' active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f === 'success' ? 'Clean' : f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {analyses.length === 0 ? 'No scan history yet' : 'No files match'}
              </div>
              <div style={{ fontSize: '0.7812rem' }}>
                {analyses.length === 0 ? 'Run an analysis on the Analyze page to see results here.' : 'Try a different filename or filter.'}
              </div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Language</th>
                  <th>Bugs Found</th>
                  <th>Severity</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right', paddingRight: 24 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr
                    key={r.id}
                    ref={el => { rowRefs.current[r.id] = el; }}
                  >
                    <td>
                      <div className="file-cell">
                        <div className="file-icon"><FileIconSvg /></div>
                        {r.file}
                      </div>
                    </td>
                    <td>
                      <span className="lang-badge">
                        <span className={`lang-dot ${r.lang}`} />
                        {r.langLabel}
                      </span>
                    </td>
                    <td><span className="bug-count">{r.bugs}</span></td>
                    <td><span className={`severity-badge ${r.severity}`}>{SEVERITY_LABEL[r.severity]}</span></td>
                    <td className="date-cell">{r.date}</td>
                    <td>
                      <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                        <button className="row-icon-btn" title="View" onClick={() => handleView(r)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                        <button className="row-icon-btn" title="Download" onClick={() => handleDownload(r)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" />
                          </svg>
                        </button>
                        <button className="row-icon-btn" title="Share" onClick={() => handleShare(r)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                            <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                          </svg>
                        </button>
                        <button className="row-icon-btn danger" title="Delete" onClick={() => handleDelete(r.id, r.file)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
