// A robot for small children: arrows are put in a row, go is pressed, and the robot does what they say, one after the other.
// 'first-robot' is the robot with its arrows, for all four lessons; 'first-robot-picture' draws pictures to look at.
const { PAINT, MIX, flat, line, child, number } = art;
/** What an arrow does: F one step, J a jump over one place, L and R a turn to the left and to the right, W water for the flower beside the robot. */
const KIND = { F: ['accent', 'One step'], J: ['good', 'Jump'], L: ['info', 'Turn left'], R: ['warn', 'Turn right'], W: ['info', 'Water'] };
const AHEAD = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const DARK = MIX('text', 8, '#15152b');
const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

/**
 * Where the robot is after the first [count] steps of a program: { x, y, turned, trail, wet, step, over }. turned counts quarter turns, step is the last one that
 * was done, and over says that nothing comes after it: the program is at its end, or the way is blocked, as blocked says.
 */
function follow({ robot: [x, y, way = 0], stones = [], buds = [], cols = 5, rows = 4 }, cards, times, count) {
  const all = Array.from({ length: times * cards.length }, (_, i) => ({ card: i % cards.length, round: Math.floor(i / cards.length) })), trail = [[x, y]], wet = [];
  let turned = way, poured = 0;
  const free = (a, b) => a >= 0 && b >= 0 && a < cols && b < rows && !stones.some((s) => same(s, [a, b]));
  for (let i = 0; i < Math.min(count, all.length); i++) {
    const kind = cards[all[i].card], [dx, dy] = AHEAD[((turned % 4) + 4) % 4], far = kind === 'J' ? 2 : 1;
    if (kind === 'L') turned--;
    else if (kind === 'R') turned++;
    else if (kind === 'W') { poured++; const k = buds.findIndex(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1); if (k >= 0 && !wet.includes(k)) wet.push(k); } else if (!free(x + dx * far, y + dy * far)) return { x, y, turned, trail, wet, poured, step: all[i], blocked: true, over: true };
    else { [x, y] = [x + dx * far, y + dy * far]; trail.push([x, y]); }
  }
  return { x, y, turned, trail, wet, poured, step: count ? all[Math.min(count, all.length) - 1] : null, blocked: false, over: count >= all.length && all.length > 0 };
}

// ---- Drawing ----

