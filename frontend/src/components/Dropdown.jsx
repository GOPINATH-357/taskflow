import { useEffect, useRef, useState } from 'react';

/**
 * Small popover dropdown.
 * options: [{ value, label, icon }]
 * trigger: element rendered inside the button
 */
export default function Dropdown({ value, options, onChange, trigger, className = '', searchable = false, title }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef(null);

  // Only one dropdown may be open at a time: when one opens it tells the others to close.
  useEffect(() => {
    const onOtherOpen = (e) => e.detail !== ref.current && setOpen(false);
    window.addEventListener('dropdown:open', onOtherOpen);
    return () => window.removeEventListener('dropdown:open', onOtherOpen);
  }, []);

  // Close on any click outside. Capture phase (true) so it still works inside modals
  // that call stopPropagation() on mousedown.
  useEffect(() => {
    if (!open) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) window.dispatchEvent(new CustomEvent('dropdown:open', { detail: ref.current }));
    setOpen(!open);
    setQ('');
  };

  const shown = q ? options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : options;

  return (
    <div className={`dd ${className}`} ref={ref} onClick={(e) => e.stopPropagation()}>
      <button type="button" className="dd-trigger" title={title} onClick={toggle}>
        {trigger}
      </button>
      {open && (
        <div className="dd-menu">
          {searchable && (
            <input autoFocus className="dd-search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          )}
          {shown.map((o) => (
            <button
              type="button"
              key={String(o.value)}
              className={`dd-item ${o.value === value ? 'active' : ''}`}
              onClick={() => { setOpen(false); if (o.value !== value) onChange(o.value); }}
            >
              {o.icon}<span className="dd-text">{o.label}</span>
              {o.value === value && <span className="dd-check">✓</span>}
            </button>
          ))}
          {shown.length === 0 && <div className="dd-empty">No matches</div>}
        </div>
      )}
    </div>
  );
}
