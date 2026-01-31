// LocalStorage keys
export const STORAGE_KEYS = {
  SYLLABUS: 'ai_study_planner_syllabus',
  EXAM_DATES: 'ai_study_planner_exam_dates',
  STUDY_HOURS: 'ai_study_planner_study_hours',
  STUDY_PLAN: 'ai_study_planner_study_plan',
  SUMMARIES: 'ai_study_planner_summaries',
  FLASHCARDS: 'ai_study_planner_flashcards',
  QUIZ_RESULTS: 'ai_study_planner_quiz_results',
  INCORRECT_TOPICS: 'ai_study_planner_incorrect_topics',
  SETTINGS: 'ai_study_planner_settings',
} as const;

// Types
export interface Topic {
  name: string;
  subtopics: string[];
}

export interface Syllabus {
  subject: string;
  topics: Topic[];
  rawText: string;
  createdAt: string;
}

export interface ExamDate {
  subject: string;
  date: string;
}

export interface StudyPreferences {
  dailyHours: number;
  preferredTime: 'morning' | 'afternoon' | 'evening';
  breakDuration: number;
}

export interface StudyDay {
  day: number;
  date: string;
  subject: string;
  topics: string[];
  estimatedHours: number;
  type: 'study' | 'revision' | 'quiz';
  completed?: boolean;
}

export interface StudyPlan {
  id: string;
  subject: string;
  startDate: string;
  endDate: string;
  days: StudyDay[];
  createdAt: string;
}

export interface TopicSummary {
  subject: string;
  topic: string;
  summary: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  subject: string;
  topic: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'short' | 'long';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  topic: string;
}

export interface QuizResult {
  id: string;
  subject: string;
  date: string;
  score: number;
  totalQuestions: number;
  incorrectTopics: string[];
  questions: QuizQuestion[];
  userAnswers: Record<string, string>;
}

// Storage utilities
export const storage = {
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  },

  clear: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },
};

// Syllabus storage
export const syllabusStorage = {
  get: (): Syllabus | null => storage.get(STORAGE_KEYS.SYLLABUS),
  set: (syllabus: Syllabus) => storage.set(STORAGE_KEYS.SYLLABUS, syllabus),
  clear: () => storage.remove(STORAGE_KEYS.SYLLABUS),
};

// Exam dates storage
export const examDatesStorage = {
  get: (): ExamDate[] => storage.get(STORAGE_KEYS.EXAM_DATES) || [],
  set: (dates: ExamDate[]) => storage.set(STORAGE_KEYS.EXAM_DATES, dates),
  add: (date: ExamDate) => {
    const dates = examDatesStorage.get();
    dates.push(date);
    examDatesStorage.set(dates);
  },
  clear: () => storage.remove(STORAGE_KEYS.EXAM_DATES),
};

// Study hours preferences
export const studyHoursStorage = {
  get: (): StudyPreferences | null => storage.get(STORAGE_KEYS.STUDY_HOURS),
  set: (prefs: StudyPreferences) => storage.set(STORAGE_KEYS.STUDY_HOURS, prefs),
  clear: () => storage.remove(STORAGE_KEYS.STUDY_HOURS),
};

// Study plan storage
export const studyPlanStorage = {
  get: (): StudyPlan | null => storage.get(STORAGE_KEYS.STUDY_PLAN),
  set: (plan: StudyPlan) => storage.set(STORAGE_KEYS.STUDY_PLAN, plan),
  updateDayCompletion: (dayIndex: number, completed: boolean) => {
    const plan = studyPlanStorage.get();
    if (plan && plan.days[dayIndex]) {
      plan.days[dayIndex].completed = completed;
      studyPlanStorage.set(plan);
    }
  },
  clear: () => storage.remove(STORAGE_KEYS.STUDY_PLAN),
};

// Topic summaries cache
export const summariesStorage = {
  get: (): TopicSummary[] => storage.get(STORAGE_KEYS.SUMMARIES) || [],
  getByTopic: (subject: string, topic: string): TopicSummary | undefined => {
    const summaries = summariesStorage.get();
    return summaries.find(s => s.subject === subject && s.topic === topic);
  },
  add: (summary: TopicSummary) => {
    const summaries = summariesStorage.get();
    const existingIndex = summaries.findIndex(
      s => s.subject === summary.subject && s.topic === summary.topic
    );
    if (existingIndex >= 0) {
      summaries[existingIndex] = summary;
    } else {
      summaries.push(summary);
    }
    storage.set(STORAGE_KEYS.SUMMARIES, summaries);
  },
  clear: () => storage.remove(STORAGE_KEYS.SUMMARIES),
};

// Flashcards cache
export const flashcardsStorage = {
  get: (): Flashcard[] => storage.get(STORAGE_KEYS.FLASHCARDS) || [],
  getByTopic: (subject: string, topic: string): Flashcard[] => {
    const flashcards = flashcardsStorage.get();
    return flashcards.filter(f => f.subject === subject && f.topic === topic);
  },
  add: (flashcards: Flashcard[]) => {
    const existing = flashcardsStorage.get();
    const newCards = flashcards.filter(
      fc => !existing.some(e => e.id === fc.id)
    );
    storage.set(STORAGE_KEYS.FLASHCARDS, [...existing, ...newCards]);
  },
  clear: () => storage.remove(STORAGE_KEYS.FLASHCARDS),
};

// Quiz results storage
export const quizStorage = {
  get: (): QuizResult[] => storage.get(STORAGE_KEYS.QUIZ_RESULTS) || [],
  add: (result: QuizResult) => {
    const results = quizStorage.get();
    results.push(result);
    storage.set(STORAGE_KEYS.QUIZ_RESULTS, results);
  },
  getLatest: (): QuizResult | undefined => {
    const results = quizStorage.get();
    return results[results.length - 1];
  },
  clear: () => storage.remove(STORAGE_KEYS.QUIZ_RESULTS),
};

// Incorrect topics history
export const incorrectTopicsStorage = {
  get: (): { topic: string; count: number; lastIncorrect: string }[] =>
    storage.get(STORAGE_KEYS.INCORRECT_TOPICS) || [],
  add: (topics: string[]) => {
    const history = incorrectTopicsStorage.get();
    topics.forEach(topic => {
      const existing = history.find(h => h.topic === topic);
      if (existing) {
        existing.count++;
        existing.lastIncorrect = new Date().toISOString();
      } else {
        history.push({
          topic,
          count: 1,
          lastIncorrect: new Date().toISOString(),
        });
      }
    });
    storage.set(STORAGE_KEYS.INCORRECT_TOPICS, history);
  },
  clear: () => storage.remove(STORAGE_KEYS.INCORRECT_TOPICS),
};
