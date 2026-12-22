import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toggleTheme, useTheme } from '../lib/theme';

export const navItems = [
  ['home', 'Home'], ['about', 'About'], ['projects', 'Projects'], ['skills', 'Skills'],
  ['training', 'Training'], ['certifications', 'Certifications'], ['education', 'Education'], ['contact', 'Contact'],
] as const;

function useActiveSection(pathname: string) {
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (pathname !== '/') {
      setActive(pathname.startsWith('/projects') ? 'projects' : '');
      return;
    }
    const update = () => {
      const line = window.innerHeight * 0.4;
      let id = 'home';
      for (const [key] of navItems) {
        const el = document.getElementById(key);
        if (el && el.getBoundingClientRect().top <= line) id = key;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) id = 'contact';
      setActive(id);
    };
    update();
    // The page may still be animating in, so check again shortly after.
    const timer = window.setTimeout(update, 600);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', update);
    };
  }, [pathname]);
  return active;
}

export function Navbar() {
  const { pathname, hash } = useLocation();
  const active = useActiveSection(pathname);
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname, hash]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const link = ([id, label]: readonly [string, string]) => (
    <li key={id}>
      <Link
        to={id === 'home' ? '/' : `/#${id}`}
        aria-current={active === id ? 'location' : undefined}
        onClick={() => {
          setOpen(false);
          // Clicking the current target again does not change the URL, so scroll by hand.
          if (pathname === '/') document.getElementById(id)?.scrollIntoView();
        }}
        className={`block rounded-full px-3 py-2 text-sm font-medium transition-colors ${active === id ? 'bg-blue/15 text-blue' : 'text-muted hover:text-ink'}`}
      >
        {label}
      </Link>
    </li>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
      <nav aria-label="Main" className="shell flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 font-display font-bold" aria-label="Rahul Garikipati, home">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          <span className="hidden sm:inline lg:hidden xl:inline">Rahul Garikipati</span>
        </Link>
        <ul className="hidden items-center lg:flex">{navItems.map(link)}</ul>
        <div className="flex items-center gap-2">
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button type="button" className="icon-btn lg:!hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-line bg-bg lg:hidden">
            <ul className="shell grid max-h-[calc(100dvh-4rem)] grid-cols-2 gap-1 overflow-y-auto py-3">{navItems.map(link)}</ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
