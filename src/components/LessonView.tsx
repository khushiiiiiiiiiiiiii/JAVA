import {useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  HelpCircle,
  Lightbulb,
  Play,
  Send,
} from 'lucide-react';
import {ASSETS} from '../lib/assets';
import {
  FIRST_PROGRAM_LINES,
  MODULE_1_EXERCISES,
  MODULE_1_UNDERSTANDING_CHECKS,
} from '../data/moduleOneLesson';
import type {ExerciseItem, NavView, ProgressState, TutorMode} from '../types/academy';

interface LessonViewProps {
  progress: ProgressState;
  onToggleTopic: (topicId: string) => void;
  onMarkExerciseAttempted: (exerciseId: string) => void;
  onRecordCheck: (checkId: string, correct: boolean, topicLabel: string) => void;
  onNavigate: (view: NavView, visualizerTab?: string) => void;
  onOpenTutor: (opts: {mode: TutorMode; topic: string; prompt?: string}) => void;
}

const MEMORY_BY_LINE: Record<
  number,
  {stack: {name: string; value: string; type: string}[]; heap: {addr: string; label: string}[]; output: string[]}
> = {
  1: {stack: [], heap: [], output: []},
  2: {stack: [{name: 'args', value: '0x0010 (String[])', type: 'ref'}], heap: [{addr: '0x0010', label: 'String[0] { }'}], output: []},
  3: {
    stack: [
      {name: 'args', value: '0x0010', type: 'ref'},
      {name: 'energyLevel', value: '100', type: 'int (32-bit)'},
    ],
    heap: [{addr: '0x0010', label: 'String[0] { }'}],
    output: [],
  },
  4: {
    stack: [
      {name: 'args', value: '0x0010', type: 'ref'},
      {name: 'energyLevel', value: '100', type: 'int (32-bit)'},
      {name: 'student', value: '0xA4F0', type: 'ref'},
    ],
    heap: [
      {addr: '0x0010', label: 'String[0] { }'},
      {addr: '0xA4F0', label: '"Future Engineer" (String Pool)'},
    ],
    output: [],
  },
  5: {
    stack: [
      {name: 'args', value: '0x0010', type: 'ref'},
      {name: 'energyLevel', value: '100', type: 'int (32-bit)'},
      {name: 'student', value: '0xA4F0', type: 'ref'},
    ],
    heap: [
      {addr: '0x0010', label: 'String[0] { }'},
      {addr: '0xA4F0', label: '"Future Engineer" (String Pool)'},
      {addr: '0xB218', label: '"Welcome, Future Engineer"'},
    ],
    output: ['Welcome, Future Engineer'],
  },
  6: {
    stack: [
      {name: 'args', value: '0x0010', type: 'ref'},
      {name: 'energyLevel', value: '100', type: 'int (32-bit)'},
      {name: 'student', value: '0xA4F0', type: 'ref'},
    ],
    heap: [
      {addr: '0x0010', label: 'String[0] { }'},
      {addr: '0xA4F0', label: '"Future Engineer" (String Pool)'},
      {addr: '0xB218', label: '"Welcome, Future Engineer"'},
      {addr: '0xC080', label: '"Energy: 100%"'},
    ],
    output: ['Welcome, Future Engineer', 'Energy: 100%'],
  },
  7: {
    stack: [],
    heap: [{addr: 'GC', label: 'Temporary objects eligible for cleanup'}],
    output: ['Welcome, Future Engineer', 'Energy: 100%'],
  },
  8: {
    stack: [],
    heap: [{addr: 'EXIT 0', label: 'JVM shuts down cleanly'}],
    output: ['Welcome, Future Engineer', 'Energy: 100%'],
  },
};

const CHECK_LABELS: Record<string, string> = {
  'uc-1': 'Why high-level languages exist',
  'uc-2': 'Bytecode & javac output',
  'uc-3': 'Stack vs Heap',
};

