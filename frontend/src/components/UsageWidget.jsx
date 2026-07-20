import { useState, useEffect, useCallback } from 'react';
import { getUsage } from '../services/api.js';

function barColor(percent) {
  if (percent >= 90) return 'var(--critical)';
  if (percent >= 70) return 'var(--warning)';
  return 'var(--success)';
}

export default function UsageWidget() {
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getUsage();
      setUsage(data);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 20000); // refresh every 20s
    return () => clearInterval(interval);
  }, [load]);

  if (error) {
    return null; // backend not reachable yet - fail quietly, dashboard still works
  }

  if (!usage) {
    return null; // loading
  }

  const percent = Math.round(usage.percentUsed);
  const isNearLimit = percent >= 90;

  return (
    <div className="panel" style={{ padding: 20, marginBottom: 'var(--space-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Gemini API usage today</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-sec)' }}>
          {usage.callsToday} / {usage.dailyLimit} calls
        </div>
      </div>

      <div style={{ height: 8, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${percent}%`,
            background: barColor(percent),
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--text-sec)' }}>
        {isNearLimit
          ? `Only ${usage.remaining} calls left today — fixes may fall back to rule-based suggestions once the limit is hit.`
          : `${usage.remaining} calls remaining before falling back to rule-based suggestions.`}
      </div>
    </div>
  );
}
