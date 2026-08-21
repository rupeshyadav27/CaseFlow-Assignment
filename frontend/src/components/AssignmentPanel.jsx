import React, { useEffect, useState } from 'react';
import { UserCircle } from 'lucide-react';
import api from '../services/api';

export default function AssignmentPanel({ caseId, onAssigned }) {
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/auth/agents')
      .then(({ data }) => setAgents(data.data.agents))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Could not load agents'))
      .finally(() => setLoading(false));
  }, []);

  async function assignCase(event) {
    event.preventDefault();
    if (!agentId) return;
    try {
      setSaving(true);
      setError('');
      await api.patch(`/cases/${caseId}/assign`, { agentId });
      setAgentId('');
      onAssigned();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not assign case');
    } finally {
      setSaving(false);
    }
  }

  return <div className="action-panel assignment-panel" id="assignment">
    <div><span className="eyebrow">Manager action</span><h2>Assign case</h2><p className="muted">Choose an active Agent to start the review.</p></div>
    <form className="inline-form" onSubmit={assignCase}>
      <select value={agentId} onChange={(event) => setAgentId(event.target.value)} disabled={loading || saving} required>
        <option value="">{loading ? 'Loading agents...' : 'Choose an Agent'}</option>
        {agents.map((agent) => <option value={agent._id} key={agent._id}>{agent.name} · {agent.email}</option>)}
      </select>
      <button className="primary-button" disabled={!agentId || loading || saving}><UserCircle size={17} />{saving ? 'Assigning...' : 'Assign case'}</button>
    </form>
    {error && <div className="form-error">{error}</div>}
  </div>;
}
