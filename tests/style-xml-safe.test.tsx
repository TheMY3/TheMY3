import { renderToString } from 'react-dom/server';

import { LastGame } from '../src/components/chess/LastGame';
import { Skills } from '../src/components/skills/Skills';
import { Player } from '../src/components/spotify/NowPlaying';
import { TopPlayed } from '../src/components/spotify/TopPlayed';
import { SKILL_SETS } from '../src/config';
import { parseFen } from '../src/services/chess';

const track = { image: 'data:image/png;base64,AAAA', artist: 'a', name: 'n', href: '#' };

const cards: Record<string, string> = {
  chess: renderToString(LastGame({
    data: {
      game: {
        board: parseFen('8/8/8/8/8/8/8/K6k'), opponent: 'x', opponentRating: 1,
        result: 'won', outcome: 'win', timeControl: '10+0', ago: 'today',
      },
      rapid: 1,
      puzzles: 1,
    },
    theme: 'dark',
  })),
  nowPlaying: renderToString(Player({
    audioFeatures: null, duration: 1, isPlaying: true, progress: 0, track, theme: 'dark',
  })),
  topPlayed: renderToString(TopPlayed({ trackLists: [[track]], theme: 'dark' })),
  skills: renderToString(Skills({ skills: Object.values(SKILL_SETS).flat(), theme: 'dark' })),
};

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