/** A robot from above, 56 large, that looks up: it has its eyes and its light in front, a blue hand on its left and a yellow one on its right. */
function robot(g) {
  g.add('path', { d: 'M-12 -22L-21 -44Q0 -52 21 -44L12 -22Z', style: `fill:${PAINT.sun};stroke:none;opacity:.75` });
  for (const s of [-1, 1]) {
    g.add('rect', { x: s * 21 - 5, y: -8, width: 10, height: 30, rx: 5, style: `fill:${DARK};stroke:none` });
    g.add('path', { d: `M${s * 18} -4Q${s * 30} -8 ${s * 26} -20`, style: `stroke:${PAINT.pale};stroke-width:6` });
    g.add('circle', { cx: s * 26, cy: -21, r: 7.5, style: `fill:var(--${s < 0 ? 'info' : 'warn'});stroke:${PAINT.white};stroke-width:2` });
  }
  g.add('rect', { x: -20, y: -22, width: 40, height: 46, rx: 13, style: `fill:${MIX('accent', 70, '#8a5a6a')};stroke:${PAINT.white};stroke-width:2.5` });
  g.add('rect', { x: -10, y: 6, width: 20, height: 11, rx: 4, style: `fill:${PAINT.white};stroke:none;opacity:.6` });
  for (const s of [-1, 1]) {
    g.add('circle', { cx: s * 9, cy: -12, r: 8, style: `fill:${PAINT.white};stroke:none` });
    g.add('circle', { cx: s * 9, cy: -15, r: 4, style: `fill:${DARK};stroke:none` });
  }
}
function flower(g, x, y, s = 1, open = true) {
  const f = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(s, 3)})` });
  if (!open) {
    f.add('path', { d: 'M0 16V-2M0 12q-12 0 -13 -10M0 12q12 0 13 -10', style: `stroke:${MIX('good', 80)};stroke-width:5` });
    f.add('path', { d: 'M-7 0Q-9 -14 0 -19Q9 -14 7 0Q0 5 -7 0Z', style: `fill:${MIX('bad', 55)};stroke:none` });
    return;
  }
  for (const a of [45, 135, 225, 315]) f.add('ellipse', { cx: 0, cy: -19, rx: 6, ry: 9, transform: `rotate(${a})`, style: `fill:${MIX('good', 80)};stroke:none` });
  for (let i = 0; i < 6; i++) f.add('circle', { cx: 13 * Math.sin(i / 6 * TAU), cy: -13 * Math.cos(i / 6 * TAU), r: 8.5, style: `fill:${MIX('bad', 78, PAINT.white)};stroke:none` });
  f.add('circle', { r: 8.5, style: flat('sun') });
}
function stone(g, x, y, s = 1) {
  const f = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(s, 3)})` });
  f.add('path', { d: 'M-24 14Q-28 -6 -12 -16Q6 -26 20 -10Q30 4 22 15Q0 24 -24 14Z', style: `fill:${MIX('text', 46)};stroke:none` });
  f.add('path', { d: 'M-12 -6Q-4 -14 8 -11', style: `stroke:${MIX('text', 22)};stroke-width:4` });
}
/** The meadow with its places, and what is on them. Gives the middle of a place: at(x, y). way: the places that lead to the flower. */
function meadow(g, { robot: start, flower: aim, stones = [], buds = [], way = [], cols = 5, rows = 4 }, { cell = 68, left = 0, top = 0, wet = [], numbers = false, held = false } = {}) {
  const at = (x, y) => [left + cell * (x + 0.5), top + cell * (y + 0.5)], s = cell / 68;
  g.add('rect', { x: left - 10 * s, y: top - 10 * s, width: cols * cell + 20 * s, height: rows * cell + 20 * s, rx: 22 * s, style: `fill:${MIX('good', 46)};stroke:none` });
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
    const on = way.some((w) => same(w, [x, y])) || same(start, [x, y]) || same(aim, [x, y]);
    g.add('rect', { x: left + x * cell + 2.5 * s, y: top + y * cell + 2.5 * s, width: cell - 5 * s, height: cell - 5 * s, rx: 13 * s, style: `fill:${on ? MIX('warn', 30, PAINT.white) : MIX('good', 34)};stroke:none` });
  }
  if (numbers) way.forEach((w, i) => { const [x, y] = at(...w); g.add('text', { x, y: y + 9 * s, class: 'middle', style: `font-size:${26 * s}px;font-weight:600;stroke:none;fill:${DARK}` }, i + 1); });
  for (const p of stones) stone(g, ...at(...p), s);
  buds.forEach((p, i) => flower(g, ...at(...p), s * 1.12, wet.includes(i)));
  if (aim && !held) flower(g, ...at(...aim), s * 1.2);
  return at;
}
/** The robot at a place. */
const put = (g, at, [x, y, way = 0], cell, held) => { const [a, b] = at(x, y), r = g.group({ transform: `translate(${round(a, 1)} ${round(b, 1)}) rotate(${way * 90}) scale(${round(cell / 68, 3)})` }); robot(r); if (held) flower(r, 0, -33, 0.74); return r; };
/** Where the robot has been. */
const track = (g, at, trail, cell) => { if (trail.length > 1) g.add('polyline', { points: trail.map((p) => at(...p).map((v) => round(v, 1)).join()).join(' '), style: `stroke:${MIX('bad', 55, '#3a1c33')};stroke-width:${round(cell * 0.1, 1)};stroke-dasharray:1 ${round(cell * 0.2, 1)}` }); };

