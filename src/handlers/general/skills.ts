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
 * Returns one set of skill icons as an image: /api/skills?set=<name>[&theme=dark].
 * An unknown or missing set is a 404 listing the valid names.
 *
 * @param {VercelRequest} req Request for image.
 * @param {VercelResponse} res Response to request.
 */
export default async function (req: VercelRequest, res: VercelResponse) {
  const set = req.query.set;

  if (typeof set !== 'string' || !Object.prototype.hasOwnProperty.call(SKILL_SETS, set)) {
    return res.status(404).send(`Unknown skill set. Use one of: ${Object.keys(SKILL_SETS).join(', ')}`);
  }

  // Render before setting image headers: if it throws, the wrapper's 500 must
  // not go out as an SVG cached for a day.
  const text: string = renderToString(
    Skills({ skills: SKILL_SETS[set], theme: getTheme(req) }),
  );

  convertToImageResponse(res, SKILLS_CACHE_CONTROL);
  return res.send(text);
}
