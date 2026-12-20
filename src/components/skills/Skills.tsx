// Packages
import React from 'react';

// Local Imports
import {
  PATHS,
  SKILL_LABELS,
  SKILL_TILE_HEIGHT,
  SKILL_TILE_WIDTH,
  SKILLS_CSS,
  SKILLS_PER_ROW,
} from './config';
import ConvertSVG from '../general/ConvertSVG';

// Types
import { Theme } from '../../types/general';

export interface ISkillsParameters {
  skills: string[];
  theme?: Theme;
}

/**
 * Captioned skill icons as one image, up to SKILLS_PER_ROW per line, centred. Every row
 * is the same width so a phone, which shrinks images to fit, scales all rows
 * alike.
 *
 * @param {string[]} skills List of skills to display.
 * @param {Theme} theme Palette, light by default.
 * @returns {React.FC} Functional React component.
 */
export const Skills: React.FC<ISkillsParameters> = ({ skills, theme = 'light' }: ISkillsParameters) => {
  const rows = Math.ceil(skills.length / SKILLS_PER_ROW);

  return (
    <ConvertSVG
      width={`${SKILLS_PER_ROW * SKILL_TILE_WIDTH}`}
      height={`${rows * SKILL_TILE_HEIGHT}`}
      theme={theme}>
      <div id="icon-wrapper">
        {skills.map((skillName) => (
            <div key={skillName}>
              {React.createElement(PATHS[skillName])}
              <span className="label">{SKILL_LABELS[skillName]}</span>
            </div>
        ))}
      </div>

      <style>
        { SKILLS_CSS }
      </style>
    </ConvertSVG>
  );
};
