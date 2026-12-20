// Packages
import React from 'react';

// Local Imports
import {
  TEXT_COLORS,
  TEXT_FONT_FAMILIES,
  TEXT_SIZES,
  TEXT_WEIGHTS,
} from './config';

interface ITextParameters extends Omit<React.HTMLAttributes<HTMLParagraphElement>, "color"> {
  children?: React.ReactNode;
  color?: string;
  fontFamily?: string;
  size?: string;
  weight?: string;
}

/**
 * Simple text line with styles as props.
 *
 * @param {string} color Key for text color option.
 * @param {string} fontFamily Key for text font family option.
 * @param {string} size Key for text size option.
 * @param {string} weight Key for text weight option.
 * @returns {React.JSX.Element} Rendered component.
 */
const Text = ({
  children = '',
  color = 'default',
  fontFamily = 'default',
  size = 'default',
  weight = 'default',
  ...props
}: ITextParameters): React.JSX.Element => {
  return (
    <p
      style={{
        color: TEXT_COLORS[color],
        fontFamily: TEXT_FONT_FAMILIES[fontFamily],
        fontSize: `${TEXT_SIZES[size]}px`,
        fontWeight: TEXT_WEIGHTS[weight],
        lineHeight: 1.5,
      }}
      { ...props }>
      { children }
    </p>
  );
};

export default Text;
