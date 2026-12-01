// Keeps CURRICULUM.md in step with the content. `npm run docs` rewrites it (WRITE_DOCS=1);
// otherwise this test fails when someone edits the course and forgets to regenerate the outline.
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildCurriculumDoc } from './curriculumDoc';

const docFile = new URL('../../CURRICULUM.md', import.meta.url);

it('CURRICULUM.md matches the course (run `npm run docs` to update it)', () => {
  const fresh = buildCurriculumDoc();
  if (process.env.WRITE_DOCS) writeFileSync(docFile, fresh);
  expect(readFileSync(docFile, 'utf8')).toBe(fresh);
});
