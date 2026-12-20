// Packages
import React from 'react';

// Local Imports
import {
  PATHS,
  SKILL_TILE_SIZE,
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
 * Skill icons as one image, up to SKILLS_PER_ROW per line, centred. Every row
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
      width={`${SKILLS_PER_ROW * SKILL_TILE_SIZE}`}
      height={`${rows * SKILL_TILE_SIZE}`}
      theme={theme}>
      <div id="icon-wrapper">
        {skills.map((skillName) => (
            <div key={skillName}>
              {React.createElement(PATHS[skillName])}
            </div>
        ))}
      </div>

      <style>
        { SKILLS_CSS }
      </style>
    </ConvertSVG>
  );
};
