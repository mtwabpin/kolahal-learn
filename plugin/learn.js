// learn.js: lessons in math, science, computers and engineering, and on how things around us work, with drawings to move. No network, no permissions.
// @command
// @desc Lessons in math, science, computers and engineering, and on how things around us work, each with a drawing to move. Questions are optional
// @usage [<words to find>|review|paths]
// @title Learn
// @icon school
// @author Kolahal
// @version 3.3
// @widget list 4x2
// @page
// @modules progress, find
// @web lesson.html
// @data chapters.json
// @setup
// @tags learn, school, primary, math, physics, chemistry, biology, programming, engineering, files, science, earth, sky, calendar, time, lesson, course, study, students, kids
// @requires 1.28.0
//
// Usage:
//   gui learn                 the subjects, and where you were
//   gui learn physics         the chapters and lessons of a subject
//   gui learn review          the questions for today
//   gui learn paths           lessons from different chapters, in order
//   gui learn pendulum        lessons about something
//   learn                     how far you are, in the log
//   learn pendulum            lessons about something, in the log
//
// A lesson takes some minutes: a drawing to move, what it is, and one sentence to remember. Then it is done. After that it offers a few
// questions. Those that were answered come back in Review a day later, then after 3, 7, 16, 35 and 90 days, as long as they are answered
// right (modules/progress.js). The switch "Questions" on the first page turns all of that off: then nothing is asked anywhere.
// There are first steps for grades 1 and 2 too: pictures in place of words, and nothing that comes back. From Kolahal 1.29.0 a voice reads them.
// More than one person can learn on a phone: each learner has their own place and their own review.
//
// This file, the lessons and the drawings are made from https://github.com/mtwabpin/kolahal-learn by its tools/plugin.mjs, which
// fills in the @web and @data lines. The same lessons are on its website.
//
// What is where:
// - data/*.json: the lessons. The setup puts them in the database `data`, one row each.
// - web/: the page of a lesson (lesson.html, with kit.js, kit.css, solid.js and young.js), and a file with the drawings of each chapter.
// - the plugin's store: who learns now, each one's last lesson and the path it was on, and "questions", which is "off" when nothing is asked. A lesson reads and sets that too.
// - the plugin's own database: learners, what each has done, and when each question comes back.
// A lesson needs Android 11: it is a web card.

const { after, review, asked, learned, streak, dayOf } = require("progress");
const { wanted, stem, near, wordsOf, sizeOf, score, together, titled } = require("find");

const WEEK = 604800; // a lesson doesn't get old
/** Whether anything is asked: questions after a lesson, practice, the review. */
const asking = () => store.get("questions") !== "off";
const today = dayOf(new Date());
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;

// ---- The setup: once, and again when the lessons change ----

if (event?.name === "setup") {
  db.exec("CREATE TABLE IF NOT EXISTS learners (id INTEGER PRIMARY KEY, name TEXT NOT NULL)");
  db.exec("CREATE TABLE IF NOT EXISTS done (learner INTEGER, lesson TEXT, day INTEGER, PRIMARY KEY (learner, lesson))");
  db.exec("CREATE TABLE IF NOT EXISTS states (learner INTEGER, id TEXT, step INTEGER, due INTEGER, PRIMARY KEY (learner, id))");
  db.exec("CREATE TABLE IF NOT EXISTS days (learner INTEGER, day INTEGER, PRIMARY KEY (learner, day))");
  db.exec("CREATE TABLE data.subjects (id TEXT PRIMARY KEY, n INTEGER, title TEXT, about TEXT, icon TEXT)");
  db.exec("CREATE TABLE data.chapters (id TEXT PRIMARY KEY, subject TEXT, n INTEGER, title TEXT, level TEXT, part TEXT, paths TEXT)");
  db.exec("CREATE TABLE data.lessons (id TEXT PRIMARY KEY, chapter TEXT, n INTEGER, title TEXT, plain TEXT, about TEXT, minutes INTEGER, solid INTEGER, words TEXT, also TEXT, needs TEXT, i INTEGER, lesson TEXT)");
  db.exec("CREATE INDEX data.by_number ON lessons (i)");
  // Each word that lessons are found by, without its ending too, and the numbers of its lessons.
  db.exec("CREATE TABLE data.words (word TEXT PRIMARY KEY, stem TEXT, at TEXT)");
  db.exec("CREATE INDEX data.by_stem ON words (stem)");
  db.load("words.json", "INSERT INTO data.words VALUES (?, ?, ?)", ["word", "stem", "at"]);
  // A chapter's row names its subject too.
  db.load("chapters.json", "INSERT OR IGNORE INTO data.subjects VALUES (?, ?, ?, ?, ?)", ["subject", "place", "name", "about", "icon"]);
  db.load("chapters.json", "INSERT INTO data.chapters VALUES (?, ?, ?, ?, ?, ?, ?)", ["id", "subject", "n", "title", "level", "part", "paths"]);
  const subjects = db.query("SELECT id, title FROM data.subjects ORDER BY n");
  subjects.forEach((s, i) => {
    setup.step(s.title, i, subjects.length);
    db.load(`${s.id}.json`, "INSERT INTO data.lessons VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", ["id", "chapter", "n", "title", "plain", "about", "minutes", "solid", "words", "also", "needs", "i", "lesson"]);
  });
  db.exec("CREATE INDEX data.by_chapter ON lessons (chapter, n)");
  return;
}

