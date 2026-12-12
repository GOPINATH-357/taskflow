import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Light / Dark / System theme.
 *  - `preference` is what the user chose: 'light' | 'dark' | 'system' (saved in localStorage)
 *  - `theme` is what is actually applied: 'light' | 'dark'
 * The theme is applied as <html data-theme="..."> and every colour in index.css reads from CSS variables.
 */
const ThemeContext = createContext(null);
const KEY = 'theme';
const query = () => window.matchMedia('(prefers-color-scheme: dark)');

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(() => localStorage.getItem(KEY) || 'system');
  const [systemDark, setSystemDark] = useState(() => query().matches);

  // Follow the operating-system setting while "System" is selected
  useEffect(() => {
    const mq = query();
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    const root = document.documentElement;
    // Brief cross-fade of colours; the class is removed again so it never slows down drag-and-drop
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', theme);
    const t = setTimeout(() => root.classList.remove('theme-switching'), 250);
    return () => clearTimeout(t);
  }, [theme]);

  const choose = useCallback((p) => {
    localStorage.setItem(KEY, p);
    setPreference(p);
  }, []);

  const toggle = useCallback(() => choose(theme === 'dark' ? 'light' : 'dark'), [theme, choose]);

  const value = useMemo(() => ({ theme, preference, setPreference: choose, toggle }), [theme, preference, choose, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
