// A phone with the plugin (plugin/learn.js), for the tests: run as Kolahal runs it, with a database and a store that stay, and stand-ins for what it
// shows. Node's own SQLite is the database.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { ROOT, courses } from './data.mjs';
import { data } from './plugin.mjs';

const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
const all = courses(), code = readFileSync(join(ROOT, 'plugin/learn.js'), 'utf8');
const modules = Object.fromEntries(['progress', 'find'].map((name) => { const module = { exports: {} }; new Function('module', readFileSync(join(ROOT, `shared/${name}.js`), 'utf8'))(module); return [name, module.exports]; }));

/** A phone with the plugin: run(line) gives what it showed, as { page, widget, log }. [written] are paths in place of those that are there. */
export function phone(written) {
  const files = data(all, written), sql = new DatabaseSync(':memory:'), kept = new Map();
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
      { show: (p) => { said.page = p; return true; } }, { show: (w) => { said.widget = w; } }, (...t) => said.log.push(...t), { color: (_, t) => t, table: (r) => JSON.stringify(r) }, { step() {} }, (name) => modules[name]);
    return said;
  };
  run('', { name: 'setup' });
  return { run, store, db };
}
