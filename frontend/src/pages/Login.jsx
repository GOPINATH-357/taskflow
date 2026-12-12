import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api';
import AuthLayout, { AuthField } from '../components/AuthLayout.jsx';
import { IconArrowRight, IconLock, IconMail } from '../components/Icons.jsx';

export default function Login() {
  const { login } = useAuth();
  // "Remember me" keeps only the email on this browser, never the password
  const saved = localStorage.getItem('rememberEmail') || '';
  const [form, setForm] = useState({ email: saved, password: '' });
  const [remember, setRemember] = useState(!!saved);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (remember) localStorage.setItem('rememberEmail', form.email);
      else localStorage.removeItem('rememberEmail');
      await login(form.email, form.password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your workspace to continue."
                footer={<>Don't have an account? <Link to="/register">Sign up</Link></>}>
      <form className="au-form" onSubmit={submit}>
        <AuthField label="EMAIL" icon={<IconMail size={16} />} type="email" required autoFocus={!saved}
                   placeholder="name@company.com" autoComplete="email" {...field('email')} />
        <AuthField label="PASSWORD" icon={<IconLock size={16} />} password required autoFocus={!!saved}
                   placeholder="Enter your password" autoComplete="current-password" {...field('password')} />
        <label className="au-check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Remember me</span>
        </label>
        {error && <div className="error">{error}</div>}
        <button className="au-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <IconArrowRight size={16} /></button>
      </form>
    </AuthLayout>
  );
}