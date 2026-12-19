export interface ISVGPath {
  clipRule: string;
  d: string;
  fill: string;
  fillRule: string;
  styles: string;
  transform?: string;
  type: string;
}

/**
 * Colour theme a card is drawn for (GitHub light or dark).
 */
export type Theme = 'light' | 'dark';
