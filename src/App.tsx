import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUp, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AskRahul } from './components/AskRahul';
import { GithubIcon, LinkedinIcon } from './components/icons';
import { Navbar } from './components/Navbar';
import { profile } from './data/profile';
import CaseStudy from './pages/CaseStudy';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!show) return null;
  return (
    <button type="button" className="icon-btn fixed bottom-4 left-3 z-30 !bg-solid shadow-lg" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}>
      <ArrowUp size={18} />
    </button>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only z-[60] rounded-lg bg-solid px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
          <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/projects/:slug" element={<CaseStudy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="border-t border-line pt-8 pb-24">
        <div className="shell flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-muted">© {new Date().getFullYear()} {profile.name}</p>
          <div className="flex gap-3">
            <a className="icon-btn" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GithubIcon /></a>
            <a className="icon-btn" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedinIcon /></a>
            <a className="icon-btn" href={`mailto:${profile.email}`} aria-label="Email"><Mail size={18} /></a>
          </div>
        </div>
      </footer>
      <BackToTop />
      <AskRahul />
    </MotionConfig>
  );
}
