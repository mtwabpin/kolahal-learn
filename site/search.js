// The search of the website: what shared/find.js needs to go through all lessons at each letter. Only plain functions, so the tests have them too.
// tools/site.mjs puts shared/find.js before it in one file, which only the search page loads, and makes the two files it reads (tools/find.mjs).

/**
 * A search in [all], a list of { title, plain, also, terms: [[word, meaning]], about, chapter, subject }. look(text) gives { hits, part, typed, marks }: hits are
 * { i, field, at, text } with the place of the lesson, what fits best, for a term which one, and whether it is found only by its text. part: no lesson has all the words, and
 * these have some. typed: the words that were looked for,
 * and marks: what to mark in a text.
 * read(text) adds the words of the lessons' whole texts, for when there is nothing better: lines of a word and the lessons that have it,
 * as the steps from one to the next, in base 36. A word alone is in so many lessons that it says nothing.
 */
function finder(all) {
  const ids = new Map(), words = [], places = [];
  const id = (w) => { let n = ids.get(w); if (n === undefined) { ids.set(w, n = words.length); words.push(w); } return n; };
  // The same chapter and the same words come often.
  const had = new Map(), cut = (t) => { let l = had.get(t); if (!l) { const w = wordsOf(t); had.set(t, l = [Uint16Array.from(w, id), sizeOf(w)]); } return l; };
  const lessons = all.map((l) => {
    const list = [['title', ...cut(l.title)]], from = [0];
    const add = (field, t, k = 0) => { list.push([field, ...cut(t)]); from.push(k); };
    if (l.plain) add('plain', l.plain);
    for (const t of l.also ?? []) add('also', t);
    (l.terms ?? []).forEach(([t], k) => add('term', t, k));
    add('about', l.about);
    add('chapter', `${l.chapter} ${l.subject}`);
    places.push(from);
    return list;
  });
  had.clear();
  // Which lessons have a word, so that only those are looked at.
  const where = words.map(() => []);
  lessons.forEach((l, i) => { for (const [, list] of l) for (const w of list) if (where[w].at(-1) !== i) where[w].push(i); });
  // What a typed word fits: { fit, of }, its worth in each word, and the lessons with one of these.
  const kept = new Map();
  let texts = null, names = [];
  const fitOf = (typed) => {
    if (!kept.has(typed)) {
      const fit = new Float32Array(words.length), of = new Set();
      for (const [n, v] of near(typed, words)) { fit[n] = v; for (const i of where[n]) of.add(i); }
      if (kept.size > 200) kept.clear();
      kept.set(typed, { fit, of });
    }
    return kept.get(typed);
  };
  const shown = ({ i, at, text }) => ({ i, text, field: at < 0 ? '' : lessons[i][at][0], at: at < 0 ? 0 : places[i][at] });
  return {
    /** The first misspelled word takes longest: this is done before it is typed. */
    warm() { near('qqqqq', words); },
    read(text) {
      texts = new Map();
      for (const line of text.split('\n')) { const k = line.indexOf(' '); if (k < 0) texts.set(line, ''); else texts.set(line.slice(0, k), line.slice(k + 1)); }
      names = [...texts.keys()];
    },
    look(text) {
      const typed = wanted(text), marks = typed.flatMap((t) => [t, stem(t)]).filter((t, i) => i % 2 === 0 || t.length > 3), fitting = typed.map(fitOf), fits = fitting.map((f) => f.fit), some = [];
      if (!typed.length) return { hits: [], part: false, typed, marks };
      for (const i of new Set(fitting.flatMap((f) => [...f.of]))) { const s = score(lessons[i], fits); if (s) some.push({ i, ...s }); }
      const { hits, part } = together(some, typed.length, () => {
        if (!texts) return [];
        // For each word the lessons that have it, or none where it says nothing.
        const sets = typed.map((t, n) => {
          const s = stem(t), set = new Set(some.filter((x) => x.each[n] > 2.5).map((x) => x.i));
          if (texts.get(s) === '') return null;
          for (const w of names) if (w === s || (s.length > 3 && w.startsWith(s) && texts.get(w))) { let at = 0; for (const d of texts.get(w).split(' ')) { at += parseInt(d, 36); set.add(at); } }
          return set;
        }).filter(Boolean).sort((a, b) => a.size - b.size);
        return [...sets[0] ?? []].filter((i) => sets.every((s) => s.has(i)));
      });
      return { hits: hits.map(shown), part, typed, marks };
    },
  };
}

if (typeof module !== 'undefined') module.exports = { finder };