// ---- The lessons that are on the phone ----

/**
 * After an update the lessons are those of the version before until the new ones are downloaded. Kolahal 1.28.0 and 1.29.0 waited for a
 * network that isn't metered with that. So their tables can be as an older version made them (tools/old-data.test.mjs has each form), and what one lacks is empty here.
 * Every query takes its tables from here: LESSONS and CHAPTERS, and WORDS, which says whether there is a list of words.
 */
const has = (columns, table) => { try { db.query(`SELECT ${columns} FROM data.${table} LIMIT 1`); return true; } catch (e) { return false; } };
const CURRENT = has("i, plain, also, needs", "lessons") && has("part, paths", "chapters"), WORDS = CURRENT || has("stem", "words");
const filled = (table, columns, others) => `(SELECT ${columns}, ${Object.entries(others).map(([c, none]) => (has(c, table) ? c : `${none} AS ${c}`)).join(", ")} FROM data.${table})`;
const LESSONS = CURRENT ? "data.lessons" : filled("lessons", "id, chapter, n, title, about, minutes, solid, words, lesson", { plain: "''", also: "''", needs: "''", i: "rowid" });
const CHAPTERS = CURRENT ? "data.chapters" : filled("chapters", "id, subject, n, title, level", { part: "''", paths: "''" });

// ---- Who learns, and what they have done ----

/** Every learner, and the one whose turn it is. There is always one, without a name until someone gives it one. */
const learners = () => db.query("SELECT id, name FROM learners ORDER BY id");
if (!learners().length) db.exec("INSERT INTO learners (id, name) VALUES (1, '')");
const all = learners();
let me = all.find((l) => String(l.id) === store.get("learner")) ?? all[0];
const nameOf = (l) => l.name || "Me";

keep();

/** What the page of a lesson saved by itself, answer by answer: see web/lesson.html. It is in the store until the next run. */
function keep() {
  const text = store.get("answers");
  if (!text) return;
  store.set("answers", null);
  const { learner, at, lesson, path, results } = JSON.parse(text), day = dayOf(new Date(at));
  // A learner can be deleted while a lesson is open in the window.
  if (!all.some((l) => l.id === learner)) return;
  const states = (ids) => Object.fromEntries(ids.map((id) => [id, db.query("SELECT id, step, due FROM states WHERE learner = ? AND id = ?", [learner, id])[0]]));
  const list = [];
  if (lesson) {
    const l = read(lesson);
    if (!l) return;
    // Without answers it was read, and nothing of it comes back.
    if (results.length) list.push(...learned(l, results.map(([, right]) => right), states(asked(l).map((q) => q.id)), day));
    db.exec("INSERT OR IGNORE INTO done VALUES (?, ?, ?)", [learner, lesson, day]);
    store.set(`last ${learner}`, lesson);
    store.set(`path ${learner}`, path ?? null);
  } else {
    const before = states(results.map(([id]) => id));
    for (const [id, right] of results) list.push({ id, ...after(before[id] ?? null, right, day) });
  }
  db.transaction(() => { for (const s of list) db.exec("INSERT OR REPLACE INTO states VALUES (?, ?, ?, ?)", [learner, s.id, s.step, s.due]); });
  db.exec("INSERT OR IGNORE INTO days VALUES (?, ?)", [learner, day]);
}

