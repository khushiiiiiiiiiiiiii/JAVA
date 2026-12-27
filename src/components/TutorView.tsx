import {useEffect, useRef, useState} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {AlertCircle, Loader2, Send, Trash2} from 'lucide-react';
import {ASSETS} from '../lib/assets';
import {CURRICULUM_MODULES} from '../data/curriculum';
import type {TutorMode} from '../types/academy';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface TutorViewProps {
  initialMode?: TutorMode;
  initialTopic?: string;
  initialPrompt?: string;
  onPromptConsumed?: () => void;
}

const MODES: {id: TutorMode; label: string; tagline: string}[] = [
  {
    id: 'professor',
    label: 'Professor',
    tagline: 'Deep zero-to-mastery explanations with analogies, code walkthroughs, and understanding checks.',
  },
  {
    id: 'reviewer',
    label: 'Code Review',
    tagline: 'Paste Java code or exercise drafts for bug diagnosis, optimization, and Big O comparison.',
  },
  {
    id: 'interview',
    label: 'DSA Coach',
    tagline: 'Pattern recognition coaching from brute force through optimal Java solutions and edge cases.',
  },
  {
    id: 'revision',
    label: 'Revision Quiz',
    tagline: 'Three progressive recall and trace questions tailored to strengthen older concepts.',
  },
];

const QUICK_STARTERS: Record<TutorMode, string[]> = {
  professor: [
    'Teach me what happens internally when I run javac Awakening.java.',
    'Explain String Pool vs regular Heap objects with a memory diagram.',
    'Why does Java use both Stack and Heap memory?',
  ],
  reviewer: [
    'Review this loop:\nfor(int i=0; i<=arr.length; i++) { sum += arr[i]; }',
    'Review my Java swap function without a temp variable.',
  ],
  interview: [
    'Coach me on the Two Sum problem using the pattern-first framework.',
    'How do I recognize when a problem needs Sliding Window instead of nested loops?',
  ],
  revision: [
    'Quiz me on JDK vs JRE vs JVM and primitive vs reference types.',
    'Test my intuition on Time Complexity (O(1), O(log n), O(n), O(n²)).',
  ],
};

const WELCOME_MESSAGE = (mode: TutorMode): Message => ({
  id: `welcome-${mode}`,
  role: 'assistant',
  text:
    mode === 'reviewer'
      ? 'Drop your Java code or exercise attempt below. I’ll catch every bug, explain **why** it happens inside the JVM, show you the clean optimized version, and compare time & space complexity.'
      : mode === 'interview'
        ? 'Let’s train your **pattern recognition**, not memorization. Give me a DSA problem (or ask me to pick one) and we’ll break down Brute Force → Optimization → Edge Cases step by step.'
        : mode === 'revision'
          ? 'Time for a quick check-in. Tell me which module or concept you want to test, and I’ll hit you with 3 sharp questions — no answers spoiled until you reply.'
          : 'Yo! Professor Gojo here. Pick any topic from the roadmap or ask me anything about Java, JVM internals, OOP, or Data Structures. We go deep, explain every line, and check your understanding before moving forward.',
});

