import { renderAllCards } from './helpers/cards';

const cards = renderAllCards('dark');

// React 19 writes <style> text as is (React 16 escaped it). The card is XML
// inside an <img>, so a bare & or < in any CSS would make the whole image
// fail to load.
test.each(Object.keys(cards))('%s: CSS has no & or < that would break the SVG as XML', (name) => {
  const styles = [...cards[name].matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([, css]) => css);

  expect(styles.length).toBeGreaterThan(0);
  for (const css of styles) {
    expect(css).not.toMatch(/[&<]/);
  }
});

// GitHub shows the card as an <img>, so the response must be one SVG
// document. React 19 hoists a <link rel="preload"> before the root for an
// <img> with an http(s) src: card images must stay data URIs.
test.each(['light', 'dark'] as const)('every %s card is a single <svg> document', (theme) => {
  for (const [name, svg] of Object.entries(renderAllCards(theme))) {
    expect([name, /^<svg[\s\S]*<\/svg>$/.test(svg), svg.includes('<link')]).toEqual([name, true, false]);
  }
});
