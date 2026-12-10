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
    try {
      await register(form.name, form.email, form.password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  return (
    <div className="auth-card">
      <h1>Create account</h1>
      <form onSubmit={submit}>
        <label>Full name<input required {...field('name')} /></label>
        <label>Email<input type="email" required {...field('email')} /></label>
        <label>Password<input type="password" minLength={6} required {...field('password')} /></label>
        {error && <div className="error">{error}</div>}
        <button className="btn full" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="muted center">Already registered? <Link to="/login">Sign in</Link></p>
    </div>
  );
}
