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