/** A lesson as it was written, by its id. */
function read(id) {
  const row = db.query(`SELECT lesson FROM ${LESSONS} WHERE id = ?`, [id])[0];
  return row && JSON.parse(row.lesson);
}
/** A lesson with its chapter and subject, and whether it is done. [where] is SQL on l, c, s and d. */
const lessons = (where, values = [], order = "s.n, c.n, l.n") => db.query(`
  SELECT l.i, l.id, l.title, l.plain, l.also, l.words, l.needs, l.about, l.minutes, l.solid, c.id AS chapter_id, c.title AS chapter, s.id AS subject_id, s.title AS subject, s.icon,
    d.day IS NOT NULL AS done
  FROM ${LESSONS} l JOIN ${CHAPTERS} c ON c.id = l.chapter JOIN data.subjects s ON s.id = c.subject
    LEFT JOIN done d ON d.lesson = l.id AND d.learner = ?
  WHERE ${where} ORDER BY ${order}`, [me.id, ...values]);
/** Where to go on in a subject: the first lesson after [last] that isn't done, else the first one that isn't. */
function next(subject, last) {
  return onward(lessons("s.id = ?", [subject]), last);
}
/** The ways through lessons of several subjects: { id, title, about, part, lessons: [ids] }. part says whom it is for. */
const paths = () => JSON.parse(db.query(`SELECT paths FROM ${CHAPTERS} WHERE paths <> ''`)[0]?.paths ?? "[]");
/** The lessons of a path in its order, each as lessons() gives it. */
function along(p) {
  const found = new Map(lessons(`l.id IN (${p.lessons.map(() => "?").join(", ")})`, p.lessons).map((l) => [l.id, l]));
  return p.lessons.map((id) => found.get(id)).filter(Boolean);
}
/** Where to go on in lessons that stand in an order: the first after [last] that isn't done, else the first one that isn't. */
const onward = (list, last) => list.slice(list.findIndex((l) => l.id === last) + 1).find((l) => !l.done) ?? list.find((l) => !l.done);
/** Questions whose lesson is no longer there are left alone. */
const states = () => db.query("SELECT q.id, q.step, q.due FROM states q WHERE q.learner = ? AND substr(q.id, 1, instr(q.id, ':') - 1) IN (SELECT id FROM data.lessons)", [me.id]);
const waiting = () => (asking() ? states().filter((s) => s.due <= today) : []);
const inARow = () => streak(db.query("SELECT day FROM days WHERE learner = ?", [me.id]).map((d) => d.day), today);

// ---- Pages ----

/** Opens [p], or writes [text] where no page opens. */
const show = (p, text) => page.show({ title: "Learn", staleAfter: WEEK, ...p }) || log(text);
const open = (args, label) => ({ args, page: "plugin", label });
/** The name that books use for a lesson, before what else its line says. Nothing where the title says it. */
const plain = (l) => (l.plain ? `${l.plain} · ` : "");
const lessonRow = (l, title = l.title) => ({ icon: l.icon, title, detail: `${plain(l)}${l.subject}, ${l.chapter}`, trailing: `${l.minutes}\u00a0min`, tap: open(`lesson ${l.id}`, "Open the lesson") });

/** What there is to do now: the lesson after the last one, and the review. */
function now() {
  const last = store.get(`last ${me.id}`), from = last && lessons("l.id = ?", [last])[0], rows = [];
  // On a path the next one along it. When that is done, as without one.
  const p = from && paths().find((x) => x.id === store.get(`path ${me.id}`)), step = p && onward(along(p), last), l = step ?? (from && next(from.subject_id, last)), due = waiting().length;
  if (step) rows.push({ ...lessonRow(l), detail: `${plain(l)}${p.title}`.slice(0, 120), tap: open(`lesson ${l.id} path ${p.id}`, "Open the lesson") });
  else if (l) rows.push(lessonRow(l));
  if (due) rows.push({ icon: "history", title: "Review", detail: `${many(due, "question")} for today`, tap: open("review", "Review") });
  return rows;
}

