export type TrackDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface TrackInterviewQA {
  question: string;
  answer: string;
}

export interface TrackLesson {
  slug: string;
  title: string;
  summary: string;
  level: TrackDifficulty;
  estimatedMinutes: number;
  isPublicSample: boolean;
  definition: string;
  simpleConcept: string;
  businessUseCase: string;
  codeExample?: {
    language: string;
    title: string;
    source: string;
  };
  behindTheScenes: string;
  limitsAndSecurity: string;
  commonMistakes: string[];
  bestPractices: string[];
  interviewQuestions: TrackInterviewQA[];
  handsOnExercise: string;
  officialReferences: string[];
}

export interface TrackModule {
  slug: string;
  title: string;
  summary: string;
  lessons: TrackLesson[];
}

export interface TrackCourse {
  slug: string;
  title: string;
  summary: string;
  description: string;
  level: TrackDifficulty;
  isPublicSample: boolean;
  sortOrder: number;
  modules: TrackModule[];
}

export function computeEstimatedHours(course: TrackCourse): number {
  const totalMinutes = course.modules.reduce(
    (courseSum, mod) =>
      courseSum + mod.lessons.reduce((modSum, l) => modSum + l.estimatedMinutes, 0),
    0,
  );
  return Math.max(1, Math.round(totalMinutes / 60));
}
