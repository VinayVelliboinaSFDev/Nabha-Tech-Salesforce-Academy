import { apiRequest } from './auth';

export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type ProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type ContentBlockType =
  | 'OVERVIEW'
  | 'TEXT'
  | 'CODE'
  | 'CALLOUT'
  | 'KEY_POINTS'
  | 'INTERVIEW_QA'
  | 'EXERCISE';

export interface CourseListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: DifficultyLevel;
  estimatedHours: number;
  isPublicSample: boolean;
  moduleCount: number;
  lessonCount: number;
  publicSampleLessonCount: number;
}

export interface PaginatedCourses {
  items: CourseListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CourseLessonSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  status: 'DRAFT' | 'PUBLISHED';
  isPublicSample: boolean;
  sortOrder: number;
  progressStatus: ProgressStatus;
  isBookmarked: boolean;
}

export interface CourseDetail {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  level: DifficultyLevel;
  estimatedHours: number;
  isPublicSample: boolean;
  modules: Array<{
    id: string;
    slug: string;
    title: string;
    summary: string;
    sortOrder: number;
    lessons: CourseLessonSummary[];
  }>;
}

export interface LessonDetail {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  status: 'DRAFT' | 'PUBLISHED';
  isPublicSample: boolean;
  course: {
    id: string;
    slug: string;
    title: string;
    modules: Array<{
      id: string;
      slug: string;
      title: string;
      lessons: Array<{
        id: string;
        slug: string;
        title: string;
        isPublicSample: boolean;
        estimatedMinutes: number;
      }>;
    }>;
  };
  module: { id: string; slug: string; title: string };
  steps: Array<{
    id: string;
    stepNumber: number;
    title: string;
    explanation: string;
    highlight: string | null;
  }>;
  contentBlocks: Array<{
    id: string;
    type: ContentBlockType;
    title: string;
    body: string;
    codeLanguage: string | null;
    sortOrder: number;
  }>;
  navigation: {
    previous: { slug: string; title: string } | null;
    next: { slug: string; title: string } | null;
  };
  userState: {
    progressStatus: ProgressStatus;
    lastStep: number;
    completedAt: string | null;
    isBookmarked: boolean;
    note: string;
  } | null;
}

export interface StudentDashboardData {
  summary: {
    completedLessons: number;
    inProgressLessons: number;
    bookmarkCount: number;
    noteCount: number;
  };
  progress: Array<{
    status: ProgressStatus;
    lastStep: number;
    completedAt: string | null;
    updatedAt: string;
    lesson: {
      id: string;
      slug: string;
      title: string;
      estimatedMinutes: number;
      module: { title: string; course: { slug: string; title: string } };
    };
  }>;
  bookmarks: Array<{
    createdAt: string;
    lesson: {
      id: string;
      slug: string;
      title: string;
      estimatedMinutes: number;
      module: { title: string; course: { slug: string; title: string } };
    };
  }>;
  notes: Array<{
    content: string;
    updatedAt: string;
    lesson: { id: string; slug: string; title: string };
  }>;
}

export const academyApi = {
  listCourses(params: { page?: number; limit?: number; level?: DifficultyLevel | '' }) {
    const search = new URLSearchParams();
    search.set('page', String(params.page ?? 1));
    search.set('limit', String(params.limit ?? 10));
    if (params.level) search.set('level', params.level);
    return apiRequest<PaginatedCourses>(`/academy/courses?${search.toString()}`);
  },
  getCourse(slug: string, accessToken?: string | null) {
    return apiRequest<CourseDetail>(`/academy/courses/${encodeURIComponent(slug)}`, {
      accessToken,
    });
  },
  getLesson(slug: string, accessToken?: string | null) {
    return apiRequest<LessonDetail>(`/academy/lessons/${encodeURIComponent(slug)}`, {
      accessToken,
    });
  },
  getMyDashboard(accessToken: string) {
    return apiRequest<StudentDashboardData>('/progress/me', { accessToken });
  },
  updateProgress(
    lessonId: string,
    payload: { status: ProgressStatus; lastStep?: number },
    accessToken: string,
  ) {
    return apiRequest(`/progress/lessons/${lessonId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
      accessToken,
    });
  },
  addBookmark(lessonId: string, accessToken: string) {
    return apiRequest(`/progress/lessons/${lessonId}/bookmark`, {
      method: 'POST',
      accessToken,
    });
  },
  removeBookmark(lessonId: string, accessToken: string) {
    return apiRequest(`/progress/lessons/${lessonId}/bookmark`, {
      method: 'DELETE',
      accessToken,
    });
  },
  saveNote(lessonId: string, content: string, accessToken: string) {
    return apiRequest(`/progress/lessons/${lessonId}/note`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
      accessToken,
    });
  },
  deleteNote(lessonId: string, accessToken: string) {
    return apiRequest(`/progress/lessons/${lessonId}/note`, {
      method: 'DELETE',
      accessToken,
    });
  },
};
