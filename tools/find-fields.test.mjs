// The fields that help to find a lesson, links between lessons, groups of chapters, and the tool that writes the fields from a table.
import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { lessonFrom, plan, said } from '../site/film/plan.js';
import { bare, rich } from '../site/words.mjs';
import { ROOT, courses, due, groupsOf, issues, lessons, linked, named, unlinked } from './data.mjs';
import { fill, table } from './fields.mjs';

const all = courses(), copy = (v) => structuredClone(v), some = copy(all.find((s) => s.id === 'math').chapters[0].lessons.slice(0, 3)).map((l) => { delete l.needs; return l; });
/** Three real lessons as a course of their own, after change(a, b, c). */
const made = (change = () => {}) => { const l = copy(some); change(...l); return linked([{ id: 'x', title: 'X', about: 'x', chapters: [{ id: 'y', title: 'Y', about: 'y', level: 'z', lessons: l }] }]); };
const one = (pattern, change) => { const list = issues(made(change)); is.ok(list.some((x) => pattern.test(x)), `${pattern}: ${list.join(' | ') || 'nothing is said'}`); };
// The texts of these lessons may link to lessons that aren't in this small course.
for (const l of some) Object.assign(l, JSON.parse(JSON.stringify(l), (_, v) => (typeof v === 'string' ? unlinked(v) : v)));

