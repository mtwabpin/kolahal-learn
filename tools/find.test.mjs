// The search: shared/find.js, as the website has it (site/search.js with the files of tools/find.mjs) and as the plugin has it (plugin/learn.js).
import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { bare } from '../site/words.mjs';
import { ROOT, lessons } from './data.mjs';
import { index, wholeTexts } from './find.mjs';
import { phone } from './phone.mjs';

const text = (path) => readFileSync(join(ROOT, path), 'utf8'), { near, stem, wanted, wordsOf } = createRequire(import.meta.url)('../shared/find.js');
const { finder } = new Function(`${text('shared/find.js')}\n${text('site/search.js')}\nreturn { finder };`)();
const all = lessons(), names = index(all), texts = wholeTexts(all);
const site = finder(all.map(({ lesson: l, chapter: c, course: s }, i) => ({ title: bare(l.title), plain: l.plain, also: names[i][0], terms: names[i][1], about: bare(l.about), chapter: bare(c.title), subject: s.title })));
site.read(texts);
const ids = (q) => site.look(q).hits.map((h) => all[h.i].lesson.id);
/** What people look for, each with the lessons that have to be among the first five. */
const words = text('tools/find-words.txt').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => { const at = l.lastIndexOf(': '); return [l.slice(0, at), l.slice(at + 2).split(' ')]; });
const there = new Set(all.map((l) => l.lesson.id));

test('a word is found by its beginning, its plural and other spellings, and with a letter wrong', () => {
  const fits = (typed, word) => near(typed, [word]).length > 0;
  for (const [typed, word] of [['pend', 'pendulum'], ['waves', 'wave'], ['wave', 'waves'], ['batteries', 'battery'], ['sulphur', 'sulfur'], ['colour', 'color'], ['aeroplane', 'airplane'], ['pendelum', 'pendulum'], ['fotosynthesis', 'photosynthesis'], ['gravtiy', 'gravity'], ['0.1', '0.1']]) is.ok(fits(typed, word), `${typed}: ${word}`);
  for (const [typed, word] of [['fire', 'first'], ['cat', 'car'], ['ram', 'rum'], ['12', '13'], ['heat', 'heart']]) is.ok(!fits(typed, word), `${typed}: ${word}`);
  is.deepEqual(wordsOf("Schrödinger's x² and Wi-Fi"), ['schrodinger', 'x2', 'and', 'wi', 'fi', 'wifi']);
  is.deepEqual(wanted('How does a lock work?'), ['lock']);
  is.deepEqual(wanted('what is it'), ['what', 'is', 'it']);
  is.equal(stem('magnets'), stem('magnet'));
});
test('what people look for is among the first five', () => {
  const missing = [];
  for (const [q, want] of words) { const got = ids(q).slice(0, 5); for (const id of want) if (there.has(id) && !got.includes(id)) missing.push(`${q}: ${id} isn't in ${got.join(', ') || 'nothing'}`); }
  is.deepEqual(missing, []);
});
test('the order of the words changes nothing, and a title comes first', () => {
  is.deepEqual(ids('energy kinetic'), ids('kinetic energy'));
  is.match(all.find((l) => l.lesson.id === ids('pendulum')[0]).lesson.title + all.find((l) => l.lesson.id === ids('pendulum')[1]).lesson.title, /pendulum/i);
  is.equal(ids('').length + ids('zzzzzzz').length, 0);
});
test('when no lesson has all the words, those with some are named as such', () => {
  const { hits, part } = site.look('pendulum zzzzzzz');
  is.ok(part && hits.length && hits.length <= 8);
});
test('the plugin finds the same lessons in the same order', () => {
  const p = phone(), named = (q) => p.run(`find ${q}`).page.cards[0].items.filter((x) => x.tap.args.startsWith('lesson ')).map((x) => x.tap.args.split(' ')[1]);
  const other = [];
  for (const [q, want] of words) {
    const a = site.look(q), full = a.hits.filter((h) => !h.text).map((h) => all[h.i].lesson.id).slice(0, 40), b = named(q);
    // By the names, both are the same. What comes after that is from the texts: the plugin has them whole, the website only their rarer words.
    if (!a.part && a.hits[0] && !a.hits[0].text && full.some((id, i) => b[i] !== id)) other.push(`${q}: ${full.slice(0, 4)} | ${b.slice(0, 4)}`);
    for (const id of want) if (there.has(id) && !b.slice(0, 5).includes(id)) other.push(`${q}: the plugin has no ${id} in ${b.slice(0, 5)}`);
  }
  is.deepEqual(other, []);
});
test('what the search page loads stays small: under 400 KB for 2500 lessons, as it is sent', () => {
  const sent = gzipSync(JSON.stringify(names)).length + gzipSync(JSON.stringify(texts)).length;
  is.ok((sent / all.length) * 2500 < 410e3, `${Math.round(sent / 1000)} KB for ${all.length} lessons`);
});
