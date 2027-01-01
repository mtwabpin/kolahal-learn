// The plugin's files: every lesson is in the data once, its drawing is in its chapter's bundle, and each bundle can be read as one script.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { courses } from './data.mjs';
import { data, drawings, plugin } from './plugin.mjs';

const all = courses(), files = data(all);

test('every lesson is a row of its subject, with its chapter', () => {
  const chapters = new Set(files['chapters.json'].map((c) => c.id)), seen = new Set();
  for (const s of all) {
    for (const row of files[`${s.id}.json`]) {
      assert.ok(chapters.has(row.chapter), `${row.id}: no chapter ${row.chapter}`);
      assert.ok(!seen.has(row.id), `${row.id} is there twice: the plugin finds a lesson by its id alone`);
      seen.add(row.id);
      assert.doesNotMatch(row.words, /\$[^$\n]+\$|\*\*|`|\[[a-f]:/, // a lone $ or * is code
        `${row.id}: marks in the words of the search`);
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

test('a file of data is small enough for the setup, and there are 20 at most', () => {
  assert.ok(Object.keys(files).length <= 20, `${Object.keys(files).length} files`);
  for (const [name, rows] of Object.entries(files)) assert.ok(JSON.stringify(rows).length < 8e6, `${name} is too large`);
});

test('its code can be read: the repositories of plugins take no line over 300 characters', () => {
  for (const f of ['plugin/learn.js', 'shared/find.js', 'shared/progress.js']) readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').forEach((l, i) => assert.ok(l.length <= 300, `${f}:${i + 1} has ${l.length}`));
});

test('every file that the plugin names is there', () => {
  const out = mkdtempSync(join(tmpdir(), 'learn-plugin-'));
  try {
    const { to } = plugin(out), code = readFileSync(join(to, 'learn.js'), 'utf8'), named = (k) => [...code.matchAll(new RegExp(`^// @${k} (.*)`, 'gm'))].flatMap((m) => m[1].split(', '));
    for (const f of named('web')) assert.ok(existsSync(join(to, 'web', f)), f);
    for (const f of named('data')) assert.ok(existsSync(join(to, 'data', f)), f);
    for (const f of named('modules')) assert.ok(existsSync(join(to, 'modules', `${f}.js`)), f);
    assert.ok(named('web').includes('young.js'));
  } finally { rmSync(out, { recursive: true, force: true }); }
});
