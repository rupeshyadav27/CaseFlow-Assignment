import React from 'react';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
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
  return <div className="login-page">
    <section className="login-showcase">
      <div className="showcase-glow" />
      <div className="brand brand-light"><span className="brand-mark">C</span><span>Caseflow</span></div>
      <div className="showcase-copy">
        <span className="showcase-badge"><Sparkles size={15} /> Built for modern operations</span>
        <h2>Every case.<br />One clear path.</h2>
        <p>Bring ownership, documents, decisions, and team context together in a workspace that stays beautifully simple.</p>
        <div className="showcase-points"><span><CheckCircle2 size={18} /> Clear ownership at every stage</span><span><CheckCircle2 size={18} /> Real-time workflow visibility</span><span><CheckCircle2 size={18} /> Secure document collaboration</span></div>
      </div>
      <div className="showcase-footer"><ShieldCheck size={18} /><span><strong>Secure by design</strong><small>Your operational data stays protected.</small></span></div>
    </section>
    <main className="login-panel"><div className="mobile-brand brand"><span className="brand-mark">C</span><span>Caseflow</span></div><div className="login-card">
      <div className="login-heading"><p className="eyebrow">{isRegistering ? 'Join the workspace' : 'Welcome back'}</p><h1>{isRegistering ? 'Create your account' : 'Sign in to Caseflow'}</h1><p className="muted">{isRegistering ? 'Set up your profile and start moving work forward.' : 'Enter your details to continue to your workspace.'}</p></div>
      <div className="auth-mode-toggle"><button type="button" className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button type="button" className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); }}>Create account</button></div>
      <form onSubmit={submit} className="login-form">{isRegistering && <label>Full name<input type="text" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your full name" required maxLength="100" /></label>}<label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@company.com" required /></label><label>Password<input type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={isRegistering ? 'At least 6 characters' : 'Enter your password'} minLength={isRegistering ? 6 : undefined} required /></label>{isRegistering && <fieldset className="role-field"><legend>Your role</legend><div className="role-toggle"><button type="button" className={form.role === 'manager' ? 'selected' : ''} onClick={() => setForm({ ...form, role: 'manager' })}>Manager</button><button type="button" className={form.role === 'agent' ? 'selected' : ''} onClick={() => setForm({ ...form, role: 'agent' })}>Agent</button></div></fieldset>}{error && <div className="form-error">{error}</div>}<button className="primary-button login-submit" disabled={submitting}>{submitting ? (isRegistering ? 'Creating account...' : 'Signing in...') : (isRegistering ? 'Create account' : 'Sign in securely')} {isRegistering ? <UserPlus size={18} /> : <ArrowRight size={18} />}</button></form>
      <div className="login-note"><LockKeyhole size={15} /> {isRegistering ? 'Your role determines the actions available to you.' : 'Protected access for authorized team members.'}</div>
    </div></main>
  </div>;
}