function home() {
  const rows = now(), row = inARow();
  const subjects = db.query(`
    SELECT s.id, s.title, s.about, s.icon, count(l.id) AS lessons, count(d.lesson) AS done
    FROM data.subjects s JOIN ${CHAPTERS} c ON c.subject = s.id JOIN ${LESSONS} l ON l.chapter = c.id
      LEFT JOIN done d ON d.lesson = l.id AND d.learner = ?
    GROUP BY s.id ORDER BY s.n`, [me.id]);
  const cards = [{
    kind: "list", title: "Subjects",
    items: subjects.map((s) => ({ icon: s.icon, title: s.title, detail: s.done ? `${s.done} of ${many(s.lessons, "lesson")} done` : `${s.about}, ${many(s.lessons, "lesson")}`, tap: open(`subject ${s.id}`, `Open ${s.title}`) })),
  }];
  if (rows.length) cards.unshift({ kind: "list", title: "Go on", items: rows });
  if (!CURRENT) cards.unshift({ kind: "text", text: "New lessons are on their way. Until they are downloaded, you have those from before." });
  if (paths().length) cards.push({ kind: "list", items: [{ icon: "route", title: "Paths", detail: "Lessons from different chapters that belong together, in order", tap: open("paths", "Open the paths") }] });
  cards.push({
    kind: "toggles", staleAfter: WEEK,
    items: [{ label: "Questions", icon: "quiz", on: asking(), tap: { args: asking() ? "questions off" : "questions on" } }],
    footer: "Off: lessons to read and try, and nothing asks you anything",
  });
  show({
    subtitle: [all.length > 1 ? nameOf(me) : "", row > 1 ? `${row} days in a row` : ""].filter(Boolean).join(" · ") || undefined,
    cards,
    back: { args: "" },
    buttons: [
      { label: "Find", icon: "search", args: "find", page: "plugin", form: { title: "Find a lesson", button: "Find", fields: [{ name: "words", kind: "text", label: "Words", hint: "pendulum, square root, DNA" }] } },
      { label: "Learners", icon: "group", args: "learners", page: "plugin" },
    ],
  }, summary());
}

/** A subject's chapters in order, each with its lessons: { id, title, level, part, lessons, done }. part is the name of its group, where the subject has groups. */
function chapters(id) {
  const list = lessons("s.id = ?", [id]);
  return db.query(`SELECT id, title, level, part FROM ${CHAPTERS} WHERE subject = ? ORDER BY n`, [id])
    .map((c) => ({ ...c, lessons: list.filter((l) => l.chapter_id === c.id) })).map((c) => ({ ...c, done: c.lessons.filter((l) => l.done).length }));
}
/** Chapters with their lessons, which fold. at is where to go on, and wanted the id of the chapter that is open at first. */
const contents = (list, at, wanted) => ({
  kind: "contents",
  sections: list.map((c) => ({
    title: c.title, detail: c.level, open: c.id === wanted || undefined,
    items: c.lessons.map((l) => ({ title: l.title, detail: `${plain(l)}${l.about}, ${l.minutes}\u00a0min`, done: l.done ? true : 0, now: l.id === at?.id || undefined, tap: open(`lesson ${l.id}`, "Open the lesson") })),
  })),
});
/** Without groups, all chapters with their lessons. With groups, a list of chapters under the name of each: a chapter opens on a page with its group. */
function subject(id) {
  const all = chapters(id), list = all.flatMap((c) => c.lessons), at = next(id, store.get(`last ${me.id}`)), parts = [...new Set(all.map((c) => c.part).filter(Boolean))];
  // First steps leave no questions for later.
  const done = list.filter((l) => l.done).length, asks = asking() && done && asked(read(list[0].id)).length;
  show({
    title: list[0].subject,
    subtitle: `${done} of ${many(list.length, "lesson")} done`,
    cards: !parts.length ? [contents(all, at)] : [
      ...(done && at ? [{ kind: "list", title: "Go on", items: [{ ...lessonRow(at), detail: `${plain(at)}${at.chapter}` }] }] : []),
      ...parts.map((p) => ({
        kind: "list", title: p,
        items: all.filter((c) => c.part === p).map((c) => ({ title: c.title, detail: `${c.level}, ${c.done ? `${c.done} of ${many(c.lessons.length, "lesson")} done` : many(c.lessons.length, "lesson")}`, tap: open(`chapter ${c.id}`, "Open the chapter") })),
      })),
    ],
    back: { args: `subject ${id}` },
    buttons: asks ? [{ label: "Practice", icon: "quiz", args: `practice ${id}`, page: "plugin" }] : undefined,
  }, `${list[0].subject}: ${done} of ${many(list.length, "lesson")} done`);
}

