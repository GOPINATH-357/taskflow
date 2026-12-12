import { useState } from 'react';
import { ThemeToggle } from './ThemeSwitch.jsx';
import { IconChart, IconEye, IconEyeOff, IconKanban, IconShield, IconUsers } from './Icons.jsx';

const FEATURES = [
  { icon: <IconUsers size={18} />, title: 'Team Workspaces', text: 'Admins, managers and members in one place.' },
  { icon: <IconKanban size={18} />, title: 'Boards & Lists', text: 'Drag work items across List, Board and Sheet views.' },
  { icon: <IconShield size={18} />, title: 'Secure by Design', text: 'JWT sign-in with role-based access control.' },
  { icon: <IconChart size={18} />, title: 'Lead Dashboards', text: 'Progress, workload and overdue items at a glance.' },
];
const MODULES = ['Workspaces', 'Projects', 'Work items', 'Kanban', 'Spreadsheet', 'Comments', 'Inbox', 'Dashboard'];

/** Logo mark: three rising bars, like tasks moving to done. */
export function TaskFlowMark({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="tfg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f46e5" /><stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#tfg)" />
      <rect x="11" y="24" width="7" height="13" rx="3.5" fill="#fff" opacity=".65" />
      <rect x="20.5" y="17" width="7" height="20" rx="3.5" fill="#fff" opacity=".85" />
      <rect x="30" y="10" width="7" height="27" rx="3.5" fill="#fff" />
    </svg>
  );
}

/** Background: soft light + layered waves, drawn with SVG (no image files needed). */
function Scenery() {
  return (
    <div className="au-scene" aria-hidden="true">
      <div className="au-sun" />
      <div className="au-dots" />
      <svg className="au-waves" viewBox="0 0 1440 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="w1" x1="0" x2="1"><stop offset="0" stopColor="#c7d2fe" /><stop offset="1" stopColor="#a5f3fc" /></linearGradient>
          <linearGradient id="w2" x1="0" x2="1"><stop offset="0" stopColor="#818cf8" /><stop offset=".6" stopColor="#67e8f9" /><stop offset="1" stopColor="#22d3ee" /></linearGradient>
          <linearGradient id="w3" x1="0" x2="1"><stop offset="0" stopColor="#4338ca" /><stop offset=".55" stopColor="#4f46e5" /><stop offset="1" stopColor="#0891b2" /></linearGradient>
          <linearGradient id="w4" x1="0" x2="1"><stop offset="0" stopColor="#312e81" /><stop offset="1" stopColor="#1e3a8a" /></linearGradient>
        </defs>
        <path className="wv a" fill="url(#w1)" opacity=".55" d="M0 300 C 240 200 420 380 720 300 S 1200 180 1440 260 L1440 600 L0 600Z" />
        <path className="wv b" fill="url(#w2)" opacity=".55" d="M0 390 C 300 300 520 470 820 390 S 1260 300 1440 360 L1440 600 L0 600Z" />
        <path className="wv c" fill="url(#w3)" opacity=".75" d="M0 470 C 260 420 560 540 860 470 S 1280 420 1440 460 L1440 600 L0 600Z" />
        <path className="wv d" fill="url(#w4)" opacity=".9" d="M0 545 C 320 510 620 590 940 545 S 1300 520 1440 540 L1440 600 L0 600Z" />
      </svg>
    </div>
  );
}

/** Shared layout for Sign in / Register: product story on the left, glass form card on the right. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="au">
      <Scenery />
      <ThemeToggle className="au-theme" />

      <section className="au-hero">
        <div className="au-brand">
          <TaskFlowMark />
          <div>
            <strong>TaskFlow</strong>
            <span>PROJECT &amp; TASK MANAGEMENT PLATFORM</span>
          </div>
        </div>

        <span className="au-pill"><i />WORK MANAGEMENT</span>
        <h1 className="au-head">Plan every task.<br /><span>Ship every project.</span></h1>
        <div className="au-rule" />
        <p className="au-lead">Workspaces, projects, boards, comments and dashboards, so your whole team works from one source of truth.</p>

        <div className="au-features">
          {FEATURES.map((f) => (
            <div key={f.title} className="au-feature">
              <span className="au-ficon">{f.icon}</span>
              <div><strong>{f.title}</strong><p>{f.text}</p></div>
            </div>
          ))}
        </div>

        <div className="au-modules">
          <div className="au-mod-title"><IconShield size={15} /> Everything your team needs, in one workspace</div>
          <div className="au-chips"><em>MODULES</em>{MODULES.map((m) => <span key={m}>{m}</span>)}</div>
        </div>
      </section>

      <section className="au-side">
        <div className="au-card">
          <div className="au-card-logo"><TaskFlowMark size={52} /></div>
          <h2>{title}</h2>
          <p className="au-card-sub">{subtitle}</p>
          {children}
          <p className="au-switch">{footer}</p>
        </div>
      </section>

      <div className="au-badge">Built with Spring Boot · React · MySQL</div>
    </div>
  );
}

/** Input with a leading icon. Set `password` to get a show/hide toggle. */
export function AuthField({ label, icon, password, ...input }) {
  const [show, setShow] = useState(false);
  return (
    <label className="au-field">
      <span>{label}</span>
      <div className="au-input">
        {icon}
        <input {...input} type={password ? (show ? 'text' : 'password') : input.type} />
        {password && (
          <button type="button" className="au-eye" onClick={() => setShow(!show)} title={show ? 'Hide password' : 'Show password'}>
            {show ? <IconEyeOff size={16} /> : <IconEye size={16} />}
          </button>
        )}
      </div>
    </label>
  );
}