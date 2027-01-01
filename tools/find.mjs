// The files that the search of the website reads, and what the plugin's Find reads. The rules are in shared/find.js.
import { createRequire } from 'node:module';
import { bare } from '../site/words.mjs';

export const { EMPTY, stem, wordsOf } = createRequire(import.meta.url)('../shared/find.js');
export const clean = (t) => bare(String(t));

/** What a lesson can be found by, without the words of its text: one text for each thing, as shared/find.js scores them. */
export const phrases = (lesson, chapter, subject) => [lesson.title, lesson.plain ?? '', ...(lesson.also ?? []), ...(lesson.name.terms ?? []).map(([t]) => t), lesson.about, `${chapter} ${subject}`].filter(Boolean).map(clean);

/** Beside the list of lessons, in its order: [[other names], [[term, meaning], …]] for each. */
export const index = (list) => list.map(({ lesson: l }) => [l.also ?? [], (l.name.terms ?? []).map(([t, d]) => [clean(t), clean(d)])]);

/** The texts of a lesson that are read, without what the index has already. */
function texts(lesson) {
  const out = [], walk = (v) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!/^(id|visual|check|options|unit|until|sources|plain|also|needs|picture)$/.test(k) || (k === 'options' && Array.isArray(x))) walk(x); };
  walk(lesson);
  return out;
}
/**
 * The words of the lessons' texts that they aren't found by otherwise: a line for each word with the lessons that have it, as steps in base 36.
 * A word that is in more than 2 of 100 lessons says little: it stands there alone.
 */
export function wholeTexts(list) {
  const all = new Map(), most = Math.max(8, list.length * 0.02);
  list.forEach(({ lesson, chapter, course }, i) => {
    const has = new Set(phrases(lesson, chapter.title, course.title).flatMap(wordsOf).map(stem));
    for (const w of new Set(texts(lesson).map(clean).flatMap(wordsOf).filter((w) => w.length > 2 && !EMPTY.has(w)).map(stem))) if (!has.has(w)) { if (!all.has(w)) all.set(w, []); all.get(w).push(i); }
  });
  return [...all].sort(([a], [b]) => (a < b ? -1 : 1)).map(([w, at]) => (at.length > most ? w : `${w} ${at.map((n, i) => (n - (i ? at[i - 1] : 0)).toString(36)).join(' ')}`)).join('\n');
}

/** Each word that a lesson of the plugin is found by, with the numbers of its lessons in the whole list (i in data/<subject>.json). */
export function vocabulary(list) {
  const all = new Map();
  list.forEach(({ lesson, chapter, course }, i) => { for (const w of new Set(phrases(lesson, chapter.title, course.title).flatMap(wordsOf))) { if (!all.has(w)) all.set(w, []); all.get(w).push(i); } });
  return [...all].sort(([a], [b]) => (a < b ? -1 : 1)).map(([word, at]) => ({ word, stem: stem(word), at: at.join(' ') }));
}
