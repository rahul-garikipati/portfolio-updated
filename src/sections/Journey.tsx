import { Award, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { Reveal, Section } from '../components/ui';
import { certifications, education, profile, training } from '../data/profile';

export function Training() {
  const [topic, setTopic] = useState(0);
  return (
    <Section id="training" eyebrow="04 · Training" title={training.title} lead={training.period}>
      <div className="grid gap-6 md:grid-cols-[minmax(0,18rem)_1fr]">
        <ol className="relative border-l border-line pl-5">
          {training.topics.map((t, i) => (
            <li key={t.name} className="relative mb-2">
              <span aria-hidden="true" className={`absolute top-1/2 -left-[26px] h-3 w-3 -translate-y-1/2 rounded-full border-2 border-blue ${i <= topic ? 'bg-blue' : 'bg-bg'}`} />
              <button type="button" aria-pressed={topic === i} onClick={() => setTopic(i)} className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${topic === i ? 'bg-blue/15 text-blue' : 'text-muted hover:text-ink'}`}>{t.name}</button>
            </li>
          ))}
        </ol>
        <div className="glass flex flex-col justify-center p-6 md:p-10" aria-live="polite">
          <p className="font-mono text-xs text-cyan">Topic {topic + 1} of {training.topics.length}</p>
          <h3 className="mt-2 text-2xl font-bold">{training.topics[topic].name}</h3>
          <p className="mt-3 text-muted">{training.topics[topic].text}</p>
          <p className="mt-5 font-mono text-xs text-muted">Language: C++</p>
        </div>
      </div>
    </Section>
  );
}

export function Certifications() {
  return (
    <Section id="certifications" eyebrow="05 · Credentials" title="Certifications">
      <ul className="grid gap-4 md:grid-cols-3">
        {certifications.map((c, i) => (
          <li key={c.title}>
            <Reveal delay={i * 0.08} className="h-full">
              <article className="glass lift relative h-full overflow-hidden p-6">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue to-cyan" />
                <Award className="text-cyan" size={30} />
                <h3 className="mt-4 text-lg font-bold">{c.title}</h3>
                <p className="mt-2 text-sm text-muted">{c.issuer && `${c.issuer} · `}{c.date}</p>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" eyebrow="06 · Education" title="Academic background">
      <ol className="ml-4 border-l border-line">
        {education.map((e) => (
          <li key={e.school} className="relative mb-6 pl-8 last:mb-0">
            <span aria-hidden="true" className="absolute top-5 -left-[17px] grid h-8 w-8 place-items-center rounded-full border border-blue bg-bg text-blue"><GraduationCap size={16} /></span>
            <Reveal>
              <article className="glass lift p-6">
                <p className="font-mono text-xs text-cyan">{e.period}</p>
                <h3 className="mt-1 text-xl font-bold">{e.school}</h3>
                <p className="mt-1">{e.degree}</p>
                <p className="text-sm text-muted">{e.place}</p>
                {profile.showScores && <p className="mt-2 text-sm text-muted">{e.score}</p>}
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
