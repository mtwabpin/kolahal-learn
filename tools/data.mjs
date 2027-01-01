// Reads the courses, and says what is wrong with them. No packages, and nothing of a browser.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const read = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));

/** The order of the subjects, in Kolahal and on the website. */
export const SUBJECTS = ['first', 'math', 'physics', 'chemistry', 'biology', 'programming', 'engineering-math', 'engineering-physics', 'engineering'];

/** What can't be read: a chapter that isn't written yet is left out without a word, and one with a mistake in its JSON is named here. */
export const unread = [];
/** Every course with its chapters and lessons in it: [{ id, title, about, icon, chapters: [{ …, lessons }] }]. */
export function courses() {
  unread.length = 0;
  return SUBJECTS.filter((s) => existsSync(join(ROOT, 'courses', s, 'course.json'))).map((s) => {
    const course = read(`courses/${s}/course.json`), chapters = [];
    for (const c of course.chapters.filter((c) => existsSync(join(ROOT, 'courses', s, `${c}.json`)))) {
      try { chapters.push(read(`courses/${s}/${c}.json`)); } catch (e) { unread.push(`${s}/${c}: ${e.message}`); }
    }
    return { ...course, chapters };
  }).filter((course) => course.chapters.length);
}
/** Every lesson, with what it belongs to: { course, chapter, lesson, key }. key is "chemistry/atoms/build-an-atom". */
export const lessons = (all = courses()) => all.flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => (
  { course, chapter, lesson, key: `${course.id}/${chapter.id}/${lesson.id}` }))));

