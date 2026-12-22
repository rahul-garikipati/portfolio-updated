import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Download, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GithubIcon, LinkedinIcon, TechIcon } from '../components/icons';
import { NeuralBackground } from '../components/NeuralBackground';
import { profile } from '../data/profile';

function Typing({ words }: { words: string[] }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState({ word: 0, length: 0, deleting: false });

  useEffect(() => {
    if (reduced) return;
    const { word, length, deleting } = state;
    const full = words[word].length;
    const delay = !deleting && length === full ? 1500 : deleting ? 35 : 70;
    const timer = window.setTimeout(() => {
      if (!deleting && length === full) setState({ word, length, deleting: true });
      else if (deleting && length === 0) setState({ word: (word + 1) % words.length, length: 0, deleting: false });
      else setState({ word, length: length + (deleting ? -1 : 1), deleting });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [state, words, reduced]);

  return (
    <p className="min-h-7 font-mono text-base text-muted sm:text-lg">
      <span className="sr-only">Focus areas: {words.join(', ')}</span>
      <span aria-hidden="true">
        &gt; {reduced ? words.join(' · ') : words[state.word].slice(0, state.length)}
        {!reduced && <span className="ml-0.5 inline-block h-5 w-2 translate-y-1 animate-pulse bg-cyan" />}
      </span>
    </p>
  );
}

const orbit = [
  ['Python', 'left-0 top-[6%]'], ['PyTorch', 'right-0 top-[3%]'], ['LangGraph', 'left-[-2%] top-[36%]'], ['AWS', 'right-[-2%] top-[30%]'],
  ['Oracle Cloud', 'left-0 top-[64%]'], ['Docker', 'right-0 top-[58%]'], ['FastAPI', 'left-[5%] bottom-[-2%]'], ['Hugging Face', 'right-[3%] bottom-[2%]'],
] as const;

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden pt-28 pb-16 lg:min-h-screen lg:pt-32">
      <div aria-hidden="true" className="absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-blue/20 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-0 h-[24rem] w-[24rem] rounded-full bg-cyan/15 blur-3xl" />
      <NeuralBackground />

      <div className="shell relative grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="font-display text-2xl font-bold sm:text-3xl">{profile.name}</p>
          <p className="chip mt-3 !text-cyan">{profile.headline}</p>
          <h1 id="hero-title" className="mt-5 text-4xl leading-[1.1] font-bold sm:text-5xl xl:text-[3.4rem]">
            {profile.heroHeading[0]} <span className="gradient-text">{profile.heroHeading[1]}</span>
          </h1>
          <p className="mt-5 max-w-xl text-muted sm:text-lg">{profile.intro}</p>
          <div className="mt-4"><Typing words={profile.typing} /></div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a className="btn btn-primary" href={profile.resume} download><Download size={18} /> Download Resume</a>
            <Link className="btn btn-ghost" to="/#projects">Explore Projects <ArrowRight size={18} /></Link>
          </div>
          <div className="mt-5 flex gap-3">
            <a className="icon-btn" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub profile"><GithubIcon /></a>
            <a className="icon-btn" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile"><LinkedinIcon /></a>
            <a className="icon-btn" href={`mailto:${profile.email}`} aria-label="Email Rahul"><Mail size={18} /></a>
          </div>
        </motion.div>

        <motion.div className="relative mx-auto w-full max-w-[26rem] px-6 sm:px-10" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }}>
          <div className="rounded-[2rem] bg-gradient-to-br from-blue via-cyan/60 to-transparent p-[2px] shadow-2xl shadow-blue/20">
            <picture>
              <source type="image/webp" srcSet={`${profile.photo.small} 400w, ${profile.photo.src} 600w`} sizes="(min-width: 640px) 330px, 80vw" />
              <img src={profile.photo.fallback} alt="Rahul Garikipati smiling, wearing a dark suit and glasses" width="600" height="750" fetchPriority="high" className="aspect-[4/5] w-full rounded-[calc(2rem-2px)] object-cover" />
            </picture>
          </div>
          <ul aria-label="Core technologies" className="contents">
            {orbit.map(([name, position], i) => (
              <li key={name} className={`float glass absolute flex items-center gap-1.5 !rounded-full !bg-solid/90 p-2.5 text-xs font-semibold shadow-lg sm:px-3 sm:py-2 ${position}`} style={{ animationDelay: `${-i * 0.7}s` }}>
                <TechIcon name={name} size={16} className="text-blue" />
                <span className="sr-only sm:not-sr-only">{name}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
