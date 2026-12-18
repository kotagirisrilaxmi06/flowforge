import React, { useState } from 'react';

const emptyStage = () => ({ name: '', role: '' });

export default function TemplateForm({ initial, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [stages, setStages] = useState(
    initial?.stages?.length ? initial.stages.map((s) => ({ name: s.name, role: s.role })) : [emptyStage()]
  );

  const updateStage = (i, field, val) => {
    const next = [...stages];
    next[i] = { ...next[i], [field]: val };
    setStages(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, description, stages });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Template Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Purchase Request" />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this workflow for?" />
      </div>

      <label>Stages (in order)</label>
      <div style={{ marginTop: '0.5rem', marginBottom: '0.75rem' }}>
        {stages.map((s, i) => (
          <div className="stage-row" key={i}>
            <div className="stage-num">{i + 1}</div>
            <input
              placeholder="Stage name (e.g. Manager Review)"
              value={s.name}
              onChange={(e) => updateStage(i, 'name', e.target.value)}
              required
            />
            <input
              placeholder="Role (e.g. Manager)"
              value={s.role}
              onChange={(e) => updateStage(i, 'role', e.target.value)}
              required
            />
            {stages.length > 1 && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setStages(stages.filter((_, j) => j !== i))}>✕</button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStages([...stages, emptyStage()])}>
          + Add Stage
        </button>
      </div>

      <div className="flex-gap" style={{ marginTop: '1rem' }}>
        <button type="submit" className="btn btn-primary">Save Template</button>
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
