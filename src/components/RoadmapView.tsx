import {useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  MessageSquare,
  Search,
} from 'lucide-react';
import {ASSETS} from '../lib/assets';
import {CURRICULUM_MODULES} from '../data/curriculum';
import type {CurriculumCategory, NavView, ProgressState, TutorMode} from '../types/academy';

interface RoadmapViewProps {
  progress: ProgressState;
  onToggleTopic: (topicId: string) => void;
  onNavigate: (view: NavView, visualizerTab?: string) => void;
  onOpenTutor: (opts: {mode: TutorMode; topic: string; prompt?: string}) => void;
}

const FILTER_TABS: {id: 'all' | CurriculumCategory; label: string}[] = [
  {id: 'all', label: 'All Tracks'},
  {id: 'java', label: 'Java Core'},
  {id: 'backend', label: 'Backend & Pro'},
  {id: 'dsa', label: 'DSA Tracks'},
];

export function RoadmapView({
  progress,
  onToggleTopic,
  onNavigate,
  onOpenTutor,
}: RoadmapViewProps) {
  const [filter, setFilter] = useState<'all' | CurriculumCategory>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<string[]>(['m1', 'dsa-1']);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRICULUM_MODULES.filter((mod) => {
      if (filter !== 'all' && mod.category !== filter) return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.outcome.toLowerCase().includes(q) ||
        mod.topics.some(
          (t) => t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)
        )
      );
    });
  }, [filter, query]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Persistent Gojo Tokyo Academy Background */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <img
          src={ASSETS.classroomBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[42%_20%] opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060A12]/80 via-[#060A12]/88 to-[#060A12]/96" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col gap-6 border-b border-sky-200/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-300">
              Complete Hierarchical Curriculum · Modules 01–08 &amp; DSA Tracks 01–06
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Java &amp; DSA Mastery Roadmap
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Follow the exact prerequisite order. Check off topics as you master them, jump into
              live visualizers, or summon Professor Gojo to teach any topic on demand.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-sky-200/15 bg-[#0A1120]/80 p-3.5 backdrop-blur-sm shrink-0">
            <img
              src={ASSETS.tutorPortrait}
              alt="Gojo Satoru portrait"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-lg object-cover object-[50%_18%]"
            />
            <div>
              <p className="text-xs font-medium text-slate-400">Professor Check-In</p>
              <button
                type="button"
                onClick={() =>
                  onOpenTutor({
                    mode: 'professor',
                    topic: 'Curriculum Learning Plan',
                    prompt:
                      'Look at my learning path from Module 1 to Spring Boot and DSA. Give me a motivating 1-minute study strategy to stay consistent.',
                  })
                }
                className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                <span>Ask Gojo for study pacing</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-sky-200/10 bg-[#0B1220]/90 p-1 self-start">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics (e.g., HashMap, JVM, DP)"
              className="min-h-[40px] w-full rounded-lg border border-sky-200/15 bg-[#0B1220]/90 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Modules List */}
        <div className="mt-8 space-y-5">
          {filteredModules.length === 0 ? (
            <div className="rounded-xl border border-sky-200/15 bg-[#0B1220]/85 p-10 text-center">
              <p className="text-sm text-slate-300">No modules or topics match “{query}”.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
                className="mt-3 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredModules.map((mod) => {
              const isExpanded = expandedIds.includes(mod.id) || query.trim().length > 0;
              const doneCount = mod.topics.filter((t) =>
                progress.completedTopics.includes(t.id)
              ).length;
              const pct = Math.round((doneCount / mod.topics.length) * 100);

              return (
                <section
                  key={mod.id}
                  className="overflow-hidden rounded-2xl border border-sky-200/12 bg-[#0A1120]/88 backdrop-blur-md"
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(mod.id)}
                    className="flex w-full items-start justify-between gap-4 p-6 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
                    aria-expanded={isExpanded}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-medium text-sky-300">{mod.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{mod.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-mono">
                          {doneCount}/{mod.topics.length} done ({pct}%)
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-xl font-semibold text-white sm:text-2xl">
                        {mod.title}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300 max-w-3xl">
                        {mod.outcome}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        Prerequisites: {mod.prerequisites.join(', ')}
                      </p>

                      {/* Progress line */}
                      <div className="mt-4 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-slate-800/90">
                        <div
                          className="h-full bg-sky-400 transition-all duration-300"
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    </div>

                    <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-200/12 text-slate-300">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-sky-200/10 px-6 pb-6 pt-3">
                      <div className="divide-y divide-sky-200/8">
                        {mod.topics.map((topic, idx) => {
                          const completed = progress.completedTopics.includes(topic.id);
                          return (
                            <div
                              key={topic.id}
                              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex items-start gap-3.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleTopic(topic.id)}
                                  aria-label={
                                    completed
                                      ? `Mark ${topic.title} incomplete`
                                      : `Mark ${topic.title} complete`
                                  }
                                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                                    completed
                                      ? 'border-sky-400 bg-sky-400 text-slate-950'
                                      : 'border-slate-600 bg-transparent hover:border-sky-400'
                                  }`}
                                >
                                  {completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                                </button>
                                <div className="min-w-0">
                                  <p
                                    className={`text-sm font-medium ${
                                      completed ? 'text-slate-400 line-through' : 'text-slate-100'
                                    }`}
                                  >
                                    <span className="mr-2 font-mono text-xs text-slate-500 tabular-nums">
                                      {String(idx + 1).padStart(2, '0')}.
                                    </span>
                                    {topic.title}
                                  </p>
                                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                                    {topic.summary}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                                {topic.hasFullLesson && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigate('lesson')}
                                    className="inline-flex items-center gap-1.5 rounded-md bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-400/25 whitespace-nowrap cursor-pointer"
                                  >
                                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Open Lesson</span>
                                  </button>
                                )}
                                {topic.visualizerTab && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigate('visualizers', topic.visualizerTab)}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-sky-200/15 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-300/40 hover:text-white whitespace-nowrap cursor-pointer"
                                  >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Visualize</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenTutor({
                                      mode: 'professor',
                                      topic: `${mod.number} · ${topic.title}`,
                                      prompt: `Teach me "${topic.title}" from ${mod.title} deeply using real-world analogies, Java code with line-by-line explanation, memory diagram, dry run, and end with ONE understanding check question.`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-md border border-sky-200/15 px-2.5 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-400/10 whitespace-nowrap cursor-pointer"
                                >
                                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Learn</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-sky-200/10 pt-4">
                        <p className="text-xs text-slate-400">
                          Ready to verify mastery of {mod.title}?
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenTutor({
                              mode: 'revision',
                              topic: `${mod.number}: ${mod.title} Assessment`,
                              prompt: mod.assessmentPrompt,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-slate-700 cursor-pointer"
                        >
                          <span>Take Module Assessment</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