/** The sign of an arrow, in a square of 48. */
function symbol(g, kind, color = 'var(--card)') {
  const s = `stroke:${color};stroke-width:6`, head = (x, y, turn) => g.add('path', { d: 'M0 -9L10 7H-10Z', transform: `translate(${x} ${y}) rotate(${turn})`, style: `fill:${color};stroke:${color};stroke-width:3` });
  if (kind === 'F') { g.add('path', { d: 'M24 41V20', style: `stroke:${color};stroke-width:8` }); head(24, 15, 0); g.root.lastElementChild.setAttribute('transform', 'translate(24 16) scale(1.35)'); } else if (kind === 'J') {
    // A stone, and an arrow that goes over it.
    g.add('path', { d: 'M5 45Q4 34 12 31Q23 26 33 31Q41 34 40 45Z', style: `fill:${color};stroke:none;opacity:.55` });
    g.add('path', { d: 'M3 29C7 2 34 0 40 17', style: `stroke:${color};stroke-width:7` });
    g.add('path', { d: 'M41 30L30 17H50Z', style: `fill:${color};stroke:${color};stroke-width:4` });
  } else if (kind === 'W') for (const [x, y, k] of [[24, 15, 1], [13, 32, 0.9], [35, 32, 0.9]]) g.add('path', { d: 'M0 -10Q9 1 7 6Q4 11 0 11Q-4 11 -7 6Q-9 1 0 -10Z', transform: `translate(${x} ${y}) scale(${k})`, style: `fill:${color};stroke:none` });
  else {
    const f = g.group({ transform: kind === 'R' ? 'translate(48 0) scale(-1 1)' : null });
    f.add('path', { d: 'M33 39A16 16 0 1 0 9 25', style: s });
    f.add('path', { d: 'M0 9L10 -7H-10Z', transform: 'translate(9 29)', style: `fill:${color};stroke:${color};stroke-width:3` });
    f.add('circle', { cx: 25, cy: 26, r: 5, style: `fill:${color};stroke:none` });
  }
}
/** An arrow as a card in a drawing, [size] large, with its corner at [x], [y]. */
function card(g, kind, x, y, size, ring = false) {
  const c = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size / 64, 3)})` });
  if (ring) c.add('rect', { x: -7, y: -7, width: 78, height: 78, rx: 25, style: 'stroke:var(--text);stroke-width:6' });
  c.add('rect', { width: 64, height: 64, rx: 19, style: `fill:var(--${KIND[kind][0]});stroke:none` });
  symbol(c.group({ transform: 'translate(8 8)' }), kind);
}
/** Round and round: an arrow in a circle with a number in it, [size] large. */
function again(g, n, x, y, size) {
  const c = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size / 64, 3)})` });
  c.add('path', { d: 'M50 15A26 26 0 1 0 58 32', style: 'stroke:var(--accent);stroke-width:5' });
  c.add('path', { d: 'M0 -9L10 7H-10Z', transform: 'translate(53 16) rotate(128)', style: 'fill:var(--accent);stroke:none' });
  number(c, 32, 32, n, 32);
}
/** A row of arrows in a drawing with its middle at [x]. times: in a frame, with how many times. */
function cards(g, text, x, y, size, { times, ring } = {}) {
  const gap = size * 0.14, n = text.length, wide = n * size + (n - 1) * gap, left = x - wide / 2 + (times ? size * 0.55 : 0);
  if (times) {
    g.add('rect', { x: left - size * 1.25, y: y - gap * 1.4, width: wide + size * 1.25 + gap * 1.6, height: size + gap * 2.8, rx: size * 0.42, style: `fill:${PAINT.face};stroke:var(--accent);stroke-width:${round(size * 0.07, 1)}` });
    again(g, times, left - size * 1.1, y + size * 0.03, size * 0.94);
  }
  [...text].forEach((kind, i) => card(g, kind, left + i * (size + gap), y, size, ring === i));
}

