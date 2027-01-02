import { ACADEMY_TRACKS, computeEstimatedHours } from './tracks';

describe('Approved 3-Course Academy Catalog & Formatting', () => {
  it('defines strictly 3 published courses, 13 modules, and 51 unique lessons', () => {
    expect(ACADEMY_TRACKS).toHaveLength(3);
    expect(ACADEMY_TRACKS.map((c) => c.title)).toEqual([
      'Salesforce Fundamentals',
      'Core Apex',
      'Advanced Apex',
    ]);

    const [fundamentals, coreApex, advancedApex] = ACADEMY_TRACKS;
    expect(fundamentals.modules).toHaveLength(3);
    expect(
      fundamentals.modules.reduce((sum, m) => sum + m.lessons.length, 0),
    ).toBe(10);

    expect(coreApex.modules).toHaveLength(7);
    expect(
      coreApex.modules.reduce((sum, m) => sum + m.lessons.length, 0),
    ).toBe(30);

    expect(advancedApex.modules).toHaveLength(3);
    expect(
      advancedApex.modules.reduce((sum, m) => sum + m.lessons.length, 0),
    ).toBe(11);

    // Module 2 of Fundamentals is renamed to "2. Data Modeling"
    expect(fundamentals.modules[1].title).toBe('2. Data Modeling');

    // Verify computed estimatedHours stays positive and consistent
    for (const course of ACADEMY_TRACKS) {
      expect(computeEstimatedHours(course)).toBeGreaterThanOrEqual(1);
    }
  });

  it('enforces clean lesson template, unique slugs, concrete exercises, and zero level tags', () => {
    const seenSlugs = new Set<string>();
    const forbiddenPrefix = /\[(BASIC|BEGINNER|INTERMEDIATE|ADVANCED)\]/i;

    for (const course of ACADEMY_TRACKS) {
      for (const mod of course.modules) {
        for (const lesson of mod.lessons) {
          expect(seenSlugs.has(lesson.slug)).toBe(false);
          seenSlugs.add(lesson.slug);

          expect(lesson.definition.length).toBeGreaterThanOrEqual(40);
          expect(lesson.simpleConcept.length).toBeGreaterThanOrEqual(40);
          expect(lesson.businessUseCase.length).toBeGreaterThanOrEqual(30);
          expect(lesson.officialReferences.length).toBeGreaterThanOrEqual(1);
          expect(lesson.interviewQuestions.length).toBeGreaterThanOrEqual(2);

          // Every Hands-on exercise must present one concrete business requirement
          expect(lesson.handsOnExercise.toLowerCase()).toContain(
            'business requirement:',
          );

          // Zero [BASIC]/[INTERMEDIATE]/[ADVANCED] tags inside interview Q&A
          for (const qa of lesson.interviewQuestions) {
            expect(forbiddenPrefix.test(qa.question)).toBe(false);
            expect(forbiddenPrefix.test(qa.answer)).toBe(false);
          }

          // Fundamentals cleanup verification
          if (course.title === 'Salesforce Fundamentals') {
            const combined = [
              lesson.title,
              lesson.summary,
              lesson.definition,
              lesson.simpleConcept,
              lesson.businessUseCase,
              lesson.handsOnExercise,
            ]
              .join(' ')
              .toLowerCase();
            expect(combined).not.toContain('declarative vs programmatic');
            expect(combined).not.toContain('appexchange');
          }
        }
      }
    }

    expect(seenSlugs.size).toBe(51);
  });
});