export function TutorView({
  initialMode = 'professor',
  initialTopic = 'Module 01 · Topic 01: What is programming?',
  initialPrompt = '',
  onPromptConsumed,
}: TutorViewProps) {
  const [mode, setMode] = useState<TutorMode>(initialMode);
  const [topic, setTopic] = useState(initialTopic);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE(initialMode)]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const autoSentRef = useRef<string>('');

  const allTopics = CURRICULUM_MODULES.flatMap((m) =>
    m.topics.map((t) => `${m.number} · ${t.title}`)
  );

  useEffect(() => {
    setMode(initialMode);
    setTopic(initialTopic);
  }, [initialMode, initialTopic]);

  useEffect(() => {
    endRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, loading]);

  const sendMessage = async (textToSend: string, targetMode = mode, targetTopic = topic) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    setError(null);
    const userMsg: Message = {id: `u-${Date.now()}`, role: 'user', text: clean};
    const priorHistory = messages
      .filter((m) => !m.id.startsWith('welcome-'))
      .map((m) => ({role: m.role, text: m.text}));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          mode: targetMode,
          topic: targetTopic,
          message: clean,
          history: priorHistory,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not reach Professor Gojo.');
      }
      setMessages((prev) => [
        ...prev,
        {id: `a-${Date.now()}`, role: 'assistant', text: String(data.reply ?? '')},
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialPrompt) return;
    const key = `${initialMode}::${initialTopic}::${initialPrompt}`;
    if (autoSentRef.current === key) return;
    autoSentRef.current = key;
    setMessages([WELCOME_MESSAGE(initialMode)]);
    void sendMessage(initialPrompt, initialMode, initialTopic);
    onPromptConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt, initialMode, initialTopic]);

  const handleModeSwitch = (nextMode: TutorMode) => {
    setMode(nextMode);
    setError(null);
    setMessages([WELCOME_MESSAGE(nextMode)]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const currentModeMeta = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Persistent subtle Gojo background */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <img
          src={ASSETS.classroomBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[42%_22%] opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060A12]/80 via-[#060A12]/90 to-[#060A12]/96" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Professor Card */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="overflow-hidden rounded-2xl border border-sky-200/15 bg-[#0A1120]/90 backdrop-blur-md">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={ASSETS.tutorPortrait}
                  alt="Professor Gojo Satoru portrait with glowing ice-blue eyes"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-[50%_18%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1120] via-transparent to-transparent" />
              </div>
              <div className="p-5 -mt-6 relative">
                <h1 className="font-display text-2xl font-semibold text-white">
                  Gojo Satoru
                </h1>
                <p className="text-xs text-sky-300 mt-0.5">
                  Java Professor · Software Mentor · DSA Coach
                </p>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {currentModeMeta.tagline}
                </p>

                <div className="mt-4 space-y-2 border-t border-sky-200/10 pt-4">
                  <label htmlFor="tutor-topic" className="block text-xs font-medium text-slate-400">
                    Active Topic Context
                  </label>
                  <select
                    id="tutor-topic"
                    value={allTopics.includes(topic) ? topic : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') setTopic(e.target.value);
                    }}
                    className="h-10 w-full rounded-lg border border-sky-200/15 bg-[#060C18] px-3 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                  >
                    {!allTopics.includes(topic) && (
                      <option value="__custom__">{topic}</option>
                    )}
                    {allTopics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200/12 bg-[#0A1120]/85 p-5">
              <p className="text-xs font-medium text-slate-300 mb-3">Quick Prompts</p>
              <div className="space-y-2">
                {QUICK_STARTERS[mode].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    disabled={loading}
                    className="w-full rounded-lg border border-sky-200/12 bg-[#0E172B] px-3.5 py-2.5 text-left text-xs leading-relaxed text-slate-200 transition-colors hover:border-sky-400/40 hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Chat Workspace */}
          <section className="lg:col-span-8 flex flex-col overflow-hidden rounded-2xl border border-sky-200/15 bg-[#0A1120]/90 backdrop-blur-md min-h-[640px] max-h-[78vh]">
            {/* Mode Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-200/10 px-5 py-3.5">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#060C18] p-1 border border-sky-200/10">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeSwitch(m.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      mode === m.id
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMessages([WELCOME_MESSAGE(mode)]);
                  setError(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <img
                        src={ASSETS.tutorPortrait}
                        alt="Gojo Satoru"
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 shrink-0 rounded-lg object-cover object-[50%_18%] border border-sky-300/25 mt-0.5"
                      />
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                        isUser
                          ? 'bg-sky-400/18 border border-sky-300/30 text-slate-50 whitespace-pre-wrap'
                          : 'bg-[#060C18]/90 border border-sky-200/10 text-slate-200 tutor-prose'
                      }`}
                    >
                      {isUser ? (
                        msg.text
                      ) : (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                      )}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-3">
                  <img
                    src={ASSETS.tutorPortrait}
                    alt="Gojo Satoru"
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-lg object-cover object-[50%_18%] border border-sky-300/25"
                  />
                  <div className="inline-flex items-center gap-2 rounded-xl border border-sky-200/10 bg-[#060C18] px-4 py-2.5 text-xs text-sky-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Professor Gojo is thinking…</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="border-t border-sky-200/10 bg-[#070D19] p-4"
            >
              <div className="flex items-end gap-3">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={2}
                  placeholder={
                    mode === 'reviewer'
                      ? 'Paste your Java code or exercise solution here (Shift+Enter for new line)…'
                      : 'Ask Professor Gojo anything about Java or DSA (Shift+Enter for new line)…'
                  }
                  className="flex-1 resize-none rounded-xl border border-sky-200/15 bg-[#0D1526] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-400 px-5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:opacity-45 cursor-pointer shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
