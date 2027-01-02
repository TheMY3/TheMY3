import { renderToString } from 'react-dom/server';

import { LastGame } from '../../src/components/chess/LastGame';
import { Skills } from '../../src/components/skills/Skills';
import { Player } from '../../src/components/spotify/NowPlaying';
import { TopPlayed } from '../../src/components/spotify/TopPlayed';
import { SKILL_SETS } from '../../src/config';
import { parseFen } from '../../src/services/chess';
import { Theme } from '../../src/types/general';

/** Contents of every <style> in a rendered card. */
export const cardStyles = (svg: string): string[] => (
  [...svg.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css)
);

const track = { image: 'data:image/png;base64,AAAA', artist: 'a', name: 'n', href: '#' };

/**
 * Every public card, rendered with data that reaches most of its parts (a
 * game on the board, every skill icon; default music bars). A new card
 * belongs here, as the whole-card tests read this list, and its api/ handler
 * in tests/render-error.test.ts.
 */
export const renderAllCards = (theme: Theme): Record<string, string> => ({
  chess: renderToString(LastGame({
    data: {
      game: {
        board: parseFen('8/8/8/8/8/8/8/K6k'), opponent: 'x', opponentRating: 1,
        result: 'won', outcome: 'win', timeControl: '10+0', ago: 'today',
      },
      rapid: 1,
      puzzles: 1,
    },
    theme,
  })),
  nowPlaying: renderToString(Player({
    audioFeatures: null, duration: 1, isPlaying: true, progress: 0, track, theme,
  })),
  topPlayed: renderToString(TopPlayed({ trackLists: [[track]], theme })),
  skills: renderToString(Skills({ skills: Object.values(SKILL_SETS).flat(), theme })),
});
