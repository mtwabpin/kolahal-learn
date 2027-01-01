// The pages of the website, as functions that give HTML. tools/site.mjs calls them. Every link is relative to its page: `up` is the
// way to the top of the site ("../../" and so on). What a person has done is put in later, by site.js.
import { TONES } from './colors.mjs';
import { FOR, groupsOf } from '../tools/data.mjs';
import { bare, escape, rich, words } from './words.mjs';

export const NAME = 'Kolahal Learn';

const draw = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="icon">${d.split('|').map((p) => `<path d="${p}"/>`).join('')}</svg>`;
const ICONS = {
  lessons: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z|M12 6.5v13',
  review: 'M4.5 12a7.5 7.5 0 1 0 2.3-5.4L4.5 9|M4.5 4.5V9H9|M12 8v4.3l2.8 1.7',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z|M15.3 15.3 20 20',
  you: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z|M4.5 20c.5-3.5 3.5-5.5 7.5-5.5s7 2 7.5 5.5Z',
  back: 'M19 12H5.5|M11.5 6 5.5 12l6 6',
  more: 'M7 10l5 5 5-5',
  next: 'M10 7l5 5-5 5',
  done: 'M6 12.5l4 4 8-8.5',
  film: 'M4 6.5h11v11H4Z|M15 10.5 20 8v8l-5-2.5',
  save: 'M12 4v11|M7.5 11 12 15.5 16.5 11|M5 19.5h14',
  open: 'M12 15.5v-11|M7.5 9 12 4.5 16.5 9|M5 19.5h14',
  add: 'M12 5v14|M5 12h14',
  about: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z|M12 11v5.5|M12 7.7v.1',
};
export const icon = (name) => draw(ICONS[name]);

/** The first thing a page does, before anything is drawn: the person's theme, whether they were here before, and whether they want questions: without them nothing with the class "asks" is shown. Its text is in the page's policy. */
export const FIRST = `(()=>{const e=document.documentElement;e.classList.add('js');try{const t=localStorage['kolahal-learn:theme'];if(t)e.dataset.theme=t;if(localStorage['kolahal-learn:back'])e.classList.add('back');if(localStorage['kolahal-learn:questions']==='off')e.classList.add('no-questions')}catch{}if(/[?&]read\\b/.test(location.search))e.classList.add('no-questions')})()`;

const NAV = [['home', '', 'Lessons', 'lessons'], ['review', 'review/', 'Review', 'review'], ['search', 'search/', 'Search', 'search'], ['you', 'you/', 'You', 'you']];

/** A whole page. [page] is { kind, up, title, about, path, main, load }. [site] is { version, css, js, policy, url }. */
export function whole(page, site) {
  const { kind, up, path } = page, title = page.title === NAME ? NAME : `${page.title} · ${NAME}`;
  const at = /^(subject|lesson|paths?)$/.test(kind) ? 'home' : kind === 'words' ? 'search' : kind;
  return `<!doctype html>
