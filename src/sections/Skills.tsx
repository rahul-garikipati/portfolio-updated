import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TechIcon } from '../components/icons';
import { Reveal, Section } from '../components/ui';
import { domainExplorer, professionalSkills, projects, skillCategories, type Evidence, type Skill } from '../data/profile';

const evidence: Evidence[] = ['Used in projects', 'Certified', 'Trained', 'Working knowledge'];
const allSkills = skillCategories.flatMap((c) => c.skills);

function DomainExplorer() {
  const [active, setActive] = useState(domainExplorer[0].id);
  const domain = domainExplorer.find((d) => d.id === active)!;
  return (
    <Reveal className="glass mt-12 p-5 md:p-8">
      <h3 className="text-2xl font-bold">Engineering domain explorer</h3>
      <p className="mt-1 text-muted">Pick a domain to see its technologies and projects.</p>
      <div role="group" aria-label="Engineering domains" className="mt-5 flex flex-wrap gap-2">
        {domainExplorer.map((d) => <button key={d.id} type="button" className="pill" aria-pressed={active === d.id} onClick={() => setActive(d.id)}>{d.title}</button>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={domain.id} data-testid="domain-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-muted">{domain.text}</p>
            <ul className="flex flex-wrap gap-2">
              {domain.skills.map((s) => <li key={s} className="chip !text-ink"><TechIcon name={s} size={14} className="text-cyan" />{s}</li>)}
            </ul>
          </div>
          <ul className="space-y-2" aria-label="Related projects">
            {domain.projects.map((slug) => {
              const p = projects.find((x) => x.slug === slug)!;
              return (
                <li key={slug}>
                  <Link to={`/projects/${slug}`} className="lift flex items-center justify-between gap-3 rounded-xl border border-line bg-solid/60 p-4 text-sm font-semibold">
                    {p.title} <ArrowRight size={16} className="flex-none text-blue" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </AnimatePresence>
    </Reveal>
  );
}

export function Skills() {
  const [filter, setFilter] = useState<Evidence | 'All'>('All');
  const [selected, setSelected] = useState<Skill>(allSkills[0]);

  return (
    <Section id="skills" eyebrow="03 · Skills" title="What I work with, and how I know it" lead="Each skill is tagged by the evidence behind it, not by a percentage. Select one to see why.">
      <div role="group" aria-label="Filter skills by evidence" className="mb-6 flex flex-wrap gap-2">
        {(['All', ...evidence] as const).map((e) => <button key={e} type="button" className="pill" aria-pressed={filter === e} onClick={() => setFilter(e)}>{e}</button>)}
      </div>
      <div className="glass mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 p-4" aria-live="polite" data-testid="skill-evidence">
        <TechIcon name={selected.name} size={28} className="text-cyan" />
        <div className="min-w-0 flex-1 basis-60">
          <p className="font-display text-lg font-bold">{selected.name}</p>
          <p className="text-sm text-muted">{selected.note}</p>
        </div>
        <p className="flex flex-wrap gap-1.5">{selected.evidence.map((e) => <span key={e} className="chip !text-cyan">{e}</span>)}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {skillCategories.map((c) => (
          <div key={c.title} className="glass p-5">
            <h3 className="mb-4 font-semibold">{c.title}</h3>
            <ul className="flex flex-wrap gap-2">
              {c.skills.map((s) => {
                const match = filter === 'All' || s.evidence.includes(filter);
                return (
                  <li key={s.name}>
                    <button type="button" disabled={!match} aria-pressed={selected.name === s.name} onClick={() => setSelected(s)} className="pill flex items-center gap-2 disabled:cursor-default disabled:opacity-30">
                      <TechIcon name={s.name} size={15} />{s.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <h3 className="mr-2 text-sm font-semibold">Professional skills</h3>
        {professionalSkills.map((s) => <span key={s} className="chip">{s}</span>)}
      </div>
      <DomainExplorer />
    </Section>
  );
}
