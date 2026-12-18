import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getRequests } from '../api';
import StatusBadge from '../components/StatusBadge';

const PRIORITY_COLORS = { Low: '#10b981', Medium: '#6366f1', High: '#f59e0b', Critical: '#ef4444' };
const PRIORITY_ICONS = { Low: '🟢', Medium: '🔵', High: '🟡', Critical: '🔴' };

function PriorityBadge({ priority }) {
  return (
    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '999px', background: `${PRIORITY_COLORS[priority]}22`, color: PRIORITY_COLORS[priority] }}>
      {PRIORITY_ICONS[priority]} {priority}
    </span>
  );
}

export default function RequestsPage() {
  const [searchParams] = useSearchParams();
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const overdueParam = searchParams.get('overdue') === 'true';

  const load = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;
    if (overdueParam) params.overdue = 'true';
    getRequests(params).then(({ data }) => setRequests(data));
  }, [search, statusFilter, priorityFilter, overdueParam]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const counts = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'Pending').length,
    approved: requests.filter(r => r.status === 'Approved').length,
    rejected: requests.filter(r => r.status === 'Rejected').length,
  };

  const isOverdue = (r) => r.dueDate && new Date(r.dueDate) < new Date() && !['Approved','Rejected'].includes(r.status);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Approval Requests</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>Track and manage all workflow requests</p>
        </div>
        <Link to="/requests/new" className="btn btn-primary">+ New Request</Link>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { label: 'Total', value: counts.total, color: '#6366f1,#4f46e5' },
          { label: 'Pending', value: counts.pending, color: '#f59e0b,#d97706' },
          { label: 'Approved', value: counts.approved, color: '#10b981,#059669' },
          { label: 'Rejected', value: counts.rejected, color: '#ef4444,#dc2626' },
        ].map(({ label, value, color }) => (
          <div className="stat-card" key={label} style={{ cursor: 'pointer' }} onClick={() => setStatusFilter(label === 'Total' ? '' : label)}>
            <div className="stat-num" style={{ background: `linear-gradient(135deg,${color})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search requests..."
          style={{ flex: 1, minWidth: 200 }}
        />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 'auto' }}>
          <option value="">All Statuses</option>
          <option>Pending</option>
          <option>Approved</option>
          <option>Rejected</option>
          <option value="Changes Requested">Changes Requested</option>
        </select>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} style={{ width: 'auto' }}>
          <option value="">All Priorities</option>
          <option>Critical</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        {(search || statusFilter || priorityFilter) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); }}>
            ✕ Clear
          </button>
        )}
      </div>

      {requests.length === 0 && (
        <div className="empty">
          <div className="empty-icon">📬</div>
          <p>No requests found.</p>
        </div>
      )}

      {requests.map((r) => (
        <Link to={`/requests/${r._id}`} key={r._id} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card request-card" style={{ borderLeft: `3px solid ${PRIORITY_COLORS[r.priority] || '#6366f1'}` }}>
            <div className="flex-between">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="flex-gap" style={{ marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '0.95rem' }}>{r.title}</strong>
                  {isOverdue(r) && <span style={{ fontSize: '0.72rem', background: 'rgba(239,68,68,0.15)', color: '#f87171', padding: '0.15rem 0.5rem', borderRadius: '999px', fontWeight: 700 }}>⚠️ Overdue</span>}
                </div>
                <div className="flex-gap" style={{ flexWrap: 'wrap' }}>
                  <span className="text-muted" style={{ fontSize: '0.8rem' }}>📋 {r.template?.name}</span>
                  <span className="text-muted" style={{ fontSize: '0.8rem' }}>👤 {r.submittedBy}</span>
                  {r.dueDate && <span className="text-muted" style={{ fontSize: '0.8rem' }}>📅 {new Date(r.dueDate).toLocaleDateString()}</span>}
                </div>
                {r.tags?.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                    {r.tags.map(tag => (
                      <span key={tag} style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', background: 'rgba(99,102,241,0.12)', borderRadius: '999px', color: '#a5b4fc' }}>#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem', marginLeft: '1rem' }}>
                <StatusBadge status={r.status} />
                <PriorityBadge priority={r.priority} />
              </div>
            </div>
            <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
              Stage {r.currentStageIndex + 1} of {r.template?.stages?.length} · {new Date(r.createdAt).toLocaleDateString()}
              {r.comments?.length > 0 && ` · 💬 ${r.comments.length} comment${r.comments.length > 1 ? 's' : ''}`}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
