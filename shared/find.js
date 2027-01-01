// How lessons are found by words: the same rules in the plugin and on the website. Only plain functions.
//
// A text is taken apart into words without accents, endings or capitals (wordsOf). A word that was typed fits a word of a lesson when it is the
// same or begins it. When nothing at all fits it, it may be misspelled: then one wrong letter is forgiven, two in a long word (near).
// What a lesson has is a list of phrases, each in a field: its title counts most, then the name books use and the words people look for, then
// the words it explains, what it is about and its chapter with its subject (score).
'use strict';

/** The fields of a lesson, and how much each counts. */
const FIELDS = { title: 12, plain: 9.5, also: 8.5, term: 6, about: 4, chapter: 3 };
/** Words that say nothing about what is looked for. They are left out of what was typed, unless there is nothing else. */
const EMPTY = new Set(('a an the of in on at to for from by and or is are was were be been do does did doing how what whats why when where which who can could should would will i you it its me my your we our they their this that these those '
  + 'there with thing things as if so vs versus about into out up not no have has had get gets make makes explain explained meaning mean means define definition formula lesson lessons').split(' '));
/** One spelling for the two that English has: these begin or are in a word. */
const SPELLING = [[/sulph/, 'sulf'], [/aeroplan/, 'airplan'], [/^haem/, 'hem'], [/^oes/, 'es'], [/rrhoe/, 'rrhe'], [/^(cen|me|li|fi|thea)tre/, '$1ter'], [/aluminium/, 'aluminum'],
  [/(..)is(e|es|ed|er|ers|ing|ation|ations)$/, '$1iz$2'], [/(..[^aeiou])our/, '$1or'], [/([^aeiou])yse/, '$1yze'], [/ogue$/, 'og'], [/ll(ed|ing|er|ers)$/, 'l$1']];
const stems = new Map();
/** A word without its ending: waves, wave and waving are one. What comes out needn't be a word, as long as it is the same for all of them. */
function stem(word) {
  let w = stems.get(word);
  if (w !== undefined) return w;
  w = word;
  if (w.length > 3 && !/\d/.test(w) && w !== 'lens') {
    if (w.length > 4) for (const [from, to] of SPELLING) w = w.replace(from, to);
    if (w.endsWith('ies') && w.length > 4) w = `${w.slice(0, -3)}y`; else if (w.endsWith('es')) w = w.slice(0, -2); else if (/[^sui]s$/.test(w)) w = w.slice(0, -1);
    const cut = /^(.*[aeiouy].*?)(ing|ed)$/.exec(w);
    if (cut && cut[1].length > 2 && !w.endsWith('eed')) w = cut[1];
    w = w.replace(/e$/, '').replace(/([^aeiou0-9])\1$/, '$1');
  }
  stems.set(word, w);
  return w;
}
/** A text in small letters, without accents: ² is 2, ä is a. */
const flatten = (text) => (/^[\x20-\x7e]*$/.test(text) ? text : text.normalize('NFKD').replace(/\p{M}/gu, '').replace(/[‘’]/g, "'").replace(/ß/g, 'ss').replace(/[‐‑]/g, '-')).toLowerCase().replace(/'s\b|'/g, '');
/** The words of a text, each as it is written. One with a hyphen is there in its parts and as a whole: wi-fi is wi, fi and wifi. */
function wordsOf(text) {
  const t = flatten(String(text)), out = t.match(/\d+(?:[.,]\d+)+|[\p{L}\p{N}]+/gu) ?? [];
  if (t.includes('-')) for (const m of t.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+/gu) ?? []) out.push(m.replace(/-/g, ''));
  return out;
}
/** How many of these words say something: 1 at least. */
const sizeOf = (words) => words.reduce((n, w) => n + (EMPTY.has(w) ? 0 : 1), 0) || 1;
/** What is looked for: the words typed that say something, 6 at most. */
function wanted(text) {
  const all = [...new Set((flatten(String(text)).match(/\d+(?:[.,]\d+)+|[\p{L}\p{N}]+/gu) ?? []))], full = all.filter((w) => !EMPTY.has(w));
  // "How does a lock work", "how do clouds form": here work isn't the one of physics.
  const list = all[0] === 'how' && full.length > 1 ? full.filter((w) => !/^(works?|forms?|formed|happens?)$/.test(w)) : full;
  return (list.length ? list : all).slice(0, 6);
}

