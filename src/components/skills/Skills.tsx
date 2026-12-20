// Packages
import React from 'react';

// Local Imports
import {
  PATHS,
  SKILL_TILE_SIZE,
  SKILLS_CSS,
  SKILLS_DARK_CSS,
  SKILLS_PER_ROW,
} from './config';
import ConvertSVG from '../general/ConvertSVG';
import { LIGHT_TILE_SKILLS } from '../../config';

// Types
import { Theme } from '../../types/general';

export interface ISkillsParameters {
  skills: string[];
  theme?: Theme;
}

/**
 * Row of skill icons, sized to fit them so the README can centre it.
 *
 * @param {string[]} skills List of skills to display.
 * @param {Theme} theme Palette, light by default.
 * @returns {React.FC} Functional React component.
 */
export const Skills: React.FC<ISkillsParameters> = ({ skills, theme = 'light' }: ISkillsParameters) => {
  const columns = Math.min(skills.length, SKILLS_PER_ROW);
  const rows = Math.ceil(skills.length / SKILLS_PER_ROW);

  return (
    <ConvertSVG
      width={`${columns * SKILL_TILE_SIZE}`}
      height={`${rows * SKILL_TILE_SIZE}`}
      theme={theme}>
      <div id="icon-wrapper">
        {skills.map((skillName) => (
            <div
              key={skillName}
              className={LIGHT_TILE_SKILLS.includes(skillName) ? 'light-tile' : undefined}>
              {React.createElement(PATHS[skillName])}
            </div>
        ))}
      </div>

      <style>
        { theme === 'dark' ? SKILLS_CSS + SKILLS_DARK_CSS : SKILLS_CSS }
      </style>
    </ConvertSVG>
  );
};
