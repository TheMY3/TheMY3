import { Theme } from '../src/types/general';
import { renderAllCards } from './helpers/cards';

// ConvertSVG tags its wrapper with the theme so a card can scope a rule to one
// theme (`.theme-dark .x`). A card's own class of the same name would restyle
// the whole card, as the chess board's `.light`/`.dark` squares once did.
test.each(['light', 'dark'] as Theme[])('no card styles the %s theme wrapper itself', (theme) => {
  Object.entries(renderAllCards(theme)).forEach(([card, html]) => {
    const rootClass = (html.match(/xmlns="http:\/\/www.w3.org\/1999\/xhtml" class="([^"]+)"/) ?? [])[1];
    expect([card, rootClass]).toEqual([card, `theme-${theme}`]);
    const css = (html.match(/<style>[\s\S]*?<\/style>/g) ?? []).join('');
    expect([card, new RegExp(`\\.${rootClass}\\s*[{,]`).test(css)]).toEqual([card, false]);
  });
});
