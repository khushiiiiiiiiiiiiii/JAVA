import {useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  GitBranch,
  MessageSquare,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import {ASSETS} from '../lib/assets';
import {ALL_TOPIC_IDS, PROJECT_TRACKS} from '../data/curriculum';
import {MODULE_1_EXERCISES, MODULE_1_UNDERSTANDING_CHECKS} from '../data/moduleOneLesson';
import type {NavView, ProgressState, TutorMode} from '../types/academy';

interface OverviewViewProps {
  progress: ProgressState;
  onNavigate: (view: NavView) => void;
  onOpenTutor: (opts: {mode: TutorMode; topic: string; prompt?: string}) => void;
  onAddWeakArea: (area: string) => void;
  onRemoveWeakArea: (area: string) => void;
}

export function OverviewView({
  progress,
  onNavigate,
  onOpenTutor,
  onAddWeakArea,
  onRemoveWeakArea,
}: OverviewViewProps) {
  const [projectTier, setProjectTier] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [newWeakArea, setNewWeakArea] = useState('');

  const filteredProjects =
    projectTier === 'All'
      ? PROJECT_TRACKS
      : PROJECT_TRACKS.filter((p) => p.tier === projectTier);

  const handleAddWeakArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeakArea.trim()) return;
    onAddWeakArea(newWeakArea);
    setNewWeakArea('');
  };

  return (
    <div className="relative">
      {/* Full-bleed Iconic Gojo Hero */}
      <section className="relative min-h-[600px] lg:min-h-[660px] w-full overflow-hidden border-b border-sky-200/10 bg-[#050810]">
        <img
          src={ASSETS.heroBackdrop}
          alt="Gojo Satoru pulling back his blindfold revealing glowing blue eyes against dark obsidian infinity rings"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[76%_20%] sm:object-[78%_18%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#050810] via-[#050810]/85 to-[#050810]/15"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-transparent to-[#050810]/40"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex min-h-[600px] lg:min-h-[660px] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-medium tracking-wide text-sky-300">
              Java Engineering &amp; DSA Academy · Mentored by Gojo Satoru
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Master Java from zero to Limitless depth.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Skip shallow memorization. Understand how every line executes inside the JVM, inspect
              Stack and Heap memory visually, drill Data Structures step by step, and get direct
              feedback from Professor Gojo.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('lesson')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-400 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 cursor-pointer whitespace-nowrap"
              >
                <span>Start Module 1</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-200/25 bg-[#0B1220]/65 px-5 py-2.5 text-sm font-medium text-slate-100 backdrop-blur-md transition-colors hover:border-sky-300/60 hover:bg-[#101A2F]/85 cursor-pointer whitespace-nowrap"
              >
                <span>Explore Roadmap</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-300/25 bg-sky-400/10 px-5 py-2.5 text-sm font-medium text-sky-200 backdrop-blur-md transition-colors hover:bg-sky-400/20 cursor-pointer whitespace-nowrap"
              >
                <span>Exam Flashcards</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Progress Summary Strip */}
      <section className="border-b border-sky-200/10 bg-[#080E1B]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-sky-200/10 md:grid-cols-4">
          <div className="px-5 py-6 sm:px-8">
            <p className="text-xs font-medium text-slate-400">Topics Completed</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
              {progress.completedTopics.length}
              <span className="text-sm font-normal text-slate-400"> / {ALL_TOPIC_IDS.length}</span>
            </p>
          </div>
          <div className="px-5 py-6 sm:px-8">
            <p className="text-xs font-medium text-slate-400">Exercises Attempted</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
              {progress.attemptedExercises.length}
              <span className="text-sm font-normal text-slate-400"> / {MODULE_1_EXERCISES.length}</span>
            </p>
          </div>
          <div className="px-5 py-6 sm:px-8 border-t border-sky-200/10 md:border-t-0">
            <p className="text-xs font-medium text-slate-400">Checks Passed</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-sky-300 tabular-nums">
              {progress.passedChecks.length}
              <span className="text-sm font-normal text-slate-400"> / {MODULE_1_UNDERSTANDING_CHECKS.length}</span>
            </p>
          </div>
          <div className="px-5 py-6 sm:px-8 border-t border-sky-200/10 md:border-t-0">
            <p className="text-xs font-medium text-slate-400">Revision Queue</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
              {progress.weakAreas.length}
              <span className="text-sm font-normal text-slate-400"> topics</span>
            </p>
          </div>
        </div>
      </section>

      {/* Four Learning Pillars with Gojo Photography */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <img
          src={ASSETS.roadmapBackdrop}
          alt="Moody moonlit obsidian academy balcony backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#060A12] via-[#060A12]/80 to-[#060A12]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
              Your Complete Study Workspace
            </h2>
            <p className="mt-2.5 text-base text-slate-300">
              Every module moves smoothly from core mental models to interactive visualizations,
              hands-on code review, and spaced revision.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Card 1 */}
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-sky-200/15 bg-[#0A1120] p-7 text-left transition-all hover:border-sky-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
            >
              <img
                src={ASSETS.classroomBanner}
                alt="Gojo Satoru leaning beside floor-to-ceiling glass overlooking Tokyo at night"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-[42%_22%] opacity-60 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-[#060A12]/72 to-[#060A12]/35" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-sky-300">
                  <span>01 · Complete Curriculum</span>
                  <GitBranch className="h-4 w-4 text-sky-300" aria-hidden="true" />
                </div>
                <div className="mt-14">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    8 Java Modules &amp; 6 DSA Tracks
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    Hierarchical prerequisites from absolute zero through JVM internals,
                    Concurrency, Spring Boot, Graphs, and Dynamic Programming.
                  </p>
                </div>
              </div>
            </button>

            {/* Card 2 */}
            <button
              type="button"
              onClick={() => onNavigate('lesson')}
              className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-sky-200/15 bg-[#0A1120] p-7 text-left transition-all hover:border-sky-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
            >
              <img
                src={ASSETS.heroBackdrop}
                alt="Gojo Satoru revealing luminous blue eyes"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-[80%_20%] opacity-60 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-[#060A12]/72 to-[#060A12]/35" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-sky-300">
                  <span>02 · Deep Lesson</span>
                  <BookOpen className="h-4 w-4 text-sky-300" aria-hidden="true" />
                </div>
                <div className="mt-14">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    Module 1, Topic 1: What Is Programming?
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    Full 16-step professor breakdown, clickable line-by-line bytecode inspector,
                    understanding check quiz, and 10 progressive exercises.
                  </p>
                </div>
              </div>
            </button>

            {/* Card 3 */}
            <button
              type="button"
              onClick={() => onNavigate('visualizers')}
              className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-sky-200/15 bg-[#0A1120] p-7 text-left transition-all hover:border-sky-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
            >
              <img
                src={ASSETS.visualizerBackdrop}
                alt="Silver-haired mentor in profile with translucent glowing coordinate grid"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-[88%_25%] opacity-70 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-[#060A12]/70 to-[#060A12]/35" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-sky-300">
                  <span>03 · Live Visualizers</span>
                  <Code2 className="h-4 w-4 text-sky-300" aria-hidden="true" />
                </div>
                <div className="mt-14">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    Interactive DSA &amp; Memory Lab
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    Step frame by frame through Stack &amp; Heap execution, Linked List pointers,
                    Binary Search, Sorting, Graph BFS/DFS, and DP Tables.
                  </p>
                </div>
              </div>
            </button>

            {/* Card 4 */}
            <button
              type="button"
              onClick={() =>
                onOpenTutor({
                  mode: 'professor',
                  topic: 'Module 01 · Topic 01: What is programming?',
                })
              }
              className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-sky-200/15 bg-[#0A1120] p-7 text-left transition-all hover:border-sky-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
            >
              <img
                src={ASSETS.tutorPortrait}
                alt="Close-up portrait of Gojo Satoru with sparkling sky-blue eyes"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-[50%_18%] opacity-60 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-[#060A12]/72 to-[#060A12]/30" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-sky-300">
                  <span>04 · Interactive Mentor</span>
                  <MessageSquare className="h-4 w-4 text-sky-300" aria-hidden="true" />
                </div>
                <div className="mt-14">
                  <h3 className="font-display text-2xl font-semibold text-white">
                    Professor Gojo Tutor &amp; Code Review
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    Ask any Java question, paste your code for complexity and bug analysis, run
                    mock DSA interviews, or trigger spaced revision quizzes.
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Spaced Revision & Professor Note Split */}
      <section className="border-t border-sky-200/10 bg-[#070C17] py-16">
        <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                Spaced Revision &amp; Weak Areas
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Track concepts that feel shaky so Professor Gojo can quiz you before they fade.
              </p>

              <form onSubmit={handleAddWeakArea} className="mt-6 flex gap-3">
                <input
                  type="text"
                  value={newWeakArea}
                  onChange={(e) => setNewWeakArea(e.target.value)}
                  placeholder="Add a concept to review (e.g., HashMap collisions)"
                  className="min-h-[42px] flex-1 rounded-lg border border-sky-200/15 bg-[#0D1526] px-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-slate-800 px-4 text-xs font-semibold text-sky-300 transition-colors hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>

              <div className="mt-6 divide-y divide-sky-200/10 border-t border-b border-sky-200/10">
                {progress.weakAreas.length === 0 ? (
                  <p className="py-5 text-sm text-slate-400">
                    Nothing pending revision right now. Keep building and testing yourself!
                  </p>
                ) : (
                  progress.weakAreas.map((area) => (
                    <div key={area} className="flex items-center justify-between gap-4 py-3.5">
                      <span className="text-sm font-medium text-slate-200">{area}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenTutor({
                              mode: 'revision',
                              topic: area,
                              prompt: `Run a spaced revision check-in focused on: ${area}.`,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-400/10 cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Quiz me</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveWeakArea(area)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
                          aria-label={`Remove ${area} from revision list`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() =>
                  onOpenTutor({
                    mode: 'revision',
                    topic: progress.weakAreas.join(', ') || 'Module 1 Fundamentals',
                    prompt:
                      progress.weakAreas.length > 0
                        ? `Give me a 3-question spaced revision check covering: ${progress.weakAreas.join(', ')}.`
                        : 'Give me a 3-question spaced revision check covering Module 1 basics.',
                  })
                }
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-400 px-5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer"
              >
                <span>Start Revision Session</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-sky-200/15 lg:col-span-5">
            <img
              src={ASSETS.tutorPortrait}
              alt="Professor Gojo Satoru portrait with glowing crystalline ice-blue eyes"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-[50%_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060A12] via-[#060A12]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="text-xs font-medium text-sky-300">Professor Gojo Satoru</p>
              <p className="mt-1.5 text-base font-medium leading-snug text-white">
                “Don’t rush past Module 1. Once you can picture bytecode, stack frames, and heap
                addresses in your head, advanced Java stops looking like magic.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Project-Based Learning Tracks */}
      <section className="relative overflow-hidden border-t border-sky-200/10 py-16">
        <img
          src={ASSETS.classroomBanner}
          alt="Nocturnal Tokyo academy hall backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-18"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#060A12]/90 via-[#060A12]/85 to-[#060A12]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                Project-Based Learning
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Apply every module by building real architectures from CLI tools to Spring Boot
                microservices.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-[#0D1526] p-1 border border-sky-200/10 self-start">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setProjectTier(tier)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    projectTier === tier
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-x-8 gap-y-2 md:grid-cols-2 lg:grid-cols-3 border-t border-sky-200/10 pt-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between border-b border-sky-200/10 py-5"
              >
                <div>
                  <p className="text-xs text-slate-400">
                    {project.tier} · {project.stack}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {project.architectureNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenTutor({
                      mode: 'professor',
                      topic: `Project: ${project.title}`,
                      prompt: project.prompt,
                    })
                  }
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 transition-colors hover:text-sky-200 self-start cursor-pointer"
                >
                  <span>Build with Gojo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
