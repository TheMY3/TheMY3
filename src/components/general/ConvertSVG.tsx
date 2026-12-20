// Packages
import React from 'react';

// Local Imports
import {
  CONVERT_SVG_CSS,
  themeVariables,
} from './config';

// Types
import { Theme } from '../../types/general';

interface IConvertSVGParameters {
  children: React.ReactNode;
  height: string;
  theme?: Theme;
  width: string;
}

/**
 * Most important component here. Allows us to send components as images back to Github.
 * Everything we make will be inside.
 *
 * @param {string} width Width of the component.
 * @param {string} height Height of the component.
 * @param {Theme} theme Palette to declare, light by default. The inner HTML
 *   wrapper gets class `theme-<theme>` for the few rules one theme needs
 *   (`.theme-dark .x { ... }`).
 * @returns {React.FC} Functional React component.
 */
const ConvertSVG: React.StatelessComponent<{
  height: string,
  theme?: Theme,
  width: string,
}> = ({
  children,
  height,
  theme = 'light',
  width,
}: IConvertSVGParameters) => (
  <svg
    height={height}
    width={width}
    viewBox={`0 0 ${width} ${height}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <foreignObject
      width={width}
      height={height}>
      <div {...{ xmlns: "http://www.w3.org/1999/xhtml" }} className={`theme-${theme}`}>
        <style>
          { CONVERT_SVG_CSS + themeVariables(theme) }
        </style>
        { children }
      </div>
    </foreignObject>
  </svg>
);

export default ConvertSVG;
