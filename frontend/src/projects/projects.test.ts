import { describe, expect, it } from 'vitest';
import { PLANNED_PROJECT_COUNT, REAL_WORLD_PROJECTS } from './data';
import { projectScenarioSchema } from './schema';

describe('V1.6 Real-World Projects Catalogue', () => {
  it('validates all authored project scenarios against the mandatory blueprint schema', () => {
    expect(PLANNED_PROJECT_COUNT).toBe(30);
    expect(REAL_WORLD_PROJECTS.length).toBeGreaterThanOrEqual(10);

    const slugs = new Set<string>();
    for (const project of REAL_WORLD_PROJECTS) {
      const parsed = projectScenarioSchema.safeParse(project);
      expect(parsed.success).toBe(true);
      expect(slugs.has(project.slug)).toBe(false);
      slugs.add(project.slug);
    }
  });
});
