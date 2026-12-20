import { renderToString } from 'react-dom/server';

import { Theme } from '../src/types/general';

import ConvertSVG from '../src/components/general/ConvertSVG';

const render = (theme?: Theme) => renderToString(ConvertSVG({
  width: '1',
  height: '1',
  theme,
  children: null,
}));

test('dark theme declares the dark palette', () => {
  expect(render('dark')).toContain('--card-bg:#161b22');
});

test('default is the light palette', () => {
  const html = render();
  expect(html).toContain('--card-bg:rgba(255, 255, 255, .6)');
  expect(html).not.toContain('#161b22');
});

test('the root paints nothing itself, so icons inside keep SVG\'s default black fill', () => {
  expect(render()).not.toMatch(/^<svg[^>]*\sfill=/);
});
