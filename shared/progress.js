// What a learner has done, and which question comes when: the same rules in the plugin and on the website.
// Only plain functions: where the numbers are kept is the business of who calls them.
//
// A question that was asked in a lesson comes back a day later, then after 3, 7, 16, 35 and 90 days, as long as the first answer is
// right. After a wrong one it starts again with tomorrow. That is spaced repetition: a thing is asked again when it begins to fade.
// A right answer before its day says little, so it changes nothing: a lesson done twice in a day isn't known twice as well.
'use strict';

const DAYS = [1, 3, 7, 16, 35, 90];
/** How many questions a review has at most: a few minutes. */
const REVIEW = 10;

/** The number of a day, from 1 January 1970, for a date with the clock of the person: one day later is one more. */
const dayOf = (date) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);

/** A question's state after an answer: { step, due }. before is its last one, or null for the first time. */
function after(before, right, today) {
  if (before && right && today < before.due) return { step: before.step, due: before.due };
  const step = right ? Math.min((before ? before.step : -1) + 1, DAYS.length - 1) : 0;
  return { step, due: today + DAYS[step] };
}

/**
 * The questions for today, from all of them that were asked before: [{ id, step, due }]. First those waiting longest, and never two
 * of the same lesson one after another when it can be helped. id is "<lesson>:<number>".
 */
function review(states, today, most = REVIEW) {
  const due = states.filter((s) => s.due <= today).sort((a, b) => a.due - b.due || a.step - b.step || (a.id < b.id ? -1 : 1)).slice(0, most);
  const out = [], lesson = (s) => s.id.split(':')[0];
  while (due.length) {
    const last = out.length ? lesson(out[out.length - 1]) : '', i = Math.max(0, due.findIndex((s) => lesson(s) !== last));
    out.push(due.splice(i, 1)[0]);
  }
  return out;
}

/**
 * All questions of a lesson that a review can ask, with their ids: those of the lesson and those for practice. The ones of the
 * lesson are 0, 1, 2 …, those for practice go on after them.
 */
/** A lesson for small children leaves none: its pictures need their drawing. */
const asked = (lesson) => (lesson.young ? [] : [...lesson.questions, ...lesson.practice].map((q, i) => ({ ...q, id: `${lesson.id}:${i}` })));

/**
 * What a finished lesson leaves for later: a state for each of its questions. results has true or false for each question
 * of the lesson; without it (the questions were skipped) nothing is asked again. A question for practice waits with the first one of the lesson, a day later each,
 * so a review has another question than the one just answered.
 */
function learned(lesson, results, states, today) {
  if (!results) return [];
  return asked(lesson).flatMap((q, i) => {
    const before = states[q.id] || null;
    if (i < results.length) return [{ id: q.id, ...after(before, results[i], today) }];
    return before ? [] : [{ id: q.id, step: 0, due: today + 1 + (i - results.length) }];
  });
}

/** How many days in a row something was done, up to today or yesterday. days: the numbers of the days, in any order. */
function streak(days, today) {
  const all = new Set(days);
  let day = all.has(today) ? today : today - 1, count = 0;
  while (all.has(day)) { count++; day--; }
  return count;
}

if (typeof module !== 'undefined') module.exports = { DAYS, REVIEW, dayOf, after, review, asked, learned, streak };
