import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
const listeners = new Set<() => void>();
const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f3f6fd' : '#050a18');
  try {
    localStorage.setItem('theme', theme);
  } catch {
    /* storage may be unavailable; the choice then lasts for this visit only */
  }
  listeners.forEach((l) => l());
}

export const toggleTheme = () => setTheme(current() === 'dark' ? 'light' : 'dark');

export function useTheme(): Theme {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, current);
}
