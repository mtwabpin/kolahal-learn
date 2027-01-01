// Try it out, for small children: what floats, a shadow, a magnet, and a car on a ramp.
// 'first-try-it' is what moves, { lesson: 'float' | 'shadow' | 'magnet' | 'ramp', … }; 'first-try-it-picture' draws pictures to choose from.
const { PAINT, MIX, flat, line } = art;
const fill = (color) => `fill:${color};stroke:none`;
const near = (a, b, x, y, r) => Math.hypot(a - x, b - y) < r;

/** A part of the picture that is cut off at its edge: a group, and the shape that cuts. */
function cut(g, tag, attributes) {
  const id = `cut${Math.random().toString(36).slice(2, 9)}`, clip = g.add('clipPath', { id });
  clip.append(document.createElementNS('http://www.w3.org/2000/svg', tag));
  g.set(clip.firstChild, attributes);
  return g.group({ 'clip-path': `url(#${id})` });
}
/** Where a thing goes: a dashed ring. */
const ring = (g, x, y, r) => { for (const style of [UNDER, 'stroke:var(--accent);stroke-width:3.5;stroke-dasharray:7 7']) g.add('circle', { cx: x, cy: y, r, style }); };
/** Under a mark, so that it is seen on every color. */
const UNDER = 'stroke:var(--card);stroke-opacity:.6;stroke-width:6.5';
/** The dotted way there, from one place to another. */
function way(g, x1, y1, x2, y2, r1 = 34, r2 = 34) {
  const l = Math.hypot(x2 - x1, y2 - y1), [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l], [ex, ey] = [x2 - ux * r2, y2 - uy * r2];
  if (l < r1 + r2 + 12) return;
  for (const style of [UNDER, 'stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9']) g.add('path', { d: `M${x1 + ux * r1} ${y1 + uy * r1}L${ex - ux * 10} ${ey - uy * 10}`, style });
  g.add('path', { d: `M${ex} ${ey}L${ex - ux * 13 - uy * 8} ${ey - uy * 13 + ux * 8}L${ex - ux * 13 + uy * 8} ${ey - uy * 13 - ux * 8}Z`, style: fill('var(--accent)') });
}

/**
 * Something that a finger pulls: o has x and y. drop(o) is called when it was let go, and says whether it has found a place. If it hasn't, it goes
 * back to o.home, unless it was moved with keys, which go step by step. grip: how far the finger is from its middle. moved() is called for each move.
 */
function pulled(stage, halos, o, { label, size = 31, grip = [0, 0], box = [20, 20, 340, 320], drop, moved = () => {} }) {
  const halo = halos.add('circle', { r: size, class: 'halo e here' });
  const go = (x, y) => { o.x = limit(x, box[0], box[2]); o.y = limit(y, box[1], box[3]); o.used = o.fresh = true; o.keys = !stage.held; moved(o); };
  const handle = stage.handle({
    at: () => [o.x + grip[0], o.y + grip[1]], to: (x, y) => go(x - grip[0], y - grip[1]),
    axes: [
      { label: `${label}: left and right`, min: box[0], max: box[2], step: 10, get: () => o.x, set: (v) => go(v, o.y) },
      { label: `${label}: up and down`, min: box[1], max: box[3], step: 10, get: () => o.y, set: (v) => go(o.x, v) },
    ],
  });
  return {
    o,
    /** Before each picture. rest: it is where it belongs, and nothing says that it can be pulled. */
    settle(on = true, rest = () => false) {
      if (o.fresh && !stage.held) {
        o.fresh = false;
        // It is as at the start then, with what shows the way.
        if (!drop?.(o) && !o.keys && o.home) { [o.x, o.y] = o.home; o.used = false; }
      }
      handle.show(on);
      halos.set(halo, { cx: o.x + grip[0], cy: o.y + grip[1] });
      halos.show(halo, on && !rest());
      halo.classList.toggle('here', !o.used);
    },
  };
}

// ---- Things ----

