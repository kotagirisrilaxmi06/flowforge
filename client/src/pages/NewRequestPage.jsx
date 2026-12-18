import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getTemplates, createRequest } from '../api';

const PRIORITIES = [
  { value: 'Low', icon: '🟢', color: '#10b981' },
  { value: 'Medium', icon: '🔵', color: '#6366f1' },
  { value: 'High', icon: '🟡', color: '#f59e0b' },
  { value: 'Critical', icon: '🔴', color: '#ef4444' },
];

export default function NewRequestPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', submittedBy: '',
    templateId: '', priority: 'Medium', dueDate: '', tags: [],
  });

  useEffect(() => {
    getTemplates().then(({ data }) => {
      setTemplates(data);
      if (data.length) setForm((f) => ({ ...f, templateId: data[0]._id }));
    });
  }, []);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!form.tags.includes(tagInput.trim())) {
        setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  const removeTag = (tag) => setForm({ ...form, tags: form.tags.filter(t => t !== tag) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await createRequest(form);
      toast.success('Request submitted!');
      navigate(`/requests/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error');
    }
  };

  const selected = templates.find(t => t._id === form.templateId);

  return (
    <div style={{ maxWidth: 620 }}>
      <Link to="/requests" className="back-link">← Back to Requests</Link>
      <h1 style={{ marginBottom: '0.25rem' }}>Submit New Request</h1>
      <p className="text-muted" style={{ marginBottom: '1.75rem' }}>Start a new approval workflow</p>

      <div className="card" style={{ borderColor: 'rgba(99,102,241,0.3)' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Workflow Template</label>
            <select value={form.templateId} onChange={set('templateId')} required>
              {templates.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>

          {selected && (
            <div style={{ marginBottom: '1.25rem', padding: '0.75rem', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.2)' }}>
              <div style={{ fontSize: '0.75rem', color: '#a5b4fc', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Workflow Stages</div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {selected.stages.map((s, i) => (
                  <span key={i} style={{ fontSize: '0.78rem', padding: '0.2rem 0.6rem', background: 'rgba(99,102,241,0.15)', borderRadius: '999px', color: '#c7d2fe' }}>
                    {i + 1}. {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Request Title</label>
            <input value={form.title} onChange={set('title')} required placeholder="e.g. Laptop Purchase – $1,200" />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Provide context or details..." />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map(p => (
                  <option key={p.value} value={p.value}>{p.icon} {p.value}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Due Date (optional)</label>
              <input type="date" value={form.dueDate} onChange={set('dueDate')}
                style={{ colorScheme: 'dark' }} />
            </div>
          </div>

          <div className="form-group">
            <label>Tags (press Enter to add)</label>
            <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="e.g. finance, urgent, Q4" />
            {form.tags.length > 0 && (
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                {form.tags.map(tag => (
                  <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', background: 'rgba(99,102,241,0.15)', borderRadius: '999px', fontSize: '0.78rem', color: '#a5b4fc' }}>
                    #{tag}
                    <button type="button" onClick={() => removeTag(tag)} style={{ background: 'none', border: 'none', color: '#a5b4fc', cursor: 'pointer', padding: 0, fontSize: '0.9rem', lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Your Name</label>
            <input value={form.submittedBy} onChange={set('submittedBy')} required placeholder="e.g. Alice" />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>
            🚀 Submit Request
          </button>
        </form>
      </div>
    </div>
  );
}
