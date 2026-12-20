import { getChessCardData } from '../../src/services/chess';

const game = {
  end_time: 1797709140,
  time_control: '600+5',
  fen: '1Q6/2Q5/8/1k6/4B3/8/1PPK2P1/8 b - - 2 52',
  white: { username: 'TheMY3', rating: 462, result: 'win' },
  black: { username: 'RegalPawnbreak', rating: 449, result: 'resigned' },
};

const STATS = { chess_rapid: { last: { rating: 462 } }, tactics: { highest: { rating: 1441 } } };
const ARCHIVES = 'https://api.chess.com/pub/player/themy3/games/archives';
const STATS_URL = 'https://api.chess.com/pub/player/themy3/stats';
const OLD = 'https://api.chess.com/pub/player/themy3/games/2021/11';
const NEW = 'https://api.chess.com/pub/player/themy3/games/2026/12';

const json = (body: unknown, status = 200) => async () => Response.json(body, { status });

const fetchMock = jest.spyOn(global, 'fetch');
const requested = () => fetchMock.mock.calls.map(([url]) => url);

const respond = (routes: Record<string, () => Promise<Response>>) => {
  fetchMock.mockImplementation((url) => routes[url as string]());
};

beforeEach(() => fetchMock.mockReset());
afterAll(() => fetchMock.mockRestore());

test('reads the newest archive month, with a lowercased username', async () => {
  respond({
    [ARCHIVES]: json({ archives: [OLD, NEW] }),
    [STATS_URL]: json(STATS),
    [NEW]: json({ games: [game] }),
  });

  const data = await getChessCardData('TheMY3');

  expect(requested()).toContain(NEW);
  expect(requested()).not.toContain(OLD);
  expect(data.game.opponent).toBe('RegalPawnbreak');
  expect(data.rapid).toBe(462);
});

test('identifies itself to chess.com and gives up after a timeout', async () => {
  respond({
    [ARCHIVES]: json({ archives: [] }),
    [STATS_URL]: json(STATS),
  });

  await getChessCardData('themy3');

  for (const [, init] of fetchMock.mock.calls) {
    expect(init.headers).toEqual({ 'User-Agent': 'themy3-readme-widget' });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  }
});

test('no archives: empty card and no request for games', async () => {
  respond({
    [ARCHIVES]: json({ archives: [] }),
    [STATS_URL]: json(STATS),
  });

  const data = await getChessCardData('themy3');

  expect(data.game).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('a failed stats request drops the pills but keeps the game', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  respond({
    [ARCHIVES]: json({ archives: [NEW] }),
    [STATS_URL]: async () => { throw new Error('timeout'); },
    [NEW]: json({ games: [game] }),
  });

  const data = await getChessCardData('themy3');

  expect(data.game.opponent).toBe('RegalPawnbreak');
  expect(data.rapid).toBeUndefined();
  expect(error).toHaveBeenCalled();
  error.mockRestore();
});

test('an error status on stats drops the pills too, instead of reading the error body as stats', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  respond({
    [ARCHIVES]: json({ archives: [NEW] }),
    [STATS_URL]: json({ code: 0, message: 'boom', chess_rapid: { last: { rating: 1 } } }, 500),
    [NEW]: json({ games: [game] }),
  });

  const data = await getChessCardData('themy3');

  expect(data.rapid).toBeUndefined();
  expect(error).toHaveBeenCalled();
  error.mockRestore();
});

test('an error status on the archive list fails the card, naming the status', async () => {
  respond({
    [ARCHIVES]: json({ message: 'not found' }, 404),
    [STATS_URL]: json(STATS),
  });

  await expect(getChessCardData('themy3')).rejects.toThrow(/404/);
});
