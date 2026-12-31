import { strict as is } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

// The file is a script for a page and a module for a plugin, so it is read as such.
const module = { exports: {} };
new Function('module', readFileSync(new URL('../shared/progress.js', import.meta.url), 'utf8'))(module);
const { DAYS, after, review, asked, learned, streak, dayOf } = module.exports;

test('right answers come later and later, a wrong one tomorrow', () => {
  let s = null, day = 100;
  for (const d of [...DAYS, 90]) { s = after(s, true, day); is.equal(s.due, day + d); day = s.due; }
  is.deepEqual(after(s, false, day), { step: 0, due: day + 1 });
});
test('a right answer before its day changes nothing, a wrong one does', () => {
  is.deepEqual(after({ step: 2, due: 110 }, true, 105), { step: 2, due: 110 });
  is.deepEqual(after({ step: 2, due: 110 }, false, 105), { step: 0, due: 106 });
  const lesson = { id: 'x', questions: [{}], practice: [] };
  is.deepEqual(learned(lesson, [true], { 'x:0': { step: 0, due: 11 } }, 10), [{ id: 'x:0', step: 0, due: 11 }]);
});
test('a review takes what waits longest, and mixes lessons', () => {
  const states = [['a:0', 5], ['a:1', 5], ['b:0', 6], ['c:0', 11]].map(([id, due]) => ({ id, step: 0, due }));
  is.deepEqual(review(states, 10).map((s) => s.id), ['a:0', 'b:0', 'a:1']);
  is.equal(review(states, 10, 2).length, 2);
  is.deepEqual(review([], 10), []);
});
test('a lesson leaves its questions for later', () => {
  const lesson = { id: 'x', questions: [{}, {}], practice: [{}, {}] };
  is.deepEqual(asked(lesson).map((q) => q.id), ['x:0', 'x:1', 'x:2', 'x:3']);
  is.deepEqual(learned(lesson, [true, false], {}, 10), [{ id: 'x:0', step: 0, due: 11 }, { id: 'x:1', step: 0, due: 11 }, { id: 'x:2', step: 0, due: 11 }, { id: 'x:3', step: 0, due: 12 }]);
  is.deepEqual(learned(lesson, null, {}, 10), []);
  is.equal(learned(lesson, [true, true], { 'x:2': { step: 3, due: 50 } }, 10).length, 3);
});
test('days in a row', () => {
  is.equal(streak([1, 2, 3, 5, 6], 6), 2);
  is.equal(streak([5, 6], 7), 2);
  is.equal(streak([4], 7), 0);
});
test('a day begins at midnight where the person is', () => {
  const at = (h) => new Date(2027, 0, 1, h);
  is.equal(dayOf(at(0)), dayOf(at(23)));
  is.equal(dayOf(new Date(2027, 0, 2, 0)), dayOf(at(12)) + 1);
});