// { show: 'cards', cards: 'FFR', times: 3, ring: 0 } · { show: 'map', scene, done: 2, cards: 'FF', times: 1 }, where the robot is after so many steps, with: true for its
// arrows under it · { show: 'look', way: 1, card: 'R' } the robot alone, large
visual('first-robot-picture', (stage, o) => {
  if (o.show === 'cards') {
    const n = o.cards.length + (o.times ? 1.3 : 0), size = Math.min(70, 146 / (n * 1.14)), wide = o.wide ? 230 : 160, svg = stage.svg(wide, o.wide ? 80 : 110);
    cards(svg, o.cards, wide / 2, (o.wide ? 40 : 55) - (o.wide ? 50 : size) / 2, o.wide ? 50 : size, o);
  } else if (o.show === 'look') {
    const svg = stage.svg(o.card ? 220 : 160, 130), r = svg.group({ transform: `translate(${o.card ? 66 : 80} 65) rotate(${o.way * 90}) scale(.98) translate(0 ${o.card ? 14 : 16})` });
    robot(r);
    if (o.card) card(svg, o.card, 136, 30, 70);
  } else {
    const { scene } = o, { cols = 5, rows = 4 } = scene, cell = o.cell ?? 66, edge = cell * 0.17, high = rows * cell + 2 * edge, svg = stage.svg(cols * cell + 2 * edge, high + (o.with ? cell * 1.15 : 0)), r = follow(scene, [...(o.cards ?? '')], o.times ?? 1, o.done ?? 99), held = same([r.x, r.y], scene.flower);
    const at = meadow(svg, scene, { cell, left: edge, top: edge, wet: r.wet, held });
    track(svg, at, r.trail, cell);
    put(svg, at, [r.x, r.y, r.turned], cell, held);
    if (o.with) cards(svg, o.cards, (cols * cell + 2 * edge) / 2, high + cell * 0.2, cell * 0.8, { times: o.times });
  }
});

// ---- The robot that moves ----

