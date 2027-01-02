import { ADVANCED_APEX_COURSE } from './advanced-apex.track';
import { CORE_APEX_MODULES_1_TO_4 } from './core-apex-p1.track';
import { CORE_APEX_MODULES_5_TO_7 } from './core-apex-p2.track';
import { SALESFORCE_FUNDAMENTALS_COURSE } from './fundamentals.track';
import { computeEstimatedHours, type TrackCourse } from './types';

export { computeEstimatedHours };
export type {
  TrackCourse,
  TrackDifficulty,
  TrackInterviewQA,
  TrackLesson,
  TrackModule,
} from './types';

export const CORE_APEX_COURSE: TrackCourse = {
  slug: 'core-apex',
  title: 'Core Apex',
  summary:
    'Learn Apex syntax, OOP, collections, SOQL/SOSL, DML, exceptions, bulkification, triggers, Invocable Apex, security, testing, and deployment.',
  description:
    'A complete 7-module, 30-lesson Core Apex developer track taking learners from first code through production-ready bulkified triggers and unit tests.',
  level: 'BEGINNER',
  isPublicSample: true,
  sortOrder: 2,
  modules: [...CORE_APEX_MODULES_1_TO_4, ...CORE_APEX_MODULES_5_TO_7],
};

/**
 * Approved 3-course Academy catalog:
 * - Course 1: Salesforce Fundamentals (3 modules, 10 lessons)
 * - Course 2: Core Apex (7 modules, 30 lessons)
 * - Course 3: Advanced Apex (3 modules, 11 lessons)
 * Total: 3 courses, 13 modules, 51 published lessons.
 */
export const ACADEMY_TRACKS: ReadonlyArray<TrackCourse> = [
  SALESFORCE_FUNDAMENTALS_COURSE,
  CORE_APEX_COURSE,
  ADVANCED_APEX_COURSE,
];
