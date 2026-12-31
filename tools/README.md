# Tools

Node 22 or later, no packages. `tools/run.sh <tool> …` runs one with a limit on its memory, one browser at a time.

| | |
|---|---|
| `node tools/site.mjs` | makes the website in `out/`. `--url https://…/` for the canonical addresses and the sitemap. A lesson that isn't finished is left out and named |
| `node tools/serve.mjs` | shows `out/` at http://localhost:8080/learn/ |
| `node --test tools/*.test.mjs` | the rules of the review, and every page of the website |
| `tools/run.sh try-site.mjs` | goes through the website in a browser. `--out <folder>` makes pictures of the pages |
| `tools/run.sh pictures.mjs` | makes `site/pictures/`, a small picture for each chapter that has none. `--all` makes them again, `--sheet <file>` shows them |
| `tools/run.sh look.mjs <chapter>` | goes through lessons, see `docs/lessons.md` |
| `node tools/check.mjs` | what is wrong with the data of the lessons |
| `node tools/icons.mjs` | the PNG icons, after `site/icon.svg` changed |
| `data.mjs`, `chrome.mjs` | what the others use |

## What is in out/

- `data/lessons.json`: a list of all lessons, `{ key, id, title, about, minutes, solid, subject, chapter, questions, data, picture }`.
- `data/<subject>/<chapter>/<lesson>.json`: a lesson as it is in `courses/`, with `next` (the title of the next one), `solid`, and `files`: the
  scripts it needs, the kit first, then `solid.js` when it needs it, then its drawing. Paths are from the top of the site.
- `data/files.json`: `{ css, kit, solid }`, the names of these files now. `css` has the colors, `lessons/kit.css` and `site/site.css`.
- `app/`: the scripts and the style, with a hash in each name.
- `film/`: `site/film/` as it is, and `lessons/kit.css` as `kit.css`.
