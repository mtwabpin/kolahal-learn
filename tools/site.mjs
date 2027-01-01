#!/usr/bin/env node
// Makes the website in out/: node tools/site.mjs. No packages.
//
//   --url https://…/kolahal-learn/   where it will be, for the canonical addresses, the sitemap and the page for a wrong
//                                    address. Without it these are left out, and everything else works the same
//   --out <folder>                   instead of out/
//   --strict                         exit status 1 when a lesson had to be left out
//
// The files of the program have a hash of what is in them in their names, and the data of a lesson is asked for with its hash
// (?v=…), so a page never gets a file of another version. tools/README.md says what is where.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { THEMES, css as colors } from '../site/colors.mjs';
import * as pages from '../site/pages.mjs';
import { bare, readable } from '../site/words.mjs';
import { index, wholeTexts } from './find.mjs';
import { ROOT, courses, lessons, paths, solid, unlinked, unread, writtenPaths } from './data.mjs';

const hash = (...texts) => createHash('sha256').update(texts.join('\0')).digest('hex').slice(0, 10);
const text = (path) => readFileSync(join(ROOT, path), 'utf8');

/** Makes the site in [out] and gives what it has: { version, pages, lessons, paths, left }. [written] are paths in place of those in paths/. */
export function build({ out = join(ROOT, 'out'), url = '', written = writtenPaths() } = {}) {
  rmSync(out, { recursive: true, force: true });
  const put = (path, content) => { mkdirSync(dirname(join(out, path)), { recursive: true }); writeFileSync(join(out, path), content); return path; };
  /** A file with its hash in its name. */
  const keep = (name, content) => put(`app/${name.replace(/(\.\w+)$/, `.${hash(content)}$1`)}`, content);

  // A lesson whose drawing isn't written yet, or with a formula that can't be read, is left out, and named.
  const left = [];
  let all = courses().map((course) => ({ ...course, chapters: course.chapters.map((chapter) => ({ ...chapter, lessons: chapter.lessons.filter((l) => {
    const wrong = existsSync(join(ROOT, 'lessons', `${l.move?.visual}.js`)) ? readable(l) : `no lessons/${l.move?.visual}.js yet`;
    if (wrong) left.push(`${course.id}/${chapter.id}/${l.id}: ${wrong}`);
    return !wrong;
  }) })).filter((c) => c.lessons.length) })).filter((c) => c.chapters.length);
  left.push(...unread);
  // A link to a lesson that was left out is only its words.
  if (left.length) { const there = new Set(lessons(all).map((l) => l.key)); all = JSON.parse(JSON.stringify(all), (_, v) => (typeof v === 'string' ? unlinked(v, (to) => !there.has(to)) : v)); }

  // The pictures there are, by lesson (tools/pictures.mjs), and one for each chapter.
  const pictures = Object.fromEntries(readdirSync(join(ROOT, 'site/pictures')).filter((f) => f.endsWith('.svg')).map((f) => [f.slice(0, -4), text(`site/pictures/${f}`)]));
  for (const course of all) {
    for (const chapter of course.chapters) chapter.picture = chapter.lessons.find((l) => pictures[l.id])?.id;
    const wanted = SHOWN.map((id) => course.chapters.find((c) => c.picture === id)?.picture).find(Boolean) ?? course.chapters.find((c) => c.picture)?.picture;
    course.picture = pictures[wanted];
  }

  // The paths, each with a picture of one of its chapters: one that no other card has.
  const ways = paths(all, written), shown = new Set(all.map((c) => c.picture));
  for (const p of ways) {
    const from = p.lessons.find((l) => l.chapter.picture && !shown.has(pictures[l.chapter.picture]));
    p.tone = (from ?? p.lessons[0]).course.id;
    if (from) shown.add(p.picture = pictures[from.chapter.picture]);
  }

  // The program.
  const kit = keep('kit.js', text('lessons/kit.js')), solidFile = keep('solid.js', text('lessons/solid.js')), youngFile = keep('young.js', text('lessons/young.js'));
  const css = keep('site.css', `${colors()}${text('lessons/kit.css')}\n${text('site/site.css')}`);
  const drawings = {}, drawing = (name) => (drawings[name] ??= keep(`${name}.js`, `(() => {\n${text(`lessons/${name}.js`)}\n})();\n`));

  // The data: a file for each lesson, one list of all, the words they explain, and what only the search page loads.
  const list = [], terms = [], data = {};
  for (const course of all) for (const chapter of course.chapters) {
    chapter.lessons.forEach((l, i) => {
      const key = `${course.id}/${chapter.id}/${l.id}`, is3d = solid(l);
      const files = [kit, ...(l.young ? [youngFile] : []), ...(is3d ? [solidFile] : []), drawing(l.move.visual)];
      const content = JSON.stringify({ ...l, next: chapter.lessons[i + 1] ? bare(chapter.lessons[i + 1].title) : undefined, solid: is3d, files });
      const path = put(`data/${key}.json`, content);
      data[key] = { url: `${path}?v=${hash(content)}`, files };
      list.push({ key, id: l.id, title: bare(l.title), plain: l.plain, about: bare(l.about), minutes: l.minutes, solid: is3d, subject: course.title, chapter: bare(chapter.title),
        questions: l.young ? 0 : l.questions.length + l.practice.length, data: data[key].url, picture: chapter.picture && `pictures/${chapter.picture}.svg?v=${hash(pictures[chapter.picture])}` });
      for (const [t, d] of l.name.terms ?? []) terms.push({ sign: /^(\[\w:)?\$/.test(t) || bare(t).length === 1, term: bare(t), meaning: bare(d), key, subject: course.title });
    });
    if (chapter.picture) put(`pictures/${chapter.picture}.svg`, pictures[chapter.picture]);
  }
  const place = new Map(list.map((l, i) => [l.key, i])), pathed = JSON.stringify(ways.map((p) => ({ id: p.id, title: p.title, about: p.about, lessons: p.lessons.map((l) => place.get(l.key)) })));
  const listed = JSON.stringify(list), every = lessons(all), named = JSON.stringify(index(every)), whole = JSON.stringify(wholeTexts(every));
  put('data/lessons.json', listed);
  put('data/paths.json', pathed);
  put('data/find.json', named);
  put('data/texts.json', whole);
  put('data/files.json', JSON.stringify({ css, kit, solid: solidFile, young: youngFile }));
  const search = keep('search.js', `(() => {\n${text('shared/find.js')}\n${text('site/search.js')}\nObject.assign(globalThis, { finder, titled });\n})();\n`);
  const js = keep('site.js', `${text('shared/progress.js')}\n${text('site/voice.js')}\n${text('site/site.js')}`
    .replace("get('LIST')", `get('data/lessons.json?v=${hash(listed)}')`)
    .replace("get('PATHS')", `get('data/paths.json?v=${hash(pathed)}')`).replace("get('NAMES')", `get('data/find.json?v=${hash(named)}')`).replace("get('TEXTS')", `get('data/texts.json?v=${hash(whole)}')`).replace("script('SEARCH')", `script('${search}')`));

  // Pages.
  const film = existsSync(join(ROOT, 'site/film'));
  const version = hash(css, js, search, kit, solidFile, youngFile, listed, pathed, text('site/pages.mjs'), text('site/words.mjs'), JSON.stringify(all), url);
  const policy = `default-src 'self'; script-src 'self' 'sha256-${createHash('sha256').update(pages.FIRST).digest('base64')}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; base-uri 'none'; form-action 'self'`;
  const site = { version, css, js, policy, url, themes: THEMES }, made = [];
  const page = (path, given) => {
    const up = given.up ?? '../'.repeat(path.split('/').length - 1);
    put(`${path}index.html`, pages.whole({ ...given, path, up }, site));
    made.push(path);
  };
  const key = TRY.find((k) => data[k]) ?? list.find((l) => !l.solid && !lessons(all).find((x) => x.key === l.key).lesson.young)?.key, first = key && { key, url: data[key].url, lesson: lessons(all).find((x) => x.key === key).lesson };
  page('', { kind: 'home', title: pages.NAME, about: `${pages.ABOUT}. Each has a drawing to move. Free, without an account.`, main: pages.home({ courses: all, pictures, first, paths: ways }) });
  const of = new Map(every.map((l) => [l.lesson.id, l])), onward = new Map();
  for (const l of every) for (const id of l.lesson.needs ?? []) onward.set(id, [...(onward.get(id) ?? []), l]);
  for (const course of all) {
    page(`${course.id}/`, { kind: 'subject', title: course.title, about: `${course.about}. Lessons of a few minutes, each with a drawing to move.`, main: pages.subject({ course, pictures }) });
    for (const chapter of course.chapters) {
      put(`${course.id}/${chapter.id}/index.html`, pages.lead(bare(chapter.title), bare(chapter.about), chapter.id));
      chapter.lessons.forEach((lesson, i) => {
        const key = `${course.id}/${chapter.id}/${lesson.id}`, next = chapter.lessons[i + 1];
        page(`${key}/`, { kind: 'lesson', title: [bare(lesson.title), lesson.plain].filter(Boolean).join(' · '), about: `${bare(lesson.about)}. ${bare(lesson.keep)}`, load: [data[key].url, ...data[key].files], data: { key, url: data[key].url, ...(next ? { next: `../${next.id}/` } : {}) }, main: pages.lesson({ course, chapter, lesson, key, film, address: `${url}${key}/`, before: (lesson.needs ?? []).map((id) => of.get(id)).filter(Boolean), from: nearest(onward.get(lesson.id) ?? [], chapter, course) }) });
      });
    }
  }
  if (ways.length) page('paths/', { kind: 'paths', title: 'Paths', about: 'Lessons from different chapters that belong together, in order.', main: pages.paths({ paths: ways }) });
  for (const p of ways) page(`paths/${p.id}/`, { kind: 'path', title: `${p.title} · Path`, about: `${p.about.replace(/\.$/, '')}. ${p.lessons.length} lessons in order.`, data: { path: p.id }, main: pages.path({ path: p }) });
  page('review/', { kind: 'review', title: 'Review', about: 'The questions of your lessons come back here, after a day and then after more and more days.', main: pages.review() });
  page('search/', { kind: 'search', title: 'Search', about: 'Find a lesson by its title, or by a word it explains.', main: pages.search() });
  page('words/', { kind: 'words', title: 'All words', about: 'Every word that the lessons explain, by letter, with its meaning and its lesson.', main: pages.allWords({ terms }) });
  page('you/', { kind: 'you', title: 'You', about: 'Questions on or off, learners on this device, the theme, and your progress as a file.', main: pages.you() });
  page('about/', { kind: 'about', title: 'About', about: 'How the lessons and the review work, what is kept in your browser, sources and license.', main: pages.about({ courses: all }) });
  const top = url ? new URL(url).pathname : './';
  put('404.html', pages.whole({ kind: 'lost', title: "This page isn't here", about: 'There is no page at this address.', up: url ? top : '', path: '', main: pages.lost({ top }) }, site));
  if (url) put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${made.map((p) => `<url><loc>${url}${p}</loc></url>`).join('\n')}\n</urlset>\n`);

  // What makes it an app.
  put('icon.svg', text('site/icon.svg'));
  cpSync(join(ROOT, 'site/icons'), join(out, 'icons'), { recursive: true });
  put('manifest.webmanifest', JSON.stringify({ name: pages.NAME, short_name: 'Learn', description: 'Short lessons with drawings that you move', id: './', start_url: './', scope: './', display: 'standalone', background_color: THEMES.dark.page, theme_color: THEMES.dark.page,
    icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }, ...[192, 512].flatMap((s) => ['any', 'maskable'].map((purpose) => ({ src: `icons/${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose })))] }));
  const shell = ['', 'review/', 'search/', 'you/', 'about/', css, js, kit, `data/lessons.json?v=${hash(listed)}`, ...(ways.length ? ['paths/'] : []), `data/paths.json?v=${hash(pathed)}`, 'icon.svg', 'icons/180.png', 'icons/192.png', 'manifest.webmanifest', ...(first ? [first.url, ...data[first.key].files.slice(1)] : [])];
  put('sw.js', text('site/sw.js').replace("'VERSION'", `'${version}'`).replace("['FILES']", JSON.stringify(shell)));
  put('.nojekyll', '');
  // A page of its own, for making videos: its files as they are.
  if (film) {
    cpSync(join(ROOT, 'site/film'), join(out, 'film'), { recursive: true });
    put('film/kit.css', text('lessons/kit.css'));
  }
  return { version, pages: made, lessons: list, paths: ways, left, files: { css, js, kit, solid: solidFile, young: youngFile } };
}

/** Of the lessons that build on one, those that are shown: 4 at most, first the ones of its chapter, then of its subject. */
const nearest = (list, chapter, course) => { const far = (l) => (l.chapter.id === chapter.id && l.course.id === course.id ? 0 : l.course.id === course.id ? 1 : 2); return [...list].sort((a, b) => far(a) - far(b)).slice(0, 4); };
/** The lesson on the first page: the first of these that is there. Its drawing says what it is without a word, and a finger pulls at it. */
const TRY = ['programming/basics/loop-turtle', 'chemistry/atoms/build-an-atom'];
/** The chapters' pictures for the subjects, best first; without one of these, that of the first chapter. */
const SHOWN = ['trig-sine-wave'];

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const given = (flag) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : undefined; };
  const url = given('--url')?.replace(/\/*$/, '/'), made = build({ out: given('--out') && resolve(given('--out')), url });
  for (const line of made.left) console.log(`left out: ${line}`);
  console.log(`${made.lessons.length} lessons, ${made.pages.length} pages, version ${made.version}`);
  if (process.argv.includes('--strict') && made.left.length) process.exit(1);
}
