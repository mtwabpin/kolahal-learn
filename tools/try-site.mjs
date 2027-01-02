#!/usr/bin/env node
// Uses the website as a person would, in a browser without a window: from the first page through a lesson to the next one, the review
// some days later, learners, a file out and in, and all of it without a connection. It makes the site itself, in a folder of its own.
//
//   node tools/try-site.mjs [--out <folder>] [--only <page>]     with pictures of every page, at 360 and 1200 px, light and dark
//
//   --moving    with animations on, as most people have them
//
// Exit status: 0 when all is fine, 1 when something isn't.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { browser, sleep } from './chrome.mjs';
import { lessons } from './data.mjs';
import { plugin } from './plugin.mjs';
import { serve } from './serve.mjs';
import { bare } from '../site/words.mjs';
import { build } from './site.mjs';

const args = process.argv.slice(2), after = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null), pics = after('--out') && resolve(after('--out')), only = after('--only');
const dir = mkdtempSync(join(tmpdir(), 'learn-site-')), out = join(dir, 'out'), made = build({ out }), data = Object.fromEntries(lessons().map(({ key, lesson }) => [key, lesson]));
let site = await serve({ dir: out });
const b = await browser({ calm: !args.includes('--moving') }), bad = [];
const is = (what, ok, more = '') => { console.log(`${ok ? 'ok ' : 'BAD'} ${what}${ok || !more ? '' : `: ${more}`}`); if (!ok) bad.push(what); };
/** Waits until an expression is true in the page. */
const until = async (expression, most = 6000) => {
  for (let t = 0; t < most; t += 60) { try { const v = await b.js(expression); if (v) return v; } catch { /* the page changes */ } await sleep(60); }
  throw new Error(`not within ${most} ms: ${expression}\n  at ${await b.js('location.href')}: ${(await b.js('document.body.innerText')).slice(0, 200)}`);
};
const click = async (selector) => { await until(`!!document.querySelector(${JSON.stringify(selector)})`); await b.js(`document.querySelector(${JSON.stringify(selector)}).click()`); };
const words = (selector) => b.js(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ''`);
const own = () => b.js(`(() => { const p = JSON.parse(localStorage['kolahal-learn:people'] ?? '{"now":"a"}'); return JSON.parse(localStorage['kolahal-learn:' + p.now] ?? 'null'); })()`);
/** The clock of the page, some days on. */
let clock = null;
async function days(n) {
  if (clock) await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: clock });
  clock = (await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const D = Date, by = ${n} * 864e5; Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + by); } static now() { return D.now() + by; } }; })()` })).identifier;
}
/** Answers the question that is on the page. */
async function answer(q, right = true) {
  if (q.options) {
    if (!right) await click(`.options button[data-option="${q.right ? 0 : 1}"]`);
    await click(`.options button[data-option="${q.right}"]`);
    return;
  }
  const type = async (n) => { for (const c of String(n).replace('-', '±')) await b.js(`[...document.querySelectorAll('.keys button')].find((k) => k.textContent === ${JSON.stringify(c)}).click()`); await click('.keys .check'); };
  if (!right) { await type(987654); await b.js(`for (let i = 0; i < 6; i++) document.querySelector('.keys [aria-label=Delete]').click()`); }
  await type(q.number);
}
/** What asks something and can be seen, as the page is now: empty before a lesson is done, and everywhere once questions are turned off. */
const asking = () => b.js(`[...document.querySelectorAll('.options, .keys, .offer, .check, #lesson .quiet, [data-question], .pick, .due, .asks, a[href$="review/"]')].filter((e) => e.checkVisibility()).map((e) => e.className || e.localName).join(', ')`);
/** Opens a page, and waits until it is as a person sees it. */
const opened = async (url, ready) => { await b.open(url); await until(ready); await sleep(150); };
/** From the first step of a lesson to what to remember, and with [questions] on through these and back. wrong is the place of one to get wrong. */
async function through(key, wrong = -1, questions = true) {
  const l = data[key];
  for (const [i, t] of l.move.tasks.entries()) {
    await until('!!window.learn?.drawn');
    await b.js(`void learn.drawn.solve[${JSON.stringify(t.check)}]()`);
    await until(`document.querySelector('.task').classList.contains('right')`);
    if (i + 1 < l.move.tasks.length) await click('.task button');
  }
  await click('.foot button:last-child');
  is('nothing was asked before the lesson is done', !await b.js(`document.querySelectorAll('.options, .keys, .offer').length`));
  await click('.foot button:last-child');
  await until(`!!document.querySelector('.keep')`);
  if (!questions) return;
  await click('.offer .tonal');
  for (const [i, q] of [...(l.guess ? [l.guess] : []), ...l.questions].entries()) { await answer(q, i !== wrong + (l.guess ? 1 : 0)); await click('.foot button:last-child'); }
  await until(`!!document.querySelector('.keep')`);
}
/** Whether the page is still the one that was loaded: a link that loads all again makes a new one. */
const same = () => b.js('window.here === 1');
const heading = (text) => until(`document.querySelector('h1')?.textContent === ${JSON.stringify(text)}`);

