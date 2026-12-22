import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown, Workflow } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FlowDiagram } from '../components/FlowDiagram';
import { GithubIcon } from '../components/icons';
import { Section } from '../components/ui';
import { projects, type Domain, type Project } from '../data/profile';

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.repoUrl && <a className="btn btn-ghost" href={project.repoUrl} target="_blank" rel="noreferrer"><GithubIcon /> Repository</a>}
      {project.demoUrl && <a className="btn btn-ghost" href={project.demoUrl} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16} /></a>}
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="glass grid gap-6 p-5 md:p-8 lg:grid-cols-2">
      <div className="min-w-0">
        <p className="font-mono text-xs text-cyan">{project.date} · {project.domains.join(' · ')}</p>
        <h3 className="mt-2 text-2xl font-bold">{project.title}</h3>
        <p className="mt-3 text-muted">{project.tagline}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tech.map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
        {project.disclaimer && <p className="mt-4 border-l-2 border-cyan pl-3 text-sm text-muted">Supportive prototype only. Not a medical diagnosis or treatment system.</p>}
        <button type="button" className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-blue" aria-expanded={open} onClick={() => setOpen(!open)}>
          Technical highlights <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-sm text-muted">
              {project.highlights.map((h) => <li key={h} className="mt-1.5 ml-4 list-disc">{h}</li>)}
            </motion.ul>
          )}
        </AnimatePresence>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="btn btn-primary" to={`/projects/${project.slug}`} aria-label={`Read case study: ${project.short}`}>Read case study <ArrowRight size={16} /></Link>
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className="min-w-0 rounded-2xl border border-line bg-solid/50 p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Workflow size={16} className="text-cyan" /> Architecture preview</p>
        <FlowDiagram project={project} compact />
      </div>
    </article>
  );
}

const filters: ('All' | Domain)[] = ['All', 'Generative AI', 'Machine Learning', 'NLP', 'Backend & Cloud'];

export function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const shown = projects.filter((p) => filter === 'All' || p.domains.includes(filter));

  return (
    <Section id="projects" eyebrow="02 · Featured projects" title="Systems, and how they work" lead="Step through each architecture, or open a case study for the full picture.">
      <div role="group" aria-label="Filter projects by domain" className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => <button key={f} type="button" className="pill" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <p className="sr-only" role="status">{shown.length} projects shown</p>
      <div className="space-y-6">
        {shown.map((p) => (
          <motion.div key={p.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <ProjectCard project={p} />
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
