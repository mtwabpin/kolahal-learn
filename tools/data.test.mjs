// What the check says about a lesson for small children. Its drawing is the clock's, which is there.
import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { words } from '../site/words.mjs';
import { ROOT, issues } from './data.mjs';

const picture = (say) => ({ visual: 'first-picture', options: { show: 'number', number: 5 }, say });
const lesson = () => ({
  id: 'a-clock', young: true, title: 'A clock', about: 'One hand', minutes: 2,
  move: { visual: 'first-clock', options: {}, tasks: [{ check: 'a', ask: 'Pull the [e:short hand] to 7.', done: "It is 7 o'clock." }] },
  name: { text: ['The short hand shows the hour.'], picture: picture('A clock') },
  questions: [
    { ask: 'Which one is 5?', options: [picture('5'), picture('6')], right: 0, why: ['It is 5.', 'This is 6. Here is 5.'] },
    { ask: 'Pull it to 5.', pull: picture('5'), hint: 'It is here. Pull it there.', why: 'It is 5.' },
  ],
  keep: 'The short hand shows the hour.', end: picture('A clock'), more: 'Look at a clock together. Where is the short hand?', sources: ['A book'],
});
/** What is said about the lesson after change(lesson). */
const said = (change = () => {}) => { const l = lesson(); change(l); return issues([{ id: 'first', title: 'First steps', about: 'x', chapters: [{ id: 'c', title: 'C', about: 'x', level: 'x', lessons: [l] }] }]); };
const one = (pattern, change) => { const list = said(change); is.ok(list.some((x) => pattern.test(x)), `${pattern}: ${list.join(' | ') || 'nothing is said'}`); };

test('a lesson for small children that is right has nothing to say about', () => { is.deepEqual(said(), []); is.deepEqual(said((l) => { delete l.more; }), []); });
test('it has no guess, and nothing that isn\'t shown', () => {
  one(/has "guess".*take it out/, (l) => { l.guess = { ask: 'x' }; });
  one(/has "practice"/, (l) => { l.practice = []; });
  one(/name: has "formula"/, (l) => { l.name.formula = 'a'; });
});
test('3 tasks and 3 questions at most, the first question with 2 pictures', () => {
  one(/4 tasks: 1 to 3/, (l) => { l.move.tasks = Array(4).fill(l.move.tasks[0]); });
  one(/1 questions: 2 or 3/, (l) => { l.questions.pop(); });
  one(/question 1: is the first one/, (l) => { l.questions[0].options.push(picture('7')); });
  one(/question 1: is the first one/, (l) => { l.questions.reverse(); });
  one(/4 pictures to choose from: 2 or 3/, (l) => { l.questions.push({ ...l.questions[0], options: ['1', '2', '3', '4'].map(picture), why: Array(4).fill('It is 1.') }); });
  one(/no question that is answered with the hand/, (l) => { l.questions[1] = l.questions[0]; });
});
test('sentences are short, and can be said', () => {
  one(/has 10 words: 9 at most/, (l) => { l.keep = 'One two three four five six seven eight nine ten.'; });
  one(/has a time in digits/, (l) => { l.keep = 'It is 7:00.'; });
  one(/can't be read aloud/, (l) => { l.keep = 'This → that.'; });
  one(/says "wrong"/, (l) => { l.questions[0].why[1] = 'That is wrong.'; });
  one(/more: has 2\d\d characters/, (l) => { l.more = 'a '.repeat(110); });
  one(/more than two sentences/, (l) => { l.more = 'One. Two. Three.'; });
});
test('a formula isn\'t broken by its backslash, a power is a formula, and quotation marks are straight', () => {
  one(/name text 1: has a broken backslash/, (l) => { l.name.text = ['It is $\tan 45°$.']; });
  one(/has a curly quotation mark/, (l) => { l.keep = 'It is a “clock”.'; });
  one(/has no space between two sentences/, (l) => { l.keep = 'All of it is gone.Without it nothing starts.'; });
  one(/has a power with \^/, (l) => { l.keep = 'It is 2^3.'; });
  is.deepEqual(said((l) => { l.more = 'It is $2^{3}$, in code `2^3`.'; }), []);
});
test('a picture is there and has a name', () => {
  one(/asks for the drawing "nowhere"/, (l) => { l.end.visual = 'nowhere'; });
  one(/end say: needs a text/, (l) => { delete l.end.say; });
  one(/two pictures with the same name/, (l) => { l.questions[0].options[1].say = '5'; });
  one(/a sentence for each picture/, (l) => { l.questions[0].why = 'It is 5.'; });
});
test('a lesson with parts missing is described, and breaks nothing', () => {
  for (const k of ['move', 'name', 'questions', 'keep', 'end', 'sources']) is.ok(said((l) => { delete l[k]; }).length, k);
});
test('its page can be read without JavaScript', () => {
  const html = words(lesson());
  is.match(html, /The short hand shows the hour/);
  is.match(html, /For grown-ups/);
  is.doesNotMatch(html, /undefined|Guess|\[e:/);
  is.ok(html.indexOf('<section class="asks">') > html.indexOf('For grown-ups'), 'its questions come last');
});
test('the example in docs/lessons.md is right', () => {
  const doc = readFileSync(join(ROOT, 'docs/lessons.md'), 'utf8'), l = JSON.parse(/## For small children[^]*?```json\n([^]*?)```/.exec(doc)[1]);
  is.deepEqual(said((x) => { for (const k of Object.keys(x)) delete x[k]; Object.assign(x, l); }), []);
});
