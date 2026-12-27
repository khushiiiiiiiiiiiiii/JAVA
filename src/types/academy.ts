export type NavView = 'overview' | 'roadmap' | 'lesson' | 'visualizers' | 'flashcards' | 'tutor';

export type TutorMode = 'professor' | 'reviewer' | 'interview' | 'revision';

export type CurriculumCategory = 'java' | 'backend' | 'dsa' | 'projects';

export type VisualizerTabId =
  | 'jvm'
  | 'stackqueue'
  | 'linkedlist'
  | 'twopointers'
  | 'binarysearch'
  | 'sorting'
  | 'bst'
  | 'recursion'
  | 'graph'
  | 'dp';

export interface CurriculumTopic {
  id: string;
  title: string;
  summary: string;
  hasFullLesson?: boolean;
  visualizerTab?: VisualizerTabId;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  hint: string;
  examTrap: string;
  difficulty: 'Core' | 'Intermediate' | 'Exam Tough';
  status: 'unseen' | 'review' | 'mastered';
}

export interface FlashcardDeck {
  id: string;
  title: string;
  topic: string;
  createdAt: string;
  isCustom?: boolean;
  cards: Flashcard[];
}

export interface CurriculumModule {
  id: string;
  number: string;
  title: string;
  category: CurriculumCategory;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  prerequisites: string[];
  outcome: string;
  topics: CurriculumTopic[];
  assessmentPrompt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tier: 'Beginner' | 'Intermediate' | 'Advanced';
  stack: string;
  architectureNote: string;
  prompt: string;
}

export interface ExerciseItem {
  id: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Practical Challenge' | 'Logic Challenge';
  title: string;
  prompt: string;
  starterCode: string;
  hints: [string, string, string];
  focusConcept: string;
}

export interface CodeLineNote {
  lineNumber: number;
  code: string;
  role: string;
  compileTime: string;
  runtime: string;
}

export interface UnderstandingQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  gojoPraise: string;
  gojoHint: string;
}

export interface ProgressState {
  completedTopics: string[];
  attemptedExercises: string[];
  weakAreas: string[];
  passedChecks: string[];
  lastTopicId: string;
  quizStreak: number;
  revisionLog: {topicId: string; reviewedAt: string; confidence: 'Needs Review' | 'Solid'}[];
}
