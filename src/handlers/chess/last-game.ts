// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';
import { renderToString } from 'react-dom/server';

// Local Imports
import { getChessCardData } from '../../services/chess';
import {
  convertToImageResponse,
  getTheme,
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

  convertToImageResponse(res, CHESS_CACHE_CONTROL);
  return res.send(renderToString(LastGame({ data, theme: getTheme(req) })));
}