/** A word by its sound, as far as letters tell: fracshuns is fractions. */
const sound = (w) => { let s = sounds.get(w); if (s === undefined) sounds.set(w, s = heardAs(w)); return s; };
const sounds = new Map(), masks = new Map();
/** Which letters are in a word, as the bits of a number. */
const letters = (w) => { let m = masks.get(w); if (m === undefined) { m = 0; for (let i = 0; i < w.length; i++) m |= 1 << (w.charCodeAt(i) & 31); masks.set(w, m); } return m; };
const heardAs = (w) => w.replace(/[tsc]ion|shun|tian|cian/g, 'shn').replace(/ph/g, 'f').replace(/c(?=[eiy])/g, 's').replace(/ck|c|q/g, 'k').replace(/x/g, 'ks').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');
/** Whether one word becomes the other with [most] changes at most: a letter more, less or another, or two that changed places. */
function close(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return false;
  let before = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      let n = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, before[j - 2] + 1);
      row.push(n);
      if (n < least) least = n;
    }
    if (least > most) return false;
    before = last;
    last = row;
  }
  return last[b.length] <= most;
}
/** Which of [words] fit the one that was typed, and how well: [[place, 0 to 1], …]. */
function near(typed, words) {
  const s = stem(typed), out = [], long = typed.length;
  words.forEach((w, i) => {
    if (w === typed) out.push([i, 1]);
    else if (stem(w) === s) out.push([i, 0.9]);
    else if (long > 1 && (w.startsWith(typed) || (s.length > 3 && w.startsWith(s)))) out.push([i, 0.5 + 0.35 * Math.min(1, long / w.length)]);
  });
  // Where the word itself is there, longer ones that begin like it say less: ram isn't a ramp.
  if (out.some(([, n]) => n > 0.85)) return out.map(([i, n]) => [i, n > 0.85 ? n : n / 2]);
  if (out.length || long < 4 || /\d/.test(typed)) return out;
  const heard = sound(s), most = long > 8 ? 2 : 1, mine = letters(typed);
  /** Words that share few letters can't be close: most are ruled out by that. */
  const alike = (w, n) => { let x = mine ^ letters(w), k = 0; for (; x; x &= x - 1) k++; return k <= 2 * n && close(typed, w, n); };
  words.forEach((w, i) => {
    if (w.length < 4 || /\d/.test(w)) return;
    const t = stem(w);
    if (sound(t) === heard) out.push([i, 0.6]);
    else if (t.length > 4 && s.startsWith(t) && s.length - t.length < 5) out.push([i, 0.55]);
    else if (long > 4 && alike(w, 1)) out.push([i, 0.5]);
    else if (most > 1 && alike(w, 2)) out.push([i, 0.35]);
  });
  // Of guesses only the best ones.
  const best = Math.max(0, ...out.map(([, n]) => n));
  return out.filter(([, n]) => n > best - 0.06);
}

/**
 * How well a lesson fits. phrases: [[field, [word, …], size], …], where size is how many of the words say something (sizeOf), fits: for each word that was typed what it is worth in each word of a lesson
 * (fits[t][word], from near). Gives { all, score, at, each }: how many of the typed words are in it, the place of the phrase that says most, and what
 * each typed word is worth. null when it has none of them.
 */
