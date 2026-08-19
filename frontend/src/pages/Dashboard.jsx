import React from 'react';
import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Clock3, FileCheck2, Layers3 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const cards = [{ key: 'totalCases', label: 'Total cases', icon: Layers3 }, { key: 'statusBreakdown.inProgress', label: 'In progress', icon: Clock3 }, { key: 'overdueCases', label: 'Overdue', icon: AlertTriangle }, { key: 'statusBreakdown.cleared', label: 'Cleared', icon: FileCheck2 }];

export default function Dashboard() {
  const { user } = useAuth(); const [stats, setStats] = useState(null); const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard/stats').then(({ data }) => setStats(data.data.stats)).catch((requestError) => setError(requestError.response?.data?.message || 'Could not load dashboard')); }, []);
  const valueAt = (key) => key.split('.').reduce((value, part) => value?.[part], stats) ?? 0;
  return <section className="page"><header className="page-header"><div><p className="eyebrow">{user?.role} workspace</p><h1>Good morning, {user?.name?.split(' ')[0]}.</h1><p className="muted">Here is the pulse of your case queue today.</p></div><div className="date-stamp">Live overview <span className="live-dot" /></div></header>{error && <div className="form-error">{error}</div>}<div className="stat-grid">{cards.map(({ key, label, icon: Icon }) => <div className="stat-card" key={key}><div className="stat-icon"><Icon size={19} /></div><span>{label}</span><strong>{stats ? valueAt(key) : '—'}</strong><ArrowUpRight className="stat-arrow" size={17} /></div>)}</div><div className="section-heading"><div><p className="eyebrow">Workflow</p><h2>Cases by status</h2></div></div><div className="status-board">{stats && Object.entries(stats.statusBreakdown).map(([status, count]) => <div className="status-row" key={status}><span className="status-label"><i className={`status-dot ${status}`} />{status.replace(/([A-Z])/g, ' $1')}</span><div className="bar"><span style={{ width: `${Math.min(100, (count / Math.max(stats.totalCases, 1)) * 100)}%` }} /></div><strong>{count}</strong></div>)}</div></section>;
}