/** What can be seen to be wrong on the page as it is: too small to touch, wider than the window, or a text that is hard to read. */
const SEEN = `(() => {
  const out = [], shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility(); };
  if (document.documentElement.scrollWidth > innerWidth) out.push('is wider than the window');
  for (const e of document.querySelectorAll('a, button, input, summary')) {
    const r = e.getBoundingClientRect();
    // A link in a sentence is as tall as its line.
    if (!shown(e) || e.closest('.stage, .slider, #steps, .prose, .skip') || e.matches('.skip, .way')) continue;
    if (r.height < 47.5 || r.width < 47.5) out.push('"' + (e.innerText || e.ariaLabel || e.id).slice(0, 30) + '" is ' + Math.round(r.width) + ' by ' + Math.round(r.height) + ' px');
    if (e.scrollWidth > e.clientWidth + 1 && e.localName !== 'input') out.push('"' + e.innerText.slice(0, 30) + '" is cut off');
  }
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  g.canvas.width = g.canvas.height = 1;
  const over = (list) => { g.clearRect(0, 0, 1, 1); for (const c of list) { g.fillStyle = c; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = (c) => { const [r, g, b] = c.map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const e = texts.currentNode.parentElement;
    if (!texts.currentNode.data.trim() || !shown(e) || e.closest('svg, .said, script, noscript, .skip, button:disabled')) continue;
    const back = [];
    for (let p = e; p; p = p.parentElement) back.unshift(getComputedStyle(p).backgroundColor);
    const a = light(over(back)), t = light(over([...back, getComputedStyle(e).color])), k = (Math.max(a, t) + .05) / (Math.min(a, t) + .05);
    if (k < 4.5) out.push('"' + texts.currentNode.data.trim().slice(0, 30) + '" has a contrast of ' + k.toFixed(2));
  }
  return [...new Set(out)];
})()`;

/** A finger on the middle of something, which counts as a touch of the person. */
async function tap(selector) {
  await until(`!!document.querySelector(${JSON.stringify(selector)})`);
  const [x, y] = await b.js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getClientRects()[0]; return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(150);
}
/** From the first step of a lesson for small children to what to keep, and with [questions] on through these and back, with a wrong answer first. */
async function throughSmall(l, questions = true) {
  for (const t of l.move.tasks) {
    await until('!!window.learn?.drawn');
    await b.js(`void learn.drawn.solve[${JSON.stringify(t.check)}]()`);
    await until(`document.querySelector('.task').classList.contains('right')`);
    await click('.foot button:last-child');
  }
  await click('.foot button:last-child');
  await until(`!!document.querySelector('.young .more')`);
  if (!questions) return;
  await click('.foot .check');
  for (const q of l.questions) {
    if (q.options) { await click(`.options button[data-option="${q.right ? 0 : 1}"]`); await click(`.options button[data-option="${q.right}"]`); } else { await b.js('void learn.drawn.solve.right()'); await click('.foot button:last-child'); }
    await until(`document.querySelector('.task').classList.contains('right')`);
    await click('.foot button:last-child');
  }
}
/** A speechSynthesis with a voice on the device and one that isn't, which keeps what it reads in SAID. late: the voices come after a moment. */
const VOICE = (late) => `(() => {
  window.SAID = [];
  const all = [{ name: 'Far', lang: 'en-US', localService: false, default: true }, { name: 'Near', lang: 'en-GB', localService: true }], heard = [];
  let voices = ${late} ? [] : all;
  const s = { speaking: false, pending: false, getVoices: () => voices, addEventListener: (_, f) => heard.push(f), cancel() { if (s.speaking) SAID.push('-'); s.speaking = false; }, speak(u) { SAID.push((u.voice.name === 'Near' ? '' : 'FAR ') + u.text); s.speaking = true; } };
  Object.defineProperty(window, 'speechSynthesis', { value: s });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  if (${late}) setTimeout(() => { voices = all; heard.forEach((f) => f()); }, 1200);
})()`;

