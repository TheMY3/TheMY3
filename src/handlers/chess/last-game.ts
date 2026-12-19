// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';
import {
  decode,
  ParsedUrlQuery,
} from 'querystring';
import { renderToString } from 'react-dom/server';

// Local Imports
import { getChessCardData } from '../../services/chess';
import { convertToImageResponse } from '../../services/general';
import {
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
  const params: ParsedUrlQuery = decode((req.url ?? '').split('?')[1] ?? '');

  if (typeof params.open !== 'undefined') {
    res.writeHead(302, { Location: CHESS_CHALLENGE_URL });
    return res.end();
  }

  const data = await getChessCardData(CHESS_COM_USERNAME);

  convertToImageResponse(res);
  return res.send(renderToString(LastGame({ data })));
}
