import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getTemplates, createTemplate, updateTemplate, deleteTemplate } from '../api';
import TemplateForm from '../components/TemplateForm';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const { data } = await getTemplates();
    setTemplates(data);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (data) => {
    try {
      await createTemplate(data);
      toast.success('Template created!');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await updateTemplate(editing._id, data);
      toast.success('Template updated!');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await deleteTemplate(id);
      toast.success('Template deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  const ICONS = ['📋', '🚀', '✈️', '💼', '🔧', '📦', '🎯', '⚙️'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Workflow Templates</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>Define reusable multi-step approval workflows</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditing(null); }}>
          + New Template
        </button>
      </div>

      {(showForm && !editing) && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(99,102,241,0.3)', background: 'rgba(99,102,241,0.05)' }}>
          <h2>✨ Create Template</h2>
          <TemplateForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {templates.length === 0 && !showForm && (
        <div className="empty">
          <div className="empty-icon">📋</div>
          <p>No templates yet. Create one to get started.</p>
        </div>
      )}

      <div className="card-grid">
        {templates.map((t, idx) => (
          <div className="card" key={t._id} style={{ borderTop: '3px solid', borderTopColor: ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6'][idx % 5] }}>
            {editing?._id === t._id ? (
              <>
                <h2>✏️ Edit Template</h2>
                <TemplateForm initial={t} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
              </>
            ) : (
              <>
                <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                  <div className="flex-gap">
                    <span style={{ fontSize: '1.5rem' }}>{ICONS[idx % ICONS.length]}</span>
                    <strong style={{ fontSize: '1rem' }}>{t.name}</strong>
                  </div>
                  <div className="flex-gap">
                    <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(t); setShowForm(false); }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t._id)}>Delete</button>
                  </div>
                </div>
                {t.description && <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.5 }}>{t.description}</p>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {t.stages.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
                      <div className="stage-num" style={{ width: '22px', height: '22px', fontSize: '0.7rem' }}>{s.order}</div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{s.name}</span>
                      <span className="text-muted" style={{ marginLeft: 'auto', fontSize: '0.78rem' }}>{s.role}</span>
                    </div>
                  ))}
                </div>
                <div className="text-muted" style={{ marginTop: '0.75rem', fontSize: '0.75rem' }}>
                  {t.stages.length} stage{t.stages.length !== 1 ? 's' : ''} · Created {new Date(t.createdAt).toLocaleDateString()}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
