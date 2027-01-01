import { strict as is } from 'node:assert';
import { test } from 'node:test';
import { count, flat, flatTex, pieces, plan, reading, said, sceneNames, script, srt } from '../site/film/plan.js';
import { lessons } from './data.mjs';

test('a formula is one line of text', () => {
  is.equal(flatTex('A = \\c{Z} + \\f{N}'), 'A = Z + N');
  is.equal(flatTex('\\frac{a}{b}'), 'a/b');
  is.equal(flatTex('\\frac{a + b}{2}'), '(a + b)/2');
  is.equal(flatTex('x^2 + y^{10}'), 'x² + y¹⁰');
  is.equal(flatTex('\\sqrt{x}'), '√x');
  is.equal(flatTex('\\sqrt[3]{x + 1}'), '³√(x + 1)');
  is.equal(flatTex('\\text{H}_2\\text{O}'), 'H₂O');
  is.equal(flat('Make **two** [c:protons], $x_1$'), 'Make two protons, x₁');
});
test('words are counted without their marks', () => {
  is.equal(count('Make helium: 2 [c:protons] and 2 [a:free electrons].'), 8);
  is.equal(count('$x$ is **as large** as − it was'), 7);
});
test('short sentences stay together, and more words come one after another', () => {
  is.deepEqual(pieces('One two three. Four five.'), ['One two three. Four five.']);
  is.deepEqual(pieces('One two three four five six seven. Eight nine ten eleven twelve thirteen.'), ['One two three four five six seven.', 'Eight nine ten eleven twelve thirteen.']);
  const long = pieces('In carbon dioxide each of the two is a double bond that counts once, and the others are pushed away from it by the lone pair.');
  is.equal(long.length, 2);
  is.match(long[0], /once,$/);
});
test('nothing between marks is cut, and no word is lost', () => {
  const text = 'The rule is $a + b = c$ for [a:the first of the numbers] and also for **every other one of them**, as long as none of them is below zero.';
  const all = pieces(text, 6);
  is.equal(all.join(' '), text);
  for (const p of all) is.equal((p.match(/\*\*/g) ?? []).length % 2 + (p.match(/\$/g) ?? []).length % 2, 0);
  is.deepEqual(pieces('Say `print(a b c)` now.', 2).join(' '), 'Say `print(a b c)` now.');
  is.equal(flat('Say `x = 1`'), 'Say x = 1');
  is.deepEqual(pieces('A number, e.g. 3.5 m.'), ['A number, e.g. 3.5 m.']);
});

const LESSON = {
  title: 'T', guess: { ask: 'There is a box. What is in it?', options: ['Air', 'Nothing at all'], right: 1, then: 'It is empty.' },
  move: { tasks: [{ ask: 'Open it.', done: 'It is open.' }, { ask: 'Close it.', done: 'It is closed.' }] }, name: { formula: ['a = b', 'c = d'] }, keep: 'Look first.',
};
test('scenes follow each other, and a move is over before its answer is shown', () => {
  const p = plan(LESSON, [2, 3], { line: 'Mine' });
  is.deepEqual(p.scenes.map((s) => s.name), sceneNames(LESSON, 'Mine'));
  p.scenes.forEach((s, i) => is.equal(s.from, i ? p.scenes[i - 1].to : 0));
  is.equal(p.scenes.at(-1).to, p.seconds);
  for (const s of p.scenes.filter((x) => x.task !== undefined)) {
    is.ok(s.begin > s.from && s.solved - s.begin > 1.7);
    for (const i of s.items.filter((x) => x.kind === 'done')) is.ok(i.from >= s.solved);
  }
});
const SMALL = {
  title: 'T', young: true, move: { tasks: [{ ask: 'Pull it.', done: 'It is here.' }] }, name: { text: ['This is a hand.'], picture: { visual: 'p', say: 'A hand' } },
  questions: [{ ask: 'Which one is a hand?', options: [{ visual: 'p', say: 'A hand' }, { visual: 'q', say: 'A foot' }], right: 0, why: ['It is a hand.', 'This is a foot.'] }], keep: 'You have two hands.', end: { visual: 'p', say: 'Two hands' },
};
test('a film for small children begins with the drawing, and shows one question with its pictures', () => {
  const p = plan(SMALL, [2], { line: 'Mine' });
  is.deepEqual(p.scenes.map((s) => s.name), ['task-1', 'name', 'choose', 'keep', 'end']);
  is.deepEqual(said(p).map((l) => l.text), ['Pull it.', 'It is here.', 'This is a hand.', 'Which one is a hand?', 'It is a hand.', 'You have two hands.', 'Mine']);
  const options = p.scenes[2].items.filter((i) => i.kind === 'option');
  is.equal(options.length, 2);
  is.ok(options[0].lit > options[1].from && options[1].gone === options[0].lit);
});
test('scenes can be left out, and clean has only the drawing', () => {
  is.deepEqual(plan(LESSON, [2, 3], { scenes: ['task-2', 'keep'] }).scenes.map((s) => s.name), ['task-2', 'keep']);
  is.deepEqual(plan(LESSON, [2, 3], { clean: true, line: 'x' }).scenes.map((s) => s.name), ['task-1', 'task-2']);
});
test('subtitles are in order, one at a time, and follow the speed', () => {
  const p = plan(LESSON, [2, 3]), all = said(p);
  all.forEach((l, i) => { is.ok(l.to > l.from); if (i) is.ok(l.from >= all[i - 1].to - 1e-9, `${l.text} begins before the one before is over`); });
  is.ok(Math.abs(said(p, 2).at(-1).to * 2 - all.at(-1).to) < 1e-9);
  is.match(srt(p), /^1\n00:00:00,000 --> 00:00:0\d,\d{3}\nThere is a box\. What is in it\?\n\n2\n/);
  is.match(script(p), /^0:00 {2}There is a box/);
});
test('every lesson has a plan that can be read', () => {
  for (const { key, lesson } of lessons()) {
    const p = plan(lesson, lesson.move.tasks.map(() => 3)), code = [];
    JSON.stringify(lesson, (_, v) => { if (typeof v === 'string') for (const [, c] of v.matchAll(/`([^`]+)`/g)) code.push(c); return v; });
    is.ok(p.seconds > 15 && p.seconds < 90, `${key}: ${p.seconds}`);
    for (const l of said(p)) {
      // A mark of the texts that is still there. In code, a $ is a $.
      is.ok(!/[$\\`]|\*\*|\[[a-f]:/.test(code.reduce((t, c) => t.replaceAll(c, ''), l.text)), `${key}: ${l.text}`);
      is.ok(l.text.split(' ').length <= 30, `${key}: ${l.text}`);
      is.ok(l.to - l.from > 0.4, `${key}: ${l.text} is shown for ${l.to - l.from} s`);
    }
    for (const t of lesson.move.tasks) is.equal(pieces(t.ask).join(' ').replace(/\s+/g, ' '), t.ask.replace(/\s+/g, ' ').trim());
  }
  is.ok(reading('one') >= 1.2);
});
