import { useTheme } from '../ThemeContext.jsx';
import { IconMonitor, IconMoon, IconSun } from './Icons.jsx';

/** One-click light/dark toggle (icon button), used in the top bar and on the sign-in pages. */
export function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className={`tb-btn theme-toggle ${className}`} onClick={toggle}
            title={`Switch to ${next} mode`} aria-label={`Switch to ${next} mode`}>
      {theme === 'dark' ? <IconSun size={17} /> : <IconMoon size={17} />}
    </button>
  );
}

const OPTIONS = [
  { value: 'light', label: 'Light', icon: IconSun },
  { value: 'dark', label: 'Dark', icon: IconMoon },
  { value: 'system', label: 'System', icon: IconMonitor },
];

/** Three-way Light / Dark / System selector (shown in the profile menu). */
export function ThemeSegmented() {
  const { preference, setPreference } = useTheme();
  return (
    <div className="theme-seg" role="radiogroup" aria-label="Theme">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" role="radio" aria-checked={preference === value}
                className={preference === value ? 'on' : ''} onClick={() => setPreference(value)}>
          <Icon size={14} /><span>{label}</span>
        </button>
      ))}
    </div>
  );
}