/** The chapters of a group, with [id] open. */
function chapter(id) {
  const of = id.split("/")[0], all = chapters(of), one = all.find((c) => c.id === id);
  if (!one) return log("This chapter isn't there any more. Open the contents again");
  const list = all.filter((c) => c.part === one.part), title = one.part || one.lessons[0].subject, count = list.reduce((n, c) => n + c.done, 0);
  show({
    title,
    subtitle: `${count} of ${many(list.reduce((n, c) => n + c.lessons.length, 0), "lesson")} done`,
    cards: [contents(list, next(of, store.get(`last ${me.id}`)), id)],
    back: { args: `chapter ${id}` },
  }, `${one.title}: ${one.done} of ${many(one.lessons.length, "lesson")} done`);
}

/** All paths, under whom they are for. */
function toPaths() {
  const all = paths(), parts = [...new Set(all.map((p) => p.part))], done = new Set(db.query("SELECT lesson FROM done WHERE learner = ?", [me.id]).map((d) => d.lesson));
  const count = (p) => p.lessons.filter((id) => done.has(id)).length;
  show({
    title: "Paths",
    cards: parts.map((part) => ({ kind: "list", title: part, items: all.filter((p) => p.part === part).map((p) => pathRow(p, count(p))) })),
    back: { args: "paths" },
  }, `${many(all.length, "path")}\n${gui("paths")}`);
}
const pathRow = (p, done = 0) => ({ icon: "route", title: p.title, detail: `${p.about.replace(/\.$/, "")}. ${done ? `${done} of ${many(p.lessons.length, "lesson")} done` : many(p.lessons.length, "lesson")}`.slice(0, 120), tap: open(`path ${p.id}`, "Open the path") });
function path(id) {
  const p = paths().find((x) => x.id === id);
  const list = along(p), at = onward(list, store.get(`last ${me.id}`)), done = list.filter((l) => l.done).length;
  show({
    title: p.title,
    subtitle: `${done} of ${many(list.length, "lesson")} done`,
    cards: [
      { kind: "text", text: p.about },
      { kind: "contents", sections: [{ title: "Lessons", open: true, items: list.map((l) => ({ title: l.title, detail: `${plain(l)}${l.about}, ${l.minutes}\u00a0min`, done: l.done ? true : 0, now: l.id === at?.id || undefined, tap: open(`lesson ${l.id} path ${id}`, "Open the lesson") })) }] },
    ],
    back: { args: `path ${id}` },
  }, `${p.title}: ${done} of ${many(list.length, "lesson")} done\n${gui(`path ${id}`, "it")}`);
}

/** The lessons that one builds on, and 4 at most of those that build on it: first the ones of its chapter, then of its subject. */
function around(l) {
  const needs = l.needs.split(" ").filter(Boolean), far = (x) => (x.chapter_id === l.chapter_id ? 0 : x.subject_id === l.subject_id ? 1 : 2);
  const row = (x) => ({ ...lessonRow(x), tap: open(`lesson ${x.id} from ${l.id}`, "Open the lesson") });
  return [
    ["Before this", needs.length ? lessons(`l.id IN (${needs.map(() => "?").join(", ")})`, needs).sort((a, b) => needs.indexOf(a.id) - needs.indexOf(b.id)) : []],
    ["From here", lessons("' ' || l.needs || ' ' LIKE ?", [`% ${l.id} %`]).sort((a, b) => far(a) - far(b)).slice(0, 4)],
  ].filter(([, list]) => list.length).map(([title, list]) => ({ kind: "list", title, items: list.map(row) }));
}
/**
 * from is the lesson that had a link to this one: there is a button back to it. step is the step to open: with from, the one to go back to.
 * way is the path it was opened from: then Next goes along it.
 */
