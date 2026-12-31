// The plugin's files: every lesson is in the data once, its drawing is in its chapter's bundle, and each bundle can be read as one script.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { courses } from './data.mjs';
import { data, drawings } from './plugin.mjs';

const all = courses(), files = data(all);

test('every lesson is a row of its subject, with its chapter', () => {
  const chapters = new Set(files['chapters.json'].map((c) => c.id)), seen = new Set();
  for (const s of files['subjects.json']) {
    for (const row of files[`${s.id}.json`]) {
      assert.ok(chapters.has(row.chapter), `${row.id}: no chapter ${row.chapter}`);
      assert.ok(!seen.has(row.id), `${row.id} is there twice: the plugin finds a lesson by its id alone`);
      seen.add(row.id);
      assert.doesNotMatch(row.words, /[$*`[\]]/, `${row.id}: marks in the words of the search`);
    }
  }
  assert.equal(seen.size, all.flatMap((s) => s.chapters).flatMap((c) => c.lessons).length);
});

test("a chapter's drawings are one script, each under its name", () => {
  const bundles = drawings(all);
  for (const s of all) for (const c of s.chapters) {
    const text = bundles[`${s.id}-${c.id}.js`], found = [];
    new Function('learn', 'window', 'document', text);
    for (const [, name] of text.matchAll(/^visual\(\s*['"]([^'"]+)['"]/gm)) found.push(name);
    for (const l of c.lessons) assert.ok(found.includes(l.move.visual), `${s.id}/${c.id}: no drawing ${l.move.visual}`);
  }
});

test('a file of data is small enough for the setup', () => {
  for (const [name, rows] of Object.entries(files)) assert.ok(JSON.stringify(rows).length < 8e6, `${name} is too large`);
});
