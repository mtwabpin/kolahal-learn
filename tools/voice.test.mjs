// The voice of the website: which one is taken, and that a sentence stops the one before. With stand-ins for what a browser has.
import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { ROOT } from './data.mjs';

const { voiceOf, reader } = vm.runInNewContext(`${readFileSync(join(ROOT, 'site/voice.js'), 'utf8')};({ voiceOf, reader })`, { setTimeout, clearTimeout });
const v = (name, lang, localService = true, more = {}) => ({ name, lang, localService, ...more });
class Utterance { constructor(text) { this.text = text; } }
/** A speechSynthesis that keeps what it is told. */
function synth(voices) {
  const s = { told: [], speaking: false, pending: false, heard: null, getVoices: () => voices, addEventListener: (_, f) => { s.heard = f; }, speak: (u) => { s.told.push(u.text); s.last = u; s.speaking = true; }, cancel: () => { s.told.push('-'); s.speaking = false; } };
  return s;
}
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

test('only an English voice on the device is taken', () => {
  is.equal(voiceOf([v('Google US English', 'en-US', false), v('Anna', 'de-DE')]), null);
  is.equal(voiceOf([v('X', 'en-US', null)]), null);
  is.equal(voiceOf([]), null);
  is.equal(voiceOf([v('Anna', 'de-DE', true, { default: true }), v('B', 'en_IN')]).name, 'B');
  is.equal(voiceOf([v('Enets', 'enf')]), null);
});
test('the own English of the person comes first, then the first choice of the browser', () => {
  const list = [v('Albert', 'en-US'), v('Samantha', 'en-US'), v('Rishi', 'en-IN'), v('Fiona', 'en-GB', true, { default: true })];
  is.equal(voiceOf(list, 'en-IN').name, 'Rishi');
  is.equal(voiceOf(list, 'de-DE').name, 'Fiona');
  is.equal(voiceOf(list.slice(0, 2), 'de-DE').name, 'Samantha');
});
test('without speechSynthesis there is no voice, and nothing breaks', () => {
  const r = reader(undefined, undefined, 'en-US');
  is.equal(r.can, false);
  r.speak('One.');
  r.hush();
  const broken = reader({ getVoices() { throw new Error('no'); } }, Utterance);
  is.equal(broken.can, false);
});
test('voices that come late are found, and it is said once', () => {
  const voices = [], s = synth(voices);
  let changes = 0;
  const r = reader(s, Utterance, 'en-US', () => { changes++; });
  is.equal(r.can, false);
  voices.push(v('A', 'en-US'));
  s.heard();
  s.heard();
  is.equal(r.can, true);
  is.equal(changes, 1);
});
test('a sentence stops the one before, and of two at once only the last is read', async () => {
  const s = synth([v('A', 'en-GB')]), r = reader(s, Utterance, 'en-US');
  r.speak('One.');
  is.equal(s.told.at(-1), 'One.');
  is.equal(s.last.lang, 'en-GB');
  is.ok(s.last.rate < 1);
  r.speak('Two.');
  r.speak('Three.');
  await wait(90);
  is.equal(s.told.filter((t) => t !== '-').join(' '), 'One. Three.');
  r.speak('Four.');
  r.hush();
  await wait(90);
  is.equal(s.told.at(-1), '-');
});
