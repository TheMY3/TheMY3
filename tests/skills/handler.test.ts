import { VercelRequest, VercelResponse } from '@vercel/node';

import handler from '../../src/handlers/general/skills';
import { IMAGE_RESPONSE_HEADERS, SKILL_SETS, SKILLS_CACHE_CONTROL } from '../../src/config';
import { THEMES } from '../../src/components/general/config';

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
  expect(setHeader).toHaveBeenCalledWith(...IMAGE_RESPONSE_HEADERS);
  expect(setHeader).toHaveBeenCalledWith('Cache-Control', SKILLS_CACHE_CONTROL);
  expect(send.mock.calls[0][0]).toContain('<svg');
});

test('dark theme', async () => {
  const { send } = await call({ set: 'past', theme: 'dark' });
  expect(send.mock.calls[0][0]).toContain(THEMES.dark['--tile-bg']);
});

test('unknown or missing set is a 404', async () => {
  for (const query of [{ set: 'nope' }, {}, { set: 'toString' }]) {
    const { status, setHeader } = await call(query);
    expect(status).toHaveBeenCalledWith(404);
    expect(setHeader).not.toHaveBeenCalledWith(...IMAGE_RESPONSE_HEADERS);
  }
});

test('a list of sets is a 404 too, and a 404 names the valid sets', async () => {
  const { status, send } = await call({ set: ['languages', 'data'] } as unknown as Record<string, string>);
  expect(status).toHaveBeenCalledWith(404);
  expect(send.mock.calls[0][0]).toContain(Object.keys(SKILL_SETS).join(', '));
});
