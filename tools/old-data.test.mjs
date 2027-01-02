// After an update the plugin runs with the lessons of the version before until the new ones are downloaded, for days perhaps. So its
// code has to work with the tables of every version: each form they have had is below. Add the form that was there before you change one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { data } from './plugin.mjs';

const require = createRequire(import.meta.url), at = (f) => new URL(`../${f}`, import.meta.url);
const SUBJECTS = 'id TEXT PRIMARY KEY, n INTEGER, title TEXT, about TEXT, icon TEXT', WORDS = 'word TEXT PRIMARY KEY, stem TEXT, at TEXT';
const FORMS = {
  '1.0 to 2.1': {
    subjects: SUBJECTS,
    chapters: 'id TEXT PRIMARY KEY, subject TEXT, n INTEGER, title TEXT, level TEXT',
    lessons: 'id TEXT PRIMARY KEY, chapter TEXT, n INTEGER, title TEXT, about TEXT, minutes INTEGER, solid INTEGER, words TEXT, lesson TEXT',
  },
  '2.1, later': {
    subjects: SUBJECTS,
    chapters: 'id TEXT PRIMARY KEY, subject TEXT, n INTEGER, title TEXT, level TEXT, part TEXT',
    lessons: 'id TEXT PRIMARY KEY, chapter TEXT, n INTEGER, title TEXT, plain TEXT, about TEXT, minutes INTEGER, solid INTEGER, words TEXT, also TEXT, needs TEXT, lesson TEXT',
  },
  '2.2': {
    subjects: SUBJECTS,
    chapters: 'id TEXT PRIMARY KEY, subject TEXT, n INTEGER, title TEXT, level TEXT, part TEXT',
    lessons: 'id TEXT PRIMARY KEY, chapter TEXT, n INTEGER, title TEXT, plain TEXT, about TEXT, minutes INTEGER, solid INTEGER, words TEXT, also TEXT, needs TEXT, i INTEGER, lesson TEXT',
    words: WORDS,
  },
};
const SOURCE = readFileSync(at('plugin/learn.js'), 'utf8'), files = data();

/** A phone with its database and its store: run(args, event) runs the plugin, and gives the pages, widgets and lines it showed. */
function phone() {
  const db = new DatabaseSync(':memory:'), kept = new Map();
  db.exec("ATTACH ':memory:' AS data");
  const query = (sql, values = []) => db.prepare(sql).all(...values).map((r) => ({ ...r }));
  const run = (args = [], event = undefined) => {
    const pages = [], lines = [], widgets = [];
    const host = {
      args, event, argline: args.join(' '), console,
      require: (name) => require(at(`shared/${name}.js`).pathname),
      store: { get: (k) => kept.get(k) ?? null, set: (k, v) => { if (v == null) kept.delete(k); else kept.set(k, String(v)); } },
      db: {
        query, exec: (sql, values = []) => { db.prepare(sql).run(...values); }, transaction: (f) => f(),
        load: (file, sql, fields) => { const put = db.prepare(sql); db.exec('BEGIN'); for (const row of files[file]) put.run(...fields.map((f) => { const v = row[f]; return v == null ? null : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'boolean' ? Number(v) : v; })); db.exec('COMMIT'); },
      },
      setup: { step() {} }, page: { show: (p) => { pages.push(p); return true; }, log: (p) => pages.push(p) }, widget: { show: (w) => widgets.push(w) },
      log: (...l) => lines.push(...l), fmt: { color: (_, t) => t, table: (t) => JSON.stringify(t) },
    };
    new Function(...Object.keys(host), SOURCE)(...Object.values(host));
    return { page: pages.at(-1), widget: widgets[0], lines };
  };
  return { db, kept, run };
}
/** The tables as this version makes them, and then in the form of an older one, with what that had. */
function aged(form) {
  const p = phone();
  p.run([], { name: 'setup' });
  if (!form) return p;
  for (const table of ['subjects', 'chapters', 'lessons', 'words']) {
    p.db.exec(`ALTER TABLE data.${table} RENAME TO new_${table}`);
    if (!form[table]) continue;
    const columns = form[table].split(', ').map((c) => c.split(' ')[0]).join(', ');
    p.db.exec(`CREATE TABLE data.${table} (${form[table]})`);
    p.db.exec(`INSERT INTO data.${table} (${columns}) SELECT ${columns} FROM data.new_${table} ORDER BY rowid`);
  }
  for (const table of ['subjects', 'chapters', 'lessons', 'words']) p.db.exec(`DROP TABLE data.new_${table}`);
  return p;
}
const items = (page) => page.cards.flatMap((c) => [...(c.items ?? []), ...(c.sections ?? []).flatMap((s) => s.items)]);

for (const [name, form] of [['this version', null], ...Object.entries(FORMS)]) {
  test(`every page opens with the lessons of ${name}`, () => {
    const { run, kept } = aged(form), waits = (p) => p.cards.some((c) => c.kind === 'text' && /New lessons/.test(c.text));
    const home = run().page;
    assert.equal(waits(home), !!form, 'the first page says that new lessons are on their way, and only then');
    assert.ok(items(home).some((i) => i.title === 'Physics'));
    for (const args of [['subject', 'physics'], ['physics'], ['subject', 'engineering'], ['chapter', 'physics/motion']]) assert.ok(items(run(args).page).length > 2, args.join(' '));
    const lesson = files['physics.json'][0].id, open = run(['lesson', lesson]).page;
    assert.equal(open.cards[0].data.lesson.title, files['physics.json'][0].title);
    assert.ok(items(run(['find', 'pendulum']).page).some((i) => /pendulum/i.test(i.title + i.detail)), 'a search finds lessons');
    assert.ok(items(run(['pendulum']).page).length);
    // What a lesson saved by itself is kept, and the widget, the review and practice go on from it.
    kept.set('answers', JSON.stringify({ learner: 1, at: Date.now() - 2 * 86400000, lesson, results: files['physics.json'][0].lesson.questions?.map((_, i) => [`${lesson}:${i}`, true]) ?? [[`${lesson}:0`, true]] }));
    assert.ok(items(run().page).some((i) => /1 of/.test(i.detail)), 'the lesson counts as done');
    assert.ok(run([], { name: 'widget' }).widget.items.length > 2);
    for (const args of [['paths'], ['review'], ['practice', 'physics'], ['learners'], ['questions', 'off'], ['questions', 'on']]) assert.ok(run(args).page, args.join(' '));
  });
}
