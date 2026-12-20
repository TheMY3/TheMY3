import { readFileSync } from 'fs';
import { join } from 'path';

import { SKILL_SETS } from '../../src/config';

const readme = readFileSync(join(__dirname, '../../README.md'), 'utf8');

test('README shows every skill set, light and dark', () => {
  Object.keys(SKILL_SETS).forEach((set) => {
    expect(readme).toContain(`<img src="https://themy3.vercel.app/api/skills?set=${set}"`);
    expect(readme).toContain(`srcset="https://themy3.vercel.app/api/skills?set=${set}&theme=dark"`);
  });
});

test('README links no skill set that does not exist', () => {
  const linked = (readme.match(/api\/skills\?set=\w+/g) ?? []).map((url) => url.split('=')[1]);
  linked.forEach((set) => expect(Object.keys(SKILL_SETS)).toContain(set));
});
