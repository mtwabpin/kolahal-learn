// The plugin itself (plugin/learn.js) on the stand-in phone of tools/phone.mjs. What is looked at: that a lesson counts without an answer, and that nothing
// asks anything once questions are turned off.
import { strict as is } from 'node:assert';
import { test } from 'node:test';
import { courses } from './data.mjs';
import { phone } from './phone.mjs';

const all = courses();
const school = all.find((s) => s.id !== 'first').chapters[0].lessons, [one, two] = school, small = all.find((s) => s.id === 'first').chapters[0].lessons[0];
/** What the page of a lesson keeps when it is done, and again with its answers: see lessons/lesson.html. */
const does = (p, lesson, results, ago = 0) => p.store.set('answers', JSON.stringify({ learner: 1, at: Date.now() - ago * 864e5, lesson: lesson.id, results: results.map((r, i) => [i, r]) }));
const count = (p, table) => p.db.query(`SELECT count(*) AS n FROM ${table}`)[0].n;
const web = (said) => (said.page?.cards ?? []).filter((c) => c.kind === 'web');
/** Everything a person reads on what was shown, without the card of a lesson and the switch itself. */
const reads = (said) => JSON.stringify([said.page && { ...said.page, cards: said.page.cards.filter((c) => c.kind !== 'web' && c.kind !== 'toggles') }, said.widget, said.log]);
/** A text without the names and short descriptions of lessons and chapters: one may be called "A fair test". What is left is what the plugin itself says. */
const names = all.flatMap((s) => [s, ...s.chapters, ...s.chapters.flatMap((c) => c.lessons)]).flatMap((x) => [x.title, x.about, x.plain]).filter(Boolean).map((t) => JSON.stringify(t).slice(1, -1)).sort((a, b) => b.length - a.length);
const itself = (text) => names.reduce((t, name) => t.replaceAll(name, ''), text);

