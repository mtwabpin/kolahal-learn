import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { ROOT } from './data.mjs';

const kit = vm.createContext({});
vm.runInContext(`${readFileSync(join(ROOT, 'lessons/kit.js'), 'utf8')};Object.assign(globalThis, { contrast, legible, spoken, heard, aloud, host })`, kit);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

test('contrast is as WCAG counts it', () => {
  is.equal(kit.contrast(rgb('#000000'), rgb('#ffffff')).toFixed(2), '21.00');
  is.equal(kit.contrast(rgb('#777777'), rgb('#ffffff')).toFixed(2), '4.48');
  is.equal(kit.contrast(rgb('#31748f'), rgb('#31748f')), 1);
});
test('a color too dark for words gets lighter, and no more than it needs', () => {
  const card = rgb('#2a2837'), now = kit.legible(rgb('#31748f'), card, rgb('#e0def4'));
  is.ok(kit.contrast(now, card) >= 4.5 && kit.contrast(now, card) < 5.2, `${now}`);
});
test('a color that can be read stays as it is', () => {
  is.deepEqual([...kit.legible(rgb('#ebbcba'), rgb('#2a2837'), rgb('#e0def4'))], rgb('#ebbcba'));
  const light = rgb('#fffaf3');
  is.ok(kit.contrast(kit.legible(rgb('#ea9d34'), light, rgb('#575279')), light) >= 4.5);
});
test('a voice says words in place of marks and signs', () => {
  is.equal(kit.spoken('Pull the [e:short hand] to **7**.'), 'Pull the short hand to 7.');
  is.equal(kit.spoken('½ and 2½'), 'a half and 2 and a half');
  is.equal(kit.spoken('¼, ¾'), 'a quarter, three quarters');
  is.equal(kit.spoken('3 + 2 = 5'), '3 plus 2 is 5');
  is.equal(kit.spoken('3 + ? = 5'), '3 plus what is 5');
  is.equal(kit.spoken('7 − 2 = ?'), '7 minus 2 is what');
  is.equal(kit.spoken('4 < 6. 6 > 4.'), '4 is less than 6. 6 is more than 4.');
  is.equal(kit.spoken("It is 7 o'clock. What now?"), "It is 7 o'clock. What now?");
});
test('a picture is named when its sentence leaves the name out', () => {
  is.equal(kit.heard("11 o'clock", 'This is 11. Here is 5.'), 'This is 11. Here is 5.');
  is.equal(kit.heard('The moon is high', 'This is 12 at night.'), 'The moon is high. This is 12 at night.');
  is.equal(kit.heard('A cat', 'The cat is small.'), 'The cat is small.');
  is.equal(kit.heard(undefined, 'Look here.'), 'Look here.');
});
test('sentences are read only with a voice, when it is on, and after a touch', async () => {
  const said = [], { aloud, host } = kit;
  Object.assign(kit, { navigator: {}, setTimeout });
  Object.assign(host, { speak: (t) => said.push(t), hush: () => said.push('-'), canSpeak: false, reading: true });
  aloud.say('One.');
  host.canSpeak = true;
  aloud.say('Two.');
  is.deepEqual(said, []);
  aloud.touch();
  await new Promise((r) => { setTimeout(r, 5); });
  aloud.say('Three.');
  host.reading = false;
  aloud.say('Four.');
  is.deepEqual(said, ['Two.', 'Three.']);
  aloud.stop();
  host.reading = true;
  aloud.read();
  is.deepEqual(said, ['Two.', 'Three.', '-']);
});
test('after a sentence that could not be read the button tries again, and then turns the voice off', async () => {
  const { aloud, host } = kit, tried = [], made = [], wait = () => new Promise((r) => { setTimeout(r, 1); });
  Object.assign(kit, { document: { createElementNS: () => ({ setAttribute() {}, append() {} }), createElement: () => { const e = { classList: { toggle() {} }, append() {}, setAttribute() {}, addEventListener(type, f) { if (type === 'click') made.push(f); } }; return e; } } });
  let busy = true;
  Object.assign(host, { canSpeak: true, reading: false, hush: () => tried.push('-'), speak: (t) => { tried.push(t); return busy ? Promise.reject(new Error("Can't speak during a call")) : Promise.resolve(true); } });
  aloud.touched = true;
  aloud.button();
  const tap = () => made.at(-1)({ timeStamp: 1e4 });
  aloud.now = 'One.';
  tap();
  await wait();
  busy = false;
  tap();
  await wait();
  is.equal(host.reading, true);
  tap();
  is.equal(host.reading, false);
  is.deepEqual(tried, ['One.', 'One.', '-']);
});

test('an arrow key leads on from a place where the value snaps', () => {
  const arrowTo = vm.runInContext('arrowTo', kit);
  let v = 1.9;
  // Within 0.03 of 2 the value is 2, which takes three steps of 0.01: when it is set, or only when it is drawn.
  const near = (x) => (Math.abs(x - 2) < 0.03 ? 2 : x), range = { min: 0, max: 4, step: 0.01, get: () => v };
  for (const [axis, update] of [[{ ...range, set: (x) => { v = near(x); } }, () => {}], [{ ...range, set: (x) => { v = x; } }, () => { v = near(v); }]]) {
    for (let i = 0; i < 20; i++) arrowTo(axis, v + 0.01, update);
    is.ok(v > 2.05, `up: ${v}`);
    for (let i = 0; i < 20; i++) arrowTo(axis, v - 0.01, update);
    is.ok(v < 1.95, `down: ${v}`);
  }
});

test('an arrow key goes one step where nothing snaps, and stops at a border', () => {
  const arrowTo = vm.runInContext('arrowTo', kit);
  let v = 3, asked = [];
  const axis = { min: 0, max: 10, step: 1, get: () => v, set: (x) => { asked.push(x); v = Math.min(x, 5); } };
  arrowTo(axis, 4, () => {});
  is.equal(v, 4);
  is.deepEqual(asked, [4]);
  for (let i = 0; i < 4; i++) arrowTo(axis, v + 1, () => {});
  is.equal(v, 5);
  // A far place, as a screen reader may ask for it, is asked for once.
  asked = [];
  arrowTo(axis, 9, () => {});
  is.deepEqual(asked, [9]);
});

test('what follows slowly, and an angle that begins again, are asked for one step', () => {
  const arrowTo = vm.runInContext('arrowTo', kit);
  let goal = 0;
  arrowTo({ min: 0, max: 50, step: 1, get: () => 7, set: (x) => { goal = x; } }, 8, () => {});
  is.equal(goal, 8);
  let angle = 355;
  arrowTo({ min: 0, max: 360, step: 10, get: () => angle, set: (x) => { angle = x % 360; } }, 365, () => {});
  is.equal(angle, 5);
});

test('a number stays on one line with its unit, and not with a word', () => {
  const text = (words) => vm.runInContext(`(words) => String(words)${readFileSync(join(ROOT, 'lessons', 'kit.js'), 'utf8').match(/text = String\(text\)(.*);/)[1]}`, kit)(words).replaceAll('\u00a0', '_');
  for (const [words, held] of [['20 Ω is', '20_Ω is'], ['5 kΩ.', '5_kΩ.'], ['3 km²', '3_km²'], ['4 m/s', '4_m/s'], ['30 °C', '30_°C'], ['10 000 g', '10_000_g'], ['2 hours', '2 hours'], ['6 mice', '6 mice']]) is.equal(text(words), held);
});