const GREY = MIX('text', 30, '#9aa0aa'), STEEL = MIX('info', 22, '#b9c0c9'), GOLD = MIX('warn', 50, '#f2c14e'), GREEN = MIX('good', 75, '#3f7a4a'), DUCK = MIX('warn', 30, '#ffd94a');
/** Each with its middle at 0, 0. w and h: how large it is. dense: how heavy it is beside as much water, for what goes into the water. round: a ball or nearly so. */
const THINGS = {
  ball: { w: 52, h: 52, dense: 0.12, round: true, label: 'The ball', draw(g) {
    g.add('circle', { r: 26, style: flat('bad') });
    g.add('path', { d: 'M-25 -7Q0 9 25 -7L26 5Q0 22 -26 5Z', style: flat('white') });
    g.add('path', { d: 'M-15 -14Q-10 -20 -3 -21', style: `stroke:${MIX('bad', 35, '#fff')};stroke-width:4` });
  } },
  stone: { w: 58, h: 42, dense: 2.6, label: 'The stone', draw(g) {
    g.add('path', { d: 'M-28 12Q-31 -4 -16 -14Q-4 -24 12 -19Q29 -13 29 6Q29 20 14 21H-16Q-26 21 -28 12Z', style: fill(GREY) });
    g.add('path', { d: 'M-16 -5Q-6 -15 7 -12', style: `stroke:${MIX('text', 10, '#d4d8de')};stroke-width:5` });
    for (const [x, y] of [[10, 5], [17, 1], [-6, 11]]) g.add('circle', { cx: x, cy: y, r: 2, style: fill(MIX('text', 50, '#5b606a')) });
  } },
  wood: { w: 124, h: 50, dense: 0.6, label: 'The wood', draw(g) {
    g.add('path', { d: 'M-46 -25H48Q62 -25 62 0T48 25H-46Z', style: flat('wood') });
    g.add('path', { d: 'M-22 -12H18M-8 1H40M-24 14H10', style: `stroke:${MIX('text', 25, '#4b342a')};stroke-width:3;stroke-opacity:.6` });
    g.add('ellipse', { cx: -46, cy: 0, rx: 15, ry: 25, style: fill(MIX('warn', 30, '#e8c795')) });
    for (const r of [0.66, 0.34]) g.add('ellipse', { cx: -46, cy: 0, rx: 15 * r, ry: 25 * r, style: line('wood', 2) });
  } },
  key: { w: 56, h: 24, dense: 8, label: 'The key', draw(g) {
    g.add('circle', { cx: -17, cy: 0, r: 9, style: `stroke:${GOLD};stroke-width:6` });
    g.add('path', { d: 'M-8 0H27M14 0V9M23 0V10', style: `stroke:${GOLD};stroke-width:6` });
  } },
  spoon: { w: 76, h: 20, dense: 7.9, label: 'The spoon', draw(g) {
    g.add('path', { d: 'M-12 0Q10 -2 36 -3', style: `stroke:${STEEL};stroke-width:7` });
    g.add('ellipse', { cx: -23, cy: 0, rx: 16, ry: 10, style: fill(STEEL) });
    g.add('ellipse', { cx: -23, cy: 1, rx: 10.5, ry: 5.5, style: fill(MIX('info', 30, '#8d96a3')) });
  } },
  leaf: { w: 62, h: 14, dense: 0.5, label: 'The leaf', draw(g) {
    g.add('path', { d: 'M-28 3Q-12 -17 10 -12Q24 -9 31 2Q12 12 -6 10Q-20 9 -28 3Z', style: fill(GREEN) });
    g.add('path', { d: 'M-37 6Q-28 3 24 0M-6 1L2 -8M6 1L14 6', style: `stroke:${MIX('good', 40, '#e9f5dc')};stroke-width:2.5` });
  } },
  apple: { w: 54, h: 50, dense: 0.8, round: true, label: 'The apple', draw(g) {
    const a = g.group({ transform: 'translate(0 -3) scale(.87)' });
    a.add('path', { d: 'M0 -20Q2 -30 7 -35', style: line('wood', 4.5) });
    a.add('path', { d: 'M5 -27Q16 -39 25 -31Q18 -21 5 -27Z', style: fill(GREEN) });
    a.add('path', { d: 'M0 -20Q-14 -30 -27 -18Q-38 -4 -27 17Q-17 33 0 28Q17 33 27 17Q38 -4 27 -18Q14 -30 0 -20Z', style: fill(MIX('bad', 60, '#d8343f')) });
    a.add('path', { d: 'M-22 -10Q-27 0 -22 10', style: `stroke:${MIX('bad', 20, '#ffd5d0')};stroke-width:4` });
  } },
  duck: { w: 62, h: 56, dense: 0.14, label: 'The duck', draw(g) {
    g.add('path', { d: 'M17 -14L33 -11Q32 -4 17 -6Z', style: fill(MIX('warn', 60, '#f08a24')) });
    g.add('path', { d: 'M-30 -6Q-30 27 0 27Q27 27 26 6Q25 -2 16 -3H-6Q-20 -2 -30 -6Z', style: fill(DUCK) });
    g.add('circle', { cx: 9, cy: -13, r: 14.5, style: fill(DUCK) });
    g.add('path', { d: 'M-14 8Q-2 18 10 7', style: `stroke:${MIX('warn', 55, '#e0a11e')};stroke-width:4` });
    g.add('circle', { cx: 13, cy: -16, r: 2.8, style: flat('ink') });
  } },
  clip: { w: 24, h: 50, iron: true, label: 'The clip', draw(g) {
    g.add('path', { d: 'M5 -9V12Q5 17 0 17T-5 12V-15Q-5 -24 3 -24T11 -15V13Q11 25 0 25T-11 13V-10', style: `stroke:${MIX('info', 45, '#8c9bb5')};stroke-width:4` });
  } },
  nail: { w: 20, h: 62, iron: true, label: 'The nail', draw(g) {
    g.add('path', { d: 'M-4 -24H4V20L0 31L-4 20Z', style: `fill:${GREY};stroke:${GREY};stroke-width:2` });
    g.add('path', { d: 'M-10 -28H10', style: `stroke:${GREY};stroke-width:7` });
    g.add('path', { d: 'M-1 -20V16', style: `stroke:${MIX('text', 8, '#e6e9ee')};stroke-width:2.5` });
  } },
  block: { w: 48, h: 48, label: 'The wood', draw(g) {
    g.add('path', { d: 'M-24 -12L-10 -24H24V12L12 24', style: fill(MIX('warn', 45, '#7c5640')) });
    g.add('rect', { x: -24, y: -13, width: 37, height: 37, rx: 3, style: fill(MIX('warn', 30, '#e0b67e')) });
    g.add('path', { d: 'M-17 -4Q-6 -8 6 -4M-17 5Q-5 1 6 6M-17 15Q-6 11 6 15', style: line('wood', 2.5) });
  } },
  ring: { w: 44, h: 54, label: 'The ring', draw(g) {
    g.add('circle', { cx: 0, cy: 8, r: 17, style: `stroke:${GOLD};stroke-width:7` });
    g.add('path', { d: 'M-10 -24H10L16 -16L0 -2L-16 -16Z', style: `fill:${MIX('info', 55, '#cdeeff')};stroke:${MIX('info', 70, '#6fb2cf')};stroke-width:2` });
    g.add('path', { d: 'M25 -17Q26 -9 33 -8Q26 -7 25 1Q24 -7 17 -8Q24 -9 25 -17Z', style: flat('sun') });
  } },
};
const thing = (g, name, x, y, size = 1, turn = 0) => THINGS[name].draw(g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn, 1)}) scale(${size})` }));

// ---- Does it float? ----

const TANK = { left: 24, right: 336, top: 118, water: 158, floor: 322 };
/** How much of a thing is in the water, 0 to 1, when its middle is at [y]. */
function sunk({ h, round: ball }, y) { const s = limit((y + h / 2 - TANK.water) / h, 0, 1); return ball ? 3 * s * s - 2 * s ** 3 : s; }
/** Where it comes to rest: on the ground, or where the water it pushes away is as heavy as itself. */
function rests(t) {
  if (t.dense >= 1) return TANK.floor - t.h / 2;
  let [a, b] = [TANK.water - t.h / 2, TANK.water + t.h / 2];
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (sunk(t, m) < t.dense) a = m; else b = m; }
  return a;
}
/** A glass tank on a table. between() draws what is in it. */
function tank(g, between) {
  const { left, right, top, water, floor } = TANK, glass = MIX('info', 40, '#dfeaf0');
  g.add('rect', { x: left, y: top, width: right - left, height: floor - top + 6, rx: 12, style: `fill:${MIX('info', 10)};stroke:none` });
  between();
  g.add('path', { d: `M${left + 3} ${water}H${right - 3}V${floor - 6}Q${right - 3} ${floor + 3} ${right - 12} ${floor + 3}H${left + 12}Q${left + 3} ${floor + 3} ${left + 3} ${floor - 6}Z`, style: 'fill:var(--info);fill-opacity:.3;stroke:none' });
  g.add('path', { d: `M${left + 5} ${water}H${right - 5}`, style: `stroke:${MIX('info', 55, '#fff')};stroke-width:3` });
  g.add('path', { d: `M${left} ${top}V${floor - 6}Q${left} ${floor + 5} ${left + 12} ${floor + 5}H${right - 12}Q${right} ${floor + 5} ${right} ${floor - 6}V${top}`, style: `stroke:${glass};stroke-width:6` });
}

/** goals: { <check>: { things, in, floats } }: what lies on the board, what has to be in the water, or that only what floats may be in it. */
function float(stage, { goals = {}, things = ['leaf', 'apple', 'spoon', 'duck'] }) {
  const svg = stage.svg(360, 340, 'Things, and a glass tank with water'), room = cut(svg, 'rect', { width: 360, height: 340, rx: 20 });
  const under = room.group(), halos = room.group(), over = room.group(), SHELF = 92;
  const every = [...new Set([...things, ...Object.values(goals).flatMap((g) => g.things)])];
  let goal = null, help = false;
  const all = every.map((name) => ({ name, ...THINGS[name], x: 0, y: 0, v: 0, in: false, still: true }));
  const shown = () => (goal?.things ?? things).map((name) => all.find((t) => t.name === name));
  const lay = () => shown().forEach((t, i, list) => {
    const gap = (332 - list.reduce((a, o) => a + o.w, 0)) / (list.length + 1);
    t.home = [14 + gap * (i + 1) + list.slice(0, i).reduce((a, o) => a + o.w, 0) + t.w / 2, SHELF - t.h / 2 - 3];
    Object.assign(t, { x: t.home[0], y: t.home[1], v: 0, in: false, still: true, used: false, fresh: false });
  });
  /** A free place in the water beside those that end at the same height. */
  const free = (t) => {
    const others = shown().filter((o) => o !== t && o.in && (o.dense < 1) === (t.dense < 1)), [a, b] = [TANK.left + t.w / 2 + 8, TANK.right - t.w / 2 - 8], want = limit(t.x, a, b);
    for (let d = 0; d < 320; d += 4) for (const x of [want - d, want + d]) if (x >= a && x <= b && others.every((o) => Math.abs(o.x - x) > (o.w + t.w) / 2 + 3)) return x;
    return want;
  };
  const drop = (t) => {
    if (t.y < TANK.top - 24) return false;
    t.in = true; t.v = 0; t.x = free(t);
    if (stage.calm) { t.y = rests(t); t.still = true; } else { t.still = false; motion.go(); }
    return true;
  };
  const pulls = all.map((o) => pulled(stage, halos, o, { label: o.label, size: 33, box: [30, 30, 330, 310], drop, moved: () => { o.in = false; o.still = true; } }));
  const draw = () => {
    under.clear();
    over.clear();
    under.add('rect', { width: 360, height: 340, style: flat('rim') });
    under.add('rect', { x: 8, y: SHELF - 2, width: 344, height: 11, rx: 5, style: flat('wood') });
    const list = shown(), held = list.find((t) => stage.held && t.fresh);
    tank(under, () => { for (const t of list) if (t !== held && t.in) thing(under, t.name, t.x, t.y); });
    for (const t of list) {
      if (t === held || !t.in) thing(over, t.name, t.x, t.y);
      if (goal && !t.used && !held && (goal.floats ? help && t.dense < 1 : list.length === 1)) { ring(over, t.x, 226, 38); way(over, t.x, t.y, t.x, 226, 34, 42); }
    }
  };
  stage.drawn(() => { for (const p of pulls) p.settle(shown().includes(p.o), () => !!goal && p.o.in); draw(); });
  const motion = stage.motion((s) => {
    let moving = false;
    for (const t of shown()) {
      if (t.still || !t.in) continue;
      for (let i = 0; i < 4; i++) {
        const f = sunk(t, t.y), dt = s / 4;
        t.v += (700 * (1 - f / t.dense) / (1 + 0.5 * f / t.dense) - t.v * (0.3 + (t.dense < 1 ? 11 * Math.sqrt(f) : 4 * f))) * dt;
        t.y += t.v * dt;
        if (t.y > TANK.floor - t.h / 2) { t.y = TANK.floor - t.h / 2; t.v = 0; }
      }
      if (Math.abs(t.v) < 8 && Math.abs(t.y - rests(t)) < 1.5) { t.still = true; t.y = rests(t); } else moving = true;
    }
    if (!moving) motion.rest();
    stage.update(); // also where a finger finds it, while it still bobs
  }, { go: false, held: false });
  lay();
  stage.update();
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g, n)]));
  const wanted = (g, t) => (g.floats ? t.dense < 1 : g.in.includes(t.name));
  return {
    begin(name) { goal = goals[name] ?? null; help = false; lay(); stage.update(); },
    show() { help = true; lay(); stage.update(); },
    // A question asks what is in the water, also while it still bobs.
    checks: each((g, name) => () => !stage.held && shown().every((t) => (t.still || name === 'right') && (g.floats ? t.in === t.dense < 1 : !wanted(g, t) || t.in))),
    solve: each((g) => () => { for (const t of shown()) if (wanted(g, t)) { t.in = t.used = t.still = true; t.fresh = false; t.x = free(t); t.y = rests(t); } stage.update(); }),
    film: each((g) => async (f) => { for (const t of shown()) if (wanted(g, t)) { await f.set(all.indexOf(t), t.home[0], 190); await f.wait(1.6); } }),
    stop: () => motion.rest(),
  };
}

// ---- The shadow ----
//
// The wall is where z is 0, and the table comes towards us from there: a place on it that is z away from the wall is drawn z lower. The lamp is a
// point, and each point of the toy throws its shadow where the line from the lamp through it meets the wall, or the table before it.

const WALL = 196, TOY = 38, BULB = 27, NEAR = 64, FAR = 136;
/** The edge of a toy seen from the front, from its feet up: lines, and bows by a point beside them. */
const TOYS = {
  cat: 'M-19 0Q-27 -4 -24 -18Q-22 -30 -14 -34Q-21 -42 -19 -52L-18 -68L-8 -60Q0 -62 8 -60L18 -68L19 -52Q21 -42 14 -34Q22 -30 24 -18Q25 -13 24 -9Q33 -8 33 -17Q32 -28 39 -28Q45 -27 42 -14Q38 0 22 0Z',
  rabbit: 'M-18 0Q-26 -4 -23 -17Q-20 -27 -12 -30Q-18 -36 -16 -44Q-15 -50 -10 -52Q-18 -72 -11 -76Q-4 -76 -3 -55H3Q4 -76 11 -76Q18 -72 10 -52Q15 -50 16 -44Q18 -36 12 -30Q20 -27 23 -17Q26 -4 18 0Z',
};
/** Points along a path of M, L, H, Q and Z. */
function points(d) {
  const out = [], parts = d.match(/[MLHQZ][^MLHQZ]*/g);
  let [x, y] = [0, 0];
  for (const p of parts) {
    const n = (p.slice(1).match(/-?[\d.]+/g) ?? []).map(Number), from = [x, y];
    if (p[0] === 'H') n.push(y);
    if (p[0] === 'Z') n.push(...out[0]);
    for (let i = 0; i < n.length; i += p[0] === 'Q' ? 4 : 2) {
      const a = [x, y], end = p[0] === 'Q' ? [n[i + 2], n[i + 3]] : [n[i], n[i + 1]];
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, q = p[0] === 'Q' ? [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * n[i + j] + t * t * end[j]) : [0, 1].map((j) => a[j] + (end[j] - a[j]) * t);
        if (p[0] !== 'M') out.push(q);
      }
      if (p[0] === 'M') out.push(end);
      [x, y] = end;
    }
  }
  return out;
}
const EDGES = Object.fromEntries(Object.entries(TOYS).map(([k, d]) => [k, points(d)]));
/** Where the shadow of a point of the toy is in the drawing: a [side] and [up] from its feet, with the lamp at [lx], [lz]. */
function shade([a, up], x, lx, lz) {
  const px = x + a, h = -up, far = lz / (lz - TOY), high = BULB + (h - BULB) * far;
  if (high >= 0) return [lx + (px - lx) * far, WALL - high]; // on the wall
  const t = BULB / (BULB - h); // on the table
  return [lx + (px - lx) * t, WALL + lz + (TOY - lz) * t];
}
const shadowPath = (toy, x, lx, lz) => `M${EDGES[toy].map((p) => shade(p, x, lx, lz).map((v) => round(v, 1)).join(' ')).join('L')}Z`;
function toyAt(g, toy, x) {
  const t = g.group({ transform: `translate(${x} ${WALL + TOY})` }), fur = toy === 'cat' ? MIX('warn', 62, '#f0a050') : MIX('text', 12, '#f3ece6'), dark = toy === 'cat' ? MIX('warn', 60, '#8a4a1c') : MIX('bad', 45, '#e8b0b0');
  t.add('path', { d: TOYS[toy], style: `fill:${fur};stroke:${MIX('text', 30, '#4a3340')};stroke-width:1.5` });
  const y = toy === 'cat' ? -48 : -42;
  for (const s of [-1, 1]) {
    t.add('circle', { cx: s * 7.5, cy: y, r: 2.8, style: fill('#2b1f2b') });
    t.add('path', { d: toy === 'cat' ? `M${s * 9} ${y + 7}l${s * 13} -2M${s * 9} ${y + 10}l${s * 12} 3` : '', style: `stroke:${MIX('text', 30, '#4a3340')};stroke-width:1.3` });
    t.add('path', { d: toy === 'cat' ? `M${s * 15} -63L${s * 16} -54L${s * 10} -58Z` : `M${s * 9} -71Q${s * 12} -64 ${s * 7} -55`, style: toy === 'cat' ? fill(dark) : `stroke:${dark};stroke-width:3.5` });
  }
  t.add('path', { d: `M-3 ${y + 5}H3L0 ${y + 8}ZM-5 ${y + 11}q2.5 3 5 0q2.5 3 5 0`, style: `fill:${dark};stroke:#2b1f2b;stroke-width:1.4` });
  if (toy === 'cat') t.add('path', { d: 'M-7 -18V-3M7 -18V-3', style: `stroke:${dark};stroke-width:2.5` });
  else t.add('ellipse', { cx: 0, cy: -13, rx: 10, ry: 11, style: fill(MIX('text', 4, '#fffaf5')) });
}
function lampAt(g, x, z) {
  const y = WALL + z;
  g.add('path', { d: `M${x - 13} ${y}H${x + 13}L${x + 7} ${y - 11}H${x - 7}Z`, style: `${flat('cloth')};stroke:${PAINT.cloth};stroke-width:5` });
  g.add('circle', { cx: x, cy: y - BULB, r: 15, style: `fill:${MIX('warn', 30, '#fff2bd')};stroke:${MIX('warn', 60, '#ffd978')};stroke-width:3.5` });
}
/** The room: wall, table, light, shadow, toy. lamp: false leaves the lamp out. ghost: the shadow as it was before. */
function shadowRoom(g, { toy = 'cat', x = 180, lx = 180, lz = FAR, lamp = true, shadow = true, ghost } = {}) {
  const id = `light${Math.random().toString(36).slice(2, 9)}`, light = g.add('radialGradient', { id });
  for (const [offset, part] of [[0, 0.95], [0.45, 0.5], [1, 0]]) light.append(g.set(document.createElementNS('http://www.w3.org/2000/svg', 'stop'), { offset, style: `stop-color:${MIX('warn', 22, '#fff0c4')};stop-opacity:${part}` }));
  g.add('rect', { width: 360, height: 340, style: fill(MIX('warn', 24, '#6f6378')) });
  if (lamp || shadow) g.add('ellipse', { cx: lx, cy: WALL - BULB, rx: 130 + lz * 0.9, ry: 110 + lz * 0.7, style: `fill:url(#${id});stroke:none` });
  g.add('rect', { y: WALL, width: 360, height: 150, style: fill(MIX('warn', 40, '#6b4636')) });
  if (lamp) g.add('ellipse', { cx: lx, cy: WALL + lz, rx: 120, ry: 62, style: `fill:url(#${id});stroke:none` });
  if (shadow) g.add('path', { d: shadowPath(toy, x, lx, lz), style: 'fill:#1d1730;fill-opacity:.72;stroke:none' });
  if (ghost) g.add('path', { d: ghost, style: 'stroke:#fff;stroke-opacity:.75;stroke-width:2;stroke-dasharray:4 6' });
  toyAt(g, toy, x);
  if (lamp) lampAt(g, lx, lz);
}