<html lang="en" data-version="${site.version}" data-base="${up || './'}" data-page="${kind}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${site.policy}">
<title>${escape(title)}</title>
<meta name="description" content="${escape(page.about)}">
${site.url && kind !== 'lost' ? `<link rel="canonical" href="${escape(site.url + path)}">
<meta property="og:title" content="${escape(page.title)}"><meta property="og:description" content="${escape(page.about)}"><meta property="og:type" content="website"><meta property="og:url" content="${escape(site.url + path)}"><meta property="og:image" content="${escape(site.url)}icons/512.png">
` : ''}${kind === 'lost' ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="${site.themes.light.page}" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="${site.themes.dark.page}" media="(prefers-color-scheme:dark)">
<script>${FIRST}</script>
<link rel="stylesheet" href="${up}${site.css}">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}icons/180.png"><link rel="manifest" href="${up}manifest.webmanifest">
${(page.load ?? []).map((f) => `<link rel="preload" href="${up}${f}" as="${/\.js$/.test(f) ? 'script' : 'fetch" crossorigin="anonymous'}">`).join('\n')}
<script src="${up}${site.js}" defer></script>
</head>
<body>
<a class="skip" href="#main">To the content</a>
<div class="top">
<header><a class="brand" href="${up || './'}">${LOGO}<span>${NAME}</span></a></header>
<nav class="nav" aria-label="Main">${NAV.map(([k, to, name, i]) => `<a${k === 'review' ? ' class="asks"' : ''} href="${up}${to || (up ? '' : './')}" data-for="${k}"${k === at ? ' aria-current="page"' : ''}><span class="pill">${icon(i)}</span><span class="label">${name}</span></a>`).join('')}</nav>
</div>
<main id="main" class="is-${kind}"${Object.entries(page.data ?? {}).map(([k, v]) => ` data-${k}="${escape(v)}"`).join('')}>
${page.main}
</main>
</body>
</html>
`;
}
const LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 28C12 11 18 11 24 24S36 37 41 20" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="5.5" fill="var(--info)" stroke="var(--page)" stroke-width="2.5"/></svg>';

const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const picture = (svg) => `<div class="picture stage" aria-hidden="true">${svg ?? ''}</div>`;

/** The line under a lesson's title: the name books use, where the title doesn't say it, then what it is about. */
const under = (l, short) => [l.plain && `<span class="plain-name">${escape(l.plain)}</span>`, short ? '' : escape(bare(l.about))].filter(Boolean).join(' · ');
/** Lessons to choose from. [from] is the way from this page to the chapter's folder. to(i) is a link of its own for each. */
const items = (chapter, from, now, to = (i) => `${from}${chapter.lessons[i].id}/`) => `<ol class="items">${chapter.lessons.map((l, i) => `<li><a class="item" href="${to(i)}" data-lesson="${l.id}"${l === now ? ' aria-current="page"' : ''}><span class="mark"><span>${i + 1}</span>${icon('done')}</span><span class="what"><span class="title">${escape(bare(l.title))}</span>${under(l, now) && ` <span class="dim">${under(l, now)}</span>`}</span>${now ? '' : ` <span class="dim time">${l.minutes} min</span>`}</a></li>`).join('')}</ol>`;

/** What is here, in one sentence: the heading of the first page. */
export const ABOUT = 'Lessons in math, science, computers and engineering, and on how things around us work';

/** A card of a path. [up] is the way to the top of the site. */
const pathCard = (p, up) => `<a class="card subject of-${p.tone}" href="${up}paths/${p.id}/">${p.picture ? picture(p.picture) : ''}<span class="what"><span class="title">${escape(p.title)}</span> <span class="dim">${escape(p.about.replace(/\.$/, ''))}</span> <span class="dim count" data-count-path="${p.id}">${plural(p.lessons.length, 'lesson')}</span></span></a>`;
/** The paths on the first page: the first one for each kind of person, then others for everyone, 4 or 5 together. */
function some(paths) {
  const kinds = new Set(), first = paths.filter((p) => !kinds.has(p.for) && kinds.add(p.for)), rest = paths.filter((p) => !first.includes(p)), more = [...rest.filter((p) => p.for === 'everyone'), ...rest].slice(0, Math.max(1, 4 - first.length));
  return paths.filter((p) => first.includes(p) || more.includes(p));
}

export function home({ courses, pictures, first, paths = [] }) {
  // The cards name each subject. Here it is what all of them are about.
  const young = courses.find((c) => c.id === 'first'), parts = FOR.map(([id, name]) => ({ id, name, courses: courses.filter((c) => (c.for ?? 'everyone') === id) })).filter((p) => p.courses.length);
  return `<div class="hello">
<div class="intro">
<h1>${ABOUT}</h1>
<p class="lead">Each takes a few minutes: you move a drawing, and read what it shows. <span class="asks">Questions are there for those who want them. </span>It is free, and there is no account.${young ? ` For grades 1 and 2 there are first steps, with pictures and few words.` : ''}</p>
</div>
<section class="again" aria-label="Where you were"></section>
${first ? `<section class="try" data-key="${first.key}" data-url="${first.url}">
<h2>${escape(bare(first.lesson.title))}</h2>
<p class="say">${rich(first.lesson.move.say)}</p>
<div class="stage">${pictures[first.lesson.id] ?? ''}</div><div class="controls"></div>
<div class="task" aria-live="polite" hidden></div>
<a class="button tonal" href="${first.key}/">Open this lesson</a>
</section>` : ''}
<div class="all">
${parts.map((p) => `<section aria-labelledby="for-${p.id}"><h2 id="for-${p.id}">${p.name}</h2>
<div class="subjects">${p.courses.map((c) => `<a class="card subject of-${c.id}" href="${c.id}/">${picture(c.picture)}<span class="what"><span class="title">${escape(c.title)}</span> <span class="dim">${escape(c.about)}</span> <span class="dim count" data-count="${c.id}/">${plural(c.chapters.reduce((n, x) => n + x.lessons.length, 0), 'lesson')}</span></span></a>`).join('\n')}</div></section>`).join('\n')}
${paths.length ? `<section aria-labelledby="paths"><h2 id="paths">Paths</h2>
<p class="dim">Lessons from different chapters that belong together, in order.</p>
<div class="subjects">${some(paths).map((p) => pathCard(p, '')).join('\n')}</div>
${paths.length > some(paths).length ? `<p class="all-paths"><a class="button tonal" href="paths/">All ${paths.length} paths</a></p>` : ''}</section>` : ''}
</div>
</div>`;
}

/** All paths, under whom they are for. */
export function paths({ paths }) {
  const parts = FOR.map(([id, name]) => ({ id, name, paths: paths.filter((p) => (p.for ?? 'everyone') === id) })).filter((p) => p.paths.length);
  return `<div class="page-head"><h1>Paths</h1>
