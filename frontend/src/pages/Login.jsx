import React from 'react';
import { useState } from 'react';
import { ArrowRight, Mail, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'agent' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      if (mode === 'register') {
        await register(form.name, form.email, form.password, form.role);
      } else {
        await login(form.email, form.password);
      }
      navigate('/');
    }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to sign in'); }
    finally { setSubmitting(false); }
  }

  const isRegistering = mode === 'register';
  return <div className="login-page"><div className="login-panel"><div className="brand"><span className="brand-mark">C</span><span>Caseflow</span></div><div className="auth-mode-toggle"><button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); }}>Register</button></div><p className="eyebrow">Operations workspace</p><h1>{isRegistering ? 'Create your workspace access.' : 'Keep every case moving.'}</h1><p className="muted">{isRegistering ? 'Choose your role and start working in Caseflow.' : 'A calm, accountable home for client verification work.'}</p><form onSubmit={submit} className="login-form">{isRegistering && <label>Full name<input type="text" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" required maxLength="100" /></label>}<label>Email<input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@company.com" required /></label><label>Password<input type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={isRegistering ? 'At least 6 characters' : 'Your password'} minLength={isRegistering ? 6 : undefined} required /></label>{isRegistering && <fieldset className="role-field"><legend>Choose role</legend><div className="role-toggle"><button type="button" className={form.role === 'manager' ? 'selected' : ''} onClick={() => setForm({ ...form, role: 'manager' })}>Manager</button><button type="button" className={form.role === 'agent' ? 'selected' : ''} onClick={() => setForm({ ...form, role: 'agent' })}>Agent</button></div></fieldset>}{error && <div className="form-error">{error}</div>}<button className="primary-button" disabled={submitting}>{submitting ? (isRegistering ? 'Creating account...' : 'Signing in...') : (isRegistering ? 'Create account' : 'Enter workspace')} {isRegistering ? <UserPlus size={18} /> : <ArrowRight size={18} />}</button></form><div className="login-note"><Mail size={16} /> {isRegistering ? 'Your selected role controls your available actions.' : 'Use your assigned Manager or Agent account.'}</div></div><div className="login-art"><div className="art-grid" /><div className="art-copy"><span>01 / 06</span><strong>Clear ownership.<br />Visible progress.</strong></div></div></div>;
}
