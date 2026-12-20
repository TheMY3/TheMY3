import { VercelRequest, VercelResponse } from '@vercel/node';

jest.mock('../../src/components/skills/Skills', () => ({
  Skills: () => { throw new Error('broken icon'); },
}));

import api from '../../api/skills';
import { ERROR_MESSAGE_500 } from '../../src/config';

test('a failed render is a plain 500, not an image cached for a day', async () => {
  const setHeader = jest.fn();
  const send = jest.fn();
  const status = jest.fn(() => ({ send }));
  const res = { setHeader, send, status } as unknown as VercelResponse;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);

  await api({ query: { set: 'languages' } } as unknown as VercelRequest, res);

  expect(status).toHaveBeenCalledWith(500);
  expect(send).toHaveBeenCalledWith(ERROR_MESSAGE_500);
  expect(setHeader).not.toHaveBeenCalled();
});
