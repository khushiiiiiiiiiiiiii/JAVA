import {useState} from 'react';
import {AlertCircle, Check, X} from 'lucide-react';
import {Navbar} from './components/Navbar';
import {OverviewView} from './components/OverviewView';
import {RoadmapView} from './components/RoadmapView';
import {LessonView} from './components/LessonView';
import {VisualizersView, type VisualizerTab} from './components/VisualizersView';
import {FlashcardsView} from './components/FlashcardsView';
import {TutorView} from './components/TutorView';
import {useProgress} from './hooks/useProgress';
import type {NavView, TutorMode} from './types/academy';

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('overview');
  const [visualizerTab, setVisualizerTab] = useState<VisualizerTab>('jvm');
  const [tutorSeed, setTutorSeed] = useState<{
    mode: TutorMode;
    topic: string;
    prompt: string;
  }>({
    mode: 'professor',
    topic: 'Module 01 · Topic 01: What is programming?',
    prompt: '',
  });
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{type: 'success' | 'error'; text: string} | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const {
    progress,
    toggleTopicComplete,
    markExerciseAttempted,
    recordCheckResult,
    addWeakArea,
    removeWeakArea,
    resetProgress,
  } = useProgress();

  const handleNavigate = (view: NavView, nextVisTab?: string) => {
    setActiveView(view);
    if (view === 'visualizers' && nextVisTab) {
      setVisualizerTab(nextVisTab as VisualizerTab);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenTutor = (opts: {mode: TutorMode; topic: string; prompt?: string}) => {
    setTutorSeed({
      mode: opts.mode,
      topic: opts.topic,
      prompt: opts.prompt ?? '',
    });
    setActiveView('tutor');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleDownloadZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setToast(null);
    try {
      const response = await fetch('/api/export-zip');
      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || 'Could not generate ZIP archive.');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'six-eyes-java-academy.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      setToast({type: 'success', text: 'Downloaded six-eyes-java-academy.zip with full source code.'});
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'ZIP download failed. Please try again.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="ethereal-canvas min-h-screen flex flex-col text-slate-100">
      <Navbar
        activeView={activeView}
        onNavigate={(v) => handleNavigate(v)}
        onDownloadZip={() => void handleDownloadZip()}
        isExporting={isExporting}
      />

      {toast && (
        <div
          className={`border-b px-4 py-2.5 text-xs ${
            toast.type === 'success'
              ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-400/30 bg-rose-500/10 text-rose-200'
          }`}
          role="status"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:px-2 lg:px-4">
            <span className="inline-flex items-center gap-2">
              {toast.type === 'success' ? (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              {toast.text}
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-300 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewView
            progress={progress}
            onNavigate={(v) => handleNavigate(v)}
            onOpenTutor={handleOpenTutor}
            onAddWeakArea={addWeakArea}
            onRemoveWeakArea={removeWeakArea}
          />
        )}

        {activeView === 'roadmap' && (
          <RoadmapView
            progress={progress}
            onToggleTopic={toggleTopicComplete}
            onNavigate={handleNavigate}
            onOpenTutor={handleOpenTutor}
          />
        )}

        {activeView === 'lesson' && (
          <LessonView
            progress={progress}
            onToggleTopic={toggleTopicComplete}
            onMarkExerciseAttempted={markExerciseAttempted}
            onRecordCheck={recordCheckResult}
            onNavigate={handleNavigate}
            onOpenTutor={handleOpenTutor}
          />
        )}

        {activeView === 'visualizers' && (
          <VisualizersView initialTab={visualizerTab} onOpenTutor={handleOpenTutor} />
        )}

        {activeView === 'flashcards' && (
          <FlashcardsView onOpenTutor={handleOpenTutor} />
        )}

        {activeView === 'tutor' && (
          <TutorView
            initialMode={tutorSeed.mode}
            initialTopic={tutorSeed.topic}
            initialPrompt={tutorSeed.prompt}
            onPromptConsumed={() => setTutorSeed((prev) => ({...prev, prompt: ''}))}
          />
        )}
      </main>

      <footer className="border-t border-sky-200/10 bg-[#050810] py-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Six Eyes Java · Personal Java &amp; DSA Mastery Academy</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => void handleDownloadZip()}
              className="hover:text-sky-300 transition-colors cursor-pointer"
            >
              Export Project ZIP
            </button>
            {confirmReset ? (
              <span className="inline-flex items-center gap-2">
                <span className="text-rose-300">Reset saved progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                    setToast({type: 'success', text: 'Learning progress reset.'});
                  }}
                  className="font-semibold text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="hover:text-slate-200 transition-colors cursor-pointer"
              >
                Reset Progress
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
