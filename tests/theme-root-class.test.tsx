import { renderToString } from 'react-dom/server';

import { Theme } from '../src/types/general';
import { LastGame } from '../src/components/chess/LastGame';
import { Player } from '../src/components/spotify/NowPlaying';
import { TopPlayed } from '../src/components/spotify/TopPlayed';
import { Skills } from '../src/components/skills/Skills';

const track = { image: null, artist: 'a', name: 'n', href: '#' };

const cards = (theme: Theme) => ({
  chess: renderToString(LastGame({ data: { game: null }, theme })),
  nowPlaying: renderToString(Player({ audioFeatures: null, duration: 1, isPlaying: true, progress: 0, track, theme })),
  topPlayed: renderToString(TopPlayed({ trackLists: [[track]], theme })),
  skills: renderToString(Skills({ skills: ['PHP'], theme })),
});

// ConvertSVG tags its wrapper with the theme so a card can scope a rule to one
// theme (`.theme-dark .x`). A card's own class of the same name would restyle
// the whole card, as the chess board's `.light`/`.dark` squares once did.
test.each(['light', 'dark'] as Theme[])('no card styles the %s theme wrapper itself', (theme) => {
  Object.entries(cards(theme)).forEach(([card, html]) => {
    const rootClass = (html.match(/xmlns="http:\/\/www.w3.org\/1999\/xhtml" class="([^"]+)"/) ?? [])[1];
    expect([card, rootClass]).toEqual([card, `theme-${theme}`]);
    const css = (html.match(/<style>[\s\S]*?<\/style>/g) ?? []).join('');
    expect([card, new RegExp(`\\.${rootClass}\\s*[{,]`).test(css)]).toEqual([card, false]);
  });
});
