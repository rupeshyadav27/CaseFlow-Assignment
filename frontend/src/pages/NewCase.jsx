import React from 'react';
import { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const types = ['Identity Verification', 'Document Verification', 'Compliance', 'Background Check', 'Other'];

export default function NewCase() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ clientName: '', subjectName: '', caseType: types[0], dueDate: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.post('/cases', form);
      navigate(`/cases/${data.data.case._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create case');
    } finally {
      setSaving(false);
    }
  }

  return <section className="page narrow-page">
    <button className="back-button" onClick={() => navigate('/cases')}><ArrowLeft size={17} /> Back to cases</button>
    <header className="page-header"><div><p className="eyebrow">Manager action</p><h1>New case</h1><p className="muted">Create the record that starts the review workflow.</p></div></header>
    <form className="form-panel" onSubmit={submit}>
      <div className="form-intro"><span className="form-step">01</span><div><h2>Case details</h2><p className="muted">Add the client and subject information used by the review team.</p></div></div>
      <div className="form-grid">
        <label>Client name<span className="field-hint">Organization or account holder</span><input value={form.clientName} onChange={(event) => update('clientName', event.target.value)} placeholder="e.g. Acme Corporation" required maxLength="100" /></label>
        <label>Subject name<span className="field-hint">Person being reviewed</span><input value={form.subjectName} onChange={(event) => update('subjectName', event.target.value)} placeholder="e.g. John Smith" required maxLength="100" /></label>
        <label>Case type<span className="field-hint">Choose the review category</span><select value={form.caseType} onChange={(event) => update('caseType', event.target.value)}>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
        <label>Due date<span className="field-hint">When the review should be completed</span><input type="date" min={today} value={form.dueDate} onChange={(event) => update('dueDate', event.target.value)} required /></label>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate('/cases')}>Cancel</button><button type="submit" className="primary-button" disabled={saving}><Save size={17} />{saving ? 'Creating...' : 'Create case'}</button></div>
    </form>
  </section>;
}
