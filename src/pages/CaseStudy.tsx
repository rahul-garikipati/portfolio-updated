import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronDown, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FlowDiagram } from '../components/FlowDiagram';
import { TechIcon } from '../components/icons';
import { Reveal } from '../components/ui';
import { projects, type Project } from '../data/profile';
import { ProjectLinks } from '../sections/Projects';
import NotFound from './NotFound';

function LayerStack({ project }: { project: Project }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="space-y-2">
      {project.layers.map((layer, i) => (
        <li key={layer.name} className="glass overflow-hidden">
          <h3>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 p-4 text-left">
              <Layers size={18} className="flex-none text-cyan" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{layer.name}</span>
                <span className="block font-sans text-sm text-muted">{layer.purpose}</span>
              </span>
              <ChevronDown size={18} className={`flex-none transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                {layer.details.map((d) => <li key={d} className="mx-4 mb-2 ml-12 list-disc text-sm text-muted">{d}</li>)}
              </motion.ul>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal className="mt-14">
      <h2 className="mb-4 text-2xl font-bold">{title}</h2>
      {children}
    </Reveal>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];

  useEffect(() => {
    if (project) document.title = `${project.short} — Case study | Rahul Garikipati`;
  }, [project]);

  if (!project) return <NotFound />;
  const next = projects[(index + 1) % projects.length];

  return (
    <article className="shell pt-28 pb-20">
      <Link to="/#projects" className="inline-flex items-center gap-2 text-sm font-semibold text-blue"><ArrowLeft size={16} /> All projects</Link>
      <header className="mt-6 max-w-3xl">
        <p className="font-mono text-sm text-cyan">Case study · {project.date}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-5xl">{project.title}</h1>
        <p className="mt-4 text-lg text-muted">{project.tagline}</p>
        <div className="mt-5 flex flex-wrap gap-3 empty:hidden"><ProjectLinks project={project} /></div>
      </header>
      {project.disclaimer && <p role="note" className="mt-6 rounded-xl border border-cyan/50 bg-cyan/10 p-4 text-sm">{project.disclaimer}</p>}

      <div className="grid gap-x-10 md:grid-cols-2">
        <Block title="Problem"><p className="text-muted">{project.problem}</p></Block>
        <Block title="Solution"><p className="text-muted">{project.solution}</p></Block>
      </div>

      <Block title="Workflow"><div className="glass p-4 md:p-6"><FlowDiagram project={project} /></div></Block>
      <Block title="Architecture layers"><LayerStack project={project} /></Block>

      <Block title="Implementation">
        <ol className="grid gap-4 sm:grid-cols-2">
          {project.implementation.map((step, i) => (
            <li key={step.title} className="glass p-5">
              <p className="font-mono text-xs text-cyan">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-1 font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block title="Technologies">
        <ul className="flex flex-wrap gap-2">
          {project.tech.map((t) => <li key={t} className="chip !text-ink"><TechIcon name={t} size={14} className="text-cyan" />{t}</li>)}
        </ul>
      </Block>

      <Block title="Potential applications">
        <ul className="grid gap-3 sm:grid-cols-2">{project.applications.map((a) => <li key={a} className="glass p-4 text-sm">{a}</li>)}</ul>
      </Block>

      <Link to={`/projects/${next.slug}`} className="glass lift mt-14 flex items-center justify-between gap-4 p-6">
        <span><span className="block text-sm text-muted">Next case study</span><span className="font-display text-lg font-bold">{next.title}</span></span>
        <ArrowRight className="flex-none text-blue" />
      </Link>
    </article>
  );
}
