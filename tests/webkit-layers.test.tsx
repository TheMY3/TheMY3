import { cardStyles, renderAllCards } from './helpers/cards';

// WebKit (every iPhone browser) does not scale an element inside
// <foreignObject> together with the SVG when the element gets its own layer:
// on a phone it is drawn full size, out of place and cropped. Seen with
// opacity, transform, position, mix-blend-mode, filter, clip-path and
// will-change; the rest are close relatives, banned to be safe. Inside a nested
// <svg> (the skill icons) they scale fine, so icons are left out.
const LAYER_PROPERTIES = [
  'backdrop-filter', 'clip-path', 'filter', 'isolation', 'mask', 'mask-image',
  'mix-blend-mode', 'opacity', 'perspective', 'position', 'rotate', 'scale',
  'transform', 'translate', 'will-change', 'z-index',
];

/** Every CSS property a card declares for its HTML, in <style> and in style="". */
const declaredProperties = (svg: string): string[] => {
  const html = svg.replace(/^<svg[^>]*>/, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
  const css = [
    ...cardStyles(html),
    ...[...html.matchAll(/ style="([^"]*)"/g)].map(([, text]) => text),
  ];

  return css.flatMap((text) => (
    [...text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[{;])\s*(?:-webkit-)?([a-z-]+)\s*:/g)]
      .map(([, property]) => property)
  ));
};

const cards = renderAllCards('dark');

test('declaredProperties sees rules, keyframes, commented lines and style attributes', () => {
  const svg = '<svg><style>.a { /* x */ opacity: 0; } @keyframes b { from { transform: none } }</style>'
    + '<p style="color:red;position:relative"></p><svg><g style="filter:none"></g></svg></svg>';

  expect(declaredProperties(svg)).toEqual(['opacity', 'transform', 'color', 'position']);
});

test.each(Object.keys(cards))('%s: no style that WebKit would not scale with the card', (name) => {
  const properties = declaredProperties(cards[name]);

  expect(properties).toContain('box-sizing');
  expect(properties.filter((property) => LAYER_PROPERTIES.includes(property))).toEqual([]);
});