<p class="lead">Lessons from different chapters that belong together, in order.</p></div>
${parts.map((p) => `<section class="for" aria-labelledby="for-${p.id}"><h2 id="for-${p.id}">${p.name}</h2>
<div class="subjects">${p.paths.map((x) => pathCard(x, '../')).join('\n')}</div></section>`).join('\n')}`;
}
/** A path: its lessons in their order. Each is opened with ?path=, and then the next one along the path follows. */
export const path = ({ path: p }) => `<div class="page-head of-${p.tone}">
<h1>${escape(p.title)}</h1>
<p class="lead">${escape(p.about.replace(/\.$/, ''))}. <span data-count-path="${p.id}">${plural(p.lessons.length, 'lesson')}</span></p></div>
<div class="card way-of">
${items({ lessons: p.lessons.map((l) => l.lesson) }, '', undefined, (i) => `../../${p.lessons[i].key}/?path=${p.id}`)}
</div>
<p><a class="quiet" href="../">All paths</a></p>`;

export function subject({ course, pictures }) {
  const groups = groupsOf(course), named = groups.length > 1, h = named ? 'h3' : 'h2';
  const cards = (chapters) => `<div class="chapters">
${chapters.map((c) => `<details class="card chapter" id="${c.id}"${c === course.chapters[0] ? ' open' : ''}>
<summary>${picture(c.picture ? pictures[c.picture] : '')}<span class="what"><${h}>${escape(bare(c.title))}</${h}> <span class="dim about">${escape(bare(c.about))}</span> <span class="dim">${escape(c.level)}</span> <span class="dim"><span data-count="${course.id}/${c.id}/">${plural(c.lessons.length, 'lesson')}</span></span></span>${icon('more')}</summary>
${items(c, `${c.id}/`)}
</details>`).join('\n')}
</div>`;
  return `<div class="page-head of-${course.id}">
<h1>${escape(course.title)}</h1>
<p class="lead">${escape(course.about)}. <span data-count="${course.id}/">${plural(course.chapters.reduce((n, x) => n + x.lessons.length, 0), 'lesson')}</span></p>
${groups.length > 2 ? `<nav class="groups" aria-label="Groups of chapters">${groups.map((g) => `<a href="#${g.id}">${escape(g.name)}</a>`).join('')}</nav>
` : ''}</div>
${named ? groups.map((g) => `<section class="of-${course.id}" aria-labelledby="${g.id}"><h2 id="${g.id}" tabindex="-1">${escape(g.name)}</h2>
${cards(g.chapters)}
</section>`).join('\n') : `<div class="of-${course.id}">${cards(course.chapters)}</div>`}`;
}

/** Lessons somewhere else than in this list's chapter: { lesson, chapter, key }. [here] is the chapter of the page. */
const others = (id, name, list, here) => (list.length ? `<nav aria-labelledby="${id}"><h2 id="${id}">${name}</h2>
<ul class="items">${list.map(({ lesson: l, chapter: c, key }) => `<li><a class="item" href="../../../${key}/"><span class="what"><span class="title">${escape(bare(l.title))}</span> <span class="dim">${[l.plain && escape(l.plain), c.id !== here.id && escape(bare(c.title))].filter(Boolean).join(' · ') || escape(bare(l.about))}</span></span>${icon('next')}</a></li>`).join('')}</ul></nav>
` : '');
/** Where to say that something is wrong: a new issue with the lesson's name and address in it, and nothing else. */
const report = (l, address) => `https://github.com/mtwabpin/kolahal-learn/issues/new?title=${encodeURIComponent(`Something is wrong in "${bare(l.title)}"`)}&body=${encodeURIComponent(`Lesson: ${bare(l.title)}\nAddress: ${address}\n\nWhat is wrong:\n`)}`;

