import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { localAnswer } from '../lib/knowledge';

type Message = { role: 'user' | 'assistant'; content: string };

const suggestions = [
  'What are Rahul’s technical skills?', 'Explain his RAG project.', 'What is his educational background?',
  'Which cloud technologies does he know?', 'How can I contact him?',
];

async function ask(history: Message[]): Promise<string> {
  const question = history.at(-1)!.content;
  if (__LLM_ENABLED__) {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-7).map((m) => ({ ...m, content: m.content.slice(0, m.role === 'user' ? 500 : 4000) })) }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = (await response.json()) as { reply?: string };
      if (response.ok && data.reply) return data.reply;
    } catch {
      /* fall through to the built-in answers */
    }
  }
  return localAnswer(question);
}

export function AskRahul() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy, open]);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const history: Message[] = [...messages, { role: 'user', content }];
    setMessages(history);
    setInput('');
    setBusy(true);
    const reply = await ask(history);
    setMessages([...history, { role: 'assistant', content: reply }]);
    setBusy(false);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog" aria-label="Ask Rahul assistant"
            initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }}
            onKeyDown={(e) => e.key === 'Escape' && close()}
            className="fixed right-3 bottom-20 z-50 flex h-[min(34rem,calc(100dvh-10rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-solid shadow-2xl shadow-blue/30"
          >
            <div className="flex items-center gap-3 border-b border-line bg-gradient-to-r from-blue/20 to-cyan/10 p-3">
              <Bot className="text-cyan" />
              <div className="flex-1">
                <p className="font-display font-bold">Ask Rahul</p>
                <p className="text-xs text-muted">{__LLM_ENABLED__ ? 'AI assistant · questions are sent to an AI service' : 'Answers from verified portfolio facts'}</p>
              </div>
              <button type="button" className="icon-btn !h-9 !w-9" onClick={close} aria-label="Close assistant"><X size={16} /></button>
            </div>
            <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
              <p className="max-w-[88%] rounded-2xl rounded-tl-sm bg-bg2 p-3">Hi! I can answer questions about Rahul’s skills, projects, education and contact details.</p>
              {messages.map((m, i) => (
                <p key={i} data-role={m.role} className={`max-w-[88%] rounded-2xl p-3 break-words whitespace-pre-wrap ${m.role === 'user' ? 'ml-auto rounded-tr-sm bg-blue text-onblue' : 'rounded-tl-sm bg-bg2'}`}>{m.content}</p>
              ))}
              {busy && <p className="text-muted">Thinking…</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((s) => <button key={s} type="button" disabled={busy} onClick={() => send(s)} className="pill !px-3 !py-1.5 !text-xs">{s}</button>)}
              </div>
            </div>
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); void send(input); }} className="flex gap-2 border-t border-line p-3">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} aria-label="Your question" placeholder="Ask a question…" className="field !py-2" />
              <button type="submit" className="icon-btn" aria-label="Send question" disabled={busy || !input.trim()}><Send size={16} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button ref={toggleRef} type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn btn-primary fixed right-3 bottom-4 z-50" aria-label="Ask Rahul">
        <Bot size={20} /> <span className="hidden sm:inline">Ask Rahul</span>
      </button>
    </>
  );
}
