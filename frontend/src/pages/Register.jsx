import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { await register(form.name, form.email, form.password); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <div className="auth">
      <div className="auth-brand"><span className="ws-logo">T</span> TaskFlow</div>
      <form className="auth-card" onSubmit={submit}>
        <h1>Create your account</h1>
        <p className="muted">Get started in less than a minute.</p>
        <label>Full name<input required autoFocus placeholder="Your name" {...field('name')} /></label>
        <label>Email<input type="email" required placeholder="name@company.com" {...field('email')} /></label>
        <label>Password<input type="password" minLength={6} required placeholder="At least 6 characters" {...field('password')} /></label>
        {error && <div className="error">{error}</div>}
        <button className="btn block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="muted center">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
