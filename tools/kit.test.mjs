import { strict as is } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { ROOT } from './data.mjs';

const kit = vm.createContext({});
vm.runInContext(`${readFileSync(join(ROOT, 'lessons/kit.js'), 'utf8')};Object.assign(globalThis, { contrast, legible })`, kit);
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