function lesson(id, { from, step, path: way } = {}) {
  const before = db.query("SELECT 1 FROM states WHERE learner = ? AND id = ?", [me.id, `${id}:0`]).length;
  const l = lessons("l.id = ?", [id])[0];
  if (!l) return log("This lesson isn't there any more. Open the contents again");
  const chapter = lessons("c.id = ?", [l.chapter_id]), subject = lessons("s.id = ?", [l.subject_id]);
  const p = way && paths().find((x) => x.id === way && x.lessons.includes(id)), line = p ? along(p) : subject, after = line[line.findIndex((x) => x.id === id) + 1];
  const back = from && read(from) && { label: "Back to the lesson", icon: "undo", args: `lesson ${from}${step ? ` step ${step}` : ""}${way ? ` path ${way}` : ""}` };
  show({
    title: l.title,
    subtitle: (p ? `${plain(l)}${p.title}, ${line.findIndex((x) => x.id === id) + 1} of ${line.length}` : `${plain(l)}${l.chapter}, ${chapter.findIndex((x) => x.id === id) + 1} of ${chapter.length}`).slice(0, 80),
    buttons: back ? [back] : p ? [{ label: "The path", icon: "route", args: `path ${p.id}`, page: "plugin" }] : undefined,
    cards: [{
      kind: "web", file: "lesson.html",
      data: { lesson: read(id), file: `${l.chapter_id.replace("/", "-")}.js`, solid: !!l.solid, next: after?.title, nextId: after?.id,
        subject: l.subject_id, path: p?.id, step: from ? undefined : step, learner: me.id, later: before ? "They come back in Review." : "They come back tomorrow, in Review." },
      alt: `A lesson: ${l.title}. ${l.about}`.slice(0, 200),
    }, ...around(l)],
  }, `${l.title}: ${l.about}\n${gui(`lesson ${id}`, "it")}`);
}

/** Questions on a page. [what] is what the page shows again once they are answered. */
const quiz = (title, subtitle, questions, end, what) => show({
  title, subtitle,
  cards: [{ kind: "web", file: "lesson.html", data: { questions, end, what, learner: me.id, at: Date.now() }, alt: `${many(questions.length, "question")} from the lessons you have done` }],
}, `${title}: ${subtitle}\n${gui(what, "it")}`);
const question = (id) => { const l = read(id.split(":")[0]); return l && asked(l).find((q) => q.id === id); };

/** In place of questions, when they are off. */
const noQuestions = (title) => show({
  title,
  cards: [{ kind: "text", text: "Questions are off. The switch is on the first page of Learn." }],
  buttons: [{ label: "First page", icon: "home", args: "", page: "plugin" }],
}, "Questions are off\n'gui learn' has the switch");

function toReview() {
  if (!asking()) return noQuestions("Review");
  const due = waiting(), list = review(due, today).map((s) => question(s.id)).filter(Boolean);
  if (list.length) return quiz("Review", due.length > list.length ? `${list.length} of ${many(due.length, "question")} for today` : `${many(list.length, "question")} for today`, list, "The right ones come back in some days, the others tomorrow.", "review");
  const later = states(), first = Math.min(...later.map((s) => s.due));
  const text = !later.length ? "There is nothing to review yet. The questions of a lesson come back here a day after it."
    : `Nothing is left for today. ${many(later.filter((s) => s.due === first).length, "question comes", "questions come")} back ${first === today + 1 ? "tomorrow" : `in ${many(first - today, "day")}`}.`;
  show({ title: "Review", cards: [{ kind: "text", text }] }, text);
}

/** Some questions from the lessons of a subject that are done, in no order. */
function practice(id) {
  if (!asking()) return noQuestions("Practice");
  const from = lessons("s.id = ? AND d.day IS NOT NULL", [id]);
  const list = mixed(from).slice(0, 8).flatMap((l) => mixed(asked(read(l.id))).slice(0, from.length < 4 ? 3 : 1)).slice(0, 8);
  if (!list.length) return log(from.length ? "These lessons have no questions for later" : "Do a lesson first");
  quiz("Practice", from[0].subject, mixed(list), "The wrong ones come back tomorrow, in Review.", `practice ${id}`);
}
function mixed(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}

