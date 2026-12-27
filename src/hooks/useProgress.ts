import {useCallback, useEffect, useState} from 'react';
import type {ProgressState} from '../types/academy';

const STORAGE_KEY = 'six-eyes-java-progress-v1';

const DEFAULT_PROGRESS: ProgressState = {
  completedTopics: [],
  attemptedExercises: [],
  weakAreas: ['Stack vs Heap', 'Compile-time vs Runtime'],
  passedChecks: [],
  lastTopicId: 'm1-t1',
  quizStreak: 0,
  revisionLog: [],
};

function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      attemptedExercises: Array.isArray(parsed.attemptedExercises) ? parsed.attemptedExercises : [],
      weakAreas: Array.isArray(parsed.weakAreas) ? parsed.weakAreas : DEFAULT_PROGRESS.weakAreas,
      passedChecks: Array.isArray(parsed.passedChecks) ? parsed.passedChecks : [],
      lastTopicId: typeof parsed.lastTopicId === 'string' ? parsed.lastTopicId : 'm1-t1',
      quizStreak: typeof parsed.quizStreak === 'number' ? parsed.quizStreak : 0,
      revisionLog: Array.isArray(parsed.revisionLog) ? parsed.revisionLog : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROGRESS;
    return loadProgress();
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const toggleTopicComplete = useCallback((topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopics.includes(topicId);
      return {
        ...prev,
        lastTopicId: topicId,
        completedTopics: exists
          ? prev.completedTopics.filter((id) => id !== topicId)
          : [...prev.completedTopics, topicId],
      };
    });
  }, []);

  const markExerciseAttempted = useCallback((exerciseId: string) => {
    setProgress((prev) => {
      if (prev.attemptedExercises.includes(exerciseId)) return prev;
      return {
        ...prev,
        attemptedExercises: [...prev.attemptedExercises, exerciseId],
      };
    });
  }, []);

  const recordCheckResult = useCallback((checkId: string, correct: boolean, topicLabel: string) => {
    setProgress((prev) => {
      const alreadyPassed = prev.passedChecks.includes(checkId);
      const passedChecks = correct && !alreadyPassed
        ? [...prev.passedChecks, checkId]
        : prev.passedChecks;

      const weakAreas = correct
        ? prev.weakAreas.filter((w) => w !== topicLabel)
        : prev.weakAreas.includes(topicLabel)
          ? prev.weakAreas
          : [...prev.weakAreas, topicLabel];

      return {
        ...prev,
        passedChecks,
        weakAreas,
        quizStreak: correct ? prev.quizStreak + 1 : 0,
        revisionLog: [
          {
            topicId: checkId,
            reviewedAt: new Date().toISOString().slice(0, 10),
            confidence: correct ? ('Solid' as const) : ('Needs Review' as const),
          },
          ...prev.revisionLog.slice(0, 19),
        ],
      };
    });
  }, []);

  const removeWeakArea = useCallback((area: string) => {
    setProgress((prev) => ({
      ...prev,
      weakAreas: prev.weakAreas.filter((w) => w !== area),
    }));
  }, []);

  const addWeakArea = useCallback((area: string) => {
    const clean = area.trim();
    if (!clean) return;
    setProgress((prev) => {
      if (prev.weakAreas.includes(clean)) return prev;
      return {...prev, weakAreas: [...prev.weakAreas, clean]};
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    toggleTopicComplete,
    markExerciseAttempted,
    recordCheckResult,
    removeWeakArea,
    addWeakArea,
    resetProgress,
  };
}
