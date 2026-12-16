import { it, expect } from 'vitest';
import { loadJourneys, validateJourneys } from '../src/lib/journeys.mjs';
import { loadContent } from '../src/lib/content.mjs';
const ids = loadContent().published.map(s => s.id);
it('eight bilingual graphs refer only to published services', () => expect(loadJourneys(ids)).toHaveLength(8));
it('cycles, forward references and missing services fail the build', () => {
  const journeys = loadJourneys(ids); const changed = structuredClone(journeys);
  changed[0].i18n.ar.steps[0].prerequisites = [changed[0].i18n.ar.steps.at(-1)!.id];
  expect(() => validateJourneys(changed, ids)).toThrow(/acyclic/);
  const missing = structuredClone(journeys); missing[0].i18n.ar.steps[0].service_id = 'missing';
  expect(() => validateJourneys(missing, ids)).toThrow(/unpublished/);
});