/** before: the lessons it needs, from: those that need it, address: where the page is. */
export function lesson({ course, chapter, lesson: l, key, film, before = [], from = [], address = key }) {
  return `<div class="sheet card">
<div class="lesson-head"><a class="round" href="../../#${chapter.id}" aria-label="Back to ${escape(course.title)}: ${escape(bare(chapter.title))}">${icon('back')}</a>
<div><p class="over">${escape(bare(chapter.title))}</p><h1>${escape(bare(l.title))}</h1>${l.plain ? `<p class="over">${escape(l.plain)}</p>` : ''}</div></div>
<div id="lesson" tabindex="-1"></div>
<div id="words">${words(l)}</div>
</div>
<div class="beside">
${others('before', 'Before this', before, chapter)}${others('from-here', 'From here', from, chapter)}<nav id="along" aria-labelledby="in-chapter"><h2 id="in-chapter">In this chapter</h2>
${items(chapter, '../', l)}</nav>
<div class="foot-note">
<p><button type="button" class="quiet" id="asking" hidden></button></p>
${film ? `<a class="quiet" href="../../../film/#${key}" data-whole>${icon('film')}Make a video</a>` : ''}
<p><a class="quiet" href="${escape(report(l, address))}" rel="noreferrer">Something is wrong here</a></p>
</div>
</div>`;
}

const SCRIPT = '<noscript><p>This page needs JavaScript. The lessons can be read without it.</p></noscript>';
export const review = () => `<div class="page-head"><h1>Review</h1><p class="lead" id="state" aria-live="polite">Questions from your lessons come back here: after a day, then after more and more days.</p></div>
${SCRIPT}
<div class="sheet card" hidden><div id="lesson" tabindex="-1"></div></div>
<div id="rest"></div>`;

export const search = () => `<div class="page-head"><h1>Search</h1></div>
${SCRIPT}
<form class="find" role="search">${icon('search')}<input type="search" id="find" name="q" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="A lesson or a word" aria-label="Search lessons and words"></form>
<p class="lead" id="state" role="status">Titles of lessons, and the words they explain.</p>
<div id="found"></div>
<p><a class="quiet" href="../words/">All words by letter</a></p>`;

const KEY = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/^[^\p{L}\p{N}]+/u, '');
/** Every word the lessons explain, by letter. [terms] are { term, sign, meaning, key, subject }. The signs of formulas, and what doesn't begin with a letter from a to z, come last. */
export function allWords({ terms }) {
  const list = terms.map((t) => ({ ...t, by: KEY(t.term) })).sort((a, b) => (a.by < b.by ? -1 : a.by > b.by ? 1 : 0)), times = new Map(), letters = new Map();
  for (const t of list) {
    times.set(t.by, (times.get(t.by) ?? 0) + 1);
    const l = !t.sign && /^[a-z]/.test(t.by) ? t.by[0] : 'other';
    if (!letters.has(l)) letters.set(l, []);
    letters.get(l).push(t);
  }
  const all = [...letters].sort(([a], [b]) => (a === 'other') - (b === 'other') || (a < b ? -1 : 1)), name = (l) => (l === 'other' ? 'Signs' : l.toUpperCase());
  return `<div class="page-head"><h1>All words</h1>
<p class="lead">What the lessons explain, each word with its lesson.</p>
<nav class="groups letters" aria-label="Letters">${all.map(([l]) => `<a href="#group-${l}">${name(l)}</a>`).join('')}</nav></div>
${all.map(([l, of]) => `<section class="card all-words" aria-labelledby="group-${l}"><h2 id="group-${l}" tabindex="-1">${name(l)}</h2>
<ul>${of.map((t) => `<li><a href="../${t.key}/"><b>${escape(t.term)}</b> ${times.get(t.by) > 1 ? `<i>${escape(t.subject)}</i> ` : ''}${escape(t.meaning)}</a></li>`).join('\n')}</ul></section>`).join('\n')}`;
}

