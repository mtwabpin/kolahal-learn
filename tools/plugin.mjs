// Makes the plugin "learn" for Kolahal from the same lessons and drawings as the website, in the form that a repository of plugins has:
// <out>/scripts/learn/ with learn.js, web/, modules/, data/ and README.md. The tools of kolahal-scripts check it and write its index.json.
//   node tools/plugin.mjs [--out <folder>]      without it: out-plugin
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOR, ROOT, courses, groupsOf, issues, lessons, pathIssues, paths, solid, writtenPaths } from './data.mjs';
import { clean, vocabulary } from './find.mjs';

/** What a search looks through beside the title: the words a lesson explains, as the website has them, so that both find in the same order. A line for each. */
const words = (lesson) => [...new Set((lesson.name.terms ?? []).map(([t]) => clean(t)))].filter(Boolean).join('\n');

/**
 * The plugin's data files: { 'chapters.json': […], 'words.json': […], 'math.json': […] … }, each a list of rows. Kolahal takes 20 at most, so there can be
 * 18 subjects: a chapter's row has its subject's name and icon too, and the first one has all paths, as JSON.
 */
export function data(all = courses(), written = writtenPaths()) {
  const names = new Map(FOR), ways = JSON.stringify(paths(all, written).map((p) => ({ id: p.id, title: p.title, about: p.about, part: names.get(p.for ?? 'everyone'), lessons: p.lessons.map((l) => l.lesson.id) })));
  const every = lessons(all), number = new Map(every.map(({ key }, i) => [key, i])), files = {
    'chapters.json': all.flatMap((s, k) => s.chapters.map((c, n) => ({ id: `${s.id}/${c.id}`, subject: s.id, n, title: c.title, level: c.level, part: groupsOf(s).length > 1 ? c.group ?? '' : '',
      place: k, name: s.title, about: s.about, icon: s.icon, paths: k || n ? '' : ways }))),
    'words.json': vocabulary(every),
  };
  for (const s of all) {
    files[`${s.id}.json`] = s.chapters.flatMap((c) => c.lessons.map((lesson, n) => ({
      i: number.get(`${s.id}/${c.id}/${lesson.id}`), id: lesson.id, chapter: `${s.id}/${c.id}`, n, title: lesson.title, plain: lesson.plain ?? '', about: lesson.about, minutes: lesson.minutes, solid: solid(lesson), words: words(lesson),
      also: (lesson.also ?? []).join(', '), needs: (lesson.needs ?? []).join(' '), lesson,
    })));
  }
  return files;
}

/** The drawings of each chapter in one file: { 'math-algebra.js': text }. Each is in a block of its own, so that no name meets another's. */
export const drawings = (all = courses()) => Object.fromEntries(all.flatMap((s) => s.chapters.map((c) => [`${s.id}-${c.id}.js`,
  `// The drawings of the lessons in ${s.title}, ${c.title}. Each is a file of its own in kolahal-learn/lessons/.\n${[...new Set(c.lessons.map((l) => l.move.visual))]
    .map((v) => `{\n${readFileSync(join(ROOT, 'lessons', `${v}.js`), 'utf8').trimEnd()}\n}\n`).join('')}`])));

/** A header line with many names, over as many lines as it needs. */
const lines = (name, list) => {
  const out = [];
  for (const one of list) if (out.length && `${out.at(-1)}, ${one}`.length < 110) out[out.length - 1] += `, ${one}`; else out.push(one);
  return out.map((l) => `// @${name} ${l}`).join('\n');
};

export function plugin(out) {
  const all = courses(), to = join(out, 'scripts', 'learn'), files = data(all), draw = drawings(all);
  rmSync(to, { recursive: true, force: true });
  for (const folder of ['web', 'modules', 'data']) mkdirSync(join(to, folder), { recursive: true });
  const web = ['lesson.html', 'kit.css', 'kit.js', 'solid.js', 'young.js'];
  for (const f of web) copyFileSync(join(ROOT, 'lessons', f), join(to, 'web', f));
  for (const [name, text] of Object.entries(draw)) writeFileSync(join(to, 'web', name), text);
  for (const [name, rows] of Object.entries(files)) writeFileSync(join(to, 'data', name), `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`);
  for (const f of ['progress.js', 'find.js']) copyFileSync(join(ROOT, 'shared', f), join(to, 'modules', f));
  copyFileSync(join(ROOT, 'plugin', 'README.md'), join(to, 'README.md'));
  if (existsSync(join(ROOT, 'plugin', 'pictures'))) cpSync(join(ROOT, 'plugin', 'pictures'), join(to, 'pictures'), { recursive: true });
  const code = readFileSync(join(ROOT, 'plugin', 'learn.js'), 'utf8')
    .replace('// @web lesson.html', () => lines('web', [...web, ...Object.keys(draw)]))
    .replace('// @data chapters.json', () => lines('data', Object.keys(files)));
  writeFileSync(join(to, 'learn.js'), code);
  return { lessons: all.flatMap((s) => s.chapters).flatMap((c) => c.lessons).length, web: web.length + Object.keys(draw).length, to };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--out'), out = at > 0 ? process.argv[at + 1] : join(ROOT, 'out-plugin');
  const wrong = [...issues(), ...pathIssues()];
  if (wrong.length && process.argv.includes('--strict')) { console.error(wrong.join('\n')); process.exit(1); }
  const made = plugin(out);
  console.log(`${made.lessons} lessons, ${made.web} web files in ${made.to}${wrong.length ? `; ${wrong.length} things to put right, see tools/check.mjs` : ''}`);
}
