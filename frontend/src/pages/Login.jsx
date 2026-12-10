import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api';

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { await login(form.email, form.password); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-brand"><span className="ws-logo">T</span> TaskFlow</div>
      <form className="auth-card" onSubmit={submit}>
        <h1>Sign in to TaskFlow</h1>
        <p className="muted">Plan, track and ship work with your team.</p>
        <label>Email<input type="email" required autoFocus placeholder="name@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required placeholder="Enter password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <div className="error">{error}</div>}
        <button className="btn block" disabled={busy}>{busy ? 'Signing in…' : 'Continue'}</button>
        <p className="muted center">New to TaskFlow? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
