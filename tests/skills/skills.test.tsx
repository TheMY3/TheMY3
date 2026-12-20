import { renderToString } from 'react-dom/server';

import { Skills } from '../../src/components/skills/Skills';

test('light theme keeps the original tiles and logo colours', () => {
  const html = renderToString(Skills({ skills: ['Vercel'] }));
  expect(html).toContain('--tile-bg:rgba(250, 250, 250, .2)');
  expect(html).not.toMatch(/\.ink\s*\{/);
});

test('dark theme puts logos on dark tiles and lights up their ink', () => {
  const html = renderToString(Skills({ skills: ['Vercel'], theme: 'dark' }));
  expect(html).toContain('--tile-bg:#161b22');
  expect(html).toMatch(/\.ink\s*\{\s*fill:\s*var\(--text\)/);
  expect(html).toMatch(/\.ink-stroke\s*\{\s*stroke:\s*var\(--text\)/);
});

test('raster logos get a light tile', () => {
  const html = renderToString(Skills({ skills: ['Manticore', 'Vercel'], theme: 'dark' }));
  expect(html.match(/class="light-tile"/g)).toHaveLength(1);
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
