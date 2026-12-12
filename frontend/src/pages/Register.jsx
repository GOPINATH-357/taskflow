import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api';
import AuthLayout, { AuthField } from '../components/AuthLayout.jsx';
import { IconArrowRight, IconLock, IconMail, IconUser } from '../components/Icons.jsx';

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
    <AuthLayout title="Create your account" subtitle="Set up TaskFlow for your team in a minute."
                footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
      <form className="au-form" onSubmit={submit}>
        <AuthField label="FULL NAME" icon={<IconUser size={16} />} required autoFocus placeholder="Your name"
                   autoComplete="name" {...field('name')} />
        <AuthField label="EMAIL" icon={<IconMail size={16} />} type="email" required placeholder="name@company.com"
                   autoComplete="email" {...field('email')} />
        <AuthField label="PASSWORD" icon={<IconLock size={16} />} password required minLength={6}
                   placeholder="At least 6 characters" autoComplete="new-password" {...field('password')} />
        {error && <div className="error">{error}</div>}
        <button className="au-submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <IconArrowRight size={16} /></button>
      </form>
    </AuthLayout>
  );
}