function score(phrases, fits) {
  const n = fits.length, each = new Array(n).fill(0);
  let best = 0, at = -1, most = 0, term = -1, more = 0;
  for (let p = 0; p < phrases.length; p++) {
    // A chapter's name is the same for all its lessons: a guess isn't enough there, nor engineering for engine.
    const [field, words, size] = phrases[p], weight = FIELDS[field];
    let sum = 0, found = 0, hit = 0;
    for (let t = 0; t < n; t++) {
      const fit = fits[t];
      let top = 0;
      for (let w = 0; w < words.length; w++) { const v = fit[words[w]]; if (v > top && (v > 0.43 || field !== 'chapter')) top = v; }
      if (!top) continue;
      found++;
      sum += top;
      if (top > 0.85) hit++;
      if (top * weight > each[t]) each[t] = top * weight;
    }
    if (!found) continue;
    // All words in one phrase count more than the same words here and there, and a short phrase more than a long one.
    const value = (weight * sum * (0.7 + 0.3 * Math.min(1, hit / size)) * (found === n ? 1 : 0.6)) / n;
    // When its chapter has the words too, they are what the lesson is about: those on gravity come before one on a center of gravity.
    if (field === 'chapter' && found === n && best > value) more = 1.5;
    if (value > best) { best = value; at = p; }
    if (field === 'term' && found === n && value > most) { most = value; term = p; }
  }
  // The words for the search are never shown. Where the lesson explains the same word, that says why it is here.
  if (term >= 0 && phrases[at][0] === 'also') at = term;
  const all = each.filter(Boolean).length;
  return all ? { all, score: Math.max(best, (each.reduce((a, b) => a + b, 0) / n) * 0.65) + more, at, each } : null;
}
/**
 * The lessons in the order they are shown, from { i, …score }: those with all [n] words, best first. When there are none, those with some of them, and
 * then a word that few lessons have counts more: in "golden ratio box" it isn't box that says what is looked for.
 */
function ordered(list, n) {
  const best = (a, b) => b.score - a.score || a.i - b.i, full = list.filter((s) => s.all === n);
  if (full.length) return full.sort(best);
  const rare = Array.from({ length: n }, (_, t) => 1 / Math.log2(2 + list.filter((s) => s.each[t]).length));
  return list.map((s) => ({ ...s, score: s.each.reduce((sum, v, t) => sum + v * rare[t], 0) })).sort(best);
}
/**
 * What is shown for [n] words: { hits, part }. list is what score gave for the lessons, and texts gives the numbers of the lessons that have all words in
 * their text, in case the names don't give enough. A hit has text: true where the words are only there. part: no lesson has all words, these have some.
 */
function together(list, n, texts) {
  const some = ordered(list, n), full = some[0]?.all === n;
  if (full && some.length > 7) return { hits: some, part: false };
  const had = new Map(some.map((s) => [s.i, s])), more = texts().filter((i) => !full || !had.has(i)).map((i) => ({ score: 0, at: -1, ...had.get(i), i, text: true })).sort((a, b) => b.score - a.score || a.i - b.i);
  if (full) return { hits: [...some, ...more], part: false };
  // A lesson with one of the words in its name can be the one, where the others have them only in their text.
  if (more.length) { const there = new Set(more.map((s) => s.i)); return { hits: [...more, ...some.filter((s) => !there.has(s.i)).slice(0, Math.max(3, 8 - more.length))], part: false }; }
  return { hits: some.slice(0, 8), part: some.length > 0 };
}
/** Of things with a title and a sentence, such as paths, those with all words: { above, below }, places in [list]. Above are those with all of them in the title. */
function titled(list, text) {
  const typed = wanted(text).map((t) => [t, stem(t)]), above = [], below = [];
  const has = (words, [t, s]) => words.some((w) => stem(w) === s || (t.length > 1 && w.startsWith(t)) || (s.length > 3 && w.startsWith(s)));
  if (typed.length) list.forEach((p, i) => {
    const title = wordsOf(p.title), all = [...title, ...wordsOf(p.about)];
    if (typed.every((t) => has(title, t))) above.push(i); else if (typed.every((t) => has(all, t))) below.push(i);
  });
  return { above, below };
}

if (typeof module !== 'undefined') module.exports = { FIELDS, EMPTY, stem, wordsOf, sizeOf, wanted, near, score, together, titled };
