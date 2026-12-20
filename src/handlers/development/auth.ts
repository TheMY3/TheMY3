// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';

// Local Imports
import {
  CALLBACK_URL,
  ERROR_MESSAGE_405,
  NODE_ENV,
  SPOTIFY_AUTHORIZATION,
  SPOTIFY_AUTHORIZATION_URL,
  STATE,
} from '../../config';
import { Auth } from '../../components/general/Auth';
import { sendImage } from '../../services/general';

/**
 * Trades a Spotify login code for a refresh token and shows it, for the
 * author during development only.
 *
 * @param {VercelRequest} req Request for login URL.
 * @param {VercelResponse} res Response to request.
 */
export default async function (req: VercelRequest, res: VercelResponse) {
  // Block when not in development environment.
  if (NODE_ENV !== 'development') {
    return res.status(405).send(ERROR_MESSAGE_405);
  }

  const {
    code,
    state,
  } = req.query;

  if (code && state && state === STATE) {
    // A URLSearchParams body is sent form-encoded, Content-Type included.
    const response = await fetch(SPOTIFY_AUTHORIZATION_URL, {
      method: 'POST',
      headers: { Authorization: SPOTIFY_AUTHORIZATION },
      body: new URLSearchParams({
        code: String(code),
        redirect_uri: CALLBACK_URL,
        grant_type: 'authorization_code',
      }),
    });

    if (!response.ok) {
      throw new Error(`Spotify code exchange failed (${response.status}): ${await response.text()}`);
    }

    const {
      refresh_token: refreshToken,
    } = await response.json() as Record<string, string>;

    return sendImage(res, Auth({ refreshToken }));
  }

  throw new Error('Invalid request: State did not match or code not provided.');
}
