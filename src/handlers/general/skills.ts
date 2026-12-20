// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';
import { renderToString } from 'react-dom/server';

// Local Imports
import { convertToImageResponse, getTheme } from '../../services/general';
import { SKILL_SETS, SKILLS_CACHE_CONTROL } from '../../config';
import { Skills } from '../../components/skills/Skills';

/**
 * Returns one row of skill icons: /api/skills?set=<name>[&theme=dark].
 *
 * @param {VercelRequest} req Request for image.
 * @param {VercelResponse} res Response to request.
 */
export default async function (req: VercelRequest, res: VercelResponse) {
  const set = req.query.set;

  if (typeof set !== 'string' || !Object.prototype.hasOwnProperty.call(SKILL_SETS, set)) {
    return res.status(404).send(`Unknown skill set. Use one of: ${Object.keys(SKILL_SETS).join(', ')}`);
  }

  convertToImageResponse(res, SKILLS_CACHE_CONTROL);

  const text: string = renderToString(
    Skills({ skills: SKILL_SETS[set], theme: getTheme(req) }),
  );

  return res.send(text);
}
