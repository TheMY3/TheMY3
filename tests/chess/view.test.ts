import {
  orientBoard,
  parseFen,
  toCardData,
} from '../../src/services/chess';
import { IChessGame } from '../../src/types/chess';

const NOW = 1797709140 * 1000;

const lastGame: IChessGame = {
  end_time: 1797709140,
  time_control: '600+5',
  fen: '1Q6/2Q5/8/1k6/4B3/8/1PPK2P1/8 b - - 2 52',
  white: { username: 'TheMY3', rating: 462, result: 'win' },
  black: { username: 'RegalPawnbreak', rating: 449, result: 'resigned' },
};

const olderGame: IChessGame = {
  end_time: 1797700000,
  time_control: '180',
  fen: 'k7/8/8/8/8/8/8/7K w - - 0 1',
  white: { username: 'someone', rating: 500, result: 'win' },
  black: { username: 'themy3', rating: 455, result: 'timeout' },
};

test('builds the card from my last game, matching my name case-insensitively', () => {
  const { game } = toCardData([lastGame], {}, 'themy3', NOW);

  expect(game).toEqual({
    board: parseFen(lastGame.fen),
    opponent: 'RegalPawnbreak',
    opponentRating: 449,
    result: 'won · opponent resigned',
    outcome: 'win',
    timeControl: '10+5',
    ago: 'today',
  });
});

test('picks the game with the latest end time, not the last in the list', () => {
  const { game } = toCardData([lastGame, olderGame], {}, 'themy3', NOW);
  expect(game.opponent).toBe('RegalPawnbreak');
});

test('flips the board and reads my result when I played black', () => {
  const { game } = toCardData([olderGame], {}, 'themy3', NOW);

  expect(game.board).toEqual(orientBoard(parseFen(olderGame.fen), 'black'));
  expect(game.opponent).toBe('someone');
  expect(game.result).toBe('lost on time');
  expect(game.outcome).toBe('loss');
  expect(game.timeControl).toBe('3+0');
});

test('marks draws as draws', () => {
  const draw: IChessGame = {
    ...lastGame,
    white: { ...lastGame.white, result: 'stalemate' },
    black: { ...lastGame.black, result: 'stalemate' },
  };
  expect(toCardData([draw], {}, 'themy3', NOW).game.outcome).toBe('draw');
});

test('no games gives an empty card', () => {
  expect(toCardData([], {}, 'themy3', NOW).game).toBeNull();
});

test('pills come from stats and are left out when missing', () => {
  expect(toCardData([], {}, 'themy3', NOW)).toEqual({ game: null, rapid: undefined, puzzles: undefined });

  const stats = {
    chess_rapid: { last: { rating: 462 } },
    tactics: { highest: { rating: 1441 } },
  };
  const data = toCardData([], stats, 'themy3', NOW);
  expect(data.rapid).toBe(462);
  expect(data.puzzles).toBe(1441);
});

test('throws when my username is on neither side instead of guessing', () => {
  expect(() => toCardData([lastGame], {}, 'someone-else', NOW)).toThrow(/someone-else/);
});