/** Lessons by words, in the order the website has them (modules/find.js): { hits, part }, each hit a lesson with { field, name, text }, which say why. */
function search(text) {
  const typed = wanted(text), numbers = new Set();
  const fits = typed.map((t) => {
    const s = stem(t), fit = Object.create(null);
    // Without the list of words, lessons are found by their text below.
    if (!WORDS) return fit;
    // The words that are the same or begin like it. When there are none, it may be misspelled: then all that are about as long.
    let rows = db.query("SELECT word, at FROM data.words WHERE stem = ? OR substr(word, 1, ?) = ? OR substr(word, 1, ?) = ?", [s, t.length, t, s.length, s]), list = near(t, rows.map((r) => r.word));
    if (!list.length && t.length > 3) { rows = db.query("SELECT word, at FROM data.words WHERE length(word) BETWEEN ? AND ?", [t.length - 5, t.length + 3]); list = near(t, rows.map((r) => r.word)); }
    for (const [n, v] of list) { fit[rows[n].word] = v; for (const i of rows[n].at.split(" ")) numbers.add(Number(i)); }
    return fit;
  });
  if (!typed.length) return { hits: [], part: false };
  const found = new Map(), take = (rows) => { for (const l of rows) found.set(l.i, l); return rows; }, names = new Map();
  const list = take(numbers.size ? lessons(`l.i IN (${[...numbers].join(", ")})`) : []).map((l) => {
    const all = [["title", l.title], ["plain", l.plain], ...l.also.split(", ").map((t) => ["also", t]), ...l.words.split("\n").map((t) => ["term", t]), ["about", l.about], ["chapter", `${l.chapter} ${l.subject}`]].filter(([, t]) => t);
    names.set(l.i, all);
    return { i: l.i, ...score(all.map(([field, t]) => { const words = wordsOf(t); return [field, words, sizeOf(words)]; }), fits) };
  }).filter((s) => s.all);
  const { hits, part } = together(list, typed.length, () => {
    const like = typed.map((t) => stem(t)).map((s) => (s.length > 3 ? `%${s}%` : `% ${s}%`));
    return take(lessons(like.map(() => "l.lesson LIKE ?").join(" AND "), like)).map((l) => l.i);
  });
  return { part, hits: hits.map(({ i, at, text: inside }) => { const [field, name] = names.get(i)?.[at] ?? []; return { ...found.get(i), field, name, text: inside }; }) };
}
function find(text) {
  const { hits, part } = search(text), list = hits.slice(0, 40), ways = paths(), { above, below } = titled(ways, text);
  const said = part ? "No lesson has all of these words. These have some" : hits.length ? `${many(hits.length, "lesson")} about ${text}` : `No lesson about ${text}`;
  // Why a lesson is here, where its title and the name books use don't say it: a word that it explains, or its text.
  const row = (l) => ({ ...lessonRow(l), detail: `${l.field === "term" && !l.text ? `${l.name} · ` : plain(l)}${l.subject}, ${l.chapter}${l.text ? ", in its text" : ""}`.slice(0, 120) });
  // A path stands above the lessons when its title has the words.
  const some = (at) => at.slice(0, 5).map((i) => pathRow(ways[i]));
  if (!page.show({ title: "Find", subtitle: (part ? said : text).slice(0, 80), staleAfter: WEEK, cards: [{ kind: "list", empty: said, items: [...some(above), ...list.map(row), ...some(below)] }] })) {
    log(said, ...(list.length ? [fmt.table(list.slice(0, 12).map((l) => [l.title, `${l.subject}, ${l.chapter}`])), gui(text)] : []));
  }
}

/** Deletes what a learner has done: the lessons, the review, the days in a row and where they were. The learner stays. */
function forget(id) {
  db.transaction(() => { for (const table of ["done", "states", "days"]) db.exec(`DELETE FROM ${table} WHERE learner = ?`, [id]); });
  for (const key of ["last", "path"]) store.set(`${key} ${id}`, null);
}

