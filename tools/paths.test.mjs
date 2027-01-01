// Paths: ways through lessons of several subjects (paths/<id>.json), in the check, on the website and in the plugin. With two made up here, of lessons that are there.
import { strict as is } from 'node:assert';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { courses, lessons, pathIssues, paths } from './data.mjs';
import { phone } from './phone.mjs';
import { data } from './plugin.mjs';
import { build } from './site.mjs';

const { titled } = createRequire(import.meta.url)('../shared/find.js');
const all = courses(), every = lessons(all), grown = every.filter((l) => !l.lesson.young && !l.lesson.needs && !/\[\[/.test(l.lesson.title));
/** Two lessons of each of four chapters, in different subjects where there are. */
const ids = [...new Map(grown.map((l) => [l.chapter, l])).values()].filter((_, i, list) => i % Math.floor(list.length / 4) === 0).slice(0, 4).flatMap(({ chapter }) => grown.filter((l) => l.chapter === chapter).slice(0, 2)).map((l) => l.lesson.id);
const long = { id: 'from-a-to-b', title: 'How a zeppelin flies', about: 'What keeps a zeppelin up, and how it turns.', for: 'everyone', lessons: ids.slice(0, 8) };
const small = { id: 'first-things', title: 'First things', about: 'For children who want to begin with a zeppelin.', for: 'children', lessons: [ids[3], ids[0], ids[5]] };
const good = { ...long, lessons: [...new Set([...ids, ...grown.map((l) => l.lesson.id)])].slice(0, 9) };

test('what is wrong with a path is named', () => {
  const wrong = (change) => pathIssues(all, [{ ...good, ...change }]).join('\n');
  is.equal(wrong({}), '');
  is.match(wrong({ id: 'From A' }), /the id has only/);
  is.match(wrong({ file: 'other' }), /name of the file/);
  is.match(wrong({ title: 'x'.repeat(41) }), /title: a text of 1 to 40/);
  is.match(wrong({ about: '' }), /about: a text of 1 to 90/);
  is.match(wrong({ for: 'adults' }), /for: is children/);
  is.match(wrong({ lessons: good.lessons.slice(0, 7) }), /has 7 lessons: 8 to 25/);
  is.match(wrong({ lessons: [...good.lessons, good.lessons[2]] }), new RegExp(`has ${good.lessons[2]} twice`));
  is.match(wrong({ lessons: [...good.lessons, 'nowhere'] }), /names "nowhere"/);
  is.match(wrong({ lessons: all[1].chapters[0].lessons.map((l) => l.id) }), /one chapter only/);
  const needing = every.find((l) => l.lesson.needs?.length);
  is.match(wrong({ lessons: [needing.lesson.id, ...needing.lesson.needs, ...good.lessons] }), /before .*, which it needs/);
  is.match(pathIssues(all, [good, good]).join('\n'), /the id of another path/);
});
test('paths stand in the order of whom they are for, and without lessons that are not there', () => {
  const got = paths(all, [{ ...long, lessons: [...long.lessons, 'nowhere'] }, small, { ...long, id: 'empty', lessons: [ids[0], 'nowhere'] }]);
  is.deepEqual(got.map((p) => p.id), ['first-things', 'from-a-to-b']);
  is.deepEqual(got[1].lessons.map((l) => l.lesson.id), long.lessons);
});

const top = mkdtempSync(join(tmpdir(), 'learn-paths-')), out = join(top, 'out'), made = build({ out, written: [long, small] });
after(() => rmSync(top, { recursive: true, force: true }));
const read = (f) => readFileSync(join(out, f), 'utf8');
test('the website has a page for all paths and one for each, and its lessons are linked along it', () => {
  is.ok(read('paths/index.html').includes('href="../paths/from-a-to-b/"') && read('paths/index.html').includes('Grades 1 to 5'));
  const html = read('paths/from-a-to-b/index.html'), links = [...html.matchAll(/class="item" href="\.\.\/\.\.\/([^"?]+)\?path=from-a-to-b"/g)].map((m) => m[1]);
  is.deepEqual(links.map((l) => l.split('/')[2]), long.lessons);
  for (const l of links) is.ok(existsSync(join(out, l, 'index.html')), l);
  const list = JSON.parse(read('data/lessons.json')), known = JSON.parse(read('data/paths.json')).find((p) => p.id === long.id);
  is.deepEqual(known.lessons.map((i) => list[i].id), long.lessons);
  is.ok(read('index.html').includes('href="paths/from-a-to-b/"') && !read('index.html').includes('All 2 paths'));
  is.ok(made.pages.includes('paths/first-things/'));
});
test('without paths nothing is said of them', () => {
  const none = join(top, 'none');
  build({ out: none, written: [] });
  is.ok(!existsSync(join(none, 'paths')) && !/paths/i.test(readFileSync(join(none, 'index.html'), 'utf8').replace(/<svg.*?<\/svg>/gs, '')));
  const p = phone([]);
  is.ok(!JSON.stringify(p.run().page).includes('Paths'));
});
test('a path is found by its title, and then stands above the lessons', () => {
  const list = [long, small];
  is.deepEqual(titled(list, 'zeppelins fly'), { above: [0], below: [] });
  is.deepEqual(titled(list, 'zeppelin'), { above: [0], below: [1] });
  is.deepEqual(titled(list, 'zepp'), { above: [0], below: [1] });
  is.deepEqual(titled(list, 'pendulum'), { above: [], below: [] });
  is.deepEqual(titled(list, ''), { above: [], below: [] });
  const rows = phone(list).run('find zeppelin').page.cards[0].items.map((x) => x.tap.args);
  is.equal(rows[0], 'path from-a-to-b');
  is.equal(rows.at(-1), 'path first-things');
});
test('in the plugin a path has its lessons, and Next goes along it to its end', () => {
  const p = phone([long, small]), web = (said) => said.page.cards.find((c) => c.kind === 'web').data;
  is.ok(p.run().page.cards.some((c) => c.items?.some((x) => x.tap?.args === 'paths')));
  is.deepEqual(p.run('paths').page.cards.map((c) => c.title), ['Grades 1 to 5', 'For everyone']);
  const page = p.run('path from-a-to-b').page, items = page.cards.find((c) => c.kind === 'contents').sections[0].items;
  is.equal(items.length, long.lessons.length);
  is.ok(items[0].now && page.title.length <= 40);
  let line = items[0].tap.args;
  for (const [i, id] of long.lessons.entries()) {
    const d = web(p.run(line));
    is.equal(d.lesson.id, id);
    is.equal(d.path, 'from-a-to-b');
    is.equal(d.nextId, long.lessons[i + 1]);
    line = `lesson ${d.nextId} path ${d.path}`;
  }
  is.equal(web(p.run(`lesson ${ids[0]}`)).path, undefined);
  is.equal(web(p.run(`lesson ${ids[0]} path nowhere`)).path, undefined);
  // Words that begin with "path" are searched for.
  is.equal(p.run('path of a planet').page.title, 'Find');
});
test('the first page of the plugin goes on along the path, until it is done or another lesson is', () => {
  const p = phone([long, small]), does = (id, path) => p.store.set('answers', JSON.stringify({ learner: 1, at: Date.now(), lesson: id, path, results: [] })), on = () => p.run().page.cards.find((c) => c.title === 'Go on').items[0];
  does(long.lessons[1], long.id);
  is.equal(on().tap.args, `lesson ${long.lessons[2]} path ${long.id}`);
  is.ok(on().detail.includes(long.title));
  does(long.lessons[1]);
  is.doesNotMatch(on().tap.args, /path/);
  for (const id of long.lessons) { does(id, long.id); p.run(); }
  is.doesNotMatch(on().tap.args, / path /);
});
test('the way back from a link leads to the step that had it, and keeps the path', () => {
  const p = phone([long]), back = (line) => p.run(line).page.buttons?.[0].args, [a, b] = long.lessons;
  is.equal(back(`lesson ${b} from ${a} step name`), `lesson ${a} step name`);
  is.equal(back(`lesson ${b} from ${a} step name path ${long.id}`), `lesson ${a} step name path ${long.id}`);
  const web = (line) => p.run(line).page.cards.find((c) => c.kind === 'web').data;
  is.equal(web(`lesson ${a} step name`).step, 'name');
  is.equal(web(`lesson ${b} from ${a} step name`).step, undefined);
});
test('the pages of all paths there are stay within what Kolahal shows', () => {
  const p = phone(), some = paths(all), list = p.run('paths').page;
  is.ok(list.cards.length <= 8 && list.cards.flatMap((c) => c.items).every((x) => x.title.length <= 40 && x.detail.length <= 120));
  is.ok(p.run().page.cards.length <= 8);
  for (const { id } of some) {
    const { page } = p.run(`path ${id}`);
    is.ok(JSON.stringify(page).length < 60000 && page.cards[1].sections[0].items.length <= 60 && page.subtitle.length <= 80 && page.title.length <= 40, id);
  }
});
test('paths are in a file of data that is there anyway', () => {
  const files = data(all, [long]);
  is.equal(Object.keys(files).length, all.length + 2);
  is.equal(files['chapters.json'].filter((c) => c.paths).length, 1);
});
