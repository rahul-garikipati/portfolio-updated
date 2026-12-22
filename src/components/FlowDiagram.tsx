import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Project } from '../data/profile';

/** Interactive workflow. Horizontal on wide screens, stacked on narrow ones. */
export function FlowDiagram({ project, compact = false }: { project: Project; compact?: boolean }) {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [path, setPath] = useState(0);
  const nodes = project.workflow;
  const node = nodes[selected];
  const paths = compact ? undefined : project.paths;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (selected === nodes.length - 1) setPlaying(false);
      else setSelected(selected + 1);
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [playing, selected, nodes.length]);

  const play = () => {
    if (!playing && selected === nodes.length - 1) setSelected(0);
    setPlaying(!playing);
  };

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {paths ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Workflow path">
            {paths.map((p, i) => (
              <button key={p.label} type="button" className="pill" aria-pressed={path === i} onClick={() => setPath(i)}>{p.label}</button>
            ))}
          </div>
        ) : <p className="font-mono text-xs text-muted">Select a step</p>}
        <button type="button" className="pill inline-flex items-center gap-1.5" onClick={play}>
          {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Pause' : 'Run flow'}
        </button>
      </div>
      {paths && <p className="mb-3 text-sm text-muted" aria-live="polite">{paths[path].note}</p>}

      <ol className={compact ? 'grid gap-2 min-[400px]:grid-cols-2' : 'flex flex-col xl:flex-row xl:items-stretch'} aria-label={`${project.short} workflow`}>
        {nodes.map((n, i) => (
          <li key={n.id} className={`flex min-w-0 flex-col ${compact ? '' : 'xl:flex-1 xl:flex-row'}`}>
            {i > 0 && !compact && (
              <span aria-hidden="true" className="mx-auto flex h-4 w-0.5 flex-none bg-blue/40 xl:connector xl:my-auto xl:h-0.5 xl:w-3" />
            )}
            <button
              type="button"
              aria-pressed={selected === i}
              onClick={() => { setSelected(i); setPlaying(false); }}
              className={`h-full w-full min-w-0 rounded-xl border px-2 py-2.5 text-center text-sm font-semibold transition-all ${
                selected === i ? 'border-cyan bg-blue/15 shadow-lg shadow-blue/20' : i < selected ? 'border-blue/60 bg-surface' : 'border-line bg-surface hover:border-blue'
              }`}
            >
              <span className="block font-mono text-[10px] text-cyan">{String(i + 1).padStart(2, '0')}</span>
              <span className={compact ? '' : 'xl:text-xs'}>
                {paths && path === 1 && project.slug === 'mental-health-support-agent' && n.id === 'respond' ? 'Escalation' : n.label}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-4 rounded-xl border border-line bg-bg2 p-4" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div key={node.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <h4 className="font-semibold">{node.label}: <span className="font-normal text-muted">{node.summary}</span></h4>
            {!compact && <p className="mt-2 text-sm text-muted">{node.detail}</p>}
            <p className="mt-3 flex flex-wrap gap-1.5">{node.chips.map((c) => <span key={c} className="chip">{c}</span>)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
