import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getRequest, transitionRequest, getAuditLogs, addComment } from '../api';
import StatusBadge from '../components/StatusBadge';
import Stepper from '../components/Stepper';

const ACTIONS = [
  { label: '✅ Approve', value: 'Approved', cls: 'btn-success' },
  { label: '❌ Reject', value: 'Rejected', cls: 'btn-danger' },
  { label: '🔄 Request Changes', value: 'Changes Requested', cls: 'btn-warning' },
];

const PRIORITY_COLORS = { Low: '#10b981', Medium: '#6366f1', High: '#f59e0b', Critical: '#ef4444' };
const PRIORITY_ICONS = { Low: '🟢', Medium: '🔵', High: '🟡', Critical: '🔴' };

export default function RequestDetailPage() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [logs, setLogs] = useState([]);
  const [actor, setActor] = useState('');
  const [role, setRole] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState('audit');

  const load = useCallback(async () => {
    const [{ data: req }, { data: auditLogs }] = await Promise.all([
      getRequest(id),
      getAuditLogs(id),
    ]);
    setRequest(req);
    setLogs(auditLogs);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleTransition = async (action) => {
    if (!actor.trim() || !role.trim()) { toast.error('Please enter your name and role'); return; }
    setLoading(true);
    try {
      await transitionRequest(id, { action, actor, role, comment });
      toast.success(`"${action}" applied successfully`);
      setComment('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Transition failed');
    } finally { setLoading(false); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentAuthor.trim() || !commentText.trim()) { toast.error('Name and comment required'); return; }
    try {
      await addComment(id, { author: commentAuthor, text: commentText });
      toast.success('Comment added');
      setCommentText('');
      load();
    } catch (err) {
      toast.error('Failed to add comment');
    }
  };

  if (!request) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>⚡</div>Loading...
      </div>
    </div>
  );

  const template = request.template;
  const currentStage = template?.stages?.[request.currentStageIndex];
  const isTerminal = request.status === 'Approved' || request.status === 'Rejected';
  const isOverdue = request.dueDate && new Date(request.dueDate) < new Date() && !isTerminal;

  return (
    <div style={{ maxWidth: 780 }}>
      <Link to="/requests" className="back-link">← Back to Requests</Link>

      {/* Header */}
      <div style={{ marginBottom: '1rem' }}>
        <div className="flex-between" style={{ marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h1 style={{ fontSize: '1.5rem' }}>{request.title}</h1>
          <div className="flex-gap">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, padding: '0.25rem 0.65rem', borderRadius: '999px', background: `${PRIORITY_COLORS[request.priority]}22`, color: PRIORITY_COLORS[request.priority] }}>
              {PRIORITY_ICONS[request.priority]} {request.priority}
            </span>
            <StatusBadge status={request.status} />
          </div>
        </div>
        <div className="flex-gap" style={{ flexWrap: 'wrap' }}>
          <span className="text-muted" style={{ fontSize: '0.82rem' }}>📋 {template?.name}</span>
          <span className="text-muted" style={{ fontSize: '0.82rem' }}>👤 {request.submittedBy}</span>
          <span className="text-muted" style={{ fontSize: '0.82rem' }}>🕐 {new Date(request.createdAt).toLocaleString()}</span>
          {request.dueDate && (
            <span style={{ fontSize: '0.82rem', color: isOverdue ? '#f87171' : 'var(--text-muted)' }}>
              📅 Due: {new Date(request.dueDate).toLocaleDateString()} {isOverdue && '⚠️ Overdue'}
            </span>
          )}
        </div>
        {request.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            {request.tags.map(tag => (
              <span key={tag} style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', background: 'rgba(99,102,241,0.12)', borderRadius: '999px', color: '#a5b4fc' }}>#{tag}</span>
            ))}
          </div>
        )}
        {request.description && <p style={{ marginTop: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.9rem' }}>{request.description}</p>}
      </div>

      <hr className="divider" />

      {/* Stepper */}
      {template?.stages && <Stepper stages={template.stages} currentIndex={request.currentStageIndex} status={request.status} />}

      {/* Action Panel */}
      {!isTerminal && currentStage && (
        <div className="card" style={{ borderColor: 'rgba(99,102,241,0.3)', background: 'rgba(99,102,241,0.05)', marginBottom: '1.5rem' }}>
          <h2 style={{ marginBottom: '0.25rem' }}>🎯 Current Stage: <span style={{ color: '#a5b4fc' }}>{currentStage.name}</span></h2>
          <p className="text-muted" style={{ marginBottom: '1.25rem', fontSize: '0.82rem' }}>Expected role: <strong style={{ color: 'var(--text)' }}>{currentStage.role}</strong></p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Your Name</label>
              <input value={actor} onChange={e => setActor(e.target.value)} placeholder="e.g. Bob" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Your Role</label>
              <input value={role} onChange={e => setRole(e.target.value)} placeholder={`e.g. ${currentStage.role}`} />
            </div>
          </div>
          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label>Comment (optional)</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a note or reason..." />
          </div>
          <div className="action-bar">
            {ACTIONS.map(({ label, value, cls }) => (
              <button key={value} className={`btn ${cls}`} onClick={() => handleTransition(value)} disabled={loading}>{label}</button>
            ))}
          </div>
        </div>
      )}

      {request.status === 'Approved' && <div className="banner-approved" style={{ marginBottom: '1.5rem' }}>✅ This request has been fully approved through all stages.</div>}
      {request.status === 'Rejected' && <div className="banner-rejected" style={{ marginBottom: '1.5rem' }}>❌ This request was rejected.</div>}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0' }}>
        {[
          { key: 'audit', label: `📜 Audit Trail (${logs.length})` },
          { key: 'comments', label: `💬 Comments (${request.comments?.length || 0})` },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            style={{ background: 'none', border: 'none', color: activeTab === tab.key ? '#a5b4fc' : 'var(--text-muted)', fontWeight: activeTab === tab.key ? 700 : 500, fontSize: '0.875rem', padding: '0.5rem 1rem', cursor: 'pointer', borderBottom: activeTab === tab.key ? '2px solid #6366f1' : '2px solid transparent', marginBottom: '-1px', fontFamily: 'inherit' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Audit Trail */}
      {activeTab === 'audit' && (
        <div className="card">
          {logs.length === 0 && <p className="text-muted">No activity yet.</p>}
          {logs.map((log) => (
            <div className="audit-item" key={log._id}>
              <div className="audit-dot" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.875rem' }}>
                  <strong style={{ color: '#a5b4fc' }}>{log.actor}</strong>
                  <span className="text-muted"> ({log.role}) — </span>
                  <strong style={{ color: log.action === 'Approved' ? '#34d399' : log.action === 'Rejected' ? '#f87171' : log.action === 'Submitted' ? '#60a5fa' : '#fbbf24' }}>{log.action}</strong>
                  <span className="text-muted"> at </span>
                  <em style={{ color: 'var(--text)' }}>{log.stageName}</em>
                </div>
                <div className="audit-meta">
                  {log.fromStatus} → {log.toStatus}
                  {log.comment && <span> · "{log.comment}"</span>}
                  {' · '}{new Date(log.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Comments */}
      {activeTab === 'comments' && (
        <div>
          <div className="card" style={{ marginBottom: '1rem' }}>
            {request.comments?.length === 0 && <p className="text-muted" style={{ marginBottom: '1rem' }}>No comments yet. Be the first!</p>}
            {request.comments?.map((c, i) => (
              <div key={i} className="audit-item">
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800, flexShrink: 0, color: '#fff' }}>
                  {c.author[0].toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem' }}><strong style={{ color: '#a5b4fc' }}>{c.author}</strong></div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text)', marginTop: '0.2rem', lineHeight: 1.5 }}>{c.text}</div>
                  <div className="audit-meta">{new Date(c.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
            <form onSubmit={handleComment}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Your Name</label>
                  <input value={commentAuthor} onChange={e => setCommentAuthor(e.target.value)} placeholder="e.g. Alice" required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Comment</label>
                  <input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write a comment..." required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">💬 Post Comment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