export const you = () => `<div class="page-head"><h1>You</h1><p class="lead">What you have done is kept in this browser, and sent nowhere.</p></div>
${SCRIPT}
<section class="card part" aria-labelledby="ask"><h2 id="ask">Questions</h2><p class="dim">Off: lessons are pages to read and try, and nothing asks you anything.</p><div class="segments" role="group" aria-labelledby="ask"><button type="button" data-asking-is="on">On</button><button type="button" data-asking-is="off">Off</button></div></section>
<section class="card part" id="learners" aria-labelledby="who"><h2 id="who">Learners</h2><p class="dim">Several people can use this device, each with their own progress.</p><div class="people"></div></section>
<section class="card part" aria-labelledby="look"><h2 id="look">Theme</h2><div class="segments" role="group" aria-labelledby="look"><button type="button" data-theme-is="light">Light</button><button type="button" data-theme-is="dark">Dark</button><button type="button" data-theme-is="">System</button></div></section>
<section class="card part" aria-labelledby="move"><h2 id="move">Move to another device</h2><p class="dim">Export saves your progress as a file. Import reads it on the other device.</p><div class="pair"><button type="button" class="tonal" id="export">${icon('save')}Export</button><button type="button" class="tonal" id="import">${icon('open')}Import</button><input type="file" id="file" accept=".json,application/json" hidden></div><p id="told" role="status"></p></section>
<p><a class="quiet" href="../about/">${icon('about')}About ${NAME}</a></p>`;

export const about = ({ courses }) => `<div class="page-head"><h1>About</h1></div>
<div class="card part prose">
<h2>How a lesson works</h2>
<p>A lesson has three steps. You move a drawing until something happens. Then you read what it is, and keep one sentence. That is all of it.</p>
<p><span class="asks">After that you can check yourself with a few questions, if you like. </span>You can turn questions off for all lessons, <a href="../you/">on the page You</a>: then a lesson is one page to look things up in. A link to a lesson with <code>?read</code> at its end opens it like that.</p>
<p>First steps, for grades 1 and 2, are shorter: a child moves a drawing, and each step is one sentence. The questions after it are answered by choosing a picture or by moving something. Where the browser has a voice for it, a button with a speaker reads the sentences aloud.</p>
<section class="asks"><h2>How the review works</h2>
<p>A question you have answered in a lesson comes back a day later. When your first answer is right, it comes back after 3 days, then after 7, 16, 35 and 90. After a wrong answer it starts again with the next day. A review has 10 questions at most. First steps don't come back.</p></section>
<h2>What is kept</h2>
<p>Your progress, with the lesson and the path you were on, is stored in this browser, and nowhere else. This website has no accounts, no cookies and no tracking, and its pages load nothing from other websites. Sentences are read aloud only by a voice that the browser says is on your device, so they aren't sent anywhere. When you clear the browser's data, your progress is gone too. You can <a href="../you/">export it as a file</a> before.</p>
<h2>Without a connection</h2>
<p>Pages you have opened work without a connection. In the browser's menu you can add the website to your home screen.</p>
<h2>In Kolahal</h2>
<p>Kolahal is a launcher for Android. The same lessons are a plugin for it.</p>
<h2>Sources and license</h2>
<p>Every lesson names its sources at its foot. The texts, the drawings and the program are free under the MIT license: you may use, change and share them, as long as the license stays with them.</p>
<h2>Words</h2>
<p>All words that the lessons explain are <a href="../words/">on one page, by letter</a>.</p>
<h2>The lessons</h2>
<ul>${courses.map((c) => `<li><a href="../${c.id}/">${escape(c.title)}</a>: ${c.chapters.map((x) => escape(bare(x.title))).join(', ')}</li>`).join('')}</ul>
</div>`;

export const lost = ({ top }) => `<div class="page-head"><h1>This page isn't here</h1><p class="lead">The address may have a mistake, or the page has moved.</p><p><a class="button" href="${top}">To the lessons</a></p></div>`;

/** A page for an address without a lesson of its own: chemistry/atoms/ leads to the chapter in chemistry/. */
export const lead = (title, about, chapter) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · ${NAME}</title><meta name="description" content="${escape(about)}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../#${chapter}"></head>
<body><main><h1>${escape(title)}</h1><p><a href="../#${chapter}">To the chapter</a></p></main></body></html>
`;