export function LessonView({
  progress,
  onToggleTopic,
  onMarkExerciseAttempted,
  onRecordCheck,
  onNavigate,
  onOpenTutor,
}: LessonViewProps) {
  const [selectedLine, setSelectedLine] = useState(3);
  const [activeLessonTab, setActiveLessonTab] = useState<'topic1' | 'topic3'>('topic1');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | ExerciseItem['difficulty']>('All');
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const activeLineNote = FIRST_PROGRAM_LINES.find((l) => l.lineNumber === selectedLine) ?? FIRST_PROGRAM_LINES[0];
  const memoryState = MEMORY_BY_LINE[selectedLine] ?? MEMORY_BY_LINE[1];
  const topicCompleted = progress.completedTopics.includes('m1-t1');

  const filteredExercises = useMemo(() => {
    if (difficultyFilter === 'All') return MODULE_1_EXERCISES;
    return MODULE_1_EXERCISES.filter((e) => e.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const handleRevealHint = (id: string) => {
    setRevealedHints((prev) => {
      const current = prev[id] ?? 0;
      return {...prev, [id]: Math.min(3, current + 1)};
    });
  };

  const handleAnswerCheck = (checkId: string, optionIdx: number, correctIdx: number) => {
    setAnswers((prev) => ({...prev, [checkId]: optionIdx}));
    onRecordCheck(checkId, optionIdx === correctIdx, CHECK_LABELS[checkId] ?? 'Module 1 Basics');
  };

  const handleSubmitExercise = (ex: ExerciseItem) => {
    onMarkExerciseAttempted(ex.id);
    const studentText = (drafts[ex.id] ?? ex.starterCode).trim();
    onOpenTutor({
      mode: 'reviewer',
      topic: `Module 1 Exercise: ${ex.title} (${ex.difficulty})`,
      prompt: `Exercise Prompt: ${ex.prompt}\n\nStudent Submission:\n\`\`\`java\n${studentText}\n\`\`\`\n\nPlease review my work strictly: identify errors/gaps, explain why they happen, provide an improved solution, compare complexity, and ask one follow-up micro-challenge.`,
    });
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Subtle persistent Gojo background */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <img
          src={ASSETS.heroBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[80%_20%] opacity-22"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060A12]/80 via-[#060A12]/90 to-[#060A12]/96" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Lesson Switcher Header */}
        <div className="border-b border-sky-200/12 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 rounded-lg border border-sky-200/12 bg-[#0B1220]/90 p-1">
              <button
                type="button"
                onClick={() => setActiveLessonTab('topic1')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeLessonTab === 'topic1'
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Topic 1: What Is Programming?
              </button>
              <button
                type="button"
                onClick={() => setActiveLessonTab('topic3')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeLessonTab === 'topic3'
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Topic 3: JDK, JRE &amp; JVM
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleTopic('m1-t1')}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                topicCompleted
                  ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                  : 'border-sky-200/15 bg-[#0D1526] text-slate-200 hover:border-sky-400/40'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{topicCompleted ? 'Topic 1 Completed' : 'Mark Topic Complete'}</span>
            </button>
          </div>

          <p className="mt-6 text-xs font-medium text-sky-300">
            Module 01 · {activeLessonTab === 'topic1' ? 'Topic 01 · Absolute Zero Entry' : 'Topic 03 · Execution Architecture'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {activeLessonTab === 'topic1'
              ? 'What Is Programming?'
              : 'JDK, JRE & JVM: Java’s Three Layers'}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-300">
            {activeLessonTab === 'topic1'
              ? 'Taught using the complete 16-step framework — zero assumed prior knowledge, every technical word decoded, real memory layout visualization, understanding gate, and 10 progressive exercises.'
              : 'See exactly what sits inside your laptop when you install Java and how javac transforms human text into platform-neutral bytecode.'}
          </p>
        </div>

        {activeLessonTab === 'topic3' ? (
          <div className="mt-8 space-y-8">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-sky-200/15 bg-[#0A1120]/90 p-6">
                <p className="text-xs font-medium text-sky-300">Outer Layer · Developers</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">JDK</h2>
                <p className="mt-1 text-xs text-slate-400">Java Development Kit</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Everything needed to <strong>write and compile</strong> Java apps: the{' '}
                  <code>javac</code> compiler, debugger, javadoc, plus the entire JRE inside it.
                </p>
              </div>
              <div className="rounded-2xl border border-sky-200/15 bg-[#0A1120]/90 p-6">
                <p className="text-xs font-medium text-sky-300">Middle Layer · Running Apps</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">JRE</h2>
                <p className="mt-1 text-xs text-slate-400">Java Runtime Environment</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  The standard libraries (<code>String</code>, <code>ArrayList</code>, networking,
                  file I/O) bundled together with the JVM so compiled programs can run.
                </p>
              </div>
              <div className="rounded-2xl border border-sky-400/35 bg-[#0C162B]/90 p-6">
                <p className="text-xs font-medium text-sky-300">Core Engine · Execution</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">JVM</h2>
                <p className="mt-1 text-xs text-slate-400">Java Virtual Machine</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Loads <code>.class</code> bytecode, verifies safety, manages Stack &amp; Heap
                  memory, runs Garbage Collection, and translates hot code via JIT into CPU instructions.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200/12 bg-[#0A1120]/90 p-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Watch the JVM execute bytecode live
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Launch the interactive Stack &amp; Heap simulator to see every instruction step by step.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('visualizers', 'jvm')}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open JVM Visualizer</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor({
                      mode: 'professor',
                      topic: 'Module 01 · Topic 03: JDK, JRE & JVM',
                      prompt:
                        'Give me a deep explanation of JDK vs JRE vs JVM including ClassLoader, Bytecode Verifier, and JIT compiler, then ask me 1 understanding check question.',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-sky-200/20 px-4 py-2 text-xs font-medium text-sky-300 hover:bg-sky-400/10 cursor-pointer"
                >
                  <span>Ask Gojo to expand</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-12">
            {/* Professor Gojo Opening Note */}
            <div className="flex flex-col gap-5 rounded-2xl border border-sky-200/15 bg-[#0B1426]/88 p-6 sm:flex-row sm:items-center backdrop-blur-md">
              <img
                src={ASSETS.tutorPortrait}
                alt="Professor Gojo Satoru smiling warmly with crystalline blue eyes"
                referrerPolicy="no-referrer"
                className="h-20 w-20 shrink-0 rounded-xl object-cover object-[50%_18%] border border-sky-300/25"
              />
              <div>
                <p className="text-xs font-medium text-sky-300">Professor Gojo Satoru</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                  “Hey! Welcome to day one. Computers aren’t smart at all — they’re just absurdly
                  fast light switches flipping between <strong>0</strong> and <strong>1</strong>.
                  Programming is the art of turning human ideas into instructions so crystal clear
                  that even electricity can’t misunderstand them. Let’s build your foundation properly.”
                </p>
              </div>
            </div>

            {/* Steps 1-4: Foundations */}
            <section className="grid gap-8 lg:grid-cols-2">
              <article className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-white">
                  01. Introduction &amp; Why It Exists
                </h2>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  <strong>Programming</strong> is writing a step-by-step sequence of unambiguous
                  instructions (called a <strong>program</strong>) telling a computer what data to
                  store, what decisions to make, and what results to produce.
                </p>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  Inside a processor (<strong>CPU</strong>), billions of microscopic switches
                  (<strong>transistors</strong>) only understand two electrical states: OFF
                  (<code>0</code>) and ON (<code>1</code>). Writing an entire app in raw{' '}
                  <strong>binary</strong> would be slow and error-prone. Programming languages like{' '}
                  <strong>Java</strong> exist as a clean human-friendly bridge that automated tools
                  translate down into machine instructions.
                </p>
              </article>

              <article className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-white">
                  02. Real-World Analogy &amp; Key Terms
                </h2>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  Think of a <strong>recipe</strong> for a master chef who takes everything literally.
                  Saying “make pasta” fails — the chef needs exact quantities, temperatures, and
                  stop conditions (“boil until 8 minutes have passed”).
                </p>
                <ul className="space-y-2 text-sm text-slate-300 border-t border-sky-200/10 pt-3">
                  <li>
                    <strong className="text-slate-100">Source Code:</strong> Human-readable rules
                    you type in <code>Awakening.java</code>.
                  </li>
                  <li>
                    <strong className="text-slate-100">Compiler (javac):</strong> Translator that
                    verifies grammar and produces portable <strong>bytecode</strong> (<code>.class</code>).
                  </li>
                  <li>
                    <strong className="text-slate-100">JVM:</strong> The engine that reads bytecode,
                    manages memory, and executes instructions on Windows, macOS, or Linux.
                  </li>
                </ul>
              </article>
            </section>

            {/* Execution Pipeline Diagram */}
            <section className="rounded-2xl border border-sky-200/12 bg-[#0A1120]/90 p-6 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <h2 className="font-display text-xl font-semibold text-white">
                  03. How a Thought Becomes Running Software
                </h2>
                <span className="text-xs text-slate-400">Compile-Time → Runtime Flow</span>
              </div>

              <div className="grid gap-3 md:grid-cols-5 items-stretch">
                {[
                  {step: '1', label: 'Human Idea', detail: 'Exact step-by-step algorithm'},
                  {step: '2', label: 'Java Source', detail: 'Awakening.java (text)'},
                  {step: '3', label: 'javac Compiler', detail: 'Checks syntax & types'},
                  {step: '4', label: 'Bytecode', detail: 'Awakening.class (portable)'},
                  {step: '5', label: 'JVM + CPU', detail: 'Executes in Stack & Heap'},
                ].map((stage, i) => (
                  <div key={stage.step} className="relative flex items-center gap-2">
                    <div className="w-full rounded-xl border border-sky-200/12 bg-[#0E172B] p-4 h-full">
                      <p className="font-mono text-xs text-sky-300 tabular-nums">0{stage.step}</p>
                      <p className="mt-1 font-display text-sm font-semibold text-white">
                        {stage.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{stage.detail}</p>
                    </div>
                    {i < 4 && (
                      <ChevronRight
                        className="hidden h-4 w-4 shrink-0 text-sky-400/60 md:block"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Steps 5-10: Interactive Line-by-Line Java Code & Memory Inspector */}
            <section className="rounded-2xl border border-sky-200/15 bg-[#0A1120]/92 overflow-hidden backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-200/10 px-6 py-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    04. Interactive Line-by-Line &amp; Memory Lab
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click any line of <code>Awakening.java</code> to inspect compile-time checks,
                    JVM runtime action, and live Stack/Heap state.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('visualizers', 'jvm')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-400/25 cursor-pointer whitespace-nowrap"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full JVM Simulator</span>
                </button>
              </div>

              <div className="grid lg:grid-cols-12">
                {/* Clickable Code Panel */}
                <div className="border-b border-sky-200/10 bg-[#050A14] p-4 lg:col-span-6 lg:border-b-0 lg:border-r">
                  <p className="mb-2 px-2 text-xs text-slate-500 font-mono">Awakening.java</p>
                  <div className="space-y-0.5 font-mono text-[13px] leading-relaxed overflow-x-auto">
                    {FIRST_PROGRAM_LINES.map((item) => {
                      const active = item.lineNumber === selectedLine;
                      return (
                        <button
                          key={item.lineNumber}
                          type="button"
                          onClick={() => setSelectedLine(item.lineNumber)}
                          className={`flex w-full items-start gap-3 rounded-md px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-400/18 text-white ring-1 ring-sky-400/40'
                              : 'text-slate-300 hover:bg-white/[0.04]'
                          }`}
                        >
                          <span
                            className={`w-5 shrink-0 select-none text-right tabular-nums ${
                              active ? 'text-sky-300 font-semibold' : 'text-slate-600'
                            }`}
                          >
                            {item.lineNumber}
                          </span>
                          <span className="whitespace-pre">{item.code}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Explanation & Memory State */}
                <div className="p-6 space-y-5 lg:col-span-6">
                  <div>
                    <p className="text-xs font-medium text-sky-300 font-mono tabular-nums">
                      Inspecting Line {activeLineNote.lineNumber}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {activeLineNote.role}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 border-t border-sky-200/10 pt-4">
                    <div>
                      <p className="text-xs font-medium text-slate-400">Compile-Time (javac)</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-200">
                        {activeLineNote.compileTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-400">Runtime (JVM)</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-200">
                        {activeLineNote.runtime}
                      </p>
                    </div>
                  </div>

                  {/* Stack & Heap Snapshot */}
                  <div className="grid gap-3 sm:grid-cols-2 border-t border-sky-200/10 pt-4">
                    <div className="rounded-lg bg-[#080F1E] p-3 border border-sky-200/10">
                      <p className="text-xs font-medium text-sky-300 mb-2">Stack Frame: main()</p>
                      {memoryState.stack.length === 0 ? (
                        <p className="text-xs text-slate-500 font-mono">[empty]</p>
                      ) : (
                        <ul className="space-y-1.5 font-mono text-xs">
                          {memoryState.stack.map((slot) => (
                            <li key={slot.name} className="flex justify-between gap-2 text-slate-200">
                              <span>{slot.name}</span>
                              <span className="text-sky-300 truncate">{slot.value}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-lg bg-[#080F1E] p-3 border border-sky-200/10">
                      <p className="text-xs font-medium text-sky-300 mb-2">Heap / String Pool</p>
                      {memoryState.heap.length === 0 ? (
                        <p className="text-xs text-slate-500 font-mono">[no objects yet]</p>
                      ) : (
                        <ul className="space-y-1.5 font-mono text-xs">
                          {memoryState.heap.map((obj) => (
                            <li key={obj.addr} className="text-slate-200">
                              <span className="text-slate-500">{obj.addr}: </span>
                              <span>{obj.label}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#050A14] p-3 border border-sky-200/10">
                    <p className="text-xs text-slate-400 mb-1">Console Output So Far</p>
                    {memoryState.output.length === 0 ? (
                      <p className="font-mono text-xs text-slate-600">(nothing printed yet)</p>
                    ) : (
                      memoryState.output.map((line) => (
                        <p key={line} className="font-mono text-xs text-emerald-300">
                          {line}
                        </p>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Steps 11-16: Dry Run, Mistakes, Complexity & Real-World */}
            <section className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 overflow-x-auto rounded-2xl border border-sky-200/12 bg-[#0A1120]/90 p-6">
                <h2 className="font-display text-xl font-semibold text-white mb-4">
                  05. Dry Run Table
                </h2>
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-sky-200/15 text-slate-400">
                      <th className="py-2 pr-3 font-medium">Step</th>
                      <th className="py-2 pr-3 font-medium">energyLevel</th>
                      <th className="py-2 pr-3 font-medium">student</th>
                      <th className="py-2 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-200/8 font-mono text-xs">
                    <tr>
                      <td className="py-2.5 pr-3 text-sky-300">Line 3</td>
                      <td className="py-2.5 pr-3 text-white">100</td>
                      <td className="py-2.5 pr-3 text-slate-500">—</td>
                      <td className="py-2.5 font-sans text-slate-300">Stores primitive integer 100</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 text-sky-300">Line 4</td>
                      <td className="py-2.5 pr-3 text-white">100</td>
                      <td className="py-2.5 pr-3 text-sky-200">0xA4F0</td>
                      <td className="py-2.5 font-sans text-slate-300">Links reference to String Pool</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 text-sky-300">Line 5</td>
                      <td className="py-2.5 pr-3 text-white">100</td>
                      <td className="py-2.5 pr-3 text-sky-200">0xA4F0</td>
                      <td className="py-2.5 font-sans text-slate-300">Prints Welcome, Future Engineer</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 text-sky-300">Line 6</td>
                      <td className="py-2.5 pr-3 text-white">100</td>
                      <td className="py-2.5 pr-3 text-sky-200">0xA4F0</td>
                      <td className="py-2.5 font-sans text-slate-300">Prints Energy: 100%</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-sky-200/12 bg-[#0A1120]/90 p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  06. Common Beginner Mistakes
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-300">
                  <li>
                    <strong className="text-rose-300">Filename mismatch:</strong> Saving{' '}
                    <code>public class Awakening</code> as <code>test.java</code> stops compilation.
                  </li>
                  <li>
                    <strong className="text-rose-300">Case sensitivity:</strong>{' '}
                    <code>system.out.println</code> fails — Java requires capital <code>System</code>.
                  </li>
                  <li>
                    <strong className="text-rose-300">Missing semicolon:</strong> Every single
                    statement must end with <code>;</code> so the compiler knows where it ends.
                  </li>
                </ul>
                <div className="border-t border-sky-200/10 pt-3 text-xs text-slate-400">
                  <strong className="text-slate-200">Complexity:</strong> O(1) time and O(1)
                  auxiliary space — fixed number of instructions regardless of input.
                </div>
              </div>
            </section>

            {/* Understanding Check Gate */}
            <section className="rounded-2xl border border-sky-400/25 bg-[#0A1426]/92 p-6 sm:p-8 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <p className="text-xs font-medium text-sky-300">Before You Move Forward</p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                    Understanding Check with Professor Gojo
                  </h2>
                </div>
                <span className="font-mono text-xs text-slate-300 tabular-nums">
                  {progress.passedChecks.length}/{MODULE_1_UNDERSTANDING_CHECKS.length} passed
                </span>
              </div>

              <div className="space-y-6">
                {MODULE_1_UNDERSTANDING_CHECKS.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  const hasAnswered = chosen !== undefined;

                  return (
                    <div key={q.id} className="border-t border-sky-200/10 pt-5 first:border-t-0 first:pt-0">
                      <p className="text-sm font-semibold text-white sm:text-base">
                        <span className="mr-2 font-mono text-xs text-sky-300">0{idx + 1}.</span>
                        {q.question}
                      </p>
                      <div className="mt-3 grid gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          let style =
                            'border-sky-200/12 bg-[#0E182D] text-slate-200 hover:border-sky-400/40';
                          if (selected && isCorrect) {
                            style = 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100';
                          } else if (selected && !isCorrect) {
                            style = 'border-rose-400/60 bg-rose-500/15 text-rose-100';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleAnswerCheck(q.id, optIdx, q.correctIndex)}
                              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                            >
                              <span>{opt}</span>
                              {selected && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                              )}
                              {selected && !isCorrect && (
                                <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <div className="mt-3 flex items-start gap-3 rounded-lg bg-[#060C18] p-3.5 border border-sky-200/10">
                          <img
                            src={ASSETS.tutorPortrait}
                            alt="Gojo Satoru"
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-md object-cover object-[50%_18%] shrink-0"
                          />
                          <div className="text-xs leading-relaxed">
                            <p className={isCorrect ? 'font-semibold text-emerald-300' : 'font-semibold text-sky-300'}>
                              {isCorrect ? q.gojoPraise : q.gojoHint}
                            </p>
                            {isCorrect && (
                              <p className="mt-1 text-slate-300">{q.explanation}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* All 10 Mandatory Exercises */}
            <section className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-sky-300">
                    Answers Hidden by Design · Progressive Hints Enabled
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                    Module 1 Practice Lab (10 Exercises)
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-sky-200/10 bg-[#0B1220] p-1 self-start">
                  {(
                    [
                      'All',
                      'Beginner',
                      'Intermediate',
                      'Advanced',
                      'Practical Challenge',
                      'Logic Challenge',
                    ] as const
                  ).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficultyFilter(diff)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        difficultyFilter === diff
                          ? 'bg-sky-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-5">
                {filteredExercises.map((ex, idx) => {
                  const hintsShown = revealedHints[ex.id] ?? 0;
                  const attempted = progress.attemptedExercises.includes(ex.id);
                  const draft = drafts[ex.id] ?? ex.starterCode;

                  return (
                    <article
                      key={ex.id}
                      className="rounded-2xl border border-sky-200/12 bg-[#0A1120]/90 p-6 backdrop-blur-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-slate-400">
                            <span className="text-sky-300 font-medium">{ex.difficulty}</span>
                            <span className="mx-2" aria-hidden="true">·</span>
                            <span>{ex.focusConcept}</span>
                            {attempted && (
                              <>
                                <span className="mx-2" aria-hidden="true">·</span>
                                <span className="text-emerald-300 font-medium">Attempted</span>
                              </>
                            )}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold text-white">
                            {String(idx + 1).padStart(2, '0')}. {ex.title}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{ex.prompt}</p>

                      <textarea
                        value={draft}
                        onChange={(e) =>
                          setDrafts((prev) => ({...prev, [ex.id]: e.target.value}))
                        }
                        rows={4}
                        aria-label={`Your solution for ${ex.title}`}
                        className="mt-4 w-full rounded-lg border border-sky-200/15 bg-[#050A14] p-3.5 font-mono text-xs leading-relaxed text-slate-100 focus:border-sky-400 focus:outline-none"
                      />

                      {hintsShown > 0 && (
                        <div className="mt-3 space-y-2 rounded-lg border border-sky-300/20 bg-sky-400/8 p-3.5">
                          {ex.hints.slice(0, hintsShown).map((hint, hIdx) => (
                            <p key={hint} className="text-xs leading-relaxed text-sky-100">
                              <strong className="text-sky-300">Hint {hIdx + 1}:</strong> {hint}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRevealHint(ex.id)}
                            disabled={hintsShown >= 3}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 disabled:opacity-45 cursor-pointer"
                          >
                            <Lightbulb className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                            <span>
                              {hintsShown >= 3 ? 'All 3 Hints Shown' : `Show Hint (${hintsShown}/3)`}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onMarkExerciseAttempted(ex.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 cursor-pointer"
                          >
                            <HelpCircle className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            <span>{attempted ? 'Logged Attempt' : 'Mark Attempted'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSubmitExercise(ex)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Submit to Professor Gojo</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