test('a lesson is done without an answer, and then nothing of it comes back', () => {
  const p = phone();
  does(p, one, [], 3);
  const { page } = p.run();
  is.equal(count(p, 'done'), 1);
  is.equal(count(p, 'states'), 0);
  is.ok(JSON.stringify(page.cards[0]).includes(two.title) && !JSON.stringify(page.cards[0]).includes('Review'));
});
test('its questions come back once they were answered', () => {
  const p = phone();
  does(p, one, one.questions.map(() => true), 2);
  is.match(reads(p.run()), /questions for today/);
  const [card] = web(p.run('review'));
  is.ok(card.data.questions.length >= one.questions.length);
  is.match(reads(p.run('', { name: 'widget' })), /Review/);
});
test('with questions turned off nothing asks: not the pages, the review, practice, the search, the widget or the log', () => {
  const p = phone(), subject = all.find((s) => s.id !== 'first').id;
  does(p, one, one.questions.map(() => false), 2);
  p.run();
  const before = count(p, 'states'), on = p.run().page.cards.find((c) => c.kind === 'toggles');
  is.equal(on.items[0].on, true);
  const off = p.run(on.items[0].tap.args).page.cards.find((c) => c.kind === 'toggles');
  is.equal(off.items[0].on, false);
  is.ok(on.footer.length <= 60, 'Kolahal cuts a footer after 60 characters');
  for (const [line, event] of [[''], [`subject ${subject}`], ['subject first'], ['learners'], ['', { name: 'widget' }], [`find ${one.title}`]]) {
    const said = p.run(line, event);
    is.doesNotMatch(itself(reads(said)), /\b(questions? |review|practice|guess|quiz)/i, line || 'home');
    is.equal(web(said).length, 0);
  }
  for (const line of ['review', `practice ${subject}`]) { const said = p.run(line); is.equal(web(said).length, 0, line); is.match(reads(said), /Questions are off/); }
  for (const l of [one, small]) is.equal(web(p.run(`lesson ${l.id}`))[0].data.questions, undefined);
  is.equal(count(p, 'states'), before, 'what was learned stays');
  p.run(off.items[0].tap.args);
  is.match(reads(p.run()), /questions for today/, 'and is there again when they are turned on');
});
/** Every tap on what was shown, as the args it runs with. */
const taps = (said) => [...JSON.stringify(said.page).matchAll(/"args":"([^"]*)"/g)].map((m) => m[1]);
test('a subject with groups lists its chapters under their names, and a chapter opens with its group', () => {
  const p = phone(), s = all.find((x) => x.chapters.some((c) => c.group)), names = [...new Set(s.chapters.map((c) => c.group))], { page } = p.run(`subject ${s.id}`);
  is.deepEqual(page.cards.map((c) => c.title), names);
  is.ok(page.cards.length < 8, 'a page has 8 cards at most, and "Go on" is one of them');
  is.deepEqual(page.cards.flatMap((c) => c.items.map((i) => i.title)), s.chapters.map((c) => c.title));
  const last = s.chapters.at(-1), { page: group } = p.run(`chapter ${s.id}/${last.id}`), [card] = group.cards;
  is.equal(group.title, last.group);
  is.equal(card.kind, 'contents');
  is.deepEqual(card.sections.filter((x) => x.open).map((x) => x.title), [last.title]);
  is.equal(card.sections.length, s.chapters.filter((c) => c.group === last.group).length);
  for (const x of s.chapters) { const { page: one } = p.run(`chapter ${s.id}/${x.id}`); is.ok(JSON.stringify(one).length < 60000 && one.cards[0].sections.filter((c) => c.items.some((i) => i.now)).length <= 1, x.id); }
  // Once something is done, the way on is at the top.
  does(p, s.chapters[0].lessons[0], []);
  p.run();
  is.equal(p.run(`subject ${s.id}`).page.cards[0].title, 'Go on');
});
test('a subject without groups shows its lessons at once', () => {
  const s = all.find((x) => x.chapters.every((c) => !c.group)), { page } = phone().run(`subject ${s.id}`);
  is.deepEqual(page.cards.map((c) => c.kind), ['contents']);
  is.ok(taps({ page }).includes(`lesson ${s.chapters[0].lessons[0].id}`));
});
test('the name that books use is in every list, and nothing is shown of the words for the search', () => {
  // A word for the search that stands in no name, address or description of its chapter.
  const hidden = (l, h) => l.also?.find((w) => !JSON.stringify([h.title, h.about, h.lessons.map((x) => [x.id, x.title, x.plain, x.keep])]).toLowerCase().includes(w.toLowerCase()));
  const p = phone(), { lesson, chapter, course } = all.flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ course, chapter, lesson })))).find(({ lesson: l, chapter: h, course: c }) => l.plain && hidden(l, h) && c.chapters[0].group);
  for (const line of [`chapter ${course.id}/${chapter.id}`, `find ${lesson.title}`, `lesson ${lesson.id}`]) is.ok(reads(p.run(line)).includes(lesson.plain), line);
  const word = hidden(lesson, chapter), shown = reads(p.run(`chapter ${course.id}/${chapter.id}`)).replace(/"(args|id)":"[^"]*"/g, ''), at = shown.indexOf(word);
  is.ok(at < 0, `"${word}" of ${lesson.id} in …${shown.slice(Math.max(0, at - 60), at + 60)}`);
});
test('a lesson that was opened by a link leads back to the one with the link', () => {
  const p = phone();
  is.equal(p.run(`lesson ${two.id}`).page.buttons, undefined);
  const { page } = p.run(`lesson ${two.id} from ${one.id}`);
  is.deepEqual(page.buttons.map((b) => b.args), [`lesson ${one.id}`]);
  is.equal(p.run(`lesson ${two.id} from nowhere`).page.buttons, undefined);
  for (const l of [one, two]) is.ok(p.run(`lesson ${l.id}`).page.subtitle.length <= 80);
});
test("a learner's progress can be reset from the menu of their name, and nobody else's goes with it", () => {
  const p = phone(), rows = () => p.run('learners').page.cards[0].items, entry = (row) => row.menu.find((m) => m.label === 'Reset progress');
  is.equal(entry(rows()[0]), undefined, 'there is nothing to reset yet');
  const long = 'Maximiliane Konstantinaa';
  p.run('add', { name: 'form', values: { name: long } });
  for (const learner of [1, 2]) {
    p.store.set('answers', JSON.stringify({ learner, at: Date.now() - 2 * 864e5, lesson: one.id, path: 'a path', results: one.questions.map((_, i) => [i, true]) }));
    p.run();
  }
  const kept = () => [1, 2].map((l) => [...['done', 'states', 'days'].map((t) => p.db.query(`SELECT count(*) AS n FROM ${t} WHERE learner = ?`, [l])[0].n > 0), ...['last', 'path'].map((k) => p.store.get(`${k} ${l}`) != null)]);
  is.deepEqual(kept(), [Array(5).fill(true), Array(5).fill(true)]);
  const [me, other] = rows().map(entry);
  is.equal(me.form.title, 'Reset your progress?');
  is.match(other.form.title, /^Reset Maximiliane .*'s progress\?$/);
  for (const e of [me, other]) is.ok(e.danger && e.form.button === 'Reset' && e.form.title.length <= 40, e.form.title);
  const [first, second] = p.run(other.args).page.cards[0].items;
  is.deepEqual(kept(), [Array(5).fill(true), Array(5).fill(false)]);
  is.match(second.title + second.detail, new RegExp(`${long}.*0 lessons done`));
  is.ok(!entry(second) && entry(first));
  is.match(first.detail, /^1 lesson done/);
});
