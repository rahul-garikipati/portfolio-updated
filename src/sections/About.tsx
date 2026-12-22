import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Reveal, Section } from '../components/ui';
import { certifications, education, focusAreas, profile, projects, skillCategories, training } from '../data/profile';
import { toggleTheme } from '../lib/theme';

const commands = ['help', 'whoami', 'education', 'projects', 'skills', 'certifications', 'training', 'contact', 'clear'];

function Terminal() {
  const navigate = useNavigate();
  const [lines, setLines] = useState<{ cmd: string; out: string }[]>([
    { cmd: 'whoami', out: `${profile.name}\n${profile.headline}` },
  ]);
  const [input, setInput] = useState('');
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  const output = (cmd: string): string => {
    const [name, arg] = cmd.split(/\s+/);
    switch (name) {
      case 'help': return `Commands: ${commands.join(', ')}\nAlso: open <number> (project case study), resume, theme`;
      case 'whoami': return `${profile.name}\n${profile.headline}\n${profile.intro}`;
      case 'education': return education.map((e) => `${e.period}\n  ${e.degree}\n  ${e.school}, ${e.place}`).join('\n');
      case 'projects': return `${projects.map((p, i) => `[${i + 1}] ${p.title}`).join('\n')}\nType "open 1" to read a case study.`;
      case 'skills': return skillCategories.map((c) => `${c.title}:\n  ${c.skills.map((s) => s.name).join(', ')}`).join('\n');
      case 'certifications': return certifications.map((c) => `- ${c.title}${c.issuer ? ` (${c.issuer})` : ''}, ${c.date}`).join('\n');
      case 'training': return `${training.title}\n${training.period}`;
      case 'contact': return `email:    ${profile.email}\ngithub:   ${profile.github}\nlinkedin: ${profile.linkedin}`;
      case 'theme': toggleTheme(); return 'Theme switched.';
      case 'resume': {
        const a = document.createElement('a');
        a.href = profile.resume;
        a.download = '';
        a.click();
        return 'Downloading resume…';
      }
      case 'open': {
        const project = projects[Number(arg) - 1];
        if (!project) return 'Usage: open 1, open 2 or open 3';
        navigate(`/projects/${project.slug}`);
        return `Opening ${project.short}…`;
      }
      default: return `command not found: ${name}. Type "help".`;
    }
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.current.push(cmd);
    cursor.current = history.current.length;
    setInput('');
    if (cmd === 'clear') return setLines([]);
    const out = output(cmd);
    setLines((l) => [...l.slice(-30), { cmd, out }]);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)));
    setInput(history.current[cursor.current] ?? '');
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-[#040814] font-mono text-[13px] text-slate-200 shadow-2xl shadow-blue/20">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-rose-400" />
        <span className="h-3 w-3 rounded-full bg-amber-300" />
        <span className="h-3 w-3 rounded-full bg-emerald-400" />
        <span className="ml-2 text-slate-400">rahul@portfolio: ~</span>
      </div>
      <div ref={screen} role="log" aria-label="Terminal output" tabIndex={0} className="h-80 overflow-y-auto p-4 break-words">
        {lines.map((line, i) => (
          <div key={i} className="mb-3">
            <p><span className="text-cyan-300">$</span> {line.cmd}</p>
            <p className="whitespace-pre-wrap text-slate-400">{line.out}</p>
          </div>
        ))}
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); run(input); }} className="flex items-center gap-2">
          <span className="text-cyan-300">$</span>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} aria-label="Terminal command" placeholder='type "help"' autoComplete="off" autoCapitalize="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent text-base text-slate-100 placeholder:text-slate-500 sm:text-[13px]" />
        </form>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-white/10 p-3">
        {['projects', 'skills', 'education', 'contact', 'clear'].map((c) => (
          <button key={c} type="button" onClick={() => run(c)} className="rounded-md border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-300 hover:text-cyan-300">{c}</button>
        ))}
      </div>
    </div>
  );
}

export function About() {
  return (
    <Section id="about" eyebrow="01 · About" title="Engineering AI that shows its evidence">
      <div className="grid gap-10 lg:grid-cols-2">
        <Reveal className="min-w-0">
          {profile.about.map((text) => <p key={text} className="mb-4 text-muted">{text}</p>)}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {focusAreas.map((area) => (
              <li key={area.title} className="glass lift p-4 last:sm:col-span-2">
                <h3 className="text-sm font-semibold">{area.title}</h3>
                <p className="mt-1 text-sm text-muted">{area.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="min-w-0"><Terminal /></Reveal>
      </div>
    </Section>
  );
}