/** goals: { <check>: { near | far | side, from: [x, z] } }: the lamp close to the toy, far from it, or beside it. */
function shadow(stage, { toy = 'cat', goals = {}, start = [180, 104] }) {
  const svg = stage.svg(360, 340, 'A lamp, a toy and its shadow on the wall'), room = cut(svg, 'rect', { width: 360, height: 340, rx: 20 }), under = room.group(), halos = room.group(), over = room.group();
  const AIMS = { near: [180, NEAR + 3], far: [180, FAR - 3], side: [284, 104] }, aim = (g) => AIMS[g.near ? 'near' : g.far ? 'far' : 'side'];
  // y of the lamp is that of its bulb
  const lamp = { x: start[0], y: WALL + start[1] - BULB }, z = () => lamp.y + BULB - WALL;
  let goal = null, ghost = null, help = false;
  const handle = pulled(stage, halos, lamp, { label: 'The lamp', size: 24, box: [64, WALL + NEAR - BULB, 296, WALL + FAR - BULB], drop: () => { if (goal && !reached(goal)) lamp.used = false; return true; } });
  const reached = (g) => !stage.held && (g.near ? z() < NEAR + 15 : g.far ? z() > FAR - 15 : Math.abs(lamp.x - 180) > 60);
  stage.drawn(() => {
    handle.settle();
    under.clear();
    over.clear();
    shadowRoom(under, { toy, lx: lamp.x, lz: z(), ghost });
    if (goal && !lamp.used && !reached(goal)) {
      const [x, far] = aim(goal), y = WALL + far - BULB;
      ring(over, x, y, 26);
      way(over, lamp.x, lamp.y, x, y, 27, 28);
    }
  });
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g)]));
  const put = ([x, far]) => Object.assign(lamp, { x, y: WALL + far - BULB, used: false, fresh: false });
  const again = () => { put(goal?.from ?? start); ghost = goal ? shadowPath(toy, 180, lamp.x, z()) : null; };
  return {
    begin(name) { goal = goals[name] ?? null; help = false; again(); stage.update(); },
    show() { help = true; again(); stage.update(); },
    checks: each((g) => () => reached(g)),
    solve: each((g) => () => { put(aim(g)); lamp.used = true; stage.update(); }),
  };
}

