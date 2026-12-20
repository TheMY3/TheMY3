import { VercelRequest, VercelResponse } from '@vercel/node';

import handler from '../../src/handlers/general/skills';

const call = async (query: Record<string, string>) => {
  const setHeader = jest.fn();
  const send = jest.fn();
  const status = jest.fn(() => ({ send }));
  const res = { setHeader, send, status } as unknown as VercelResponse;
  await handler({ query } as unknown as VercelRequest, res);
  return { setHeader, send, status };
};

test('renders the requested set, cached for a day', async () => {
  const { setHeader, send } = await call({ set: 'languages' });
  expect(setHeader).toHaveBeenCalledWith('Content-Type', 'image/svg+xml');
  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  expect(send.mock.calls[0][0]).toContain('<svg');
});

test('dark theme', async () => {
  const { send } = await call({ set: 'past', theme: 'dark' });
  expect(send.mock.calls[0][0]).toContain('#161b22');
});

test('unknown or missing set is a 404', async () => {
  for (const query of [{ set: 'nope' }, {}, { set: 'toString' }]) {
    const { status, setHeader } = await call(query);
    expect(status).toHaveBeenCalledWith(404);
    expect(setHeader).not.toHaveBeenCalledWith('Content-Type', 'image/svg+xml');
  }
});