test('lessons with these fields and links have nothing to say about', () => {
  is.deepEqual(issues(made()), []);
  is.deepEqual(issues(made((a, b, c) => { a.plain = 'A name of its own'; a.also = ['archimedes', '10^6']; b.needs = [a.id]; c.needs = [a.id, b.id]; c.until = '2029'; c.keep = `As in "[[${a.id}]]".`; b.name.more = [`See [[${a.id}|the first]].`]; })), []);
});
test('fields that are wrong are named', () => {
  one(/plain: has 41 characters/, (a) => { a.plain = 'a'.repeat(41); });
  one(/plain: says the same as the title/, (a) => { a.plain = `The ${a.title.toUpperCase()}`; });
  one(/also: is a list of 1 to 12/, (a) => { a.also = []; });
  one(/also: is a list of 1 to 12/, (a) => { a.also = 'one, two'; });
  one(/small letters/, (a) => { a.also = ['Archimedes']; });
  one(/same words twice/, (a) => { a.also = ['a', 'a']; });
  one(/needs: names "nowhere"/, (a) => { a.needs = ['nowhere']; });
  one(/needs: names the lesson itself/, (a) => { a.needs = [a.id]; });
  one(/needs: is a list of 0 to 3/, (a) => { a.needs = ['a', 'b', 'c', 'd']; });
  one(/until: is a year/, (a) => { a.until = 2029; });
});
test('a circle in needs is named once, with all that are in it', () => {
  const list = issues(made((a, b, c) => { a.needs = [b.id]; b.needs = [c.id]; c.needs = [a.id]; })).filter((x) => /circle/.test(x));
  is.equal(list.length, 1);
  for (const l of some) is.ok(list[0].includes(l.id));
});
test('links are checked, and are only where they are shown', () => {
  one(/links to "nowhere"/, (a) => { a.keep = 'See [[nowhere]].'; });
  one(/task 1 ask: has a link/, (a, b) => { a.move.tasks[0].ask = `See [[${b.id}]].`; });
  one(/has \[\[ that is no link/, (a) => { a.keep = 'See [[this one.'; });
  one(/inside a colored part/, (a, b) => { a.keep = `See [a:this [[${b.id}]]].`; });
  is.deepEqual(issues(made((a) => { a.name.more = ['A list in a list: `[[1, 2], [3]]`.']; })), []);
});
test('a link has the key of its lesson and words, and counts by its words', () => {
  const [{ chapters: [{ lessons: [, b] }] }] = made((a, b) => { b.keep = `One: [[${a.id}]], two: [[${a.id}|that]].`; });
  is.equal(b.keep, `One: [[x/y/${some[0].id}|${some[0].title}]], two: [[x/y/${some[0].id}|that]].`);
  is.equal(unlinked(b.keep), `One: ${some[0].title}, two: that.`);
  is.equal(bare(b.keep), unlinked(b.keep));
  is.equal(rich('A [[x/y/z|**big** one]].'), 'A <a class="way" href="../../../x/y/z/"><b>big</b> one</a>.');
});
test('a voice and a film have only the words of a link', () => {
  const kit = vm.createContext({});
  vm.runInContext(`${readFileSync(join(ROOT, 'lessons/kit.js'), 'utf8')};globalThis.spoken = spoken`, kit);
  is.equal(kit.spoken('See [[x/y/z|The lever]].'), 'See The lever.');
  const lesson = copy(all.flatMap((s) => s.chapters).flatMap((c) => c.lessons).find((l) => l.guess && !l.young));
  lesson.keep = 'As in [[x/y/z|The lever]].';
  is.equal(said(plan(lesson, lesson.move.tasks.map(() => 3))).at(-1).text, 'As in The lever.');
  // Two brackets that begin two lists aren't a link.
  is.deepEqual(lessonFrom('{"terms":[["a|b","c"]],"keep":"[[x/y/z|d]]"}'), { terms: [['a|b', 'c']], keep: 'd' });
});
test('facts that are due are found by their year', () => {
  const list = made((a, b) => { a.until = '2029'; b.until = '2030'; });
  is.deepEqual(due(2028, list), []);
  is.deepEqual(due(2029, list), [{ key: `x/y/${some[0].id}`, until: '2029' }]);
});
test('groups are read from course.json, and the chapters stay one list', () => {
  is.deepEqual(named(['a', { group: 'G', chapters: ['b', 'c'] }]), [{ id: 'a' }, { id: 'b', group: 'G' }, { id: 'c', group: 'G' }]);
  const groups = groupsOf({ chapters: [{ id: 'a', group: 'Chance and data' }, { id: 'b', group: 'Chance and data' }, { id: 'c', group: 'Calculus' }] });
  is.deepEqual(groups.map((g) => [g.id, g.name, g.chapters.length]), [['group-chance-and-data', 'Chance and data', 2], ['group-calculus', 'Calculus', 1]]);
  for (const s of all) for (const c of s.chapters) is.ok(c.id && c.lessons.length, `${s.id}: ${c.id}`);
  const wrong = (groups) => issues([{ id: 'x', title: 'X', about: 'x', chapters: groups.map((group, i) => ({ id: `c${i}`, title: 'Y', about: 'y', level: 'z', lessons: [], ...(group ? { group } : {}) })) }]).join(' | ');
  is.match(wrong(['A', null]), /each chapter is in one/);
  is.match(wrong(['A', 'B', 'A']), /group twice/);
  is.match(wrong([...'ABCDEFGH']), /8 groups: 7 at most/);
});
test('a table is read, with its mistakes named', () => {
  const { lines, bad } = table('# a comment\n\nlever | Law of the lever | See-saw, archimedes,, see-saw | push pull\nramp | | |\nwheel | - | |\nno line\n');
  is.deepEqual(lines, [{ id: 'lever', set: { plain: 'Law of the lever', also: ['see-saw', 'archimedes'], needs: ['push', 'pull'] } }, { id: 'ramp', set: {} }, { id: 'wheel', set: { plain: null } }]);
  is.equal(bad.length, 1);
});
test('the fields are written into the JSON, and every other character stays', () => {
  const text = '{\n  "id": "c", "lessons": [\n    {\n      "id": "a",\n      "title": "{ \\"A\\" ]",\n      "minutes": 5,\n      "move": { "x": [1, { "id": "b" }] }\n    },\n    { "id": "b", "title": "B", "plain": "old", "minutes": 4, "needs": ["a"], "keep": "k" }\n  ]\n}\n';
  const out = fill(text, { a: { plain: 'P "q"', also: ['x', 'y'] }, b: { plain: 'new', also: ['z'], needs: null } });
  is.equal(out, text.replace('"minutes": 5,', '"minutes": 5,\n      "plain": "P \\"q\\"",\n      "also": ["x", "y"],').replace('"old", "minutes": 4, "needs": ["a"],', '"new", "minutes": 4, "also": ["z"],'));
  is.equal(fill(out, { a: { plain: 'P "q"' } }), out, 'a second time changes nothing');
  is.equal(fill(text, { nowhere: { plain: 'x' } }), text);
});
test('every chapter that is here can be written to', () => {
  for (const s of all) for (const c of s.chapters) {
    const text = readFileSync(join(ROOT, 'courses', s.id, `${c.id}.json`), 'utf8'), sets = Object.fromEntries(c.lessons.map((l) => [l.id, { plain: 'x', also: ['y'], needs: ['z'] }]));
    const to = JSON.parse(fill(text, sets));
    is.ok(to.lessons.every((l) => l.plain === 'x' && l.needs[0] === 'z'), `${s.id}/${c.id}`);
  }
});
test('the lessons as they are have no link without its lesson', () => {
  for (const { key, lesson } of lessons(all)) is.doesNotMatch(JSON.stringify(lesson), /\[\[[a-z0-9-]+\]\]/, key);
});