// ---- The magnet ----

/** A magnet, its poles up, with its middle at [x], [y]: 84 wide and 88 tall. */
function magnet(g, x, y, size = 1) {
  const m = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${size})` }), red = MIX('bad', 65, '#d8343f');
  m.add('path', { d: 'M-30 -22V2A30 30 0 0 0 30 2V-22', style: `stroke:${red};stroke-width:24;stroke-linecap:butt` });
  for (const s of [-1, 1]) m.add('rect', { x: s * 30 - 12, y: -44, width: 24, height: 23, rx: 3, style: fill(MIX('text', 14, '#dfe3ea')) });
  m.add('path', { d: 'M-36 -16V0', style: `stroke:${MIX('bad', 25, '#ffd0cc')};stroke-width:3.5` });
}
/** Where iron hangs at the poles, from the middle of the magnet, and how it is turned. */
const POLES = [[-35, -64, -12], [35, -64, 12], [0, -50, 90], [-58, -40, 62], [58, -40, -62]];

/** goals: { <check>: { things: [[name, x, y], …], all } }: what lies there. It is reached when the magnet was at each thing, or with all: when it has all the iron. */
function pulls(stage, { goals = {}, things = [['clip', 60, 74], ['block', 140, 92], ['ring', 222, 66], ['nail', 304, 92], ['duck', 66, 176], ['clip', 300, 184]] }) {
  const svg = stage.svg(360, 340, 'A magnet, and things on a table'), room = cut(svg, 'rect', { width: 360, height: 340, rx: 20 }), under = room.group(), halos = room.group(), over = room.group(), HOME = [180, 268];
  const m = { x: HOME[0], y: HOME[1] };
  let goal = null, list = [], help = false, home = false;
  const lay = () => {
    list = (goal?.things ?? things).map(([name, x, y], i) => ({ name, x, y, turn: [14, -10, 8, -16, 6, 20][i % 6], iron: !!THINGS[name].iron, tried: false, slot: -1 }));
    Object.assign(m, { x: HOME[0], y: HOME[1], used: false, fresh: false });
    home = false;
  };
  const at = (t) => { const [a, b, turn] = POLES[t.slot % POLES.length]; return [m.x + a, m.y + b, turn]; };
  const look = () => {
    for (const t of list) {
      if (t.slot >= 0) { if (stage.calm) [t.x, t.y, t.turn] = at(t); continue; }
      const d = Math.min(...[-30, 30].map((a) => Math.hypot(t.x - m.x - a, t.y - m.y + 44)));
      if (d < (t.iron ? 58 : 42)) { t.tried = true; if (t.iron) t.slot = list.filter((o) => o.slot >= 0).length; }
    }
    if (list.some((t) => t.slot >= 0)) { if (stage.calm) for (const t of list) { if (t.slot >= 0) [t.x, t.y, t.turn] = at(t); } else motion.go(); }
  };
  // When it was everywhere it goes back a little, with the iron, and what isn't iron stays where it is.
  const all = (g) => list.every((t) => (g.all ? !t.iron || t.slot >= 0 : t.tried)), AWAY = [180, 236];
  const back = () => {
    if (!goal || !all(goal)) return true;
    if (stage.calm) { [m.x, m.y] = AWAY; look(); } else { home = true; motion.go(); }
    return true;
  };
  const handle = pulled(stage, halos, m, { label: 'The magnet', size: 38, grip: [0, 14], box: [44, 70, 316, 284], drop: back, moved: () => { home = false; look(); } });
  const draw = () => {
    under.clear();
    over.clear();
    under.add('rect', { width: 360, height: 340, style: flat('rim') });
    for (const t of list) {
      if (t.slot < 0) thing(under, t.name, t.x, t.y, 1, t.turn);
      if (goal && !t.tried && (goal.all ? help && t.iron : true)) ring(under, t.x, t.y, 38);
    }
    magnet(over, m.x, m.y);
    for (const t of list) if (t.slot >= 0) thing(over, t.name, t.x, t.y, 1, t.turn);
    if (goal && !m.used && !goal.all) { const t = list[0]; way(over, m.x, m.y - 44, t.x, t.y, 10, 44); }
  };
  stage.drawn(() => { handle.settle(); draw(); });
  const settled = () => list.every((t) => { if (t.slot < 0) return true; const [x, y] = at(t); return near(t.x, t.y, x, y, 1.5); });
  // Iron jumps to the magnet, and then goes with it.
  const motion = stage.motion((s) => {
    if (home) { const k = 1 - Math.exp(-s * 5); m.x += (AWAY[0] - m.x) * k; m.y += (AWAY[1] - m.y) * k; if (near(m.x, m.y, ...AWAY, 1.5)) { [m.x, m.y] = AWAY; home = false; } }
    for (const t of list) if (t.slot >= 0) { const [x, y, turn] = at(t), k = 1 - Math.exp(-s * 16); t.x += (x - t.x) * k; t.y += (y - t.y) * k; t.turn += (turn - t.turn) * k; }
    if (settled() && !stage.held && !home) motion.rest();
    stage.update();
  }, { go: false, held: false });
  lay();
  stage.update();
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g)]));
  return {
    begin(name) { goal = goals[name] ?? null; help = false; lay(); stage.update(); },
    show() { help = true; lay(); stage.update(); },
    checks: each((g) => () => !stage.held && (!home || g.all) && all(g)),
    solve: each((g) => () => {
      Object.assign(m, { x: AWAY[0], y: AWAY[1], used: true });
      let n = 0;
      for (const t of list) { if (t.iron) { t.slot = n++; [t.x, t.y, t.turn] = at(t); } t.tried = t.iron || !g.all; }
      stage.update();
    }),
    film: each((g) => async (f) => { for (const t of [...list]) if (t.slot < 0 && (!g.all || t.iron)) await f.set(0, limit(t.x, 44, 316), limit(t.y + 56, 70, 284)); await f.wait(0.5); }),
    stop: () => motion.rest(),
  };
}

// ---- Down the ramp ----
//
// A car that rolls loses the same bit of its height's worth on each step of the way, on the ramp and on the floor. So how far it gets, measured
// along the floor from where it starts, is its height divided by that share: twice as high, twice as far.

// The car starts a little below the upper end, so its own height is the same part of each pile of books.
const RAMP = { foot: 116, long: 84, set: 22, book: 19, step: 88, floor: 150 }, SHARE = RAMP.book * (1 - RAMP.set / RAMP.long) / RAMP.step;
const highOf = (n) => n * RAMP.book, leanOf = (h) => Math.asin(limit(h / RAMP.long, 0, 1)), topOf = (h) => RAMP.foot - RAMP.long * Math.cos(leanOf(h)), carOf = (h) => RAMP.foot - (RAMP.long - RAMP.set) * Math.cos(leanOf(h)), stopOf = (n) => carOf(highOf(n)) + n * RAMP.step;
const COVERS = [MIX('info', 70, '#4b86a8'), MIX('bad', 60, '#c8566e'), MIX('good', 65, '#4f9a68')];
function books(g, x, floor, n, w, h) {
  for (let i = 0; i < n; i++) {
    g.add('rect', { x: x - w / 2 + (i % 2) * w * 0.06, y: floor - (i + 1) * h + 0.5, width: w, height: h - 1, rx: h * 0.2, style: fill(COVERS[i]) });
    g.add('rect', { x: x - w / 2 + w * 0.12 + (i % 2) * w * 0.06, y: floor - (i + 1) * h + h * 0.3, width: w * 0.88, height: h * 0.4, style: flat('white') });
  }
}
function car(g, x, y, turn, size = 1) {
  const c = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn, 1)}) scale(${size})` });
  c.add('path', { d: 'M-21 -8V-16Q-21 -19 -17 -19H-13L-7 -29Q-6 -31 -3 -31H6Q9 -31 11 -28L15 -19Q23 -18 23 -12V-8Z', style: `${flat('bad')};stroke:var(--bad);stroke-width:3` });
  c.add('path', { d: 'M-8 -20L-4 -27H0V-20ZM4 -20V-27H6L10 -20Z', style: flat('day') });
  for (const a of [-11, 12]) { c.add('circle', { cx: a, cy: -7, r: 7, style: fill('#2b2430') }); c.add('circle', { cx: a, cy: -7, r: 2.8, style: flat('white') }); }
}
/** The ramp, [h] high, on [n] books, and the car [gone] along the floor from where it starts. */
function rampScene(g, { h, n, gone = 0, flag }) {
  const { foot, long, set, floor } = RAMP, lean = leanOf(h), top = topOf(h), deg = lean * 360 / TAU;
  g.add('rect', { width: 360, height: 400, style: flat('day') });
  g.add('rect', { y: floor, width: 360, height: 400, style: flat('rim') });
  g.add('path', { d: `M0 ${floor}H360`, style: line('wood', 4) });
  if (flag !== undefined) { const x = flag + 30; g.add('path', { d: `M${x} ${floor}V${floor - 62}`, style: line('wood', 4.5) }); g.add('path', { d: `M${x} ${floor - 63}L${x + (x > 320 ? -30 : 30)} ${floor - 50}L${x} ${floor - 37}Z`, style: `${flat('cloth')};stroke:${PAINT.cloth};stroke-width:3` }); }
  books(g, top + 4, floor, n, 40, RAMP.book);
  g.add('path', { d: `M${top} ${floor - h - 3}L${foot + 3} ${floor - 3}`, style: `stroke:${MIX('warn', 55, '#b07a4a')};stroke-width:8` });
  const on = (long - set) * Math.cos(lean), y = gone < on ? floor - (on - gone) * Math.tan(lean) : floor;
  car(g, carOf(h) + gone + 7 * Math.sin(lean) * (gone < on ? 1 : 0), y - (gone < on ? 7 : 0), gone < on - 10 ? deg : gone < on + 12 ? deg * (on + 12 - gone) / 22 : 0);
}

