// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';

// Local Imports
import chessLastGameHandler from '../src/handlers/chess/last-game';
import { ERROR_MESSAGE_500 } from '../src/config';

/**
 * Returns an image of my last chess.com game, with an invite to play.
 *
 * @param {VercelRequest} req Request for image.
 * @param {VercelResponse} res Response to request.
 */
export default async function (req: VercelRequest, res: VercelResponse) {
  try {
    return await chessLastGameHandler(req, res);
  } catch (error) {
    console.error(error);
    return res.status(500).send(ERROR_MESSAGE_500);
  }
}
