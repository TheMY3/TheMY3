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
 * Opacity, transform, position, blend modes and anything else that gives an
 * element its own layer are off limits in the HTML inside: WebKit (every
 * iPhone browser) draws such elements at full size, out of place, instead of
 * scaling them with the image. tests/webkit-layers.test.tsx has the list.
 *
 * @param {string} width Width of the component.
 * @param {string} height Height of the component.
 * @param {Theme} theme Palette to declare, light by default. The inner HTML
 *   wrapper gets class `theme-<theme>` for the few rules one theme needs
 *   (`.theme-dark .x { ... }`).
 * @returns {React.JSX.Element} Rendered component.
 */
const ConvertSVG = ({
  children,
  height,
  theme = 'light',
  width,
}: IConvertSVGParameters): React.JSX.Element => (
  <svg
    height={height}
    width={width}
    viewBox={`0 0 ${width} ${height}`}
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