/** goals: { <check>: { least | just, mark, from, seen, flag } }: at least so many books, or just so many; the mark; books at the start; lines already there; where the flag is. */
function ramp(stage, { goals = {}, start = 0 }) {
  const svg = stage.svg(360, 262, 'A car on a ramp, and books under it'), room = cut(svg, 'rect', { width: 360, height: 262, rx: 20 }), under = room.group(), halos = room.group(), over = room.group();
  const { floor, book } = RAMP, MOST = highOf(3);
  let goal = null, h = 0, n = 0, gone = 0, v = 0, rolls = false, used = false, help = false, fresh = false, seen = [];
  const halo = halos.add('circle', { r: 22, class: 'halo e' }), end = () => n * RAMP.step;
  const arrive = () => { rolls = false; gone = end(); if (n && !seen.includes(n)) seen = [...seen, n]; };
  const settle = () => {
    if (stage.held || !fresh) return;
    fresh = false;
    n = Math.round(h / book);
    h = highOf(n);
    gone = 0; v = 0;
    if (goal && !met(goal)) used = false;
    if (!n || stage.calm) return arrive();
    rolls = true;
    motion.go();
  };
  const lift = (to) => { h = limit(to, 0, MOST); used = fresh = true; rolls = false; gone = 0; n = Math.floor(h / book + 0.02); };
  const draw = () => {
    under.clear();
    over.clear();
    rampScene(under, { h, n, gone, flag: goal?.flag && stopOf(goal.flag) });
    under.add('rect', { y: floor + 14, width: 360, height: 120, style: flat('face') });
    // How far it got from one, two and three books.
    for (const i of [1, 2, 3]) {
      const y = floor + 6 + i * 31;
      books(under, 28, y + 8, i, 24, 7);
      under.add('path', { d: `M${carOf(highOf(i))} ${y}H344`, style: `stroke:${PAINT.soft};stroke-width:3;stroke-dasharray:1 8` });
      if (!seen.includes(i)) continue;
      under.add('path', { d: `M${carOf(highOf(i))} ${y}H${stopOf(i) - 12}`, style: `stroke:${COVERS[i - 1]};stroke-width:9` });
      car(under, stopOf(i), y + 9, 0, 0.62);
    }
    const x = topOf(h), y = floor - h - 3;
    svg.set(halo, { cx: x, cy: y });
    halo.classList.toggle('here', !used);
    over.add('circle', { cx: x, cy: y, r: 13, class: 'e grip' });
    if (goal && !stage.held && (goal.mark || help) && (!used || help) && !reached(goal)) {
      const to = highOf(goal.mark ?? goal.just), [a, b] = [topOf(to), floor - to - 3];
      // The ramp as it will be, and an arrow up.
      for (const style of [UNDER, 'stroke:var(--accent);stroke-width:3.5;stroke-dasharray:7 7']) over.add('path', { d: `M${a} ${b}L${RAMP.foot} ${floor - 5}`, style });
      const up = Math.min(b, y - 26) - 4;
      way(over, a, up, a, up - 44, 0, 0);
    }
  };
  const met = (g) => (g.just ? n === g.just : n >= g.least), reached = (g) => !stage.held && !rolls && met(g);
  const motion = stage.motion((s) => {
    if (!rolls) return motion.rest();
    const lean = leanOf(h), on = (RAMP.long - RAMP.set) * Math.cos(lean), G = 430;
    for (let i = 0; i < 4; i++) {
      const dt = s / 4, slope = gone < on;
      v += (slope ? G * (Math.sin(lean) - SHARE * Math.cos(lean)) : -G * SHARE) * dt;
      gone += Math.max(v, 4) * (slope ? Math.cos(lean) : 1) * dt;
    }
    if (gone >= end() || (v <= 4 && gone > on && gone > end() - 6)) { arrive(); motion.rest(); return stage.update(); }
    draw();
  }, { go: false });
  stage.drawn(() => { settle(); draw(); });
  stage.handle({
    at: () => [topOf(h), floor - h - 3], way: 'upright', to: (_, y) => lift(floor - 3 - y),
    axes: [{ label: 'The ramp', min: 0, max: 3, step: 1, get: () => h / book, set: (k) => lift(k * book), say: (k) => `${Math.round(k)} books` }],
  });
  const put = (k) => { n = k; h = highOf(k); rolls = fresh = false; v = 0; gone = k ? end() : 0; };
  const again = () => { used = false; seen = [...(goal?.seen ?? [])]; put(goal?.from ?? start); if (n) arrive(); };
  again();
  stage.update();
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([name, g]) => [name, make(g, name)]));
  return {
    begin(name) { goal = goals[name] ?? null; help = false; again(); stage.update(); },
    show() { help = true; again(); stage.update(); },
    // A question asks how high it is, also while the car still rolls.
    checks: each((g, name) => () => (name === 'right' ? !stage.held && met(g) : reached(g))),
    solve: each((g) => () => { put(g.just ?? g.mark ?? g.least); used = true; arrive(); stage.update(); }),
    film: each((g) => async (f) => { await f.set(0, g.just ?? g.mark ?? g.least); await f.wait(2.8); }),
    stop: () => motion.rest(),
  };
}

