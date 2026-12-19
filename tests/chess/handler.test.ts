import { VercelRequest, VercelResponse } from '@vercel/node';

import handler from '../../src/handlers/chess/last-game';

test('?open redirects to a new game against me without fetching anything', async () => {
  const writeHead = jest.fn();
  const end = jest.fn();
  const res = { writeHead, end } as unknown as VercelResponse;

  await handler({ url: '/api/chess?open', query: { open: '' } } as unknown as VercelRequest, res);

  expect(writeHead).toHaveBeenCalledWith(302, {
    Location: 'https://www.chess.com/play/online/new?opponent=themy3',
  });
  expect(end).toHaveBeenCalled();
});

test('?open still redirects when a theme is given', async () => {
  const writeHead = jest.fn();
  const res = { writeHead, end: jest.fn() } as unknown as VercelResponse;

  await handler({ url: '/api/chess?open&theme=dark', query: { open: '', theme: 'dark' } } as unknown as VercelRequest, res);

  expect(writeHead).toHaveBeenCalledWith(302, {
    Location: 'https://www.chess.com/play/online/new?opponent=themy3',
  });
});