const ERASE = 'M9.41 17 13 13.41 16.59 17 18 15.59 14.41 12 18 8.41 16.59 7 13 10.59 9.41 7 8 8.41 11.59 12 8 15.59ZM21 4H7Q6.2 4 5.6 4.85L1 12 5.6 19.15Q6.2 20 7 20H21Q21.825 20 22.413 19.413T23 18V6Q23 5.175 22.413 4.588T21 4ZM21 18H7.25L3.35 12 7.25 6H21Z';
const BACK = 'M7 19V17H14.1Q15.675 17 16.838 16T18 13.5 16.838 11 14.1 10H7.8L10.4 12.6 9 14 4 9 9 4 10.4 5.4 7.8 8H14.1Q16.525 8 18.263 9.575T20 13.5 18.263 17.425 14.1 19Z';
const GO = 'M8 19V5L19 12Z';
// goals: { <check>: a scene }, and play: the scene without a task. A scene is { robot: [x, y, way], flower: [x, y], way, stones, buds, keys: 'FLR', most: 4, times, numbers,
// given: 'FLF', press: 'R', fix: true, solve: 'FRF', turnsTo, seen }. way of the robot: 0 up, 1 right, 2 down, 3 left. keys: the arrows one can add, most: how many go in the row.
// times: the row is done so many times, and numbers: that can be changed. given: the row at the start, which is changed with a tap when there are no keys.
// turnsTo: it is done when the robot looks at the flower. seen: when it has gone. Otherwise when it is at the flower, or every flower has its water.
visual('first-robot', (stage, { goals = {}, play, cols = 5, rows = 4 }) => {
  const CELL = 66, W = 360, TOP = 12, H = rows * CELL + 2 * TOP, left = (W - cols * CELL) / 2, svg = stage.svg(W, H, 'A robot on a meadow, from above');
  let scene = play ?? Object.values(goals)[0], row = [], times = 1, count = 0, runs = 0, going = false, help = false, clock = 0, jump = false, name = '', stays = null, pace = 0.9;
  const under = svg.group(), bot = svg.group(), over = svg.group();
  const body = bot.group(), inner = body.root;
  robot(body);
  flower(body, 0, -33, 0.74);
  const held_ = inner.lastElementChild, size = (s) => ({ ...s, cols, rows });
  const now = () => stays ?? follow(size(scene), row, times, count);
  const reached = (s) => {
    const r = now();
    if (going || !r.over) return false;
    if (s.seen) return true;
    if (r.blocked) return false;
    if (s.turnsTo) { const [dx, dy] = AHEAD[((r.turned % 4) + 4) % 4]; return same([r.x + dx, r.y + dy], s.flower); }
    return s.buds ? r.wet.length === s.buds.length && r.poured === s.buds.length : same([r.x, r.y], s.flower);
  };
  const rest = () => { going = false; run.rest(); };
  const run = stage.motion((s) => {
    clock += s;
    if (clock < pace) return;
    clock = 0;
    if (now().over) { rest(); if (!reached(scene) && ++runs > 1) help = true; } else { const r = follow(size(scene), row, times, count + 1); jump = row[r.step.card] === 'J' && !r.blocked; count++; }
    stage.update();
  }, { go: false });
  /** The row was changed: the robot stays where it is until go is pressed. */
  const changed = (act) => () => { stays ??= { ...now(), step: null, blocked: false, over: false }; rest(); act(); stage.update(); };
  const go = () => { if (!row.length) return; stays = null; count = 0; going = true; clock = 0.35; run.go(); stage.update(); };

  // ---- The arrows, as buttons under the drawing ----
  const drawnSign = (draw, px = 44) => { const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = `display:block;width:${px}px;height:${px}px;margin:auto;overflow:visible`; draw(into(s)); return s; };
  const into = (root) => ({ root, add(tag, attributes, text) { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attributes)) if (v != null) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; root.append(e); return e; }, group(attributes = {}) { return into(this.add('g', attributes)); } });
  /** The button with this id, which stays the same one when its sign changes. */
  const made = {};
  const key = (id, words, drawn, color, act) => { const b = (made[id] ??= button([], '', () => made[id].act())); b.act = act; b.getAnimations?.().forEach((a) => a.cancel()); b.replaceChildren(drawn, make('span', 'said', words)); b.ariaLabel = words; b.style.cssText = `padding:0;min-width:0;min-height:68px;border-radius:22px;background:${color};color:var(--card);transition:transform .2s,opacity .2s`; return b; };
  const line_ = () => { const d = make('div'); d.style.cssText = 'display:flex;gap:8px;justify-content:center;padding:4px 0'; return d; };
  const strip = line_(), keys = line_(), last = line_(), controls = stage.controls;
  strip.className = keys.className = last.className = 'stage';
  for (const d of [strip, keys, last]) d.style.margin = '0';
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'The arrows in a row');
  controls?.append(strip, keys, last);
  const QUARTER = 'flex:0 0 calc((100% - 24px) / 4);width:calc((100% - 24px) / 4)';
  /** What may be pressed next moves a little, in the first tasks. */
  const beat = (b, on) => { if (!on) return; b.style.outline = '4px solid var(--text)'; b.style.outlineOffset = '3px'; if (!stage.calm) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 1500, iterations: Infinity }); };
  const next = (kind) => { const all = scene.keys ?? 'FLR'; return all[(all.indexOf(kind) + 1) % all.length]; };
  const erase = button(sign(ERASE, 'Take one out'), '', changed(() => row.pop())), back = button(sign(BACK, 'As it was'), '', changed(() => { row = [...scene.given]; })), start = button(sign(GO, 'Go'), '', go);
  for (const b of [erase, back]) b.style.cssText = `${QUARTER};padding:0;min-height:68px;border-radius:34px;background:var(--tile);color:var(--text)`;
  start.style.cssText = 'flex:1;padding:0;min-height:68px;border-radius:34px;background:var(--good);color:var(--card)';
  for (const b of [erase, back, start]) b.querySelector('path').style.cssText = 'fill:currentColor;stroke:none';
  for (const b of [erase, back, start]) Object.assign(b.querySelector('svg').style, { display: 'block', width: b === start ? '48px' : '36px', height: b === start ? '48px' : '36px', margin: 'auto' });
  let shown = '';
  function buttons() {
    if (!controls) return;
    const r = now(), most = scene.most ?? 4, lit = count && r.step && (going || r.blocked) ? r.step.card : -1, guide = scene.press && !count, fits = row.every((kind, i) => kind === scene.solve?.[i]), hint = help && !going && scene.keys && scene.solve, missed = help && scene.fix && !going ? row.findIndex((kind, i) => kind !== scene.solve[i]) : -1;
    const state = JSON.stringify([name, row, times, lit, r.step?.round, going, guide, missed, hint, count > 0, scene === play]);
    if (state === shown) return;
    shown = state;
    // Who uses a keyboard stays at the same button.
    const all = () => [...strip.querySelectorAll('button'), ...keys.querySelectorAll('button')], focus = all().indexOf(document.activeElement);
    strip.replaceChildren();
    keys.replaceChildren();
    let box = strip;
    if (scene.times) {
      // The number, and a frame around what is done so many times.
      box = line_();
      box.style.cssText += `;padding:6px;margin:-2px 0;border:4px solid var(--accent);border-radius:30px;box-sizing:border-box;flex:0 1 auto`;
      const sign_ = drawnSign((g) => again(g, times, -8, -8, 64)), dots = make('div');
      dots.style.cssText = 'display:flex;gap:4px;justify-content:center;height:8px;margin-top:10px';
      for (let i = 0; i < times; i++) { const d = make('div'); d.style.cssText = `width:8px;height:8px;border-radius:50%;background:${r.step && i <= r.step.round ? 'var(--accent)' : 'var(--line)'}`; dots.append(d); }
      const number_ = scene.numbers ? key('number', `${times} times. Change the number`, sign_, 'var(--tile)', changed(() => { times = times >= 5 ? 2 : times + 1; })) : make('div', '', sign_);
      number_.style.cssText += `;width:72px;flex:none;${scene.numbers ? '' : 'padding-top:10px'}`;
      number_.append(dots);
      beat(number_, (scene.numbers === 'press' && !count && !stays) || (hint && row.join('') === scene.solve && times !== scene.turns));
      box.append(number_);
      strip.append(box);
    }
    const wide = scene.times ? 'width:68px;flex:none' : QUARTER;
    for (let i = 0; i < Math.max(most, row.length); i++) {
      const kind = row[i];
      if (!kind) { const d = make('div'); d.style.cssText = `${wide};box-sizing:border-box;height:68px;border-radius:22px;border:3px dashed var(--line)`; box.append(d); continue; }
      const b = key(i, `${i + 1}: ${KIND[kind][1]}`, drawnSign((g) => symbol(g, kind)), `var(--${KIND[kind][0]})`, changed(() => { if (scene.keys?.length === 1) row.splice(i, 1); else row[i] = next(row[i]); }));
      b.style.cssText += `;${wide}${going && lit >= 0 && lit !== i ? ';opacity:.4' : ''}${i === lit ? ';outline:5px solid var(--text);outline-offset:2px;transform:scale(1.04)' : ''}`;
      beat(b, i === missed);
      box.append(b);
    }
    for (const kind of scene.keys ?? '') {
      const b = key(kind, KIND[kind][1], drawnSign((g) => symbol(g, kind)), `var(--${KIND[kind][0]})`, changed(() => { if (row.length < most) row.push(kind); }));
      b.style.cssText += `;${QUARTER};border-radius:34px`;
      beat(b, (guide && !row.length && kind === scene.press) || (hint && fits && kind === scene.solve[row.length]));
      keys.append(b);
    }
    keys.hidden = !scene.keys;
    keys.style.display = scene.keys ? 'flex' : 'none';
    keys.style.visibility = row.length >= most ? 'hidden' : '';
    last.replaceChildren(scene.keys ? erase : back, start);
    erase.style.visibility = row.length ? '' : 'hidden';
    back.style.visibility = scene.given && row.join('') !== scene.given ? '' : 'hidden';
    start.style.visibility = row.length ? '' : 'hidden';
    start.getAnimations?.().forEach((a) => a.cancel());
    start.style.outline = '';
    beat(start, guide && row.length > 0 && scene.numbers !== 'press');
    erase.getAnimations?.().forEach((a) => a.cancel());
    erase.style.outline = '';
    beat(erase, hint && !fits && row.length > 0);
    if (focus >= 0) all()[Math.min(focus, all().length - 1)]?.focus();
  }

  stage.drawn(() => {
    const r = now(), held = same([r.x, r.y], scene.flower), [x, y] = [left + CELL * (r.x + 0.5), TOP + CELL * (r.y + 0.5)], [sx, sy, sway = 0] = scene.robot;
    under.clear();
    over.clear();
    const at = meadow(under, size(scene), { cell: CELL, left, top: TOP, wet: r.wet, held, numbers: help && scene.keys === 'F' });
    // Where it begins: an outline of the robot.
    if (!same([r.x, r.y], [sx, sy])) { const g = under.group({ transform: `translate(${at(sx, sy).join(' ')}) rotate(${sway * 90})` }); g.add('path', { d: 'M-20 -10Q-20 -22 -8 -22H-7L0 -31L7 -22H8Q20 -22 20 -10V12Q20 24 8 24H-8Q-20 24 -20 12Z', style: `stroke:${MIX('text', 55, '#15152b')};stroke-width:3;stroke-dasharray:5 7` }); }
    track(under, at, r.trail, CELL);
    held_.style.display = held ? '' : 'none';
    bot.root.style.cssText = `transform:translate(${x}px,${y}px) rotate(${r.turned * 90}deg)${stage.calm || !count ? '' : ';transition:transform .6s'}`;
    if (jump && !stage.calm) inner.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 600 });
    jump = false;
    if (r.blocked) { const [dx, dy] = AHEAD[((r.turned % 4) + 4) % 4], a = Math.atan2(dy, dx) * 360 / TAU; const g = over.group({ transform: `translate(${x + dx * 34} ${y + dy * 34}) rotate(${a})` }); g.add('path', { d: 'M4 -16L14 -24M7 0H20M4 16L14 24', style: `stroke:${DARK};stroke-width:5` }); }
    if (going && r.step && row[r.step.card] === 'W') for (const s of [-10, 4, 18]) { const [bx, by] = scene.buds?.map((b) => b).find(([a, b]) => Math.abs(a - r.x) + Math.abs(b - r.y) === 1) ?? [r.x, r.y - 0.7]; const [u, v] = at(...[(bx + r.x) / 2, (by + r.y) / 2]); over.add('path', { d: 'M0 -9Q8 1 6 5Q4 9 0 9Q-4 9 -6 5Q-8 1 0 -9Z', transform: `translate(${u - 4 + s} ${v + (s === 4 ? -9 : 1)})`, style: 'fill:var(--info);stroke:var(--card);stroke-width:1.5' }); }
    buttons();
  });
  const begin = (which) => {
    rest();
    [name, scene] = [which, goals[which] ?? play ?? scene];
    row = [...(scene.given ?? '')];
    times = scene.times ?? 1;
    [count, runs, help, jump, stays] = [0, 0, false, false, null];
    stage.update();
  };
  begin('');
  const each = (f) => Object.fromEntries(Object.entries(goals).map(([n, s]) => [n, f(s)]));
  return {
    begin,
    show() { rest(); help = true; runs = 2; stage.update(); },
    checks: each((s) => () => reached(s)),
    solve: each((s) => () => { rest(); stays = null; row = [...s.solve]; times = s.turns ?? s.times ?? 1; count = times * row.length; stage.update(); }),
    film: each((s) => async (film) => {
      pace = 0.65;
      const press = (words) => film.press(words, 0.1);
      if (s.turns) for (let i = times; i < s.turns; i++) await press(`${i} times. Change the number`);
      if (s.keys) for (const kind of s.solve.slice(row.length)) await press(KIND[kind][1]);
      else for (let n = 0; n < 9 && row.join('') !== s.solve; n++) { const i = row.findIndex((kind, k) => kind !== s.solve[k]); await press(`${i + 1}: ${KIND[row[i]][1]}`); }
      await press('Go');
      for (let n = 0; n < 40 && !reached(s); n++) await film.wait(0.25);
    }),
  };
});
