import { renderToString } from 'react-dom/server';

import { Skills } from '../../src/components/skills/Skills';
import { SKILLS_CSS, skillLabel } from '../../src/components/skills/config';
import { THEMES } from '../../src/components/general/config';

test('each theme declares its tile colours and tags the root with its name', () => {
  (['light', 'dark'] as const).forEach((theme) => {
    const html = renderToString(Skills({ skills: ['Vercel'], theme }));
    expect(html).toContain(`--tile-bg:${THEMES[theme]['--tile-bg']}`);
    expect(html).toContain(`class="theme-${theme}"`);
  });
});

test('ink and light-tile rules apply to the dark theme only, so light keeps brand colours', () => {
  const rules = (SKILLS_CSS.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g) ?? []);
  const selectors = rules.join(',').split(',')
    .map((selector) => selector.trim())
    .filter((selector) => /\.(ink|ink-stroke|light-tile)\b/.test(selector));
  expect(selectors.length).toBe(3);
  selectors.forEach((selector) => expect(selector).toMatch(/^\.theme-dark /));
  expect(SKILLS_CSS).toMatch(/\.theme-dark \.ink \{ fill: var\(--text\)/);
  expect(SKILLS_CSS).toMatch(/\.theme-dark \.ink-stroke \{ stroke: var\(--text\)/);
});

test('every row is one width with its icons centred, so phones scale all rows alike', () => {
  const size = (n: number) => {
    const html = renderToString(Skills({ skills: Array(n).fill('PHP') }));
    return (html.match(/<svg height="(\d+)" width="(\d+)"/) ?? []).slice(1).map(Number);
  };
  expect(size(1)).toEqual([108, 752]);
  expect(size(8)).toEqual([108, 752]);
  expect(size(9)).toEqual([216, 752]);
  expect(SKILLS_CSS).toMatch(/#icon-wrapper \{[^}]*justify-content: center/);
});

test('every icon is captioned with its name, in the muted text colour', () => {
  const html = renderToString(Skills({ skills: ['Githubactions', 'Aerospace'] }));
  expect(html).toContain('<span class="label">GitHub Actions</span>');
  expect(html).toContain('<span class="label">AeroSpace</span>');
  expect(SKILLS_CSS).toMatch(/\.label \{[^}]*color: var\(--text-muted\)/);
  expect(skillLabel('Vscode')).toBe('VS Code');
  expect(skillLabel('Docker')).toBe('Docker');
});
