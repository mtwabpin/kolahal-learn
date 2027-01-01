// The plugin itself (plugin/learn.js), run as Kolahal runs it: with a database and a store that stay, and stand-ins for what it shows. Node's own SQLite is the
// database. What is looked at: that a lesson counts without an answer, and that nothing asks anything once questions are turned off.
import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT, courses } from './data.mjs';
import { data } from './plugin.mjs';

const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
const all = courses(), files = data(all), code = readFileSync(join(ROOT, 'plugin/learn.js'), 'utf8'), module = { exports: {} };
new Function('module', readFileSync(join(ROOT, 'shared/progress.js'), 'utf8'))(module);

/** A phone with the plugin: run(line) gives what it showed, as { page, widget, log }. */
function phone() {
  const sql = new DatabaseSync(':memory:'), kept = new Map();
  sql.exec("ATTACH ':memory:' AS data");
  const db = {
    exec: (text, values = []) => { sql.prepare(text).run(...values); },
    query: (text, values = []) => sql.prepare(text).all(...values),
    load(name, text, columns) { const s = sql.prepare(text); for (const row of files[name]) s.run(...columns.map((c) => (typeof row[c] === 'object' ? JSON.stringify(row[c]) : typeof row[c] === 'boolean' ? Number(row[c]) : row[c]))); },
    transaction: (act) => act(),
  };
  const store = { get: (k) => kept.get(k) ?? null, set: (k, v) => { if (v === null) kept.delete(k); else kept.set(k, v); } };
  const run = (line = '', event = { name: 'page' }) => {
    const args = line.split(' ').filter(Boolean), said = { log: [] };
    new Function('db', 'store', 'event', 'args', 'argline', 'page', 'widget', 'log', 'fmt', 'setup', 'require', code)(db, store, event, args, line,
      { show: (p) => { said.page = p; return true; } }, { show: (w) => { said.widget = w; } }, (...t) => said.log.push(...t), { color: (_, t) => t, table: (r) => JSON.stringify(r) }, { step() {} }, () => module.exports);
    return said;
  };
  run('', { name: 'setup' });
  return { run, store, db };
}
const school = all.find((s) => s.id !== 'first').chapters[0].lessons, [one, two] = school, small = all.find((s) => s.id === 'first').chapters[0].lessons[0];
/** What the page of a lesson keeps when it is done, and again with its answers: see lessons/lesson.html. */
const does = (p, lesson, results, ago = 0) => p.store.set('answers', JSON.stringify({ learner: 1, at: Date.now() - ago * 864e5, lesson: lesson.id, results: results.map((r, i) => [i, r]) }));
const count = (p, table) => p.db.query(`SELECT count(*) AS n FROM ${table}`)[0].n;
const web = (said) => (said.page?.cards ?? []).filter((c) => c.kind === 'web');
/** Everything a person reads on what was shown, without the card of a lesson and the switch itself. */
const reads = (said) => JSON.stringify([said.page && { ...said.page, cards: said.page.cards.filter((c) => c.kind !== 'web' && c.kind !== 'toggles') }, said.widget, said.log]);
/** A text without the names and short descriptions of lessons and chapters: one may be called "A fair test". What is left is what the plugin itself says. */
const names = all.flatMap((s) => [s, ...s.chapters, ...s.chapters.flatMap((c) => c.lessons)]).flatMap((x) => [x.title, x.about, x.plain]).filter(Boolean).map((t) => JSON.stringify(t).slice(1, -1)).sort((a, b) => b.length - a.length);
const itself = (text) => names.reduce((t, name) => t.replaceAll(name, ''), text);

