// The colors of the website: rose-pine, as the lessons have it in Kolahal. A few are a little deeper (light) or lighter (dark)
// than there, because the website has small texts in them: each is at 4.5:1 or more on a card, on a tile and on the page.
export const THEMES = {
  light: { page: '#faf4ed', card: '#fffaf3', text: '#575279', muted: '#6a6685', accent: '#a5536b', 'on-accent': '#fffaf3', tile: '#5752790f', line: '#dfdad9', good: '#4c6e54', warn: '#8a5408', bad: '#b4375c', info: '#30687f', link: '#7a5f9a' },
  dark: { page: '#191724', card: '#26233a', text: '#e0def4', muted: '#a5a1bd', accent: '#ebbcba', 'on-accent': '#191724', tile: '#ffffff14', line: '#403d52', good: '#9ccfa0', warn: '#f6c177', bad: '#f084a2', info: '#9ccfd8', link: '#c4a7e7' },
};
/** Each subject's color: a name of the theme's. */
export const TONES = { first: 'accent', primary: 'link', math: 'info', statistics: 'info', earth: 'good', things: 'accent', economy: 'warn', physics: 'warn', chemistry: 'bad', biology: 'good', programming: 'accent', computers: 'link', 'learning-machines': 'good', 'engineering-math': 'info', 'engineering-physics': 'link', engineering: 'warn' };

const block = (name) => `color-scheme:${name};${Object.entries(THEMES[name]).map(([k, v]) => `--${k}:${v}`).join(';')}`;
/** Light or dark by the system, or by the person: data-theme on <html>. */
export const css = () => `:root{${block('light')}}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${block('dark')}}}
:root[data-theme=dark]{${block('dark')}}
${Object.entries(TONES).map(([s, c]) => `.of-${s}{--tone:var(--${c})}`).join('\n')}\n`;
