// Types
import { Theme } from '../../../types/general';

/**
 * Style for ConvertSVG component.
 */
export const CONVERT_SVG_CSS = `
* {
  margin: 0;
  box-sizing: border-box;
}

#auth-wrapper {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 1rem;
}

#title {
  text-align: center;
}

#token {
  width: 400px;
  text-align: center;
  overflow-wrap: break-word;
  white-space: normal;
}
`;

/**
 * Style for Auth component.
 */
export const AUTH_CSS = `
* {
  margin: 0;
  box-sizing: border-box;
}
`;

/**
 * Text color options for Text component.
 */
 export const TEXT_COLORS: object = {
  default: 'var(--text, black)',
  'grey-lighter': '#999999',
  'gray-light': '#e1e4e8',
  gray: 'var(--text-muted, #586069)',
  'gray-dark': 'var(--text-strong, #24292e)',
  'standard': 'var(--text-title, rgba(115, 115, 115, .8))',
};

/**
 * Card palettes, declared as CSS variables by ConvertSVG. Light holds the
 * original colours; dark matches GitHub's dark theme (page #0d1117).
 */
export const THEMES: Record<Theme, Record<string, string>> = {
  light: {
    '--text': 'black',
    '--text-strong': '#24292e',
    '--text-muted': '#586069',
    '--text-faint': '#888',
    '--text-title': 'rgba(115, 115, 115, .8)',
    '--card-bg': 'rgba(255, 255, 255, .6)',
    '--card-border': 'rgba(125, 125, 125, .3)',
    '--track-border': 'rgba(0, 0, 0, .1)',
    '--pill-text': '#666',
    '--win': '#5d9948',
    '--loss': '#b33430',
    '--progress': '#24292e',
    '--progress-track': '#e1e4e8',
    '--cover-empty': '#FFF',
  },
  dark: {
    '--text': '#e6edf3',
    '--text-strong': '#e6edf3',
    '--text-muted': '#9198a1',
    '--text-faint': '#9198a1',
    '--text-title': '#9198a1',
    '--card-bg': '#161b22',
    '--card-border': '#30363d',
    '--track-border': '#30363d',
    '--pill-text': '#9198a1',
    '--win': '#57ab5a',
    '--loss': '#e5534b',
    '--progress': '#e6edf3',
    '--progress-track': '#30363d',
    '--cover-empty': '#21262d',
  },
};

/**
 * CSS declaring a theme's palette for the whole card.
 *
 * @param {Theme} theme Theme to declare.
 * @returns {string} CSS rule with the variables.
 */
export const themeVariables = (theme: Theme): string => `:root { ${
  Object.entries(THEMES[theme]).map(([name, value]) => `${name}:${value};`).join(' ')
} color: var(--text); }`;

/**
 * Text font families options for Text component.
 */
 export const TEXT_FONT_FAMILIES: object = {
  default: '-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji',
  mono: 'SFMono-Regular,Consolas,Liberation Mono,Menlo,monospace',
};

/**
 * Text size options for Text component.
 */
export const TEXT_SIZES: object = {
  default: 14,
  small: 12,
  title: 18,
};

/**
 * Text weight options for Text component.
 */
export const TEXT_WEIGHTS: object = {
  default: 400,
  bold: 600,
};