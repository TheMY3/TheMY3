const get = jest.fn();

jest.mock('axios', () => ({
  __esModule: true,
  default: { create: () => ({ get }) },
}));

import { getChessCardData } from '../../src/services/chess';

const game = {
  end_time: 1797709140,
  time_control: '600+5',
  fen: '1Q6/2Q5/8/1k6/4B3/8/1PPK2P1/8 b - - 2 52',
  white: { username: 'TheMY3', rating: 462, result: 'win' },
  black: { username: 'RegalPawnbreak', rating: 449, result: 'resigned' },
};

const STATS = { chess_rapid: { last: { rating: 462 } }, tactics: { highest: { rating: 1441 } } };
const OLD = 'https://api.chess.com/pub/player/themy3/games/2021/11';
const NEW = 'https://api.chess.com/pub/player/themy3/games/2026/12';

const respond = (routes: Record<string, () => Promise<unknown>>) => {
  get.mockImplementation((url: string) => routes[url]());
};

beforeEach(() => get.mockReset());

test('reads the newest archive month, with a lowercased username', async () => {
  respond({
    'https://api.chess.com/pub/player/themy3/games/archives': async () => ({ data: { archives: [OLD, NEW] } }),
    'https://api.chess.com/pub/player/themy3/stats': async () => ({ data: STATS }),
    [NEW]: async () => ({ data: { games: [game] } }),
  });

  const data = await getChessCardData('TheMY3');

  expect(get).toHaveBeenCalledWith(NEW);
  expect(get).not.toHaveBeenCalledWith(OLD);
  expect(data.game.opponent).toBe('RegalPawnbreak');
  expect(data.rapid).toBe(462);
});

test('no archives: empty card and no request for games', async () => {
  respond({
    'https://api.chess.com/pub/player/themy3/games/archives': async () => ({ data: { archives: [] } }),
    'https://api.chess.com/pub/player/themy3/stats': async () => ({ data: STATS }),
  });

  const data = await getChessCardData('themy3');

  expect(data.game).toBeNull();
  expect(get).toHaveBeenCalledTimes(2);
});

test('a failed stats request drops the pills but keeps the game', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  respond({
    'https://api.chess.com/pub/player/themy3/games/archives': async () => ({ data: { archives: [NEW] } }),
    'https://api.chess.com/pub/player/themy3/stats': async () => { throw new Error('timeout'); },
    [NEW]: async () => ({ data: { games: [game] } }),
  });

  const data = await getChessCardData('themy3');

  expect(data.game.opponent).toBe('RegalPawnbreak');
  expect(data.rapid).toBeUndefined();
  expect(error).toHaveBeenCalled();
  error.mockRestore();
});
