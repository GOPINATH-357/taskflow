import { useEffect } from 'react';

/** Calls `onOutside` when the user presses the mouse outside `ref` (or hits Escape) while `active`. */
export function useDismiss(ref, active, onOutside) {
  useEffect(() => {
    if (!active) return;
    const down = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    const key = (e) => e.key === 'Escape' && onOutside();
    document.addEventListener('mousedown', down, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down, true);
      document.removeEventListener('keydown', key);
    };
  }, [ref, active, onOutside]);
}