test('a lesson is done without an answer, and then nothing of it comes back', () => {
  const p = phone();
  does(p, one, [], 3);
  const { page } = p.run();
  is.equal(count(p, 'done'), 1);
  is.equal(count(p, 'states'), 0);
  is.ok(JSON.stringify(page.cards[0]).includes(two.title) && !JSON.stringify(page.cards[0]).includes('Review'));
});
test('its questions come back once they were answered', () => {
  const p = phone();
  does(p, one, one.questions.map(() => true), 2);
  is.match(reads(p.run()), /questions for today/);
  const [card] = web(p.run('review'));
  is.ok(card.data.questions.length >= one.questions.length);
  is.match(reads(p.run('', { name: 'widget' })), /Review/);
});
test('with questions turned off nothing asks: not the pages, the review, practice, the search, the widget or the log', () => {
  const p = phone(), subject = all.find((s) => s.id !== 'first').id;
  does(p, one, one.questions.map(() => false), 2);
  p.run();
  const before = count(p, 'states'), on = p.run().page.cards.find((c) => c.kind === 'toggles');
  is.equal(on.items[0].on, true);
  const off = p.run(on.items[0].tap.args).page.cards.find((c) => c.kind === 'toggles');
  is.equal(off.items[0].on, false);
  is.ok(on.footer.length <= 60, 'Kolahal cuts a footer after 60 characters');
  for (const [line, event] of [[''], [`subject ${subject}`], ['subject first'], ['learners'], ['', { name: 'widget' }], [`find ${one.title}`]]) {
    const said = p.run(line, event);
    is.doesNotMatch(itself(reads(said)), /\b(questions? |review|practice|guess|quiz)/i, line || 'home');
    is.equal(web(said).length, 0);
  }
  for (const line of ['review', `practice ${subject}`]) { const said = p.run(line); is.equal(web(said).length, 0, line); is.match(reads(said), /Questions are off/); }
  for (const l of [one, small]) is.equal(web(p.run(`lesson ${l.id}`))[0].data.questions, undefined);
  is.equal(count(p, 'states'), before, 'what was learned stays');
  p.run(off.items[0].tap.args);
  is.match(reads(p.run()), /questions for today/, 'and is there again when they are turned on');
});
/** Every tap on what was shown, as the args it runs with. */
const taps = (said) => [...JSON.stringify(said.page).matchAll(/"args":"([^"]*)"/g)].map((m) => m[1]);
test('a subject with groups lists its chapters under their names, and a chapter opens with its group', () => {
  const p = phone(), s = all.find((x) => x.chapters.some((c) => c.group)), names = [...new Set(s.chapters.map((c) => c.group))], { page } = p.run(`subject ${s.id}`);
  is.deepEqual(page.cards.map((c) => c.title), names);
  is.ok(page.cards.length < 8, 'a page has 8 cards at most, and "Go on" is one of them');
  is.deepEqual(page.cards.flatMap((c) => c.items.map((i) => i.title)), s.chapters.map((c) => c.title));
  const last = s.chapters.at(-1), { page: group } = p.run(`chapter ${s.id}/${last.id}`), [card] = group.cards;
  is.equal(group.title, last.group);
  is.equal(card.kind, 'contents');
  is.deepEqual(card.sections.filter((x) => x.open).map((x) => x.title), [last.title]);
  is.equal(card.sections.length, s.chapters.filter((c) => c.group === last.group).length);
  for (const x of s.chapters) { const { page: one } = p.run(`chapter ${s.id}/${x.id}`); is.ok(JSON.stringify(one).length < 60000 && one.cards[0].sections.filter((c) => c.items.some((i) => i.now)).length <= 1, x.id); }
  // Once something is done, the way on is at the top.
  does(p, s.chapters[0].lessons[0], []);
  p.run();
  is.equal(p.run(`subject ${s.id}`).page.cards[0].title, 'Go on');
});
test('a subject without groups shows its lessons at once', () => {
  const s = all.find((x) => x.chapters.every((c) => !c.group)), { page } = phone().run(`subject ${s.id}`);
  is.deepEqual(page.cards.map((c) => c.kind), ['contents']);
  is.ok(taps({ page }).includes(`lesson ${s.chapters[0].lessons[0].id}`));
});
test('the name that books use is in every list, and nothing is shown of the words for the search', () => {
  const p = phone(), { lesson, chapter, course } = all.flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ course, chapter, lesson })))).find(({ lesson: l, course: c }) => l.plain && l.also && c.chapters[0].group);
  for (const line of [`chapter ${course.id}/${chapter.id}`, `find ${lesson.title}`, `lesson ${lesson.id}`]) is.ok(reads(p.run(line)).includes(lesson.plain), line);
  is.ok(!reads(p.run(`chapter ${course.id}/${chapter.id}`)).includes(lesson.also.at(-1)));
});
test('a lesson that was opened by a link leads back to the one with the link', () => {
  const p = phone();
  is.equal(p.run(`lesson ${two.id}`).page.buttons, undefined);
  const { page } = p.run(`lesson ${two.id} from ${one.id}`);
  is.deepEqual(page.buttons.map((b) => b.args), [`lesson ${one.id}`]);
  is.equal(p.run(`lesson ${two.id} from nowhere`).page.buttons, undefined);
  for (const l of [one, two]) is.ok(p.run(`lesson ${l.id}`).page.subtitle.length <= 80);
});
