#!/usr/bin/env node
// Uses the website as a person would, in a browser without a window: from the first page through a lesson to the next one, the review
// some days later, learners, a file out and in, and all of it without a connection. It makes the site itself, in a folder of its own.
//
//   node tools/try-site.mjs [--out <folder>] [--only <page>]     with pictures of every page, at 380 and 1200 px, light and dark
//
//   --moving    with animations on, as most people have them
//
// Exit status: 0 when all is fine, 1 when something isn't.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { browser, sleep } from './chrome.mjs';
import { lessons } from './data.mjs';
import { serve } from './serve.mjs';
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
/** From the first step of a lesson to its last. wrong is the place of a question to get wrong. */
async function through(key, wrong = -1) {
  const l = data[key];
  await click('.options button:first-child');
  await click('.foot button:last-child');
  for (const [i, t] of l.move.tasks.entries()) {
    await until('!!window.learn?.drawn');
    await b.js(`void learn.drawn.solve[${JSON.stringify(t.check)}]()`);
    await until(`document.querySelector('.task').classList.contains('right')`);
    if (i + 1 < l.move.tasks.length) await click('.task button');
  }
  await click('.foot button:last-child');
  await click('.foot button:last-child');
  for (const [i, q] of l.questions.entries()) { await answer(q, i !== wrong); await click('.foot button:last-child'); }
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
    if (!shown(e) || e.closest('.stage, .slider, #steps, .prose, .skip') || e.matches('.skip')) continue;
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

const first = made.lessons.find((l) => made.lessons.some((m) => m !== l && m.key.startsWith(l.key.split('/').slice(0, 2).join('/')))), second = made.lessons[made.lessons.indexOf(first) + 1];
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
    is('it asks for nothing but a guess', await b.js(`!localStorage.length`));
    await click(`a.subject[href$="${subject}/"]`);
    await heading(first.subject);
    is('home → subject without loading again', await same());
    is('the first chapter is open', await b.js(`document.querySelector('.chapter').open`));
    await click(`[data-lesson="${first.id}"]`);
    await heading(first.title);
    await until(`!!document.querySelector('#lesson .options')`);
    is('subject → lesson without loading again', await same());
    is('the title of the page follows', (await b.js('document.title')).startsWith(first.title));
    await through(first.key, 0);
    const r = await own();
    is('the lesson is kept before its last button', r?.done[first.id] > 20000);
    is('its questions are kept', Object.keys(r.states).length === first.questions, JSON.stringify(r.states));
    await sleep(1800);
    const before = site.asked.length;
    await click('.foot button:last-child');
    await heading(second.title);
    await until(`!!document.querySelector('#lesson .options')`);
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
    await click('.person button:nth-child(2)');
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
    await until(`!!document.querySelector('#lesson .options')`);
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
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), done = made.lessons.filter((_, i) => i % 3 !== 2).slice(0, 9);
    const some = { done: Object.fromEntries(done.map((l) => [l.id, today - 2])), last: done.at(-1).id, days: [today - 2, today - 1, today], states: Object.fromEntries(done.flatMap((l, k) => Array.from({ length: 3 }, (_, i) => [`${l.id}:${i}`, { step: 1, due: today + k - 1 }]))) };
    const PAGES = { home: '', 'home-back': '', subject: `${subject}/`, 'lesson-1': `${first.key}/`, 'lesson-2': `${first.key}/`, 'lesson-3': `${first.key}/`, 'lesson-4': `${first.key}/`, review: 'review/', 'review-later': 'review/', search: 'search/?q=ch', you: 'you/', about: 'about/', lost: '404.html' };
    for (const [name, path] of Object.entries(PAGES).filter(([n]) => !only || n.startsWith(only))) for (const theme of ['light', 'dark']) for (const width of [380, 1200]) {
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
      await b.size(width, width > 500 ? 860 : 780, 1);
      await b.open(`${site.url}about/`);
      await b.js(`localStorage.clear()`);
      if (/back|subject|review|you|search|lesson/.test(name)) {
        const s = structuredClone(some);
        if (name === 'review-later') for (const x of Object.values(s.states)) x.due = Math.max(x.due, today + 1);
        await b.js(`localStorage['kolahal-learn:a'] = ${JSON.stringify(JSON.stringify(s))}; localStorage['kolahal-learn:back'] = '1'; localStorage['kolahal-learn:people'] = '{"now":"a","list":[{"id":"a","name":"Ada"},{"id":"b","name":"Ben"}]}'`);
      }
      await b.open(`${site.url}${path}`);
      await sleep(500);
      const step = Number(/lesson-(\d)/.exec(name)?.[1] ?? 0);
      if (step > 1) { await click('.options button:first-child'); await click('.foot button:last-child'); }
      if (step > 2) for (let i = 2; i < step; i++) { await click('.foot button:last-child'); }
      await sleep(step ? 300 : 100);
      for (const line of await b.js(SEEN)) is(`${name} ${theme} ${width}: ${line}`, false);
      const tall = Math.min(3000, await b.js('document.documentElement.scrollHeight'));
      if (width < 500 && !/home$|subject/.test(name)) writeFileSync(join(pics, `${name}-${theme}-${width}.png`), await b.picture());
      else writeFileSync(join(pics, `${name}-${theme}-${width}.png`), await b.picture({ x: 0, y: 0, width, height: Math.min(tall, width < 500 ? 1700 : 1100) }));
    }
  }
} catch (e) { is(e.message, false); for (const x of b.errors) console.log(x); } finally {
  await b.close();
  await site.close().catch(() => {});
  if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
}
process.exit(bad.length ? 1 : 0);
