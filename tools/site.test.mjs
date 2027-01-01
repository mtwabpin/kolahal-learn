// The website as it is made: its links, its words for search engines, its colors.
import { strict as is } from 'node:assert';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { THEMES } from '../site/colors.mjs';
import { words } from '../site/words.mjs';
import { lessons } from './data.mjs';
import { build } from './site.mjs';

const top = mkdtempSync(join(tmpdir(), 'learn-test-')), out = join(top, 'learn'), URL_ = 'https://example.org/learn/', made = build({ out, url: URL_ });
after(() => rmSync(top, { recursive: true, force: true }));
const all = readdirSync(out, { recursive: true }).filter((f) => statSync(join(out, f)).isFile());
// film/ is a page of its own, with rules of its own.
const pages = all.filter((f) => f.endsWith('.html') && !f.startsWith('film/')).map((f) => ({ f, html: readFileSync(join(out, f), 'utf8') }));
const values = (html, name) => [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => m[1].replace(/&amp;/g, '&'));

test('every link leads to a file', () => {
  const ids = new Map(pages.map(({ f, html }) => [f, new Set(values(html, 'id'))]));
  for (const { f, html } of pages) {
    const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
    for (const link of [...values(html, 'href'), ...values(html, 'src'), ...values(html, 'data-next'), ...[...html.matchAll(/url=([^"]+)"/g)].map((m) => m[1])]) {
      if (link === canonical || link.startsWith('#') && ids.get(f).has(link.slice(1))) continue;
      const to = new URL(link, URL_ + f.replace(/index\.html$/, ''));
      is.ok(to.href.startsWith(URL_), `${f}: ${link} leaves the site`);
      let path = decodeURIComponent(to.pathname.slice(new URL(URL_).pathname.length));
      if (path === '' || path.endsWith('/')) path += 'index.html';
      if (path === 'film/index.html') continue;
      is.ok(existsSync(join(out, path)), `${f}: ${link} leads to no file`);
      if (to.hash) is.ok(ids.get(path)?.has(to.hash.slice(1)), `${f}: ${link}: no such place`);
    }
  }
});
test('every page has a title, a description, one h1 and its own ids', () => {
  const titles = new Set();
  for (const { f, html } of pages) {
    is.match(html, /<html lang="en"/, f);
    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
    is.ok(title, `${f}: no title`);
    is.ok(/<meta name="description" content="[^"]{10,}">/.test(html), `${f}: no description`);
    is.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${f}: h1`);
    is.equal((html.match(/<main[\s>]/g) ?? []).length, 1, `${f}: main`);
    const ids = values(html, 'id');
    is.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], `${f}: an id twice`);
    if (!html.includes('noindex')) { is.ok(!titles.has(title), `${f}: the title "${title}" is on another page too`); titles.add(title); }
  }
});
test('no page asks another host for anything', () => {
  for (const { f, html } of pages) {
    const asked = [...html.matchAll(/<(?:script|link|img|source|iframe|use|image)\b[^>]*?\s(?:src|href)="([^"]*)"/g)].filter((m) => !m[0].includes('rel="canonical"'));
    for (const m of asked) is.ok(!/^(\w+:)?\/\//.test(m[1]), `${f}: ${m[1]}`);
    if (!html.includes('http-equiv="refresh"')) is.match(html, /default-src 'self'/, f);
  }
  for (const f of all.filter((f) => /^app\/.*\.(js|css)$|^sw\.js$/.test(f))) {
    const hosts = [...readFileSync(join(out, f), 'utf8').matchAll(/\bhttps?:\/\/[^\s'"`)]+/g)].map((m) => m[0]).filter((u) => !u.startsWith('http://www.w3.org/'));
    is.deepEqual(hosts, [], f);
  }
});
test('each lesson has its page, its data and its words', () => {
  const written = Object.fromEntries(lessons().map(({ key, lesson }) => [key, lesson]));
  const list = JSON.parse(readFileSync(join(out, 'data/lessons.json'), 'utf8'));
  is.equal(list.length, made.lessons.length);
  for (const { key, solid, data: file } of list) {
    is.ok(existsSync(join(out, file.replace(/\?.*/, ''))), file);
    const html = readFileSync(join(out, key, 'index.html'), 'utf8'), data = JSON.parse(readFileSync(join(out, 'data', `${key}.json`), 'utf8'));
    is.ok(html.includes(words(written[key])), key);
    is.equal(data.solid, solid);
    is.equal(data.files.length, 2 + (solid ? 1 : 0) + (data.young ? 1 : 0));
    is.equal(data.files.some((f) => /\/young\./.test(f)), !!data.young, key);
    for (const file of data.files) is.ok(existsSync(join(out, file)), `${key}: ${file}`);
  }
});
test('the worker keeps files that are there, and the sitemap names every page', () => {
  const sw = readFileSync(join(out, 'sw.js'), 'utf8'), files = JSON.parse(/FILES = (\[.*?\])/.exec(sw)[1]);
  is.ok(sw.includes(made.version) && files.length > 8);
  for (const f of files) is.ok(existsSync(join(out, f.replace(/\?.*/, ''), /(^|\/)$/.test(f) ? 'index.html' : '')), f);
  is.equal((readFileSync(join(out, 'sitemap.xml'), 'utf8').match(/<loc>/g) ?? []).length, made.pages.length);
});
test('texts can be read in both themes', () => {
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = (rgb) => { const [r, g, b] = rgb.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const [name, t] of Object.entries(THEMES)) {
    const card = channels(t.card), alpha = parseInt(t.tile.slice(7), 16) / 255, tile = channels(t.tile).map((v, i) => v * alpha + card[i] * (1 - alpha));
    for (const c of ['text', 'muted', 'accent', 'good', 'warn', 'bad', 'info', 'link']) {
      for (const [where, on] of [['card', card], ['tile', tile], ['page', channels(t.page)]]) is.ok(contrast(channels(t[c]), on) >= 4.5, `${name}: ${c} on a ${where} is ${contrast(channels(t[c]), on).toFixed(2)}`);
    }
    is.ok(contrast(channels(t['on-accent']), channels(t.accent)) >= 4.5, `${name}: on-accent`);
  }
});
test('first steps come first, and the home page is about the school subjects', () => {
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  is.match(html, /class="card subject of-(\w+)/);
  is.equal(/class="card subject of-([\w-]+)/.exec(html)[1], 'first');
  is.doesNotMatch(/<h1>([^<]*)/.exec(html)[1], /first steps/i);
  is.match(html, /grades 1 and 2/);
});
test('a page teaches first: its questions are at the very end, and nothing before them asks', () => {
  for (const { key, lesson } of lessons()) {
    const html = words(lesson), at = html.indexOf('<section class="asks">');
    is.ok(at > 0 && html.endsWith('</section>'), key);
    is.ok(!/<details|<h2>Questions/.test(html.slice(0, at)), key);
    is.ok(html.slice(0, at).includes('<h2>Remember</h2>') && html.slice(0, at).includes('<h2>Sources</h2>'), key);
    if (lesson.guess) is.ok(!html.slice(0, at).includes(words({ ...lesson, name: { text: [lesson.guess.ask] }, guess: undefined, questions: [] }).split('\n')[0]), `${key}: the first question`);
    is.equal((html.match(/<details>/g) ?? []).length, lesson.questions.length + (lesson.guess ? 1 : 0), key);
  }
});
test('the switch for questions is near the top of You, and what belongs to them can be hidden', () => {
  const read = (f) => readFileSync(join(out, f), 'utf8'), you = read('you/index.html'), css = all.filter((f) => /^app\/site\..*css$/.test(f)).map(read).join('');
  is.ok(you.indexOf('data-asking-is="off"') > 0 && you.indexOf('data-asking-is="off"') < you.indexOf('id="learners"'));
  is.match(you, /Off: lessons are pages to read and try, and nothing asks you anything/);
  is.match(css, /\.no-questions \.asks \{ display: none/);
  for (const { f, html } of pages.filter(({ html }) => html.includes('class="nav"'))) is.match(html, /<a class="asks"[^>]*data-for="review"/, f);
  // The list of chapters on About may have the words: one is called "A fair test".
  for (const f of ['index.html', 'about/index.html']) is.doesNotMatch(read(f).replace(/<script>.*?<\/script>/g, '').replace(/<h2>The lessons<\/h2>\s*<ul>.*?<\/ul>/s, ''), /\b(guess|test)\b/i, f);
});
test('links in texts lead to lessons, without JavaScript too', () => {
  const linked = pages.filter(({ html }) => html.includes('class="way"'));
  is.ok(linked.length > 50, `${linked.length}`);
  for (const { f, html } of pages) is.doesNotMatch(html.replace(/<script>.*?<\/script>/g, ''), /\[\[[a-z]/, f);
});
test('the name that books use is under the title, in the list and on the page, and the words for the search are on neither', () => {
  const { key, lesson } = lessons().find(({ lesson: l }) => l.plain && /^[\w ]+$/.test(l.plain)), [subject] = key.split('/'), read = (f) => readFileSync(join(out, f, 'index.html'), 'utf8');
  is.ok(read(key).includes(`</h1><p class="over">${lesson.plain}</p>`));
  is.ok(read(subject).includes(`<span class="plain-name">${lesson.plain}</span> · `));
  const only = lessons().flatMap(({ key: k, lesson: l }) => (l.also ?? []).map((a) => [k, a, l])).find(([, a, l]) => /^[a-z ]{9,}$/.test(a) && !JSON.stringify({ ...l, also: 0 }).toLowerCase().includes(a));
  is.ok(!read(only[0]).includes(only[1]), only.slice(0, 2).join(': '));
});
test('a subject with more than two groups has their names as headings, and links to them', () => {
  const html = readFileSync(join(out, 'math/index.html'), 'utf8'), links = [...html.matchAll(/<a href="#(group-[\w-]+)">/g)].map((m) => m[1]);
  is.ok(links.length > 2);
  is.deepEqual([...html.matchAll(/<h2 id="(group-[\w-]+)"/g)].map((m) => m[1]), links);
  is.equal((html.match(/<details [^>]* open>/g) ?? []).length, 1);
  is.doesNotMatch(readFileSync(join(out, 'first/index.html'), 'utf8'), /group-/);
});
