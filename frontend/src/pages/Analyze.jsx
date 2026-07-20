import {
  analyzeCode,
  generateAIFix
} from '../services/api';
import { useState, useCallback } from 'react';
import CodeEditor from '../components/CodeEditor.jsx';
import BugList from '../components/BugList.jsx';
import SuggestionPanel from '../components/SuggestionPanel.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useApp } from '../App.jsx';
import { buildRules, findLineNumber, escapeHtml } from '../services/analysisEngine.js';

const EXT_MAP = { python: 'py', javascript: 'js', typescript: 'ts', java: 'java', go: 'go', c: 'c' };
const LANG_META = {
  python: { lang: 'py', langLabel: 'Python' },
  javascript: { lang: 'js', langLabel: 'JavaScript' },
  typescript: { lang: 'ts', langLabel: 'TypeScript' },
  java: { lang: 'java', langLabel: 'Java' },
  go: { lang: 'go', langLabel: 'Go' },
  c: { lang: 'c', langLabel: 'C' },
};

export default function Analyze() {
  const {
    showToast, addAnalysis, addScanStats, addFixesApplied,
    appSettings, pushNotification, openReportModal,
  } = useApp();

  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [analyzing, setAnalyzing] = useState(false);
  const [issues, setIssues] = useState(null);
  const [lastFound, setLastFound] = useState([]);
  const [lastLang, setLastLang] = useState('python');
  const [filename, setFilename] = useState('untitled.py');
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  const lineCount = code.split('\n').length;

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    const newExt = EXT_MAP[newLang] || 'py';
    setFilename(prev => {
      const dot = prev.lastIndexOf('.');
      const base = dot > 0 ? prev.slice(0, dot) : prev;
      return `${base}.${newExt}`;
    });
  };

  const startRename = () => {
    setNameDraft(filename);
    setRenaming(true);
  };

  const commitRename = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) {
      const hasExt = /\.[a-zA-Z0-9]+$/.test(trimmed);
      const ext = EXT_MAP[language] || 'py';
      setFilename(hasExt ? trimmed : `${trimmed}.${ext}`);
    }
    setRenaming(false);
  };

  const cancelRename = () => setRenaming(false);

  const runAnalysis = useCallback(async() => {
    console.log("runAnalysis started");
    if (!code.trim()) {
      setIssues([]);
      setLastFound([]);
      return;
    }
    setAnalyzing(true);
    let backendIssues = [];
    try {
      const result = await analyzeCode(code, language);
      backendIssues = result.issues.map(issue => ({

      title: issue.type,
      desc: issue.message,
      sev: 'critical',
      line: issue.line,
      fixTitle: `Fix ${issue.type}`,
      find: issue.message,
      fix: 'Generating AI fix...'
    }));
    for (const issue of backendIssues) {
  try {
    const aiResponse = await generateAIFix(
      language,
      code,
      issue.title
    );
    console.log("AI Response:", aiResponse);
    issue.desc = aiResponse.explanation;
    issue.fix = aiResponse.fixed_code;

    
  } catch (err) {
    issue.fix = 'Failed to generate AI fix';
  }
}


    alert(JSON.stringify(result, null, 2));
    } catch(error){
      console.error(error);
    }
    setTimeout(() => {
       const rules = buildRules(language);
      let found = [];
      rules.forEach(rule => {
        const re = new RegExp(rule.re.source, rule.re.flags.includes('g') ? rule.re.flags : rule.re.flags + 'g');
        let match, count = 0;
        while ((match = re.exec(code)) !== null && count < 5) {
          found.push({
            line: findLineNumber(code, match.index),
            title: rule.title, desc: rule.desc, sev: rule.sev,
            fixTitle: rule.fixTitle, find: rule.find, fix: rule.fix,
          });
          count++;
          if (match.index === re.lastIndex) re.lastIndex++;
        }
      });

      if (!appSettings.strict) {
        found = found.filter(f => f.sev === 'critical');
      }
      found.sort((a, b) => a.line - b.line);

      setIssues(backendIssues);
      setLastFound(backendIssues);
      setLastLang(language);
      setAnalyzing(false);

      const criticalCount = found.filter(f => f.sev === 'critical').length;
      addScanStats(found);

      if (criticalCount > 0 && appSettings.alertcritical) {
        pushNotification('critical', `Critical issue found in <b>${filename}</b> — ${found.find(f => f.sev === 'critical').title.toLowerCase()}.`);
      }
      if (found.length > 0 && appSettings.fixready) {
        pushNotification('success', `Fix suggestions ready for <b>${filename}</b> (${found.length} issue${found.length === 1 ? '' : 's'}).`);
      }

      if (appSettings.savehistory) {
        const severity = found.length === 0 ? 'success' : (criticalCount > 0 ? 'critical' : 'warning');
        const meta = LANG_META[language] || { lang: 'py', langLabel: 'Python' };
        addAnalysis({
          file: filename,
          lang: meta.lang,
          langLabel: meta.langLabel,
          bugs: found.length,
          severity,
          date: 'Just now',
          code,
          issues: found,
        });
      }

      showToast(found.length === 0
        ? 'Analysis complete — no issues'
        : `Analysis complete — ${found.length} issue${found.length === 1 ? '' : 's'} found`
      );
    }, 600);
  }, [code, language, appSettings, addScanStats, addAnalysis, pushNotification, showToast, filename]);

  const handleClear = () => {
    setCode('');
    setIssues(null);
    setLastFound([]);
    showToast('Editor cleared');
  };

  const handleFix = () => {
    if (lastFound.length === 0) return;

    const fixedCode = lastFound[0].fix;

    if (!fixedCode) {
      showToast('No AI fix available');
      return;
  }

  setCode(fixedCode);

  addFixesApplied(1);
  showToast('AI fix applied to your code');
};

  const handleReport = () => {
    const counts = { critical: 0, warning: 0 };
    lastFound.forEach(f => { counts[f.sev] = (counts[f.sev] || 0) + 1; });
    const total = lastFound.length;
    const lines = code.split('\n').length;

    const byTitle = {};
    lastFound.forEach(f => { byTitle[f.title] = (byTitle[f.title] || 0) + 1; });
    const typeRows = Object.entries(byTitle).sort((a, b) => b[1] - a[1]);
    const maxCount = typeRows.length ? typeRows[0][1] : 1;

    const cleanCount = total === 0 ? 1 : 0;
    const segTotal = (counts.critical || 0) + (counts.warning || 0) + cleanCount || 1;
    const CIRC = 2 * Math.PI * 48;
    let offset = 0;
    const segments = [
      { value: counts.critical || 0, color: 'var(--critical)' },
      { value: counts.warning || 0, color: 'var(--warning)' },
      { value: cleanCount, color: 'var(--success)' },
    ].filter(s => s.value > 0);

    const donutCircles = segments.map(seg => {
      const frac = seg.value / segTotal;
      const dash = (frac * CIRC).toFixed(2);
      const gap = (CIRC - frac * CIRC).toFixed(2);
      const circle = `<circle cx="60" cy="60" r="48" fill="none" stroke="${seg.color}" stroke-width="16" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)" stroke-linecap="round"/>`;
      offset += frac * CIRC;
      return circle;
    }).join('');

    const pct = (n) => total === 0 ? 0 : Math.round((n / total) * 100);

    const html = `
      <div class="report-stat-row">
        <div class="report-stat"><div class="report-stat-value">${lines}</div><div class="report-stat-label">Lines of code</div></div>
        <div class="report-stat"><div class="report-stat-value" style="color:var(--critical)">${counts.critical || 0}</div><div class="report-stat-label">Critical issues</div></div>
        <div class="report-stat"><div class="report-stat-value" style="color:var(--warning)">${counts.warning || 0}</div><div class="report-stat-label">Warnings</div></div>
        <div class="report-stat"><div class="report-stat-value">${total}</div><div class="report-stat-label">Total found</div></div>
      </div>
      <div>
        <h4 style="font-size:0.8125rem;font-weight:700;margin-bottom:10px;">Severity distribution</h4>
        <div class="donut-wrap">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="48" fill="none" stroke="var(--card)" stroke-width="16"/>
            ${donutCircles}
          </svg>
          <div class="donut-legend">
            <div class="legend-row"><span class="legend-label"><span class="legend-swatch" style="background:var(--critical)"></span>Critical</span><span class="legend-value">${counts.critical || 0} (${pct(counts.critical || 0)}%)</span></div>
            <div class="legend-row"><span class="legend-label"><span class="legend-swatch" style="background:var(--warning)"></span>Warning</span><span class="legend-value">${counts.warning || 0} (${pct(counts.warning || 0)}%)</span></div>
            <div class="legend-row"><span class="legend-label"><span class="legend-swatch" style="background:var(--success)"></span>Clean</span><span class="legend-value">${total === 0 ? '100%' : '0%'}</span></div>
          </div>
        </div>
      </div>
      <div>
        <h4 style="font-size:0.8125rem;font-weight:700;margin-bottom:10px;">Issue breakdown</h4>
        ${typeRows.length === 0
          ? `<div style="font-size:0.8125rem;color:var(--text-sec);">No issues were found in this scan.</div>`
          : typeRows.map(([title, count]) => `
            <div class="bug-type-row">
              <div class="bug-type-top"><span class="bug-type-name">${escapeHtml(title)}</span><span class="bug-type-count">${count}</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${(count / maxCount * 100).toFixed(0)}%;background:var(--accent)"></div></div>
            </div>`).join('')
        }
      </div>
      <div>
        <h4 style="font-size:0.8125rem;font-weight:700;margin-bottom:8px;">Summary</h4>
        <div style="font-size:0.8125rem;color:var(--text-sec);line-height:1.6;">
          Scanned ${lines} line${lines === 1 ? '' : 's'} of ${lastLang.charAt(0).toUpperCase() + lastLang.slice(1)} code and found ${total} issue${total === 1 ? '' : 's'}${total > 0 ? ` (${counts.critical || 0} critical, ${counts.warning || 0} warning).` : '.'}
          ${total === 0 ? 'The file looks clean — no bugs, security risks, or style issues detected.' : 'Review each issue and its suggested fix before applying changes.'}
        </div>
      </div>
    `;

    let reportText = `AI BUG DETECTOR — CODE REPORT\nGenerated: ${new Date().toLocaleString()}\nFile: ${filename}\nLanguage: ${LANG_META[lastLang]?.langLabel || lastLang}\nLines of code: ${lines}\nTotal issues: ${total} (Critical: ${counts.critical || 0}, Warning: ${counts.warning || 0})\n\n${'='.repeat(60)}\nSOURCE CODE\n${'='.repeat(60)}\n\n${code}\n\n${'='.repeat(60)}\nISSUES & FIX SUGGESTIONS\n${'='.repeat(60)}\n\n`;
    if (lastFound.length === 0) {
      reportText += 'No issues found — code looks clean.\n';
    } else {
      lastFound.forEach((f, i) => {
        reportText += `${i + 1}. [${f.sev.toUpperCase()}] ${f.title} (Line ${f.line})\n   ${f.desc}\n   Suggested fix: ${f.fixTitle}\n   ${f.fix.split('\n').join('\n   ')}\n\n`;
      });
    }

    openReportModal({ title: 'Code Report', html, reportText });
  };

  const canFix = lastFound.length > 0;
  const canReport = issues !== null;

  return (
    <div>
      <div className="page-header">
        <h1>Analyze Code</h1>
        <p>Paste or write code, choose a language, and run a scan to get errors and fix suggestions.</p>
      </div>
      <div className="page-inner">
        <div className="analyze-layout">
          <div className="analyze-main">
            <div className="analyze-toolbar">
              <div className="toolbar-left">
                <div className="select-wrap">
                  <select
                    className="lang-select"
                    value={language}
                    onChange={e => handleLanguageChange(e.target.value)}
                  >
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                    <option value="java">Java</option>
                    <option value="go">Go</option>
                    <option value="c">C</option>
                  </select>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-sec)' }}>{lineCount} line{lineCount !== 1 ? 's' : ''}</span>

                {renaming ? (
                  <input
                    className="filename-input"
                    autoFocus
                    value={nameDraft}
                    onChange={e => setNameDraft(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitRename();
                      if (e.key === 'Escape') cancelRename();
                    }}
                  />
                ) : (
                  <button type="button" className="filename-display" onClick={startRename} title="Rename file">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                    </svg>
                    {filename}
                  </button>
                )}
              </div>
              <div className="analyze-actions">
                <button className="btn btn-secondary" onClick={handleClear}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                  Clear
                </button>
                <button className="btn btn-primary" onClick={runAnalysis} disabled={analyzing}>
                  {analyzing ? (
                    <><LoadingSpinner /> Analyzing...</>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      Analyze Code
                    </>
                  )}
                </button>
                <button className="btn btn-success" onClick={handleFix} disabled={!canFix}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  Fix
                </button>
                <button className="btn btn-secondary" onClick={handleReport} disabled={!canReport}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 3v18h18" /><path d="M18.7 8 13 13.7l-4-4L3 16" />
                  </svg>
                  Reports
                </button>
              </div>
            </div>

            <CodeEditor code={code} onChange={setCode} language={language} />
          </div>
        </div>

        <div className="results-row">
          <div className="panel result-panel">
            <div className="panel-header">
              <h3>
                Errors &amp; Warnings
                <span className="result-count err">{issues ? issues.length : 0}</span>
              </h3>
            </div>
            <div className="result-list">
              <BugList issues={issues} 
              onGenerateFix={(issue)=>console.log(issue)}

              />
            </div>
          </div>
          <div className="panel result-panel">
            <div className="panel-header">
              <h3>
                Fix Suggestions
                <span className="result-count fix">{issues ? issues.length : 0}</span>
              </h3>
            </div>
            <div className="result-list">
              <SuggestionPanel issues={issues} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