const schools = made.lessons.filter((l) => !data[l.key].young), first = schools.find((l) => made.lessons.some((m) => m !== l && m.key.startsWith(l.key.split('/').slice(0, 2).join('/')))), second = made.lessons[made.lessons.indexOf(first) + 1], small = made.lessons.find((l) => data[l.key].young);
const subject = first.key.split('/')[0];
try {
  await b.size(380, 780, 1);
  // What the policy of the pages refuses counts as an error.
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('securitypolicyviolation', (e) => { throw new Error('refused: ' + e.violatedDirective + ' ' + e.blockedURI); })` });
  if (!only) {
    await b.open(site.url);
    await b.js('window.here = 1');
    await until(`!!document.querySelector('.try .task:not([hidden])') && document.querySelector('.try .stage svg, .try .stage canvas') !== null`);
    is('the first page has a drawing that works', await b.js(`document.querySelectorAll('.try .controls > *').length + document.querySelectorAll('.try .handle').length > 0`));
    is('it keeps nothing of someone who only looks', await b.js(`!localStorage.length`));
    await click(`a.subject[href$="${subject}/"]`);
    await heading(first.subject);
    is('home → subject without loading again', await same());
    is('the first chapter is open', await b.js(`document.querySelector('.chapter').open`));
    await click(`[data-lesson="${first.id}"]`);
    await heading(first.title);
    await until('!!window.learn?.drawn');
    is('subject → lesson without loading again', await same());
    is('a lesson begins with its drawing, and asks nothing', await b.js(`!!document.querySelector('#lesson .stage svg, #lesson .stage canvas') && !document.querySelector('#lesson :is(.options, .keys, .offer)')`));
    is('the title of the page follows', (await b.js('document.title')).startsWith(first.title));
    await through(first.key, 0, false);
    const read = await own();
    is('the lesson is done without an answer, and nothing of it comes back', read?.done[first.id] > 20000 && !Object.keys(read.states).length);
    is('the main button leads on, and the questions are beside it', /^Next/.test(await words('.foot button:last-child')) && (await words('.offer .tonal')) === 'Check yourself');
    await b.js('running.go("try")');
    await through(first.key, 0);
    const r = await own();
    is('what was asked first counts, and nothing of it is kept', /^\d+ of (\d+)/.exec(await words('.words .small'))?.[1] === String(data[first.key].questions.length + 1), await words('.words .small'));
    is('its questions are kept', Object.keys(r.states).length === first.questions, JSON.stringify(r.states));
    await sleep(1800);
    const before = site.asked.length;
    await click('.foot button:last-child');
    await heading(second.title);
    await until(`!!document.querySelector('#lesson .stage svg, #lesson .stage canvas')`);
    is('lesson → next without loading again', await same());
    is('the next one was there before it was asked for', !site.asked.slice(before).some((p) => p.endsWith('/') || p.endsWith('.js')), site.asked.slice(before).join(' '));
    is('the answers are kept once', JSON.stringify((await own()).states) === JSON.stringify(r.states));
    await b.js('history.back()');
    await heading(first.title);
    is('back leads back', await same());
    await click('.round');
    await heading(first.subject);
    await until(`document.querySelector('[data-lesson="${first.id}"]').classList.contains('is-done')`);
    is('the subject shows what is done', (await words('[data-count]')).startsWith('1 of'));
    is('the next lesson is marked', await b.js(`document.querySelector('.is-next').dataset.lesson`) === second.id);

    // Another day.
    await b.open(`${site.url}review/`);
    await until(`/Nothing is left/.test(document.querySelector('#state').innerText)`);
    is('nothing to review on the same day, and when it will be', /Tomorrow/.test(await words('#rest')));
    await click('.pick button');
    await until(`!!document.querySelector('#lesson .big')`);
    is('a chapter can be practiced', /Practice/.test(await words('#state')));
    await days(1);
    await b.open(site.url);
    await until(`!!document.querySelector('.go .title')`);
    is('the first page goes on where one was', (await words('.go.main')).includes(second.title), await words('.go.main'));
    await b.js('window.here = 1');
    await click('.go[href$="review/"]');
    const count = Number(await until(`/^\\d+/.exec(document.querySelector('#state')?.innerText)?.[0]`));
    const l = data[first.key];
    is('the review has what is due', count === l.questions.length + (l.practice.length ? 1 : 0), `${count}`);
    const all = [...l.questions, ...l.practice];
    for (let i = 0; i < count; i++) {
      await until(`document.querySelector('#lesson .kicker')?.innerText.startsWith('Question ${i + 1} ')`);
      const q = all[Number((await b.js(`document.querySelector('[data-question]').dataset.question`)).split(':')[1])];
      await answer(q, i !== 0);
      if (i === 0) is('an answer of the review is kept at once', Object.values((await own()).states).filter((s) => s.step === 0).length > 0);
      await click('.foot button');
    }
    await click('.foot button');
    await until(`/Nothing is left/.test(document.querySelector('#state').innerText)`);
    is('two days in a row are kept', (await own()).days.length === 2);
    const later = Object.values((await own()).states).filter((s) => s.step === 1).length;
    is('a right answer comes back later', later === count - 1, `${later} of ${count}`);

    // Learners.
    await b.open(`${site.url}you/`);
    await until(`!document.querySelector('dialog')`);
    await click('.person button:nth-child(2)');
    await b.js(`document.querySelector('dialog input').value = 'Ada'`);
    await click('dialog [type=submit]');
    is('a name can be added', (await words('.person')).includes('Ada'));
    const ada = JSON.stringify(await own());
    await until(`!document.querySelector('dialog')`);
    await click('.people > button');
    await b.js(`document.querySelector('dialog input').value = 'Ben'`);
    await click('dialog [type=submit]');
    is('a second learner begins with nothing', !Object.keys((await own())?.done ?? {}).length && await b.js(`document.querySelectorAll('.person').length`) === 2);
    await b.open(site.url);
    is('and sees the first page of someone who is here for the first time', !await b.js(`document.documentElement.classList.contains('back')`));
    await b.open(`${site.url}you/`);
    await click('.person button');
    is('the first one has all of theirs', JSON.stringify(await own()) === ada);

    // A file out, and in again.
    const files = join(dir, 'files');
    mkdirSync(files);
    await b.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: files });
    await click('#export');
    for (let i = 0; i < 40 && !readdirSync(files).some((f) => f.endsWith('.json')); i++) await sleep(100);
    const file = readdirSync(files)[0], given = file && JSON.parse(readFileSync(join(files, file), 'utf8'));
    is('export gives a file', file === 'learn-ada.json' && given.name === 'Ada' && Object.keys(given.states).length === first.questions, file);
    await b.js(`localStorage.clear()`);
    await b.open(`${site.url}you/`);
    const input = (await b.send('Runtime.evaluate', { expression: `document.querySelector('#file')` })).result.objectId;
    await b.send('DOM.setFileInputFiles', { files: [join(files, file)], objectId: input });
    await until(`/Imported/.test(document.querySelector('#told').innerText)`);
    const back = await own();
    is('import brings it back', JSON.stringify(back.states) === JSON.stringify(given.states) && JSON.stringify(back.done) === JSON.stringify(given.done) && (await words('.person')).includes('Ada'));
    writeFileSync(join(files, 'wrong.json'), '{"a":1}');
    const again = (await b.send('Runtime.evaluate', { expression: `document.querySelector('#file')` })).result.objectId;
    await b.send('DOM.setFileInputFiles', { files: [join(files, 'wrong.json')], objectId: again });
    await until(`/isn't a file/.test(document.querySelector('#told').innerText)`);
    is('another file is refused', JSON.stringify(await own()) === JSON.stringify(back));
    await until(`!document.querySelector('dialog')`);
    // Two with the same progress. The first one's goes, then all of the first one.
    await b.js(`(() => { const p = JSON.parse(localStorage['kolahal-learn:people']), of = localStorage['kolahal-learn:' + p.now]; p.list.push({ id: 'other', name: 'Ben' }); localStorage['kolahal-learn:people'] = JSON.stringify(p); localStorage['kolahal-learn:other'] = of; })()`);
    await b.open(`${site.url}you/`);
    await click('.person button:nth-child(2)');
    await click('dialog .quiet');
    await until(`!!document.querySelector('dialog .risky')`);
    is('a reset asks first', (await words('dialog[open]')).includes("Reset Ada's progress?") && JSON.stringify(await own()) === JSON.stringify(back));
    await click('dialog .risky');
    is('the progress of a learner can be reset, and the name stays', await own() === null && await b.js(`!localStorage['kolahal-learn:back'] && document.querySelectorAll('.person').length === 2`) && /Ada\s+0 lessons done/.test(await words('.person')));
    is('and the other learner keeps theirs', JSON.stringify(JSON.parse(await b.js(`localStorage['kolahal-learn:other']`))) === JSON.stringify(back));
    await until(`!document.querySelector('dialog')`);
    await click('.person button:nth-child(2)');
    is('then there is nothing to reset', await b.js(`[...document.querySelectorAll('dialog .quiet')].map((e) => e.innerText).join()`) === 'Delete this learner');
    await b.js(`localStorage.removeItem('kolahal-learn:other'); localStorage['kolahal-learn:people'] = JSON.stringify({ now: JSON.parse(localStorage['kolahal-learn:people']).now, list: JSON.parse(localStorage['kolahal-learn:people']).list.slice(0, 1) })`);
    await click('dialog .quiet');
    await until(`!!document.querySelector('dialog .risky')`);
    await click('dialog .risky');
    is('a learner can be deleted', await b.js(`!localStorage['kolahal-learn:back'] && document.querySelectorAll('.person').length === 1`) && (await words('.person')).includes('No name yet'));

    // The theme.
    await click('[data-theme-is=dark]');
    const dark = await b.js('getComputedStyle(document.documentElement).backgroundColor');
    await click('[data-theme-is=light]');
    is('the theme changes', dark !== await b.js('getComputedStyle(document.documentElement).backgroundColor'));
    await b.open(`${site.url}about/`);
    is('and stays', await b.js(`document.documentElement.dataset.theme`) === 'light');
    await b.js(`localStorage.removeItem('kolahal-learn:theme')`);

    // Search.
    await b.open(`${site.url}search/`);
    const look = async (text) => { await b.js(`(() => { const i = document.querySelector('#find'); i.value = ${JSON.stringify(text)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await sleep(150);
      // The first search loads the lists, which takes as long as it takes.
      for (let i = 0; i < 50 && /^Titles of lessons/.test(await words('#state')); i++) await sleep(100);
      return b.js(`document.querySelector('.found a')?.getAttribute('href') ?? ''`); };
    is('search finds a title', (await look(first.title)).endsWith(`${first.key}/`));
    const [term, , where] = made.lessons.flatMap((l) => (data[l.key].name.terms ?? []).map(([t, d]) => [t, d, l.key])).find(([t]) => /^[\w ]+$/.test(t));
    is('search finds a word that is explained', (await b.js(`(async () => 1)()`), await look(term), (await words('#found')).includes(term)), `${term} of ${where}`);
    is('search says when there is nothing', !(await look('zzzz')) && /Nothing/.test(await words('#state')));

    const marked = async (text) => { await look(text); return words('#found'); };
    is('a misspelled word finds the lesson, and its other name says why', (await marked('pythagorus')).includes('Pythagor'), await words('#found'));
    is('words that no lesson has together are said to be so', /No lesson has all/.test((await marked(`${term} zzzz`), await words('#state'))) && !!await b.js(`document.querySelector('.found a')`).catch(() => true), await words('#state'));
    await until('performance.getEntriesByType("resource").some((e) => /texts\\.json/.test(e.name))');
    await sleep(300);
    is('a word that is only in the texts is found there', await b.js(`(async () => { const t = JSON.parse(await (await fetch(performance.getEntriesByType('resource').find((e) => /texts\\.json/.test(e.name)).name)).text()); return t.split('\\n').find((l) => /^[a-z]{9,} \\w+$/.test(l)).split(' ')[0]; })()`).then(async (w) => /in its text/.test(await marked(w))), await words('#found'));
    await b.js('window.here = 1');
    await click('main > p a.quiet');
    await heading('All words');
    await click('.letters a:nth-child(5)');
    await sleep(300);
    is('all words: a letter is a tap away', await same() && await b.js(`(() => { const h = document.activeElement, r = h.getBoundingClientRect(); return h.matches('.all-words h2') && r.top >= 0 && r.top < innerHeight; })()`));

    // What comes before a lesson and after it, and the way to say that something is wrong.
    const needing = made.lessons.find((l) => data[l.key].needs?.length), needed = made.lessons.find((l) => l.id === data[needing.key].needs[0]);
    await b.open(`${site.url}${needing.key}/`);
    await until('!!window.learn?.drawn');
    await b.js('window.here = 1');
    await click('[aria-labelledby=before] a');
    await heading(needed.title);
    is('a lesson leads to the one it needs, and that one back to it', await same() && await b.js(`[...document.querySelectorAll('[aria-labelledby=from-here] a')].length`) > 0);
    is('the link for a mistake names this lesson', await b.js(`(() => { const a = document.querySelector('.foot-note a[href^="https://github.com/"]'); return !!a && decodeURIComponent(a.href).includes(${JSON.stringify(needed.key)}) && a.getBoundingClientRect().height >= 44; })()`));

    // Groups of chapters, and a link in a text.
    await b.open(`${site.url}math/`);
    await b.js('window.here = 1');
    await sleep(300);
    const open = () => b.js(`[...document.querySelectorAll('.chapter')].filter((c) => c.open).map((c) => c.id).join()`), had = await open(), steps = await b.js('history.length');
    await click('.groups a:last-child');
    await sleep(200);
    is('a group is a tap away, and Back still leaves the page', await same() && await b.js(`(() => { const h = [...document.querySelectorAll('[id^=group-]')].at(-1), r = h.getBoundingClientRect(); return document.activeElement === h && r.top >= 0 && r.top < innerHeight; })()`) && await b.js('history.length') === steps && await open() === had);
    const from = made.lessons.find((l) => !data[l.key].young && /\[\[/.test(JSON.stringify(data[l.key].name.text ?? '')) && !data[l.key].code), [, aim] = /\[\[([a-z0-9/-]+)\|/.exec(JSON.stringify(data[from.key].name.text));
    await b.open(`${site.url}${from.key}/`);
    await until('!!window.learn?.drawn');
    await b.js('window.here = 1; running.go("name")');
    await click('#lesson a.way');
    await heading(made.lessons.find((l) => l.key === aim).title);
    await until('!!window.learn?.drawn');
    is('a link in a text leads to its lesson without loading again', await same() && (await b.js('location.pathname')).endsWith(`/${aim}/`));
    await b.js('history.back()');
    await heading(from.title);
    await until(`running?.at?.() === 'name'`);
    is('and Back leads back, to the step that had it', await same() && await b.js(`document.querySelector('#steps .now').getAttribute('aria-label')`).then((t) => t.startsWith('Step 2')));

    // A path: from the list to its first lesson, along it with Next, the first page, and its end.
    const way = made.paths.find((p) => p.lessons.length > 2 && p.lessons.every((l) => !l.lesson.young)), at = (i) => way.lessons.at(i), title = (i) => bare(at(i).lesson.title);
    await b.js('localStorage.clear()');
    await b.open(`${site.url}paths/`);
    await b.js('window.here = 1');
    await click(`a[href$="paths/${way.id}/"]`);
    await heading(way.title);
    is('a path has its lessons, and the first is where to begin', await same() && await b.js(`document.querySelectorAll('.way-of .item').length`) === way.lessons.length && await until(`document.querySelector('.is-next')?.dataset.lesson === ${JSON.stringify(at(0).lesson.id)}`));
    await click('.way-of .item');
    await heading(title(0));
    await until('!!window.learn?.drawn');
    is('a lesson of a path has the path beside it, and leads back to it', await b.js(`document.querySelectorAll('#along .item').length`) === way.lessons.length && (await words('#along h2')) === way.title && await b.js(`['.round', '#along h2 a'].every((s) => document.querySelector(s).href.endsWith('/paths/${way.id}/')) && document.querySelector('#along h2 a').getBoundingClientRect().height >= 44`));
    await b.js('running.go("keep")');
    await until(`document.querySelector('.foot button:last-child')?.textContent === ${JSON.stringify(`Next: ${title(1)}`)}`);
    await click('.foot button:last-child');
    await heading(title(1));
    is('Next goes along the path', await same() && (await b.js('location.pathname + location.search')).endsWith(`${at(1).key}/?path=${way.id}`));
    await b.open(site.url);
    await until(`!!document.querySelector('.go .title')`);
    is('the first page goes on along the path', await b.js(`document.querySelector('.go').href`).then((h) => h.endsWith(`${at(1).key}/?path=${way.id}`)) && (await words('.go')).includes(way.title), await words('.go'));
    await b.open(`${site.url}${at(-1).key}/?path=${way.id}`);
    await until('!!window.learn?.drawn');
    await b.js('running.go("keep")');
    await click('.foot button:last-child');
    await heading(way.title);
    is('the end of a path leads to it, with what is done', await until(`/2 of/.test(document.querySelector('[data-count-path]').innerText)`));
    await b.open(`${site.url}${at(0).key}/?path=nowhere`);
    await until('!!window.learn?.drawn');
    is('a path that is not there changes nothing', (await words('#along h2')) === 'In this chapter');
    await b.open(`${site.url}search/?q=${encodeURIComponent(way.title)}`);
    is('a path is found by its title', await until(`document.querySelector('.found a')?.href.endsWith('/paths/${way.id}/')`) && /path/.test(await words('#state')));
    await b.js('localStorage.clear()');

    // First steps: with no voice, with one, and with one that comes late.
    if (small) {
      const l = data[small.key], page = `${site.url}${small.key}/`, plain = (t) => t.replace(/\[[a-f]:([^\]]+)\]/g, '$1'), inject = async (source) => (await b.send('Page.addScriptToEvaluateOnNewDocument', { source })).identifier, away = (identifier) => b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
      await b.js(`localStorage.clear()`);
      const none = await inject(`Object.defineProperty(window, 'speechSynthesis', { value: undefined })`);
      await b.open(page);
      await until('!!window.learn?.drawn');
      is('first steps have three steps, and no button without a voice', await b.js(`document.querySelectorAll('#steps button').length === 3 && document.querySelector('.speaker').getBoundingClientRect().width === 0`));
      // The click that follows a touch lands on the button that took the place of the one touched: here the one that leads on without the next task.
      await b.js(`void learn.drawn.solve[${JSON.stringify(l.move.tasks[0].check)}]()`);
      await until(`document.querySelector('.task').classList.contains('right')`);
      await tap('.foot button:last-child');
      await sleep(400);
      is('a touch counts for one button only', (await words('.task')).replace(/\s+/g, ' ').trim() === plain(l.move.tasks[1].ask), await words('.task'));
      await b.open(page);
      await until('!!window.learn?.drawn');
      await throughSmall(l);
      await until(`document.querySelector('#steps .now') === document.querySelector('#steps').lastElementChild`);
      is('the last step has the words for grown-ups', !l.more || (await words('.more')).includes(l.more));
      const r = await own();
      is('the lesson is kept, and leaves nothing for the review', r?.done[small.id] > 20000 && !Object.keys(r.states).length);
      await b.open(`${site.url}review/`);
      await until(`/nothing to review/.test(document.querySelector('#state').innerText)`);
      is('the review offers none of them', !await b.js(`document.querySelectorAll('.pick button').length`));
      await away(none);

      const near = await inject(VOICE(false));
      await b.open(page);
      await tap('.speaker');
      const SAID = () => b.js('SAID');
      is('a tap on the speaker reads the sentence, with the voice on the device', (await SAID()).join() === plain(l.move.tasks[0].ask), (await SAID()).join(' | '));
      await b.js(`void learn.drawn.solve[${JSON.stringify(l.move.tasks[0].check)}]()`);
      await sleep(150);
      is('the next one stops it, and is read by itself', (await SAID()).slice(1).join() === `-,${plain(l.move.tasks[0].done)}`, (await SAID()).join(' | '));
      await b.open(page);
      await sleep(200);
      is('it is still on the next time, and waits for a touch', await b.js(`document.querySelector('.speaker').classList.contains('on')`) && !(await SAID()).length);
      await tap('.task');
      is('then it reads', (await SAID()).at(-1) === plain(l.move.tasks[0].ask), (await SAID()).join(' | '));
      await click('.round');
      await until(`!document.querySelector('#lesson')`);
      is('leaving the page stops it', (await SAID()).at(-1) === '-', (await SAID()).join(' | '));
      await b.open(page);
      await tap('.speaker');
      const before = (await SAID()).length;
      await b.js(`void learn.drawn.solve[${JSON.stringify(l.move.tasks[0].check)}]()`);
      await sleep(150);
      is('a second tap turns it off', (await SAID()).length === before && !await b.js(`localStorage['kolahal-learn:voice']`), (await SAID()).join(' | '));
      await away(near);

      const late = await inject(VOICE(true));
      await b.open(page);
      await until('!!window.learn?.drawn');
      const early = await b.js(`document.querySelector('.speaker').hidden`);
      await until(`!document.querySelector('.speaker').hidden`);
      is('a voice that comes late brings the button', early);
      await away(late);

      // Lessons in the plugin, with a stand-in for what Kolahal gives a page.
      const { to } = plugin(join(dir, 'plugin')), file = pathToFileURL(join(to, 'web/lesson.html')).href;
      const kolahal = (more, { key } = small, kept = {}) => `window.SAID = []; window.STORE = ${JSON.stringify(kept)}; window.kolahal = { data: ${JSON.stringify({ lesson: data[key], file: `${key.split('/').slice(0, 2).join('-')}.js`, solid: false, subject: key.split('/')[0], learner: 1 }).replace(/</g, '\\u003c')}, get: async (k) => STORE[k] ?? null, set: async (k, v) => { STORE[k] = v; }, run(a) { SAID.push('run ' + a); } ${more} }`;
      const speaker = `document.querySelector('.speaker')?.getBoundingClientRect().width > 0`;
      const old = await inject(kolahal(''));
      await b.open(file);
      await until('!!window.learn?.drawn');
      is('in Kolahal 1.28.0 there is no button', !await b.js(speaker));
      await throughSmall(l, false);
      is('the lesson is done without an answer', JSON.parse(await b.js('STORE.answers')).lesson === small.id && !JSON.parse(await b.js('STORE.answers')).results.length);
      await b.js('running.go("try")');
      await throughSmall(l);
      await b.js('running.stop(); lesson(data.lesson)');
      await throughSmall(l, false);
      await sleep(100);
      is('a lesson shown again keeps the answers that the plugin has not read yet', JSON.parse(await b.js('STORE.answers')).results.length === l.questions.length);
      await click('.foot button:last-child');
      is('and the lesson goes to its end', (await SAID()).at(-1) === 'run subject first' && JSON.parse(await b.js('STORE.answers')).results.length === l.questions.length);
      await away(old);
      const newer = await inject(kolahal(`, speak: async (t, lang) => { SAID.push(lang + ' ' + t); if (window.BUSY) throw new Error(BUSY); return true; }, hush() { SAID.push('-'); }`));
      await b.open(file);
      await until(speaker);
      await tap('.speaker');
      is('from 1.29.0 it reads, and keeps that it is on', (await SAID()).at(-1) === `en ${plain(l.move.tasks[0].ask)}` && await b.js('STORE.voice') === '1', (await SAID()).join(' | '));
      await b.js(`BUSY = "Can't speak during a call"; void learn.drawn.solve[${JSON.stringify(l.move.tasks[0].check)}]()`);
      await sleep(150);
      is('a call ends in silence, and the button stays on', await b.js(speaker) && await b.js('STORE.voice') === '1' && b.errors.length === 0, b.errors.join(' '));
      await b.js('BUSY = null; SAID.length = 0');
      await tap('.speaker');
      is('the next tap tries again', (await SAID()).join() === `en ${plain(l.move.tasks[0].done)}` && await b.js('STORE.voice') === '1', (await SAID()).join(' | '));
      await b.js('BUSY = "This phone has no offline voice for English"');
      await tap('.task');
      is('without a voice the button goes', !await b.js(speaker) && await b.js('STORE.voice') === '1' && b.errors.length === 0, b.errors.join(' '));
      await click('.foot button:last-child');
      await away(newer);

      // A link in a text of the plugin runs the plugin with that lesson.
      const linking = await inject(kolahal('', from));
      await b.open(file);
      await until('!!window.learn?.drawn');
      await b.js('running.go("name")');
      await tap('#lesson a.way');
      is('a link in a text opens its lesson in the plugin, which knows the way back', (await SAID()).join() === `run lesson ${aim.split('/').at(-1)} from ${from.id} step name` && await b.js('location.href') === file, `${(await SAID()).join(' | ')} at ${await b.js('location.href')}`);
      await away(linking);

      // Questions off in the plugin: the control in a lesson, and then every lesson.
      const school = await inject(kolahal('', first));
      await b.open(file);
      await until('!!window.learn?.drawn');
      await through(first.key, -1, false);
      await click('.offer .quiet');
      is('a lesson in the plugin can turn questions off', await b.js('STORE.questions') === 'off' && !await asking() && /Questions are off/.test(await words('#lesson')), await asking());
      await away(school);
      for (const one of [first, small]) {
        const without = await inject(kolahal('', one, { questions: 'off' }));
        await b.open(file);
        await until('!!window.learn?.drawn');
        let asks = await asking();
        if (one === small) await throughSmall(data[one.key], false); else await through(one.key, -1, false);
        asks += await asking();
        is(`with questions off ${one.id} asks nothing in the plugin, and is done`, !asks && JSON.parse(await b.js('STORE.answers')).lesson === one.id, asks);
        await away(without);
      }
      await b.open(`${site.url}about/`);
      await b.js(`localStorage.clear()`);
    }

    // Questions turned off: from the end of a lesson, and then nowhere.
    await days(0);
    await b.open(`${site.url}about/`);
    await b.js(`localStorage.clear()`);
    await opened(`${site.url}${first.key}/`, '!!window.learn?.drawn');
    await through(first.key);
    await days(2);
    await opened(site.url, `!!document.querySelector('.go .title')`);
    is('the first page has questions of two days ago', /for today/.test(await words('.again')) && !!await asking());
    await opened(`${site.url}${first.key}/`, '!!window.learn?.drawn');
    await through(first.key, -1, false);
    await click('.offer .quiet');
    is('the control at the end of a lesson turns them off', await b.js(`localStorage['kolahal-learn:questions']`) === 'off' && !await asking() && /switch is on the page You/.test(await words('#lesson')), await asking());
    const PLACES = { home: ['', `!!document.querySelector('.go .title')`], subject: [`${subject}/`, `!!document.querySelector('.is-done')`], search: [`search/?q=${encodeURIComponent(first.title)}`, `!!document.querySelector('.found a')`], review: ['review/', `/Questions are off/.test(document.querySelector('#state').innerText)`], about: ['about/', '!!document.querySelector("h1")'], you: ['you/', `!!document.querySelector('.person')`] };
    for (const [name, [path, ready]] of Object.entries(PLACES)) {
      await opened(site.url + path, ready);
      const asks = await asking(), said = name === 'you' ? '' : /.*\b(questions? (for|today)|check yourself|guess).*/i.exec(await words('body'))?.[0] ?? '';
      is(`with questions off nothing asks: ${name}`, !asks && !said, asks || said);
    }
    await opened(`${site.url}${first.key}/`, '!!window.learn?.drawn');
    const whole = await words('#lesson'), named = data[first.key];
    is('a lesson is one page then: the drawing, what it is, what to remember and the sources', !await b.js(`document.querySelectorAll('#steps').length`) && !await asking() && /Remember/.test(whole) && /Sources/.test(whole) && (named.name.terms ?? []).every(([t]) => !/^[\w ]+$/.test(t) || whole.includes(t)), await asking());
    await b.js(`void learn.drawn.solve[${JSON.stringify(named.move.tasks[0].check)}]()`);
    await until(`document.querySelector('.task').classList.contains('right')`);
    is('and its drawing works', true);
    await b.js('window.here = 1');
    await click('.foot button:last-child');
    await heading(second.title);
    await until(`!!document.querySelector('#lesson .stage svg, #lesson .stage canvas')`);
    is('the next one is a page too', await same() && !await b.js(`document.querySelectorAll('#steps').length`));
    if (small) {
      await opened(`${site.url}${small.key}/`, '!!window.learn?.drawn');
      const asks = await asking();
      await throughSmall(data[small.key], false);
      is('a lesson for small children keeps its steps, and asks nothing', !asks && !await asking() && await b.js(`document.querySelectorAll('#steps button').length`) === 3, asks || await asking());
    }
    const states = JSON.stringify((await own()).states);
    await opened(`${site.url}you/`, `!!document.querySelector('[data-asking-is=off][aria-pressed=true]')`);
    await click('[data-asking-is=on]');
    is('the switch on You turns them on again, with all that was learned', await b.js(`!localStorage['kolahal-learn:questions'] && !document.documentElement.classList.contains('no-questions')`) && JSON.stringify((await own()).states) === states && states !== '{}' && !!await b.js(`document.querySelector('.nav .due')`).catch(() => true));
    await b.js(`localStorage['kolahal-learn:questions'] = 'off'`);
    await opened(`${site.url}review/`, `!!document.querySelector('#rest button')`);
    await click('#rest button');
    await until(`!!document.querySelector('#lesson .big')`);
    is('so does the button on Review, and its questions are there at once', await b.js(`!localStorage['kolahal-learn:questions'] && document.querySelector('.nav a[href$="review/"]').checkVisibility()`));
    await opened(`${site.url}${first.key}/?read`, '!!window.learn?.drawn');
    is('a link with ?read opens a lesson as a page', !await b.js(`document.querySelectorAll('#steps').length`) && !await asking() && !await b.js(`localStorage['kolahal-learn:questions'] ?? ''`));
    await click('#asking');
    is('and its control shows the questions again', await b.js(`document.querySelectorAll('#steps button').length === 3 && !/read/.test(location.search)`) && (await words('#asking')) === "Don't show questions");
    await opened(`${site.url}${first.key}/`, '!!window.learn?.drawn');
    is('without ?read it has its steps', await b.js(`document.querySelectorAll('#steps button').length`) === 3);
    await days(0);
    await b.open(`${site.url}about/`);
    await b.js(`localStorage.clear()`);

    // By keyboard.
    await b.open(site.url);
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    is('the first Tab leads to the content', await b.js(`document.activeElement.className`) === 'skip');

    // Without localStorage.
    const { identifier } = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } })` });
    await b.open(`${site.url}${first.key}/`);
    await through(first.key);
    is('a lesson works without localStorage', true);
    await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });

    // An update: the pages have another version, so the browser loads one whole.
    await b.open(site.url);
    await b.js('window.here = 1');
    const page = join(out, 'about/index.html'), was = readFileSync(page, 'utf8');
    writeFileSync(page, was.replace(made.version, 'other'));
    await b.js(`document.querySelector('.subject').after(Object.assign(document.createElement('a'), { href: ${JSON.stringify(`${site.url}about/`)}, id: 'to-about' }))`);
    await click('#to-about');
    await heading('About');
    await until('document.readyState === "complete"');
    is('a page of another version is loaded whole', !await same());
    writeFileSync(page, was);
    await b.open(`${site.url}about/`);

    // Without a connection.
    await b.open(`${site.url}${second.key}/`);
    await until('!!navigator.serviceWorker.controller');
    await until('!!window.learn?.drawn');
    await sleep(2500);
    await b.open(`${site.url}${subject}/`);
    await sleep(300);
    await site.close();
    await b.open(site.url);
    await until(`!!document.querySelector('.go .title, .try .task:not([hidden])')`);
    is('the first page opens without a connection', true);
    await b.open(`${site.url}${second.key}/`);
    await through(second.key);
    is('a lesson that was opened works without one', true);
    await b.js(`location.href = ${JSON.stringify(`${site.url}${made.lessons.at(-1).key}/`)}`);
    await until(`document.querySelector('h1')?.textContent === 'No connection'`);
    is('one that was not says so', true);
    await days(2);
    await b.open(`${site.url}review/`);
    await until(`!!document.querySelector('#lesson .big')`);
    is('the review works without one', true);
    is('no page asked another host, and no error', b.errors.length === 0, b.errors.join('\n'));
    site = await serve({ dir: out });
  }

  if (pics) {
    mkdirSync(pics, { recursive: true });
    await days(0);
    await b.send('Page.addScriptToEvaluateOnNewDocument', { source: VOICE(false) });
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), done = made.lessons.filter((_, i) => i % 3 !== 2).slice(0, 9);
    const some = { done: Object.fromEntries(done.map((l) => [l.id, today - 2])), last: done.at(-1).id, days: [today - 2, today - 1, today], states: Object.fromEntries(done.flatMap((l, k) => Array.from({ length: 3 }, (_, i) => [`${l.id}:${i}`, { step: 1, due: today + k - 1 }]))) };
    const linking = made.lessons.find((l) => !data[l.key].young && /\[\[/.test(JSON.stringify(data[l.key].name.text)));
    const around = made.lessons.find((l) => data[l.key].needs?.length && made.lessons.filter((x) => data[x.key].needs?.includes(l.id)).length > 2);
    const long = made.paths.filter((p) => p.lessons.length > 9).at(-1) ?? made.paths[0], midway = long.lessons[Math.floor(long.lessons.length / 2)];
    const PAGES = { paths: 'paths/', 'path-page': `paths/${long.id}/`, 'path-lesson': `${midway.key}/?path=${long.id}`, 'path-beside': `${midway.key}/?path=${long.id}`, 'path-search': `search/?q=${encodeURIComponent(long.title.split(' ').at(-1))}`, 'home-path': '', 'home-paths': '', words: 'words/', around: `${around.key}/`, 'around-end': `${around.key}/`, 'search-text': 'search/?q=javascript', 'search-some': 'search/?q=golden%20pendulum', home: '', 'home-back': '', subject: `${subject}/`, groups: 'math/', link: `${linking.key}/`, 'lesson-1': `${first.key}/`, 'lesson-2': `${first.key}/`, 'lesson-3': `${first.key}/`, 'lesson-4': `${first.key}/`, ...(small ? { 'small-subject': `${small.key.split('/')[0]}/`, 'small-lesson': `${small.key}/`, 'small-end': `${small.key}/` } : {}), 'off-home': '', 'off-lesson': `${first.key}/`, 'off-you': 'you/', 'off-review': 'review/', review: 'review/', 'review-later': 'review/', search: 'search/?q=ch', you: 'you/', about: 'about/', lost: '404.html' };
    for (const [name, path] of Object.entries(PAGES).filter(([n]) => !only || n.startsWith(only))) for (const theme of ['light', 'dark']) for (const width of [360, 1200]) {
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
      await b.size(width, width > 500 ? 860 : 780, 1);
      await b.open(`${site.url}about/`);
      await b.js(`localStorage.clear()`);
      if (/back|subject|groups|review|you|search|lesson|off|end|link|around|path/.test(name)) {
        const s = structuredClone(some);
        if (/path/.test(name)) Object.assign(s, { last: long.lessons[2].lesson.id, path: long.id, done: { ...s.done, ...Object.fromEntries(long.lessons.slice(0, 3).map((l) => [l.lesson.id, today])) } });
        if (name === 'review-later') for (const x of Object.values(s.states)) x.due = Math.max(x.due, today + 1);
        if (/^off/.test(name)) await b.js(`localStorage['kolahal-learn:questions'] = 'off'`);
        await b.js(`localStorage['kolahal-learn:a'] = ${JSON.stringify(JSON.stringify(s))}; localStorage['kolahal-learn:back'] = '1'; localStorage['kolahal-learn:people'] = '{"now":"a","list":[{"id":"a","name":"Ada"},{"id":"b","name":"Ben"}]}'`);
      }
      await b.open(`${site.url}${path}`);
      await sleep(500);
      if (name === 'small-lesson' && theme === 'dark') await b.js(`host.reading = true; voiceChanged()`);
      // The steps of a lesson, and the first of its questions after them.
      const step = Number(/^lesson-(\d)/.exec(name)?.[1] ?? 0);
      if (name === 'link') await b.js('running.go("name")');
      if (name === 'around') await b.js(`document.querySelector('.beside').scrollIntoView()`);
      if (name === 'home-paths') await b.js(`document.querySelector('#paths').scrollIntoView({ behavior: 'instant' })`);
      if (name === 'path-beside') await b.js(`document.querySelector('#along').scrollIntoView()`);
      if (name === 'around-end') await b.js(`(document.querySelector('.foot-note').scrollIntoView({ block: 'end' }), scrollTo(0, 1e6))`);
      if (name === 'small-end') await b.js('running.go("keep")');
      for (let i = 1; i < Math.min(step, 3); i++) await click('.foot button:last-child');
      if (step > 3) await click('.offer .tonal');
      await sleep(step ? 300 : 100);
      for (const line of await b.js(SEEN)) is(`${name} ${theme} ${width}: ${line}`, false);
      const tall = Math.min(3000, await b.js('document.documentElement.scrollHeight'));
      if (name === 'home-paths' || width < 500 && !/home|subject|groups|^paths|path-page/.test(name)) writeFileSync(join(pics, `${name}-${theme}-${width}.png`), await b.picture());
      else writeFileSync(join(pics, `${name}-${theme}-${width}.png`), await b.picture({ x: 0, y: 0, width, height: Math.min(tall, width < 500 ? 1700 : 1100) }));
    }
  }
} catch (e) { is(e.message, false); for (const x of b.errors) console.log(x); } finally {
  await b.close();
  await site.close().catch(() => {});
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
}
process.exit(bad.length ? 1 : 0);