/** Whether a lesson's drawing uses solid.js. */
export const solid = (lesson) => /\.solid\(/.test(readFileSync(join(ROOT, 'lessons', `${lesson.move.visual}.js`), 'utf8'));

/** What is wrong with the data: a list of lines. */
export function issues(all = courses()) {
  const out = [...unread], ids = new Set();
  const say = (where, what) => out.push(`${where}: ${what}`);
  const text = (where, value, most, needed = true) => {
    if (value === undefined && !needed) return;
    if (typeof value !== 'string' || !value.trim()) return say(where, 'needs a text');
    if (value.length > most) say(where, `has ${value.length} characters, at most ${most}`);
    value = value.replace(/`[^`]*`/g, '');
    if (/[—–]/.test(value.replace(/\$[^$]*\$/g, ''))) say(where, 'has a long dash: use a comma, a colon or two sentences');
    if (/\s-\s?\d|(^|\s)-\d/.test(value.replace(/\$[^$]*\$/g, ''))) say(where, 'has a hyphen for a minus: use − or a formula');
    if ((value.match(/\$/g) ?? []).length % 2) say(where, 'has a $ without its pair');
    if ((value.match(/\*\*/g) ?? []).length % 2) say(where, 'has ** without its pair');
    if (/\b(simply|obviously|just(?!-in-time)|of course|easy|easily|trivial)\b/i.test(value)) say(where, `says "${/\b(simply|obviously|just(?!-in-time)|of course|easy|easily|trivial)\b/i.exec(value)[0]}": what is easy for one is not for another`);
    if (/!/.test(value.replace(/\$[^$]*\$/g, '')) && !/\d!|!\(|[a-z]!/.test(value)) say(where, 'has an exclamation mark');
  };
  const question = (where, q) => {
    text(`${where} ask`, q.ask, 260);
    if (q.code && !(Array.isArray(q.code) && q.code.every((l) => typeof l === 'string' && l.length <= 40))) say(where, 'code is a list of lines, 40 characters at most');
    if (q.options) {
      if (q.options.length < 2 || q.options.length > 5) say(where, `has ${q.options.length} options: 2 to 5`);
      q.options.forEach((o, i) => text(`${where} option ${i + 1}`, o, 110));
      if (new Set(q.options).size !== q.options.length) say(where, 'has an option twice');
      if (!Number.isInteger(q.right) || !q.options[q.right]) say(where, 'right must be the place of an option, from 0');
      if (Array.isArray(q.why)) {
        if (q.why.length !== q.options.length) say(where, 'why has a text for each option, or is one text');
        q.why.forEach((w, i) => text(`${where} why ${i + 1}`, w, 300));
      } else {
        text(`${where} why`, q.why, 300);
        text(`${where} hint`, q.hint, 200, q.options.length > 2);
      }
      const longest = Math.max(...q.options.map((o) => o.length)), rest = Math.max(...q.options.filter((_, i) => i !== q.right).map((o) => o.length));
      if (q.options[q.right]?.length === longest && longest > rest * 1.8 && longest > 40) say(where, 'the right option is much longer than the others, which gives it away');
    } else if (typeof q.number === 'number') {
      text(`${where} why`, q.why, 300);
      text(`${where} hint`, q.hint, 200);
      if (q.within === undefined && String(q.number).length > 8) say(where, 'a number with many digits needs within');
    } else say(where, 'needs options or a number');
  };
  /** A lesson for small children: short sentences, pictures, and nothing for the review. */
  const young = (at, l) => {
    const short = (where, value) => { text(where, value, 60); const n = String(value ?? '').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length; if (n > 9) say(where, `has ${n} words: 9 at most for a child`); };
    const picture = (where, p) => { if (!p?.visual || !p.say) say(where, 'needs a picture: { visual, options, say }'); };
    const choice = (where, q) => {
      short(`${where} ask`, q.ask);
      if (!(q.options.length >= 2 && q.options.length <= 4)) say(where, 'has 2 to 4 pictures to choose from');
      q.options.forEach((o, i) => picture(`${where} option ${i + 1}`, o));
      if (!q.options[q.right]) say(where, 'right must be the place of an option, from 0');
    };
    choice(`${at} guess`, l.guess);
    if (!existsSync(join(ROOT, 'lessons', `${l.move.visual}.js`))) say(at, `has no drawing lessons/${l.move.visual}.js`);
    for (const [i, t] of l.move.tasks.entries()) for (const k of ['ask', 'done']) short(`${at} task ${i + 1} ${k}`, t[k]);
    short(`${at} name`, l.name.text[0]);
    picture(`${at} name`, l.name.picture);
    for (const [i, q] of l.questions.entries()) {
      const where = `${at} question ${i + 1}`;
      if (q.options) { choice(where, q); if (q.why.length !== q.options.length) say(where, 'why has a sentence for each option'); } else { short(`${where} ask`, q.ask); picture(where, q.pull); short(`${where} hint`, q.hint); }
      for (const w of [q.why].flat()) short(`${where} why`, w);
    }
    short(`${at} keep`, l.keep);
    picture(`${at} end`, l.end);
    if (!l.sources?.length) say(at, 'needs sources: where its facts can be looked up');
  };
  for (const course of all) {
    text(`${course.id} title`, course.title, 24);
    text(`${course.id} about`, course.about, 80);
    for (const chapter of course.chapters) {
      const c = `${course.id}/${chapter.id}`;
      if (!ID.test(chapter.id)) say(c, 'has an id with other characters than a-z, 0-9 and -');
      text(`${c} title`, chapter.title, 40);
      text(`${c} about`, chapter.about, 90);
      text(`${c} level`, chapter.level, 30);
      for (const l of chapter.lessons) {
        const at = `${c}/${l.id}`;
        if (!ID.test(l.id)) say(at, 'has an id with other characters than a-z, 0-9 and -');
        if (ids.has(l.id)) say(at, 'has the id of another lesson');
        ids.add(l.id);
        text(`${at} title`, l.title, 44);
        text(`${at} about`, l.about, 60);
        if (!(l.minutes >= 2 && l.minutes <= 9)) say(at, 'minutes must be 2 to 9');
        if (l.young) { young(at, l); continue; }
        question(`${at} guess`, { ...l.guess, why: l.guess?.then ?? '', hint: '.' });
        text(`${at} move say`, l.move?.say, 220);
        const file = join(ROOT, 'lessons', `${l.move?.visual}.js`);
        if (!existsSync(file)) say(at, `has no drawing lessons/${l.move?.visual}.js`);
        const tasks = l.move?.tasks ?? [];
        if (tasks.length < 1 || tasks.length > 4) say(at, `has ${tasks.length} tasks: 1 to 4`);
        for (const [i, t] of tasks.entries()) {
          text(`${at} task ${i + 1} ask`, t.ask, 160);
          text(`${at} task ${i + 1} done`, t.done, 200);
        }
        if (!(l.name?.text?.length >= 1 && l.name.text.length <= 4)) say(at, 'name needs 1 to 4 paragraphs of text');
        for (const [i, p] of [...(l.name?.text ?? []), ...(l.name?.more ?? [])].entries()) text(`${at} name ${i + 1}`, p, 420);
        for (const [i, [t, d]] of (l.name?.terms ?? []).entries()) { text(`${at} term ${i + 1}`, t, 40); text(`${at} term ${i + 1} meaning`, d, 160); }
        if (!(l.questions?.length >= 3 && l.questions.length <= 5)) say(at, 'needs 3 to 5 questions');
        if (!(l.practice?.length >= 2)) say(at, 'needs 2 or more questions for practice');
        for (const [i, q] of (l.questions ?? []).entries()) question(`${at} question ${i + 1}`, q);
        for (const [i, q] of (l.practice ?? []).entries()) question(`${at} practice ${i + 1}`, q);
        text(`${at} keep`, l.keep, 140);
        if (!l.sources?.length) say(at, 'needs sources: where its facts can be looked up');
      }
    }
  }
  return out;
}
/** The files in lessons/ that no lesson uses. */
export const unused = (all = courses()) => {
  const used = new Set(lessons(all).map(({ lesson }) => `${lesson.move.visual}.js`));
  return readdirSync(join(ROOT, 'lessons')).filter((f) => f.endsWith('.js') && !['kit.js', 'solid.js'].includes(f) && !used.has(f));
};
