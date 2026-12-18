import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../api';

const PRIORITY_COLORS = { Low: '#10b981', Medium: '#6366f1', High: '#f59e0b', Critical: '#ef4444' };
const PRIORITY_ICONS = { Low: '🟢', Medium: '🔵', High: '🟡', Critical: '🔴' };

function DonutChart({ data, total }) {
  const size = 120, cx = 60, cy = 60, r = 45;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const segments = data.map(({ label, value, color }) => {
    const pct = total ? value / total : 0;
    const dash = pct * circumference;
    const seg = { label, value, color, dash, offset };
    offset += dash;
    return seg;
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="18" />
      {segments.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={s.color} strokeWidth="18"
          strokeDasharray={`${s.dash} ${circumference - s.dash}`}
          strokeDashoffset={-s.offset + circumference * 0.25}
          style={{ transition: 'all 0.5s ease' }}
        />
      ))}
      <text x={cx} y={cy + 6} textAnchor="middle" fill="#f1f5f9" fontSize="18" fontWeight="800">{total}</text>
    </svg>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => { getStats().then(({ data }) => setStats(data)); }, []);

  if (!stats) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem', animation: 'pulse 1.5s infinite' }}>⚡</div>
        Loading dashboard...
      </div>
    </div>
  );

  const statusData = [
    { label: 'Pending', value: stats.pending, color: '#f59e0b' },
    { label: 'Approved', value: stats.approved, color: '#10b981' },
    { label: 'Rejected', value: stats.rejected, color: '#ef4444' },
    { label: 'Changes', value: stats.changesRequested, color: '#6366f1' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>Overview of all approval workflows</p>
        </div>
        <Link to="/requests/new" className="btn btn-primary">+ New Request</Link>
      </div>

      {/* Overdue Alert */}
      {stats.overdue > 0 && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '0.9rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.25rem' }}>⚠️</span>
          <span style={{ color: '#f87171', fontWeight: 600 }}>{stats.overdue} request{stats.overdue > 1 ? 's are' : ' is'} overdue!</span>
          <Link to="/requests?overdue=true" className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }}>View</Link>
        </div>
      )}

      {/* Stats Row */}
      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total', value: stats.total, color: '#6366f1' },
          { label: 'Pending', value: stats.pending, color: '#f59e0b' },
          { label: 'Approved', value: stats.approved, color: '#10b981' },
          { label: 'Rejected', value: stats.rejected, color: '#ef4444' },
          { label: 'Changes', value: stats.changesRequested, color: '#a5b4fc' },
          { label: 'Overdue', value: stats.overdue, color: '#f87171' },
        ].map(({ label, value, color }) => (
          <div className="stat-card" key={label}>
            <div className="stat-num" style={{ background: `linear-gradient(135deg, ${color}, ${color}99)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Donut Chart */}
        <div className="card">
          <h2>Status Breakdown</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <DonutChart data={statusData} total={stats.total} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {statusData.map(({ label, value, color }) => (
                <div key={label} className="flex-gap">
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, marginLeft: 'auto', color: 'var(--text)' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="card">
          <h2>By Priority</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
            {['Critical', 'High', 'Medium', 'Low'].map((p) => {
              const found = stats.byPriority.find(x => x._id === p);
              const count = found?.count || 0;
              const pct = stats.total ? (count / stats.total) * 100 : 0;
              return (
                <div key={p}>
                  <div className="flex-between" style={{ marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.82rem' }}>{PRIORITY_ICONS[p]} {p}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{count}</span>
                  </div>
                  <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: PRIORITY_COLORS[p], borderRadius: 3, transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2>Recent Activity</h2>
        {stats.recentActivity.length === 0 && <p className="text-muted">No activity yet.</p>}
        {stats.recentActivity.map((log) => (
          <div className="audit-item" key={log._id}>
            <div className="audit-dot" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.875rem' }}>
                <strong style={{ color: '#a5b4fc' }}>{log.actor}</strong>
                <span className="text-muted"> {log.action}d </span>
                <strong style={{ color: 'var(--text)' }}>{log.request?.title || 'a request'}</strong>
              </div>
              <div className="audit-meta">{new Date(log.createdAt).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
