import { THEMES } from '../src/components/general/config';
import { renderAllCards } from './helpers/cards';

const rendered = [
  ...Object.values(renderAllCards('light')),
  ...Object.values(renderAllCards('dark')),
].join('');

// --offset is a local animation variable of the music bars, not a colour
const used = Array.from(new Set(
  (rendered.match(/var\(--[a-z-]+/g) ?? []).map((m) => m.slice(4)),
)).filter((name) => name !== '--offset');

test('both themes declare the same variables', () => {
  expect(Object.keys(THEMES.dark).sort()).toEqual(Object.keys(THEMES.light).sort());
});

test('every colour variable a card uses is declared by the themes', () => {
  expect(used.length).toBeGreaterThan(5);
  used.forEach((name) => expect(Object.keys(THEMES.light)).toContain(name));
});
