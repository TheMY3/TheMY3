import { renderToString } from 'react-dom/server';

import { Skills } from '../../src/components/skills/Skills';
import { SKILLS_CSS } from '../../src/components/skills/config';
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

test('the image is sized to its icons: up to 8 per row', () => {
  const size = (n: number) => {
    const html = renderToString(Skills({ skills: Array(n).fill('PHP') }));
    return (html.match(/<svg height="(\d+)" width="(\d+)"/) ?? []).slice(1).map(Number);
  };
  expect(size(1)).toEqual([94, 94]);
  expect(size(6)).toEqual([94, 564]);
  expect(size(8)).toEqual([94, 752]);
  expect(size(13)).toEqual([188, 752]);
});
