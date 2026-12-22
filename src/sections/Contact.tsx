import { Check, Copy, Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { GithubIcon, LinkedinIcon } from '../components/icons';
import { Reveal, Section } from '../components/ui';
import { profile } from '../data/profile';

const empty = { name: '', email: '', message: '' };
type Fields = typeof empty;

function validate(v: Fields): Partial<Fields> {
  const errors: Partial<Fields> = {};
  if (v.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = 'Please enter a valid email address.';
  if (v.message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  return errors;
}

export function Contact() {
  const [values, setValues] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle');
  const [draft, setDraft] = useState<{ mailto: string; gmail: string } | null>(null);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
    window.setTimeout(() => setCopy('idle'), 2500);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setDraft(null);
      (e.currentTarget.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${values.name.trim()}`);
    const body = encodeURIComponent(`${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`);
    const mailto = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setDraft({ mailto, gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${subject}&body=${body}` });
    window.location.href = mailto;
  };

  const field = (name: keyof Fields, label: string, type = 'text') => {
    const props = {
      id: `contact-${name}`, name, value: values[name], className: 'field', maxLength: name === 'message' ? 1500 : 120,
      'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-error` : undefined,
      onChange: (e: { target: { value: string } }) => {
        setValues((v) => ({ ...v, [name]: e.target.value }));
        setErrors((v) => ({ ...v, [name]: undefined }));
        setDraft(null);
      },
    };
    return (
      <div>
        <label htmlFor={props.id} className="mb-1.5 block text-sm font-medium">{label}</label>
        {name === 'message' ? <textarea rows={5} {...props} /> : <input type={type} autoComplete={name} {...props} />}
        {errors[name] && <p id={`${name}-error`} className="mt-1 text-sm text-rose-600 dark:text-rose-400">{errors[name]}</p>}
      </div>
    );
  };

  return (
    <Section id="contact" eyebrow="07 · Contact" title="Let’s talk" lead="Have a role, project or question in mind? Send a message.">
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal className="glass min-w-0 p-6">
          <p className="text-sm text-muted">Email</p>
          <a href={`mailto:${profile.email}`} className="mt-1 block font-display text-xl font-bold break-all hover:text-blue">{profile.email}</a>
          <button type="button" className="btn btn-ghost mt-4" onClick={copyEmail}>
            {copy === 'done' ? <Check size={16} /> : <Copy size={16} />} {copy === 'done' ? 'Copied' : 'Copy email'}
          </button>
          <p role="status" className="mt-2 text-sm text-muted">{copy === 'failed' && 'Copying is blocked in this browser. Select the address above instead.'}</p>
          <ul className="mt-6 space-y-3">
            {[
              { href: profile.github, label: 'github.com/GarikipatiRahul', icon: <GithubIcon /> },
              { href: profile.linkedin, label: 'linkedin.com/in/rahul-garikipati', icon: <LinkedinIcon /> },
              { href: `mailto:${profile.email}`, label: 'Write an email', icon: <Mail size={18} /> },
            ].map((l) => (
              <li key={l.href}>
                <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-3 text-sm break-all hover:text-blue">
                  <span className="icon-btn">{l.icon}</span>{l.label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="glass min-w-0 p-6">
          <form noValidate onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">{field('name', 'Your name')}{field('email', 'Your email', 'email')}</div>
            {field('message', 'Message')}
            <button type="submit" className="btn btn-primary"><Send size={16} /> Compose email</button>
            <p className="text-xs text-muted">This opens a ready-to-send draft in your email app. Nothing is sent or stored by this site.</p>
            <div role="status">
              {draft && (
                <p className="rounded-xl border border-line bg-bg2 p-3 text-sm">
                  Your draft is ready. If no email app opened, <a className="font-semibold text-blue underline" href={draft.gmail} target="_blank" rel="noreferrer">compose it in Gmail</a> or <a className="font-semibold text-blue underline" href={draft.mailto}>try again</a>.
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
