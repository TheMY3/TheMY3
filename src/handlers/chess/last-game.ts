// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';

// Local Imports
import { getChessCardData } from '../../services/chess';
import {
  getTheme,
  sendImage,
} from '../../services/general';
import {
  CHESS_CACHE_CONTROL,
  CHESS_CHALLENGE_URL,
  CHESS_COM_USERNAME,
} from '../../config';
import { LastGame } from '../../components/chess/LastGame';

/**
 * Returns an image of my last chess.com game. With ?open, sends the visitor
 * to a new game against me.
 *
 * @param {VercelRequest} req Request for image.
 * @param {VercelResponse} res Response to request.
 */
export default async function (req: VercelRequest, res: VercelResponse) {
  if (req.query?.open !== undefined) {
    res.writeHead(302, { Location: CHESS_CHALLENGE_URL });
    return res.end();
  }

  const data = await getChessCardData(CHESS_COM_USERNAME);

  return sendImage(res, LastGame({ data, theme: getTheme(req) }), CHESS_CACHE_CONTROL);
}
