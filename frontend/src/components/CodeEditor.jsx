import { useRef, useEffect, useCallback } from 'react';

const EXT_MAP = { python: 'py', javascript: 'js', typescript: 'ts', java: 'java', go: 'go', c: 'c' };

export default function CodeEditor({ code, onChange, language }) {
  const textareaRef = useRef(null);
  const lineNumRef = useRef(null);

  const lines = code.split('\n').length;
  const lineNumbers = Array.from({ length: Math.max(lines, 1) }, (_, i) => i + 1).join('\n');
  const filename = `untitled.${EXT_MAP[language] || 'py'}`;

  const syncScroll = useCallback(() => {
    if (textareaRef.current && lineNumRef.current) {
      lineNumRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  return (
    <div className="editor-panel">
      <div className="editor-topbar">
        <div className="editor-dots">
          <span style={{ background: 'var(--critical)' }} />
          <span style={{ background: 'var(--warning)' }} />
          <span style={{ background: 'var(--success)' }} />
        </div>
        <div className="editor-filename mono">{filename}</div>
        <div style={{ width: 50 }} />
      </div>
      <div className="editor-body">
        <div className="line-numbers mono" ref={lineNumRef}>{lineNumbers}</div>
        <textarea
          ref={textareaRef}
          className="code-editor mono"
          spellCheck={false}
          placeholder={'// Paste or write your code here...\n// Click "Analyze Code" to scan for bugs'}
          value={code}
          onChange={e => onChange(e.target.value)}
          onScroll={syncScroll}
        />
      </div>
    </div>
  );
}
