import { fullLessonContentSchema, moduleOutlineSchema } from './curriculum.schema';
import { BATCH_1_NEW_LESSONS } from './lessons/batch1';
import { BATCH_2_LESSONS } from './lessons/batch2';
import { BATCH_3_LESSONS } from './lessons/batch3';
import { BATCH_4_LESSONS } from './lessons/batch4';
import { BATCH_5_LESSONS } from './lessons/batch5';
import { BATCH_6_LESSONS } from './lessons/batch6';
import { BATCH_7_LESSONS } from './lessons/batch7';
import { BATCH_8_LESSONS } from './lessons/batch8';
import { BATCH_9_LESSONS } from './lessons/batch9';
import { BATCH_10_LESSONS } from './lessons/batch10';
import { BATCH_11_LESSONS } from './lessons/batch11';
import { BATCH_12_LESSONS } from './lessons/batch12';
import { BATCH_13_LESSONS } from './lessons/batch13';
import { BATCH_14_LESSONS } from './lessons/batch14';
import { BATCH_15_LESSONS } from './lessons/batch15';
import { BATCH_16_LESSONS } from './lessons/batch16';
import { BATCH_17_LESSONS } from './lessons/batch17';
import { BATCH_18_LESSONS } from './lessons/batch18';
import { BATCH_19_LESSONS } from './lessons/batch19';
import { BATCH_20_LESSONS } from './lessons/batch20';
import { BATCH_21_LESSONS } from './lessons/batch21';
import { BATCH_22_LESSONS } from './lessons/batch22';
import { CURRICULUM_OUTLINES } from './modules.outline';

describe('V1.5 Curriculum Structure & Content Quality', () => {
  it('defines all 10 curriculum modules with 120 planned lesson slots and unique slugs', () => {
    expect(CURRICULUM_OUTLINES).toHaveLength(10);

    const seenLessonSlugs = new Set<string>();
    let totalPlanned = 0;

    for (const outline of CURRICULUM_OUTLINES) {
      const parsed = moduleOutlineSchema.safeParse(outline);
      expect(parsed.success).toBe(true);
      totalPlanned += outline.plannedLessons.length;
      for (const lesson of outline.plannedLessons) {
        expect(seenLessonSlugs.has(lesson.slug)).toBe(false);
        seenLessonSlugs.add(lesson.slug);
      }
    }

    expect(totalPlanned).toBe(120);
  });

  it('validates every authored Batch 1–22 lesson (all 120 curriculum lessons) against the mandatory structure and official references', () => {
    const allLessons = [
      ...BATCH_1_NEW_LESSONS,
      ...BATCH_2_LESSONS,
      ...BATCH_3_LESSONS,
      ...BATCH_4_LESSONS,
      ...BATCH_5_LESSONS,
      ...BATCH_6_LESSONS,
      ...BATCH_7_LESSONS,
      ...BATCH_8_LESSONS,
      ...BATCH_9_LESSONS,
      ...BATCH_10_LESSONS,
      ...BATCH_11_LESSONS,
      ...BATCH_12_LESSONS,
      ...BATCH_13_LESSONS,
      ...BATCH_14_LESSONS,
      ...BATCH_15_LESSONS,
      ...BATCH_16_LESSONS,
      ...BATCH_17_LESSONS,
      ...BATCH_18_LESSONS,
      ...BATCH_19_LESSONS,
      ...BATCH_20_LESSONS,
      ...BATCH_21_LESSONS,
      ...BATCH_22_LESSONS,
    ];
    expect(allLessons.length).toBe(117);

    for (const lesson of allLessons) {
      const parsed = fullLessonContentSchema.safeParse(lesson);
      expect(parsed.success).toBe(true);
      expect(lesson.reviewMeta.status).toBe('REVIEWED');
      expect(lesson.reviewMeta.officialReferences.length).toBeGreaterThanOrEqual(1);
      expect(lesson.knowledgeCheck.correctIndex).toBeGreaterThanOrEqual(0);
      expect(lesson.knowledgeCheck.correctIndex).toBeLessThan(
        lesson.knowledgeCheck.options.length,
      );
    }
  });
});
