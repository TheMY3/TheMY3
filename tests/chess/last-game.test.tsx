import { renderToString } from 'react-dom/server';

import { LastGame } from '../../src/components/chess/LastGame';
import { PIECE_IMAGES } from '../../src/components/chess/pieces';
import { parseFen } from '../../src/services/chess';
import { IChessCardData } from '../../src/types/chess';

const data: IChessCardData = {
  game: {
    board: parseFen('1Q6/2Q5/8/1k6/4B3/8/1PPK2P1/8'),
    opponent: 'RegalPawnbreak',
    opponentRating: 449,
    result: 'won · opponent resigned',
    outcome: 'win',
    timeControl: '10+5',
    ago: 'today',
  },
  rapid: 462,
  puzzles: 1441,
};

test('renders the last game with pills and the invite', () => {
  const html = renderToString(LastGame({ data }));

  expect(html).toContain('last game i played');
  expect(html).toContain('vs RegalPawnbreak');
  expect(html).toContain('(449)');
  expect(html).toContain('won · opponent resigned');
  expect(html).toContain('10+5 · today');
  expect(html).toContain('rapid 462');
  expect(html).toContain('puzzles 1441');
  expect(html).toContain('challenge me');
  // 8 pieces on the board, drawn by class
  expect(html.match(/piece-[wb][KQRBNP]/g).length).toBeGreaterThanOrEqual(8);
});

test('sends each used piece image once, and only the used ones', () => {
  const html = renderToString(LastGame({ data }));

  // wQ is on the board twice, its image is in the output once
  expect(html.split(PIECE_IMAGES.wQ).length - 1).toBe(1);
  // no black queen on the board
  expect(html).not.toContain(PIECE_IMAGES.bQ);
});

test('loads nothing from outside the SVG', () => {
  const html = renderToString(LastGame({ data }));
  expect(html).not.toMatch(/src="http/);
  expect(html).not.toMatch(/url\(["']?http/);
});

test('no games: empty board, no pills, invite kept', () => {
  const html = renderToString(LastGame({ data: { game: null } }));

  expect(html).toContain('no games yet');
  expect(html).toContain('challenge me');
  expect(html).not.toContain('rapid');
  expect(html).not.toContain('data:image/svg+xml');
});

test('dark theme draws the dark palette, default stays light', () => {
  expect(renderToString(LastGame({ data, theme: 'dark' }))).toContain('#161b22');
  expect(renderToString(LastGame({ data }))).not.toContain('#161b22');
});
