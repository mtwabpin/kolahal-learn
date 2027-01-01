#!/usr/bin/env node
// Writes the fields that help to find a lesson ("plain", "also", "needs") from a table into the chapters' JSON, and touches nothing else in the files.
//
//   node tools/fields.mjs <table> […] [--try]
//
// A table has a line for each lesson: id | plain | also, separated by commas | needs, separated by spaces
// An empty place leaves the field as it is, and a place with only - takes the field out. Empty lines and those with # are left out.
// --try writes nothing. Exit status: 1 when a line couldn't be used. What is wrong with the values says tools/check.mjs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, SUBJECTS } from './data.mjs';

const FIELDS = ['plain', 'also', 'needs'];

/** The lines of a table: { lines: [{ id, set: { plain: 'text' or null, … } }], bad: [texts] }. null takes a field out. */
export function table(text) {
  const lines = [], bad = [];
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const [id, ...cells] = line.split('|').map((c) => c.trim());
    if (!/^[a-z0-9-]+$/.test(id) || cells.length > 3 || !cells.length) { bad.push(`can't be read: ${line.slice(0, 80)}`); continue; }
    const set = {}, [plain = '', also = '', needs = ''] = cells;
    for (const [k, v, as] of [['plain', plain, (v) => v], ['also', also, (v) => [...new Set(v.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean))]], ['needs', needs, (v) => v.split(/\s+/)]]) if (v) set[k] = v === '-' ? null : as(v);
    lines.push({ id, set });
  }
  return { lines, bad };
}

/** Where the values in an object of a JSON text are: [start] is the place of its {. Gives { members: [{ name, from, value, to }], end }: from is the name's ", value and to are the value's ends. */
function members(text, start) {
  const blank = (i) => { while (/\s/.test(text[i])) i++; return i; };
  const string = (i) => { for (i++; text[i] !== '"'; i++) if (text[i] === '\\') i++; return i + 1; };
  const over = (i) => {
    if (text[i] === '"') return string(i);
    if (!'{['.includes(text[i])) { while (!/[\s,\]}]/.test(text[i])) i++; return i; }
    for (let deep = 0; ; i++) {
      if (text[i] === '"') i = string(i) - 1; else if ('{['.includes(text[i])) deep++; else if (']}'.includes(text[i]) && !--deep) return i + 1;
    }
  };
  const list = [];
  let i = blank(start + 1);
  while (text[i] !== '}') {
    const from = i, named = string(i), value = blank(blank(named) + 1), to = over(value);
    list.push({ name: JSON.parse(text.slice(from, named)), from, value, to });
    i = blank(to);
    if (text[i] === ',') i = blank(i + 1);
  }
  return { members: list, end: i };
}

/** A chapter's text with the fields of [sets] ({ id: { plain, also, needs } }) written into its lessons. */
export function fill(text, sets) {
  const top = members(text, text.indexOf('{')).members.find((m) => m.name === 'lessons'), changes = [];
  for (let i = top.value + 1; ;) {
    while (/[\s,]/.test(text[i])) i++;
    if (text[i] === ']') break;
    const { members: all, end } = members(text, i), id = JSON.parse(text.slice(...(({ value, to }) => [value, to])(all.find((m) => m.name === 'id')))), set = sets[id];
    i = end + 1;
    if (!set) continue;
    const show = (v) => (Array.isArray(v) ? `[${v.map((x) => JSON.stringify(x)).join(', ')}]` : JSON.stringify(v)), added = [];
    for (const k of FIELDS.filter((k) => k in set)) {
      const n = all.findIndex((m) => m.name === k), had = all[n];
      if (had && set[k] === null) changes.push(n ? [all[n - 1].to, had.to, ''] : [had.from, all[1].from, '']);
      else if (had) changes.push([had.value, had.to, show(set[k])]);
      else if (set[k] !== null) added.push(`"${k}": ${show(set[k])}`);
    }
    // New ones come after the title, the line about it and the minutes, spaced as these are.
    const at = all.findLastIndex((m) => ['id', 'title', 'about', 'minutes', 'plain', 'also'].includes(m.name)), { to } = all[at];
    const space = at ? /\s*$/.exec(text.slice(all[at - 1].to, all[at].from))[0] : ' ';
    if (added.length) changes.push([to, to, added.map((a) => `,${space}${a}`).join('')]);
  }
  let out = text;
  for (const [from, to, by] of changes.sort((a, b) => b[0] - a[0] || b[1] - a[1])) out = out.slice(0, from) + by + out.slice(to);
  // The same file as before but for the fields, or nothing is written.
  const was = JSON.parse(text), is = JSON.parse(out);
  for (const l of was.lessons) for (const [k, v] of Object.entries(sets[l.id] ?? {})) if (v === null) delete l[k]; else l[k] = v;
  if (!isDeepStrictEqual(was, is)) throw new Error('something else would change');
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2).filter((a) => !a.startsWith('--')), dry = process.argv.includes('--try'), sets = {}, wrong = [];
  if (!files.length) { console.log('Which table? node tools/fields.mjs <table>'); process.exit(1); }
  for (const f of files) {
    const { lines, bad } = table(readFileSync(f, 'utf8'));
    wrong.push(...bad.map((b) => `${f}: ${b}`));
    for (const { id, set } of lines) { if (id in sets) wrong.push(`${f}: ${id} has a line already`); sets[id] = { ...sets[id], ...set }; }
  }
  const found = new Set();
  let written = 0;
  for (const s of SUBJECTS) {
    let names = [];
    try { names = readdirSync(join(ROOT, 'courses', s)).filter((n) => n.endsWith('.json') && n !== 'course.json'); } catch { /* not there yet */ }
    for (const n of names) {
      const path = join(ROOT, 'courses', s, n), text = readFileSync(path, 'utf8');
      try {
        for (const l of JSON.parse(text).lessons) if (l.id in sets) found.add(l.id);
        const to = fill(text, sets);
        if (to !== text) { written++; if (!dry) writeFileSync(path, to); }
      } catch (e) { wrong.push(`${s}/${n}: ${e.message}`); }
    }
  }
  for (const id of Object.keys(sets)) if (!found.has(id)) wrong.push(`${id}: there is no such lesson`);
  for (const w of wrong) console.log(w);
  console.log(`${found.size} lessons, ${written} files ${dry ? 'would change' : 'changed'}`);
  process.exit(wrong.length ? 1 : 0);
}
