import { VercelRequest, VercelResponse } from '@vercel/node';

jest.mock('../../src/services/chess', () => ({
  getChessCardData: jest.fn(async () => ({ game: null, rapid: 462 })),
}));

import handler from '../../src/handlers/chess/last-game';

test('renders the card as an SVG with the 30-minute cache header', async () => {
  const setHeader = jest.fn();
  const send = jest.fn();
  const res = { setHeader, send } as unknown as VercelResponse;

  await handler({ url: '/api/chess', query: {} } as unknown as VercelRequest, res);

  expect(setHeader).toHaveBeenCalledWith('Content-Type', 'image/svg+xml');
  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
  expect(send.mock.calls[0][0]).toMatch(/^<svg/);
});

test('?theme=dark renders the dark card', async () => {
  const send = jest.fn();
  const res = { setHeader: jest.fn(), send } as unknown as VercelResponse;

  await handler({ url: '/api/chess?theme=dark', query: { theme: 'dark' } } as unknown as VercelRequest, res);

  expect(send.mock.calls[0][0]).toContain('#161b22');
});
