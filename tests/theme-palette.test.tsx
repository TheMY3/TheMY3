import { renderToString } from 'react-dom/server';

import { THEMES } from '../src/components/general/config';
import { LastGame } from '../src/components/chess/LastGame';
import { Player } from '../src/components/spotify/NowPlaying';
import { TopPlayed } from '../src/components/spotify/TopPlayed';
import { Skills } from '../src/components/skills/Skills';

const track = { image: null, artist: 'a', name: 'n', href: '#' };

const rendered = [
  renderToString(LastGame({ data: { game: null } })),
  renderToString(Player({ audioFeatures: null, duration: 1, isPlaying: true, progress: 0, track })),
  renderToString(TopPlayed({ trackLists: [[track]] })),
  renderToString(Skills({ skills: ['PHP'], theme: 'dark' })),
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
