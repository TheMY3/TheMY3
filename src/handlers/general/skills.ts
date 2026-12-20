// Packages
import {
  VercelRequest,
  VercelResponse,
} from '@vercel/node';

// Local Imports
import { getTheme, sendImage } from '../../services/general';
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

  return sendImage(res, Skills({ skills: SKILL_SETS[set], theme: getTheme(req) }), SKILLS_CACHE_CONTROL);
}