visual('first-try-it', (stage, o) => ({ float, shadow, magnet: pulls, ramp }[o.lesson](stage, o)));

// { show: 'thing', thing } · { show: 'tank', things: [[name, x, y], …] }, without y where it comes to rest · { show: 'room', lx, lz, lamp, shadow } ·
// { show: 'magnet', has: [names], beside: name } · { show: 'ramp', books: 1 to 3, stops: 1 to 3 }
visual('first-try-it-picture', (stage, o) => {
  const size = { tank: [200, 150], room: [180, 160], magnet: [160, 130], ramp: o.stops ? [220, 106] : [160, 120] }[o.show] ?? [160, 120], svg = stage.svg(...size), g = cut(svg, 'rect', { width: size[0], height: size[1], rx: 16 });
  if (o.show === 'thing') {
    g.add('rect', { width: 160, height: 120, style: flat('day') });
    thing(g, o.thing, 80, 60, Math.min(1.9, 130 / THINGS[o.thing].w, 96 / THINGS[o.thing].h), o.thing === 'nail' ? 20 : 0);
  } else if (o.show === 'tank') {
    g.add('rect', { width: 200, height: 150, style: flat('rim') });
    const t = g.group({ transform: 'translate(0 -48) scale(.556)' });
    tank(t, () => { for (const [name, x, y] of o.things) thing(t, name, x, y ?? rests(THINGS[name]), o.size ?? 1); });
  } else if (o.show === 'room') shadowRoom(g.group({ transform: 'translate(-22 -18) scale(.56)' }).group({ transform: 'translate(20 0)' }), o);
  else if (o.show === 'magnet') {
    g.add('rect', { width: 160, height: 130, style: flat('rim') });
    const x = o.beside ? 56 : 80, m = g.group({ transform: `translate(${x} 84) scale(.84)` });
    magnet(m, 0, 0);
    (o.has ?? []).forEach((name, i) => { const [a, b, turn] = POLES[i]; thing(m, name, a, b, 1, turn); });
    if (o.beside) thing(g, o.beside, 130, 84, 0.84);
  } else if (o.show === 'ramp') {
    const s = g.group({ transform: o.stops ? 'translate(0 -4) scale(.61)' : 'translate(-6 -48)' });
    rampScene(s, { h: highOf(o.books), n: o.books, gone: o.stops ? stopOf(o.stops) - carOf(highOf(o.books)) : 0 });
  } else throw new Error(`first-try-it-picture has no "${o.show}"`);
});
