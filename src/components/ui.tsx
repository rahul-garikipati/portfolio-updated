import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Section({ id, eyebrow, title, lead, children }: { id: string; eyebrow: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-20 md:py-28">
      <div className="shell">
        <Reveal className="mb-10 max-w-2xl">
          <p className="mb-2 font-mono text-sm text-cyan">{eyebrow}</p>
          <h2 id={`${id}-title`} className="text-3xl font-bold md:text-4xl">{title}</h2>
          {lead && <p className="mt-3 text-muted">{lead}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