function toLearners() {
  const began = new Set(db.query("SELECT learner FROM done UNION SELECT learner FROM states UNION SELECT learner FROM days").map((d) => d.learner));
  const list = learners(), done = Object.fromEntries(db.query("SELECT learner, count(*) AS n FROM done GROUP BY learner").map((d) => [d.learner, d.n]));
  const name = (value) => [{ name: "name", kind: "text", label: "Name", max: 24, value: value || undefined, notIn: list.map((l) => l.name).filter((n) => n && n !== value) }];
  show({
    title: "Learners",
    cards: [{
      kind: "list",
      items: list.map((l) => ({
        icon: "person", title: l.id === me.id ? fmt.color("accent", nameOf(l)) : nameOf(l), detail: `${many(done[l.id] ?? 0, "lesson")} done`, tap: { args: `learner ${l.id}`, label: `Learn as ${nameOf(l)}` },
        menu: [
          { label: "Rename", args: `rename ${l.id}`, form: { title: `Rename ${nameOf(l)}`, fields: name(l.name) } },
          // A title takes 40 characters, a name up to 24.
          ...(began.has(l.id) ? [{ label: "Reset progress", args: `reset ${l.id}`, danger: true, form: { title: l.name ? `Reset ${l.name.slice(0, 22)}'s progress?` : "Reset your progress?", button: "Reset", fields: [] } }] : []),
          ...(list.length > 1 ? [{ label: "Delete", args: `delete ${l.id}`, danger: true, form: { title: `Delete ${nameOf(l)}?`.slice(0, 40), button: "Delete", fields: [] } }] : []),
        ],
      })),
      footer: asking() ? "Each has their own lessons and review" : "Each has their own lessons",
    }],
    buttons: [{ label: "Add a learner", icon: "person_add", args: "add", form: { title: "Add a learner", button: "Add", fields: name() } }],
  }, `Learners: ${list.map(nameOf).join(", ")}`);
}

const gui = (args, what = "them") => `'gui learn ${args}' opens ${what}`;
function summary() {
  const { n, done } = db.query("SELECT count(*) AS n, (SELECT count(*) FROM done WHERE learner = ? AND lesson IN (SELECT id FROM data.lessons)) AS done FROM data.lessons", [me.id])[0], due = waiting().length;
  return `${done} of ${n} lessons done${due ? `, ${many(due, "question")} for today` : ""}\n'gui learn' opens them`;
}

// ---- What to do ----

if (event?.name === "widget") {
  const rows = now(), from = store.get(`last ${me.id}`), on = from && lessons("l.id = ?", [from])[0]?.subject_id;
  // Then the next lesson of each other subject. Who is at school isn't asked to take first steps, nor the other way round.
  for (const s of db.query("SELECT id FROM data.subjects ORDER BY n")) if (s.id !== on && (!on || (s.id === "first") === (on === "first"))) { const l = next(s.id); if (l) rows.push(lessonRow(l)); }
  widget.show({ kind: "list", title: "Learn", items: rows, tap: open("", "Open Learn"), staleAfter: 14400 });
  return;
}

const [what, id] = args;
switch (what) {
  case undefined: home(); break;
  case "subject": subject(id); break;
  case "chapter": chapter(id); break;
  case "paths": toPaths(); break;
  case "path": if (paths().some((p) => p.id === id)) path(id); else find(argline); break;
  // After the id, names with their values: from, step and path.
  case "lesson": lesson(id, Object.fromEntries(args.slice(2).flatMap((k, i, all) => (i % 2 ? [] : [[k, all[i + 1]]])))); break;
  case "review": toReview(); break;
  case "practice": practice(id); break;
  case "questions": store.set("questions", id === "off" ? "off" : null); home(); break;
  case "find": find(event?.values?.words ?? args.slice(1).join(" ")); break;
  case "learners": toLearners(); break;
  case "learner": store.set("learner", id); me = all.find((l) => String(l.id) === id) ?? me; toLearners(); break;
  case "add": db.exec("INSERT INTO learners (name) VALUES (?)", [event.values.name]); store.set("learner", String(db.query("SELECT max(id) AS id FROM learners")[0].id)); me = learners().at(-1); toLearners(); break;
  case "rename": db.exec("UPDATE learners SET name = ? WHERE id = ?", [event.values.name, Number(id)]); toLearners(); break;
  case "reset": forget(Number(id)); toLearners(); break;
  case "delete":
    forget(Number(id));
    db.exec("DELETE FROM learners WHERE id = ?", [Number(id)]);
    me = learners().find((l) => l.id === me.id) ?? learners()[0];
    store.set("learner", String(me.id));
    toLearners();
    break;
  default: {
    const s = db.query("SELECT id FROM data.subjects WHERE id = ? OR lower(title) = ?", [argline.toLowerCase(), argline.toLowerCase()])[0];
    if (s) subject(s.id); else find(argline);
  }
}
