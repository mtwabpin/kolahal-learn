// A lost phone: the picture on it is stored scrambled. The key is worked out from the code and from a secret number in this phone's chip, so only the right code
// in this very phone gives the picture back. A finger turns the two wheels of the code and pulls the storage over to another device. A toy: 100 codes, a small scramble.
visual('computers-own-lost', (stage) => {
  const CODE = [5, 2], CHIP = 0x5bd1e995, OTHER = 0x2545f491, W = 16, H = 12;
  // A boat on the sea under the sun: . sky, o sun, # sail, = hull, ~ water
  const PICTURE = ['.............ooo', '.......#.....ooo', '......##......o.', '.....###........', '....####........', '...#####........', '..######........', '.......#........', '.============...', '..==========....', '~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~'].join('');
  const KINDS = ['.', 'o', '#', '='], LOOK = { '.': ['a', 14], o: ['b', 85], '#': ['e', 75], '=': ['f', 85], '~': ['a', 62] }, ORDER = [...KINDS, '~'];
  /** Numbers that look like chance, and are always the same for one key (mulberry32). */
  function stream(key) { let s = key >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; }; }
  const keyOf = (code, chip) => Math.imul(chip ^ ((code[0] * 10 + code[1] + 1) * 0x9e3779b1), 0x85ebca6b);
  /** Each cell is moved on by a number from the stream when it is stored, and back by the same when it is read. */
  function shift(cells, key, way) { const next = stream(key); return cells.map((c) => (c + way * (next() % 5) + 5) % 5); }
  const STORED = shift([...PICTURE].map((p) => ORDER.indexOf(p)), keyOf(CODE, CHIP), 1);
  let code = [0, 0], away = false, drag = null, erased = false, seen = false, led = false;
  const read = () => (erased ? STORED : shift(STORED, keyOf(code, away ? OTHER : CHIP), -1));
  const right = () => code[0] === CODE[0] && code[1] === CODE[1];

  const svg = stage.svg(360, 322, 'A phone with a picture, two wheels for the code and its storage. Beside it another device into which the storage can be put');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 3, y: 3, width: 216, height: 316, rx: 22, class: 'f', style: `${mix(10)};stroke-width:3` });
  svg.add('rect', { x: 238, y: 74, width: 119, height: 210, rx: 12, class: 'f', style: `${mix(10)};stroke-width:3` });
  svg.add('text', { x: 297, y: 62, class: 'middle', style: 'fill:var(--text)' }, 'another device');
  const P = 12, PX = 15, PY = 16, Q = 6.3, QX = 247, QY = 86;
  const pixels = (x, y, p) => STORED.map((_, i) => svg.add('rect', { x: x + (i % W) * p, y: y + Math.floor(i / W) * p, width: p + 0.3, height: p + 0.3, style: 'stroke:none' }));
  const large = pixels(PX, PY, P), small = pixels(QX, QY, Q), off = [[PX, PY, P], [QX, QY, Q]].map(([x, y, p]) => { const g = svg.group(); g.add('rect', { x, y, width: W * p, height: H * p, rx: 4, class: 'f', style: `${mix(22)};stroke:none` }); g.add('text', { x: x + W * p / 2, y: y + H * p / 2 + 5, class: 'middle', style: 'fill:var(--text)' }, 'no storage'); return g; });
  const TOP = 204, STEP = 10.4, WX = [38, 102], rail = (d) => TOP + d * STEP, wheels = WX.map((x) => {
    svg.add('path', { d: `M${x} ${TOP}V${rail(9)}`, class: 'e heavy', style: 'stroke-opacity:.35' });
    const out = svg.add('text', { x: x, y: TOP - 20, class: 'middle strong', style: 'font-size:20px' }), g = svg.group();
    g.add('circle', { r: 14, class: 'e halo' });
    g.add('circle', { r: 8, class: 'e grip' });
    return { out, g };
  });
  svg.add('text', { x: 70, y: TOP - 21, class: 'middle' }, 'code');
  const HOME = [170, 236], THERE = [297, 236];
  const slots = [HOME, THERE].map(([x, y]) => svg.add('rect', { x: x - 36, y: y - 23, width: 72, height: 46, rx: 8, class: 'f dashed' }));
  svg.add('text', { x: HOME[0], y: 290, class: 'middle' }, 'chip with its');
  svg.add('text', { x: HOME[0], y: 305, class: 'middle' }, 'own secret');
  const chip = svg.group();
  chip.add('rect', { x: -33, y: -20, width: 66, height: 40, rx: 6, class: 'b', style: `${mix(28)};stroke-width:2.5` });
  chip.add('text', { x: 0, y: -1, class: 'middle', style: 'fill:var(--text);stroke:none' }, 'storage');
  for (const d of [-16, 0, 16]) chip.add('circle', { cx: d, cy: 11, r: 2.5, class: 'b solid' });
  const spot = () => drag ?? (away ? THERE : HOME);
  function draw() {
    if (drag && !stage.held && !led) { away = drag[0] > 232; drag = null; }
    const show = read(), here = !away && !drag, there = away && !drag;
    svg.show(off[0], !here);
    svg.show(off[1], !there);
    for (const [list, on] of [[large, here], [small, there]]) list.forEach((r, i) => { svg.show(r, on); if (on) { const [c, part] = LOOK[ORDER[show[i]]]; svg.set(r, { class: c, style: `${mix(part)};stroke:none` }); } });
    wheels.forEach(({ out, g }, i) => { svg.set(out, {}, code[i]); svg.set(g.root, { transform: `translate(${WX[i]} ${rail(code[i])})` }); });
    svg.set(chip.root, { transform: `translate(${spot().join(' ')})` });
    if (here && right() && !erased) seen = true;
  }
  stage.drawn(draw);
  stage.numbers(() => (drag ? 'The storage is on its way' : erased ? '**Erased**: the key is gone, and only the scramble is left' : away ? `Code **${code.join('')}**, but another chip: [c:no picture]` : right() ? `Code **${code.join('')}** in its own phone: [d:the picture]` : `Code **${code.join('')}**: [c:wrong key]`));
  WX.forEach((x, i) => stage.handle({
    at: () => [x, rail(code[i])], way: 'upright', to: (_, y) => { code[i] = limit(Math.round((y - TOP) / STEP), 0, 9); },
    axes: [{ label: `Digit ${i + 1} of the code`, min: 0, max: 9, step: 1, get: () => code[i], set: (v) => { code[i] = Math.round(v); } }],
  }));
  stage.handle({
    at: spot, to: (x, y) => { drag = [limit(x, 40, 318), limit(y, 200, 290)]; },
    axes: [{ label: 'The storage', min: 0, max: 1, step: 1, get: () => Number(away), set: (v) => { away = v > 0.5; drag = null; }, say: (v) => (v > 0.5 ? 'in another device' : 'in its phone') }],
  });
  stage.parts.pop();
  stage.buttons([['Erase from afar', () => { if (!away) erased = true; }], ['Start over', () => { [code, away, erased, drag, seen] = [[0, 0], false, false, null, false]; }]]);
  const near = () => Math.abs(code[0] - CODE[0]) + Math.abs(code[1] - CODE[1]) === 1;
  const put = (c, a, e) => () => { [code, away, erased, drag, seen] = [[...c], a, e, null, true]; stage.update(); };
  const pull = async (f, from, to, a) => { await f.move(from, to, 0.9, (x, y) => { led = true; drag = [x, y]; }); led = false; drag = null; away = a; stage.update(); await f.wait(0.6); };
  const calm = () => !stage.held && !drag;
  return {
    checks: { open: () => calm() && !away && !erased && right(), near: () => calm() && seen && !away && !erased && near(), other: () => calm() && away && !erased && right(), erase: () => calm() && erased && !away && right() },
    solve: { open: put(CODE, false, false), near: put([5, 3], false, false), other: put(CODE, true, false), erase: put(CODE, false, true) },
    film: {
      other: async (f) => { await f.set(1, 2); await pull(f, HOME, THERE, true); },
      erase: async (f) => { if (away) await pull(f, THERE, HOME, false); await f.press('Erase from afar', 0.8); },
    },
  };
});
