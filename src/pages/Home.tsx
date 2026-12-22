import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TechIcon } from '../components/icons';
import { skillCategories } from '../data/profile';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import { Hero } from '../sections/Hero';
import { Certifications, Education, Training } from '../sections/Journey';
import { Projects } from '../sections/Projects';
import { Skills } from '../sections/Skills';

const marqueeItems = skillCategories.flatMap((c) => c.skills.map((s) => s.name));

function Marquee() {
  return (
    <div className="marquee-wrap overflow-hidden border-y border-line bg-bg2 py-4" aria-hidden="true">
      <div className="marquee flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex">
            {marqueeItems.map((name) => (
              <li key={name} className="mx-5 flex items-center gap-2 text-sm font-medium whitespace-nowrap text-muted">
                <TechIcon name={name} className="text-blue" />{name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { hash, key } = useLocation();

  useEffect(() => {
    document.title = 'Rahul Garikipati — AI/ML & Generative AI Developer';
  }, []);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <>
      <Hero />
      <Marquee />
      <About />
      <Projects />
      <Skills />
      <Training />
      <Certifications />
      <Education />
      <Contact />
    </>
  );
}
