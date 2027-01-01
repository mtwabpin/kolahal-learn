// Long, heavy, full, for small children.
// 'first-measure' is what moves: do: 'longer' (two things start at the same line), 'blocks' (blocks in a row under a thing), 'balance' (things on
// two pans), 'pour' (water goes from one cup into another). 'first-measure-picture' draws the pictures to choose from.
// How a string bends, how far the balance tips and how high the water stands is calculated: see stringShape, tilt and the cups.
const { PAINT, MIX, flat, line, number } = art;
const GREEN = MIX('good', 75), ROPE = MIX('link', 80), STONE = MIX('text', 58);

// ---- Things ----

/** Long things lie from [x] to the right, [l] long, with their middle at height [y]. */
const LONG = {
  pencil(g, x, y, l) {
    g.add('rect', { x, y: y - 10, width: 13, height: 20, rx: 4, style: flat('bad') });
    g.add('rect', { x: x + 11, y: y - 10, width: 8, height: 20, style: flat('pale') });
    g.add('rect', { x: x + 19, y: y - 10, width: l - 45, height: 20, style: flat('sun') });
    g.add('rect', { x: x + 19, y: y - 3, width: l - 45, height: 6, style: `fill:${MIX('warn', 60, '#a5702a')};stroke:none;opacity:.45` });
    g.add('path', { d: `M${x + l - 26} ${y - 10}L${x + l} ${y}L${x + l - 26} ${y + 10}Z`, style: `fill:${MIX('warn', 20, '#f6dcc0')};stroke:none` });
    g.add('path', { d: `M${x + l - 9} ${y - 3.5}L${x + l} ${y}L${x + l - 9} ${y + 3.5}Z`, style: flat('ink') });
  },
  carrot(g, x, y, l) {
    const orange = MIX('warn', 45, '#f07a2c'), leaf = Math.min(34, l * 0.2);
    for (const [dy, k] of [[-10, 0.85], [0, 0], [10, 0.85]]) g.add('path', { d: `M${x + leaf} ${y}Q${x + leaf * 0.5} ${y + dy * 1.2} ${x + leaf * k * 0.4} ${y + dy * 1.15}`, style: `stroke:${GREEN};stroke-width:7` });
    g.add('path', { d: `M${x + leaf - 2} ${y - 9}Q${x + leaf + 8} ${y - 17} ${x + leaf + 26} ${y - 14}L${x + l - 3} ${y - 2}Q${x + l} ${y} ${x + l - 3} ${y + 2}L${x + leaf + 26} ${y + 14}Q${x + leaf + 8} ${y + 17} ${x + leaf - 2} ${y + 9}Z`, style: `fill:${orange};stroke:none` });
    for (const [k, s] of [[0.22, -1], [0.38, 1], [0.55, -1]]) { const cx = x + leaf + (l - leaf) * k, e = 14 * (1 - k); g.add('path', { d: `M${cx} ${y + s * e * 0.9}l${-2} ${-s * e * 0.7}`, style: `stroke:${MIX('bad', 30, '#a84a14')};stroke-width:2` }); }
  },
  spoon(g, x, y, l) {
    const metal = MIX('text', 46, '#c9d2dc');
    g.add('rect', { x, y: y - 5, width: l - 40, height: 10, rx: 5, style: `fill:${metal};stroke:none` });
    g.add('rect', { x: l * 0.35 + x, y: y - 3, width: l - 40 - l * 0.35, height: 6, style: `fill:${metal};stroke:none` });
    g.add('ellipse', { cx: x + l - 26, cy: y, rx: 26, ry: 16, style: `fill:${metal};stroke:none` });
    g.add('ellipse', { cx: x + l - 25, cy: y, rx: 19, ry: 10.5, style: `fill:${MIX('text', 62, '#8f9aa8')};stroke:none;opacity:.55` });
  },
  caterpillar(g, x, y, l) {
    const r = 17, n = Math.max(3, Math.round((l - 2 * r) / 24)), at = (i) => x + r + (l - 2 * r) * i / n;
    for (let i = 0; i < n; i++) { for (const s of [-5, 5]) g.add('path', { d: `M${at(i) + s} ${y + 10}v11`, style: line('ink', 4) }); g.add('circle', { cx: at(i), cy: y + (i % 2 ? 1 : -2), r: 15, style: `fill:${i % 2 ? GREEN : MIX('good', 62, '#e9e27a')};stroke:none` }); }
    for (const s of [-1, 1]) { g.add('path', { d: `M${at(n) + s * 5} ${y - 14}q${s * 2} -9 ${s * 6} -12`, style: line('ink', 3) }); g.add('circle', { cx: at(n) + s * 11, cy: y - 27, r: 3.5, style: flat('bad') }); }
    g.add('circle', { cx: at(n), cy: y - 1, r, style: `fill:${GREEN};stroke:none` });
    for (const s of [-1, 1]) { g.add('circle', { cx: at(n) + 2 + s * 6, cy: y - 4, r: 4.4, style: flat('white') }); g.add('circle', { cx: at(n) + 3 + s * 6, cy: y - 4, r: 2.4, style: flat('ink') }); }
    g.add('path', { d: `M${at(n) - 3} ${y + 6}q5 5 10 0`, style: line('ink', 2.4) });
  },
};
/** Things to weigh stand on [x], [y] with the middle of their lower edge. Each has its mass in grams, and how wide and high it is. */
const THINGS = {
  apple: { mass: 180, w: 48, h: 54, draw(g) {
    g.add('path', { d: 'M0 -44C-6 -50 -26 -48 -25 -26C-24 -8 -12 2 0 -2C12 2 24 -8 25 -26C26 -48 6 -50 0 -44Z', style: flat('bad') });
    g.add('path', { d: 'M0 -43Q0 -52 5 -57', style: line('wood', 4) });
    g.add('path', { d: 'M3 -49Q10 -60 22 -55Q15 -45 3 -49Z', style: `fill:${GREEN};stroke:none` });
    g.add('path', { d: 'M-17 -32Q-16 -39 -10 -41', style: `${line('white', 3.5)};opacity:.7` });
  } },
  pear: { mass: 135, w: 44, h: 60, draw(g) {
    g.add('path', { d: 'M0 -56C-10 -56 -9 -42 -14 -34C-24 -26 -25 0 0 0C25 0 24 -26 14 -34C9 -42 10 -56 0 -56Z', style: `fill:${MIX('good', 45, '#dfd24e')};stroke:none` });
    g.add('path', { d: 'M0 -55Q1 -62 6 -65', style: line('wood', 4) });
    g.add('path', { d: 'M-14 -18Q-15 -26 -9 -31', style: `${line('white', 3.5)};opacity:.6` });
  } },
  strawberry: { mass: 20, w: 28, h: 32, draw(g) {
    g.add('path', { d: 'M0 0C-8 -2 -17 -16 -13 -23C-10 -29 10 -29 13 -23C17 -16 8 -2 0 0Z', style: flat('bad') });
    g.add('path', { d: 'M-12 -25L-4 -24L0 -18L4 -24L12 -25L5 -30L0 -33L-5 -30Z', style: `fill:${GREEN};stroke:none` });
    for (const [x, y] of [[-6, -17], [5, -15], [-1, -10], [0, -5]]) g.add('circle', { cx: x, cy: y, r: 1.3, style: flat('moon') });
  } },
  stone: { mass: 260, w: 50, h: 34, draw(g) {
    g.add('path', { d: 'M-25 -2Q-30 -16 -17 -27Q-6 -36 8 -32Q24 -28 26 -12Q27 0 18 0H-18Q-23 0 -25 -2Z', style: `fill:${STONE};stroke:none` });
    g.add('path', { d: 'M-15 -19Q-9 -27 2 -27', style: `stroke:${MIX('text', 30)};stroke-width:3.5;opacity:.8` });
    g.add('path', { d: 'M8 -10l8 -4', style: `stroke:${MIX('text', 70)};stroke-width:2.5;opacity:.6` });
  } },
  feather: { mass: 1, w: 60, h: 22, draw(g) {
    g.add('path', { d: 'M-20 -6Q-8 -24 18 -22Q30 -20 31 -17Q20 -2 -4 -2Q-14 -2 -20 -6Z', style: `fill:${MIX('info', 55, '#ffffff')};stroke:none` });
    g.add('path', { d: 'M-31 -1Q-10 -8 24 -17', style: line('white', 2.6) });
    for (const [x, y] of [[-2, -10], [8, -13], [17, -16]]) g.add('path', { d: `M${x} ${y}l4 -7M${x} ${y}l9 5`, style: `${line('white', 1.6)};opacity:.8` });
  } },
  balloon: { mass: 4, w: 56, h: 76, draw(g) {
    g.add('path', { d: 'M0 -12Q-8 -6 0 -3T2 0', style: line('pale', 2) });
    g.add('path', { d: 'M-5 -9L0 -17L5 -9Z', style: `fill:${MIX('link', 70)};stroke:none` });
    g.add('ellipse', { cx: 0, cy: -45, rx: 27, ry: 31, style: `fill:${MIX('link', 85)};stroke:none` });
    g.add('path', { d: 'M-16 -50Q-15 -62 -6 -67', style: `${line('white', 4)};opacity:.65` });
  } },
  block: { mass: 45, w: 26, h: 26, draw(g) { block(g, -13, -26, 26, 26); } },
};
function thing(g, name, x, y, size = 1) { THINGS[name].draw(g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` })); }
/** A block, [w] by [h] from its upper left corner, with a number on it or without. */
function block(g, x, y, w, h, n, large) {
  const c = large ? 'accent' : 'info';
  g.add('rect', { x: x + 0.8, y: y + 0.8, width: w - 1.6, height: h - 1.6, rx: 5, style: `fill:${MIX(c, 80)};stroke:${MIX(c, 62, '#101020')};stroke-width:1.6` });
  g.add('path', { d: `M${x + 6} ${y + 5}H${x + w - 6}`, style: `${line('white', 2.4)};opacity:.45` });
  if (n) g.add('text', { x: x + w / 2, y: y + h / 2 + 9, class: 'middle on', style: 'font-size:24px;font-weight:700' }, n);
}
/** A cat that sits, 104 tall with its ears, on [x], [y]. */
function cat(g0, x, y) {
  const g = g0.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` }), fur = `fill:${MIX('warn', 50, '#e59a4f')};stroke:none`, dark = `stroke:${MIX('warn', 30, '#a65a24')};stroke-width:3.5`;
  g.add('path', { d: 'M22 -7Q46 -4 44 -26Q43 -37 36 -37', style: `stroke:${MIX('warn', 50, '#e59a4f')};stroke-width:9` });
  g.add('path', { d: 'M-26 0Q-30 -44 -12 -56H12Q30 -44 26 0Z', style: fur });
  g.add('path', { d: 'M-10 0Q-13 -30 0 -38Q13 -30 10 0Z', style: flat('white') });
  for (const s of [-1, 1]) { g.add('path', { d: `M${s * 25} -76L${s * 23} -104L${s * 5} -91Z`, style: fur }); g.add('path', { d: `M${s * 21} -84L${s * 20} -96L${s * 12} -90Z`, style: flat('bad') }); g.add('ellipse', { cx: s * 12, cy: -4, rx: 10, ry: 6, style: fur }); }
  g.add('ellipse', { cx: 0, cy: -70, rx: 28, ry: 24, style: fur });
  for (const a of [-8, 0, 8]) g.add('path', { d: `M${a} -93v7`, style: dark });
  for (const s of [-1, 1]) { g.add('ellipse', { cx: s * 11, cy: -72, rx: 4, ry: 5, style: flat('ink') }); for (const d of [-2, 4]) g.add('path', { d: `M${s * 15} ${-62 + d * 0.5}l${s * 17} ${d}`, style: line('ink', 1.5) }); }
  g.add('path', { d: 'M-4 -65H4L0 -61Z', style: flat('bad') });
  g.add('path', { d: 'M0 -61Q-4 -55 -8 -58M0 -61Q4 -55 8 -58', style: line('ink', 2) });
}
/** A dog that sits, 142 tall, on [x], [y]. */
function dog(g0, x, y) {
  const g = g0.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` }), coat = '#b98358', fur = `fill:${MIX('warn', 22, coat)};stroke:none`, ear = `fill:${MIX('warn', 14, '#6d4630')};stroke:none`;
  g.add('path', { d: 'M28 -10Q50 -16 48 -36', style: `stroke:${MIX('warn', 22, coat)};stroke-width:10` });
  g.add('path', { d: 'M-32 0Q-36 -56 -17 -84H17Q36 -56 32 0Z', style: fur });
  g.add('path', { d: 'M-14 0Q-18 -50 0 -62Q18 -50 14 0Z', style: flat('white') });
  for (const s of [-1, 1]) g.add('ellipse', { cx: s * 16, cy: -5, rx: 13, ry: 8, style: fur });
  g.add('path', { d: 'M-25 -84Q0 -72 25 -84', style: line('bad', 7) });
  g.add('ellipse', { cx: 0, cy: -111, rx: 31, ry: 31, style: fur });
  for (const s of [-1, 1]) g.add('path', { d: `M${s * 22} -138Q${s * 44} -134 ${s * 41} -98Q${s * 38} -86 ${s * 30} -94Q${s * 26} -112 ${s * 18} -130Z`, style: ear });
  g.add('ellipse', { cx: 0, cy: -99, rx: 17, ry: 14, style: flat('white') });
  for (const s of [-1, 1]) g.add('circle', { cx: s * 12, cy: -118, r: 4.4, style: flat('ink') });
  g.add('ellipse', { cx: 0, cy: -107, rx: 7.5, ry: 5.5, style: flat('ink') });
  g.add('path', { d: 'M0 -102V-97Q-5 -90 -10 -94M0 -97Q5 -90 10 -94', style: line('ink', 2.2) });
}

// ---- What the drawings have in common ----

/** Things glide to where they belong: glide(name, { x, y }) gives where one is now. With hold: true it is there at once. */
function glider(stage) {
  const all = new Map();
  let busy = false;
  const motion = stage.motion((s) => {
    busy = false;
    for (const one of all.values()) for (const k of Object.keys(one.to)) {
      const d = one.to[k] - one.now[k];
      if (Math.abs(d) < 0.3) one.now[k] = one.to[k]; else { one.now[k] += d * (1 - Math.exp(-s * 9)); busy = true; }
    }
    if (!busy) motion.rest();
    stage.draw();
  }, { go: false, held: false });
  return (name, to, hold = false) => {
    const one = all.get(name);
    if (!one || hold || stage.calm) { all.set(name, { now: { ...to }, to: { ...to } }); return to; }
    one.to = { ...to };
    if (!motion.on && Object.keys(to).some((k) => one.now[k] !== to[k])) motion.go();
    return one.now;
  };
}
/** What a finger holds, with a ring that shows where to pull as long as nothing was moved. */
function gripper(svg, color = 'e') {
  const halo = svg.add('circle', { r: 22, class: `halo ${color}` }), grip = svg.add('circle', { r: 15, class: `grip ${color}` });
  return (x, y, waiting, on = true) => { for (const s of [halo, grip]) { svg.set(s, { cx: x, cy: y }); svg.show(s, on); } halo.classList.toggle('here', waiting); };
}
/** A dotted way with an arrow at its end: straight, or bent by [bend] to its side. */
function way(g, x1, y1, x2, y2, bend = 0, color = 'accent') {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, cx = (x1 + x2) / 2 - (y2 - y1) / l * bend, cy = (y1 + y2) / 2 + (x2 - x1) / l * bend, k = Math.hypot(x2 - cx, y2 - cy) || 1, [ux, uy] = [(x2 - cx) / k, (y2 - cy) / k];
  const p = (a, b) => `${round(x2 - ux * a - uy * b, 1)} ${round(y2 - uy * a + ux * b, 1)}`;
  g.add('path', { d: `M${round(x1, 1)} ${round(y1, 1)}Q${round(cx, 1)} ${round(cy, 1)} ${p(14, 0)}`, style: `${line(color, 4)};stroke-dasharray:1 9` });
  g.add('path', { d: `M${p(0, 0)}L${p(14, 8)}L${p(14, -8)}Z`, style: flat(color) });
}
/** The place for something that isn't there yet. */
const empty = (g, x, y, w, h, color = 'accent') => g.add('rect', { x, y, width: w, height: h, rx: 7, style: `fill:none;stroke:var(--${color});stroke-width:2.5;stroke-dasharray:6 5` });
/** The line where things start. */
function startLine(g, x, y1, y2) { g.add('line', { x1: x, y1, x2: x, y2, style: line('accent', 6) }); }

// ---- A string that is [l] long ----

/** A string between two ends that are [span] apart lies in waves that are as high as its length needs. Gives its points from 0, 0. */
function stringShape(l, span, waves = 3) {
  const N = 90, f = (h) => Array.from({ length: N + 1 }, (_, i) => [span * i / N, h * Math.sin(i / N * waves * TAU) * Math.sin(Math.PI * i / N) ** 0.5]);
  const long = (p) => p.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - p[i][0], y - p[i][1]), 0);
  let [low, high] = [0, l];
  if (span >= l - 0.01) return f(0);
  for (let i = 0; i < 30; i++) { const mid = (low + high) / 2; if (long(f(mid)) > l) high = mid; else low = mid; }
  return f(low);
}
const stringPath = (g, x, y, l, span, waves) => g.add('path', { d: `M${stringShape(l, span, waves).map(([a, b]) => `${round(x + a, 1)} ${round(y + b, 1)}`).join('L')}`, style: `stroke:${ROPE};stroke-width:9` });

// ---- A balance ----

const BEAM = 112, STOP = 20 * Math.PI / 180, BEAM_PULL = 500, LOW = 0.25, SWING = 5.2, CALM = 0.24;
/** How strongly the beam turns when it is tilted by [a]: the heavier side pulls it down, the weight of the beam below its bearing pulls it back. */
const turning = (left, right, a) => (right - left) * Math.cos(a) - (BEAM_PULL + LOW * (left + right)) * Math.sin(a);
/** Where it comes to rest, with the masses in grams: it turns until both are equal, or until it touches its stop. */
const tilt = (left, right) => limit(Math.atan((right - left) / (BEAM_PULL + LOW * (left + right))), -STOP, STOP);
/** Draws a balance with its bearing at [x], [y] and gives the middles of its two pans. */
function balance(g, x, y, a, size = 1) {
  const s = (v) => v * size, ends = [-1, 1].map((d) => [x + d * s(BEAM) * Math.cos(a), y + d * s(BEAM) * Math.sin(a)]), hang = s(104), pan = s(50);
  g.add('path', { d: `M${x - s(44)} ${y + s(172)}Q${x} ${y + s(150)} ${x + s(44)} ${y + s(172)}Z`, style: flat('wood') });
  g.add('path', { d: `M${x} ${y}V${y + s(164)}`, style: line('wood', s(10)) });
  for (const [ex, ey] of ends) {
    g.add('path', { d: `M${ex - pan + s(4)} ${ey + hang}L${ex} ${ey}L${ex + pan - s(4)} ${ey + hang}`, style: line('pale', s(2.5)) });
    g.add('path', { d: `M${ex - pan} ${ey + hang}H${ex + pan}Q${ex + pan * 0.7} ${ey + hang + s(15)} ${ex} ${ey + hang + s(15)}Q${ex - pan * 0.7} ${ey + hang + s(15)} ${ex - pan} ${ey + hang}Z`, style: flat('rim') });
  }
  g.add('path', { d: `M${ends[0].join(' ')}L${ends[1].join(' ')}`, style: line('wood', s(9)) });
  for (const [ex, ey] of ends) g.add('circle', { cx: ex, cy: ey, r: s(5), style: flat('pale') });
  g.add('circle', { cx: x, cy: y, r: s(10), style: flat('accent') });
  return ends.map(([ex, ey]) => [ex, ey + hang]);
}

// ---- Round cups with water ----

/** r is half of how wide a cup is, h how high. Full is a little below its edge. */
const CUPS = { wide: { r: 42, h: 84 }, tall: { r: 27, h: 150 } };
/** The water in a round cup that is tilted by [t] (its tangent), when it stands [c] high in the middle: as how high it would stand upright. */
function amount({ r }, c, t) {
  if (c >= r * t) return c; // the whole bottom is covered: then the tilt changes nothing
  const N = 80;
  let sum = 0;
  for (let i = 0; i < N; i++) { const x = r * ((i + 0.5) / N * 2 - 1); sum += Math.sqrt(r * r - x * x) * Math.max(0, c + x * t); }
  return sum * 2 * (2 * r / N) / (Math.PI * r * r);
}
/** How much stays in a cup that is tilted by [a]: then the water reaches its lower edge. */
const holds = (cup, a) => (a > 1.55 ? 0 : amount(cup, cup.h - cup.r * Math.tan(a), Math.tan(a)));
/** How high water of an [amount] stands in the middle of the tilted cup. */
function middleOf(cup, water, a) {
  const t = Math.tan(Math.min(a, 1.55));
  let [low, high] = [-cup.r * t, cup.h];
  for (let i = 0; i < 30; i++) { const mid = (low + high) / 2; if (amount(cup, mid, t) > water) high = mid; else low = mid; }
  return low;
}
/** A cup whose right edge is at [x], [y], turned about that by [a], with [water] in it. mark: a dashed line at that height. */
function cup(g0, { r, h }, x, y, a, water, mark, color = 'accent') {
  const g = g0.group({ transform: `translate(${round(x, 2)} ${round(y, 2)}) rotate(${round(a * 360 / TAU, 2)})` }), t = Math.tan(Math.min(a, 1.55));
  g.add('path', { d: `M${-2 * r} 0V${h - 10}Q${-2 * r} ${h} ${-2 * r + 10} ${h}H-10Q0 ${h} 0 ${h - 10}V0Z`, style: `fill:${MIX('text', 9)};stroke:none;fill-opacity:.7` });
  if (water > 0.3) {
    const c = middleOf({ r, h }, water, a), from = t > 0 ? Math.max(-r, -c / t) : -r, Y = (v) => h - Math.max(0, c + v * t), p = (v, b) => `${round(v - r, 2)} ${round(b, 2)}`, left = from > -r + 9 ? 0 : 9;
    g.add('path', { d: `M${p(from, Y(from))}L${p(r, Y(r))}L${p(r, h - 9)}Q${p(r, h)} ${p(r - 9, h)}L${p(from + left, h)}${left ? `Q${p(from, h)} ${p(from, Math.max(Y(from), h - 9))}` : ''}Z`, style: `fill:${MIX('info', 72)};stroke:none` });
    g.add('path', { d: `M${p(from, Y(from))}L${p(r, Y(r))}`, style: `stroke:${MIX('info', 55, '#ffffff')};stroke-width:3;stroke-linecap:butt` });
  }
  g.add('path', { d: `M${-2 * r} 0V${h - 10}Q${-2 * r} ${h} ${-2 * r + 10} ${h}H-10Q0 ${h} 0 ${h - 10}V0`, style: `stroke:${MIX('text', 58)};stroke-width:4.5` });
  if (mark) g.add('path', { d: `M${-2 * r - 9} ${h - mark}H9`, style: `${line(color, 4)};stroke-dasharray:8 7` });
}

const DO = {
  // ---- Two things start at the same line ----
  // A goal is { kind: 'slide' } (a carrot is pulled to the line), 'string' (one is pulled straight), 'floor' (a cat comes down from its box) or 'roll' (as long as the pencil).
  longer(stage, { goals = {}, start = { kind: 'slide', off: 96 } }, svg) {
    const LINE = 30, FLOOR = 262, PENCIL = 238, CARROT = 196, STRING = 262, STICK = 196, BOX = [22, 116, 74];
    // The carrot and the cat are pulled by themselves: a ring, and no grip on them.
    const under = svg.group(), ring = svg.add('circle', { r: 34, class: 'halo e' }), grip = gripper(svg), over = svg.group(), glide = glider(stage), ON = [69, FLOOR - BOX[2]], DOWN = [172, FLOOR];
    let goal = start, v = 0, at = null, down = false, moved = false, help = false;
    /** The line, and where the thing in the hand is: how far a carrot is from it, how far the end of a string is, how long the ribbon is. */
    const range = () => ({ slide: [0, 130], string: [150, STRING], roll: [20, 270], floor: [0, 1] }[goal.kind]), left = () => (goal.kind === 'roll' ? 76 : LINE);
    const reached = () => !stage.held && ({ slide: () => v < 1, string: () => v > STRING - 1, roll: () => Math.abs(v - goal.long) < 8, floor: () => down }[goal.kind])();
    const first = () => { v = { slide: goal.off ?? 96, string: 150, roll: 34, floor: 0 }[goal.kind]; down = false; at = null; moved = false; };
    first();
    /** The place that a finger holds. */
    const hold = () => {
      if (goal.kind === 'floor') { const [x, y] = at ?? (down ? DOWN : ON); return [x, y - 46]; }
      return { slide: [LINE + v + 92, 196], string: [LINE + v + 4, 196], roll: [left() + v, 196] }[goal.kind];
    };
    stage.drawn(() => {
      if (!stage.held) {
        // Near to its end, it goes there when it is let go.
        if (goal.kind === 'slide' && v < 14) v = 0;
        if (goal.kind === 'string' && v > STRING - 12) v = STRING;
        if (goal.kind === 'roll' && Math.abs(v - goal.long) < 8) v = goal.long;
        if (at) { down = at[0] > BOX[1] + 4; at = null; }
      }
      const yes = reached();
      under.clear();
      over.clear();
      if (goal.kind === 'floor') {
        under.add('rect', { x: 6, y: FLOOR, width: 348, height: 9, rx: 4, style: `fill:${yes ? 'var(--good)' : PAINT.wood};stroke:none` });
        under.add('rect', { x: BOX[0], y: FLOOR - BOX[2], width: BOX[1] - BOX[0], height: BOX[2], rx: 5, style: flat('rim') });
        under.add('path', { d: `M${BOX[0]} ${FLOOR - BOX[2] + 22}H${BOX[1]}M${BOX[0] + 47} ${FLOOR - BOX[2]}v22`, style: line('wood', 3) });
        dog(under, 286, FLOOR);
        const [x, y] = at ?? (down ? DOWN : ON), now = glide('cat', { x, y }, stage.held);
        if (!down && !at) { over.add('ellipse', { cx: DOWN[0], cy: FLOOR, rx: 34, ry: 7, style: 'fill:none;stroke:var(--accent);stroke-width:2.5;stroke-dasharray:6 5' }); if (!moved) way(over, ON[0] + 42, ON[1] - 34, DOWN[0], FLOOR - 14, -34); }
        cat(under, now.x, now.y);
        if (yes) { under.add('path', { d: `M206 ${FLOOR - 104}H352M140 ${FLOOR - 104}H136`, style: `${line('pale', 3)};stroke-dasharray:3 8` }); under.add('path', { d: `M246 ${FLOOR - 143}H208M222 ${FLOOR - 139}V${FLOOR - 109}M216 ${FLOOR - 131}L222 ${FLOOR - 140}L228 ${FLOOR - 131}`, style: line('good', 4) }); }
        svg.set(ring, { cx: now.x, cy: now.y - 46 });
        ring.classList.toggle('here', !moved);
        grip(0, 0, false, false);
        svg.show(ring, !yes);
        return;
      }
      const slide = goal.kind === 'slide';
      svg.show(ring, slide && !yes);
      ring.classList.toggle('here', !moved);
      const x0 = left(), long = goal.kind === 'roll' ? goal.long : goal.kind === 'string' ? STICK : PENCIL;
      startLine(under, x0, 40, 250);
      if (goal.kind === 'roll') {
        // The ribbon comes off a roll, which gets smaller.
        const r = 16 + 11 * (1 - v / 300);
        LONG.pencil(under, x0, 96, long);
        under.add('rect', { x: x0 - 32, y: 184, width: v + 32, height: 24, rx: 3, style: `fill:${MIX('link', 62)};stroke:none` });
        under.add('circle', { cx: x0 - 36, cy: 208 - r, r, style: `fill:${MIX('link', 82)};stroke:none` });
        under.add('circle', { cx: x0 - 36, cy: 208 - r, r: r * 0.55, style: `stroke:${PAINT.face};stroke-width:2.5` });
        under.add('circle', { cx: x0 - 36, cy: 208 - r, r: 4, style: `fill:${PAINT.face};stroke:none` });
        if (help || yes) under.add('path', { d: `M${x0 + long} 56V246`, style: `${line(yes ? 'good' : 'accent', 4)};stroke-dasharray:${yes ? 'none' : '2 9'}` });
        if (!moved) way(over, x0 + v + 30, 196, help ? x0 + long : x0 + v + 96, 196);
      } else if (goal.kind === 'string') {
        LONG.pencil(under, x0, 96, long);
        const s = glide('string', { v }, stage.held).v;
        stringPath(under, x0 + 4, 196, STRING, s);
        if (!moved) way(over, x0 + v + 34, 196, 340, 196);
      } else {
        LONG.pencil(under, x0, 96, long);
        const s = glide('slide', { v }, stage.held).v;
        LONG.carrot(under, x0 + s, 196, CARROT);
        svg.set(ring, { cx: x0 + s + 92, cy: 196 });
        if (!yes) empty(under, x0 + 6, 174, 42, 44);
        if (!moved) way(over, x0 + v - 8, 196, x0 + 12, 196);
      }
      const end = x0 + (goal.kind === 'string' ? STRING + 4 : CARROT);
      if (yes && goal.kind !== 'roll') {
        // How much longer one is.
        const [a, b, y1, y2] = end > x0 + long ? [x0 + long, end, 112, 222] : [end, x0 + long, 214, 70];
        under.add('path', { d: `M${a} ${y1}V${y1 > 180 ? 72 : 222}`, style: `${line('pale', 3)};stroke-dasharray:3 8` });
        under.add('path', { d: `M${a} ${y2}H${b}M${a} ${y2 - 8}v16M${b} ${y2 - 8}v16`, style: line('good', 5) });
      }
      const [hx, hy] = hold();
      grip(hx, hy, !moved, !slide && (!yes || goal.kind === 'roll'));
    });
    stage.handle({
      at: hold,
      to(x, y) {
        moved = true;
        if (goal.kind === 'floor') { at = [limit(x, 40, 210), limit(y + 46, 70, FLOOR)]; if (at[0] < BOX[1] + 4) at[1] = Math.min(at[1], ON[1]); down = false; } else v = limit(x - (goal.kind === 'slide' ? LINE + 92 : goal.kind === 'string' ? LINE + 4 : left()), ...range());
      },
      axes: [{
        label: 'What is pulled', min: 0, max: 280, step: 2, get: () => (goal.kind === 'floor' ? (down ? 1 : 0) : v), say: (n) => String(Math.round(n)),
        set(n) {
          moved = true;
          if (goal.kind !== 'floor') { v = limit(n, ...range()); return; }
          const p = limit(n, 0, 1), over_ = Math.min(1, p * 1.6), low = Math.max(0, (p - 0.5) * 2);
          if (p < 1 && stage.held) at = [ON[0] + (DOWN[0] - ON[0]) * over_, ON[1] + (FLOOR - ON[1]) * low]; else { at = null; down = p >= 0.5; }
        },
      }],
    });
    return {
      begin(name) { goal = goals[name] ?? start; help = false; first(); glide('slide', { v }, true); glide('string', { v }, true); glide('cat', { x: ON[0], y: ON[1] }, true); stage.update(); },
      show() { first(); help = true; stage.update(); },
      checks: () => reached(),
      solve(g) { moved = true; at = null; if (g.kind === 'floor') down = true; else v = { slide: 0, string: STRING, roll: g.long }[g.kind]; },
    };
  },

  // ---- Blocks in a row ----
  // A goal is { thing, n: how many fit, size } or { push: true }: blocks with gaps, which are pushed together.
  blocks(stage, { goals = {}, start = { thing: 'caterpillar', n: 6, free: true } }, svg) {
    const LINE = 30, TOP = 124, HIGH = 46, HOME = [180, 292], GAPS = [0, 80, 160, 240];
    const under = svg.group(), ring = svg.add('circle', { r: 32, class: 'halo e' }), over = svg.group(), glide = glider(stage);
    let goal = start, have = 0, hand = null, push = GAPS[3], row = [...GAPS], help = false, moved = false, round_ = 0;
    const size = () => goal.size ?? 48, most = () => (goal.free ? Math.floor(324 / size()) : goal.n);
    const reached = () => !stage.held && (goal.push ? row[3] < 3 * 48 + 0.5 : have === goal.n);
    const may = () => !goal.push && have < most(), put = () => { if (may()) { have++; moved = true; } };
    /** Blocks that touch push each other: the last one is at [x]. */
    const pushTo = (x) => {
      push = limit(x, 3 * 48, GAPS[3]);
      row[3] = Math.min(row[3], push);
      for (let i = 2; i >= 0; i--) row[i] = Math.min(row[i], row[i + 1] - 48);
      moved = true;
    };
    const first = () => { have = 0; hand = null; row = [...GAPS]; push = GAPS[3]; moved = false; round_++; };
    stage.drawn(() => {
      if (!stage.held) { if (hand) { if (hand[1] < 232) put(); hand = null; } if (goal.push && row[3] < 3 * 48 + 8) pushTo(0); push = row[3]; }
      const u = size(), yes = reached() && !goal.free, long = goal.n * 48 * (u / 48);
      under.clear();
      over.clear();
      startLine(under, LINE, 48, 200);
      LONG[goal.thing](under, LINE, 92, long);
      under.add('path', { d: `M${LINE} ${TOP + HIGH + 4}H${LINE + 300}`, style: line('soft', 4) });
      if (yes || help) under.add('path', { d: `M${LINE + long} 62V${TOP + HIGH + 14}`, style: `${line(yes ? 'good' : 'accent', 4)};stroke-dasharray:3 8` });
      if (goal.push) {
        row.forEach((x, i) => block(under, LINE + x, TOP, 48, HIGH, i + 1));
        if (yes) for (const i of [4, 5]) { empty(under, LINE + i * 48 + 3, TOP + 2, 42, HIGH - 4, 'good'); }
        if (!moved) way(over, LINE + row[3] + 24, TOP + HIGH + 32, 170, TOP + HIGH + 32);
        svg.show(ring, !yes);
        svg.set(ring, { cx: LINE + row[3] + 24, cy: TOP + HIGH / 2 });
        ring.classList.toggle('here', !moved);
        if (yes) { under.add('rect', { x: 120, y: 226, width: 120, height: 76, rx: 18, style: `fill:${MIX('good', 26)};stroke:var(--good);stroke-width:2.5` }); number(under, 180, 264, goal.n, 54); }
        return;
      }
      if (!have && !goal.free || help) for (let i = have; i < (help ? goal.n : 1); i++) empty(under, LINE + i * u + 3, TOP + 2, u - 6, HIGH - 4);
      for (let i = 0; i < have; i++) { const at = glide(`${round_}-${i}`, { x: LINE + i * u, y: TOP }); block(under, at.x, at.y, u, HIGH, i + 1, u > 48); }
      if (yes) { under.add('rect', { x: 120, y: 226, width: 120, height: 76, rx: 18, style: `fill:${MIX('good', 26)};stroke:var(--good);stroke-width:2.5` }); number(under, 180, 264, have, 54); } else {
        under.add('rect', { x: 180 - u / 2 - 36, y: 240, width: u + 72, height: 84, rx: 20, style: flat('face') });
        if (may()) {
          for (const d of [[-12, 10], [12, 10]]) block(under, HOME[0] - u / 2 + d[0], HOME[1] - 23 + d[1], u, HIGH, null, u > 48);
          const [x, y] = hand ?? HOME;
          glide(`${round_}-${have}`, { x: x - u / 2, y: y - 23 }, true);
          block(under, x - u / 2, y - 23, u, HIGH, have + 1, u > 48);
          if (!moved) way(over, HOME[0] - u / 2 - 12, 254, LINE + u / 2 + 8, TOP + HIGH + 14, 18);
        }
      }
      svg.show(ring, may() && !hand && !yes);
      svg.set(ring, { cx: HOME[0], cy: HOME[1] });
      ring.classList.toggle('here', !moved);
    });
    stage.handle({
      at: () => (goal.push ? [LINE + push + 24, TOP + HIGH / 2] : hand ?? HOME),
      to(x, y) { if (goal.push) pushTo(x - LINE - 24); else if (may()) { hand = [limit(x, 30, 330), limit(y, 60, 306)]; moved = true; } },
      axes: [{
        label: 'Blocks', min: 0, max: 240, step: 1, get: () => (goal.push ? GAPS[3] - push : have), say: (n) => String(Math.round(n)),
        set(n) {
          if (goal.push) return pushTo(GAPS[3] - n);
          const full = Math.min(Math.floor(n + 1e-6), most()), part = n - full;
          have = full;
          moved = true;
          if (part > 1e-6 && may()) { const x = LINE + (full + 0.5) * size(), y = TOP + 23; hand = [HOME[0] + (x - HOME[0]) * part, HOME[1] + (y - HOME[1]) * part]; } else hand = null;
        },
      }],
    });
    // A tap on the box puts one in the row, too, and a tap on the last one takes it away.
    let from = null;
    const box = stage.parts.at(-1).box;
    box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', (e) => { if (!goal.push && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) { hand = null; put(); stage.update(); } from = null; });
    stage.tap((x, y) => { if (!goal.push && have && y > TOP - 6 && y < TOP + HIGH + 12 && (goal.free || !reached())) { have--; stage.update(); } });
    stage.update();
    return {
      begin(name) { goal = goals[name] ?? start; if (name === 'right') goal = { ...goal, free: true }; help = false; first(); stage.update(); },
      show() { first(); help = true; stage.update(); },
      checks: () => reached(),
      solve(g) { moved = true; if (g.push) pushTo(0); else { have = g.n; hand = null; } },
      film: async (film, g) => { if (g.push) await film.set(0, 96); else for (let i = 1; i <= g.n; i++) await film.set(0, i); },
    };
  },

  // ---- A balance ----
  // A goal is { on: what lies on the left or the right from the start, put: what is put on the other side } or { on, blocks: how many make it even }.
  balance(stage, { goals = {}, start = { things: ['apple', 'feather', 'stone', 'balloon'] } }, svg) {
    const X = 180, Y = 42, HOMES = { 1: [180], 4: [48, 136, 224, 312] }, LOWER = 336, SIDE = (x) => (x < X ? 0 : 1);
    const handles = [], under = svg.group(), rings = [0, 1, 2, 3].map(() => svg.add('circle', { r: 32, class: 'halo e' })), glide = glider(stage);
    let goal = start, items = [], have = 0, hand = null, a = 0, speed = 0, moved = false, help = false, round_ = 0;
    /** What can be pulled: [{ name, side: -1 in the box, 0 on the left, 1 on the right, at: where the finger has it }]. */
    const load = () => {
      items = (goal.things ?? (goal.put ? [goal.put] : [])).map((name) => ({ name, side: -1, at: null }));
      have = 0; hand = null; moved = false; round_++;
      a = tilt(...mass()); speed = 0;
    };
    /** The fixed thing lies on [0] the left or [1] the right. */
    const fixed = () => (goal.on ? [goal.on[0] ? 0 : 1, goal.on[0] ?? goal.on[1]] : [-1, null]);
    const free = () => 1 - fixed()[0];
    const mass = () => {
      const m = [0, 0], [side, name] = fixed();
      if (name) m[side] += THINGS[name].mass;
      for (const i of items) if (i.side >= 0) m[i.side] += THINGS[i.name].mass;
      if (goal.blocks) m[free()] += have * THINGS.block.mass;
      return m;
    };
    const reached = () => !stage.held && (goal.blocks ? have === goal.blocks : !!goal.put && items[0].side >= 0);
    const motion = stage.motion((s) => {
      // Small steps, as a balance swings. At its stop it is held up.
      for (let i = 0; i < 4; i++) {
        const m = mass();
        speed += (SWING ** 2 * turning(...m, a) / (BEAM_PULL + LOW * (m[0] + m[1])) - 2 * CALM * SWING * speed) * s / 4;
        a += speed * s / 4;
        if (Math.abs(a) > STOP) { a = Math.sign(a) * STOP; speed *= -0.25; }
      }
      if (Math.abs(speed) < 0.004 && Math.abs(a - tilt(...mass())) < 0.002) { a = tilt(...mass()); speed = 0; motion.rest(); }
      stage.update();
    }, { go: false, held: false });
    const most = () => (goal.free ? 6 : goal.blocks);
    const put = () => { if (have < most()) { have++; moved = true; } };
    /** Where blocks lie on a pan: three, then two, then one. */
    const pile = (i) => [[-27, 0], [0, 0], [27, 0], [-13.5, 26], [13.5, 26], [0, 52]][i];
    const pans = () => [-1, 1].map((d) => [X + d * BEAM * Math.cos(a), Y + d * BEAM * Math.sin(a) + 104]);
    const home = (i) => [(HOMES[items.length] ?? [180])[i], LOWER - 10];
    /** Where a thing stands: in its place below, or on a pan beside what is there already. */
    const place = (i) => {
      if (items[i].side < 0) return home(i);
      const same = items.filter((o) => o.side === items[i].side), [x, y] = pans()[items[i].side];
      return [x + (same.length > 1 ? (same.indexOf(items[i]) ? 22 : -22) : 0), y];
    };
    const drop = (i) => {
      const [x, y] = items[i].at;
      items[i].at = null;
      const side = y > 244 ? -1 : goal.put ? free() : SIDE(x);
      if (side < 0 || items.filter((o, k) => k !== i && o.side === side).length < 2) items[i].side = side;
      moved = true;
    };
    stage.drawn(() => {
      if (!stage.held) { items.forEach((o, i) => { if (o.at) drop(i); }); if (hand) { if (hand[1] < 244) put(); hand = null; } }
      const rest = tilt(...mass());
      if (stage.calm) a = rest; else if (!motion.on && Math.abs(a - rest) > 0.002) motion.go();
      const yes = reached() && !goal.free;
      under.clear();
      const [side, name] = fixed(), at = balance(under, X, Y, a);
      if (!yes || goal.things) under.add('rect', { x: goal.things ? 4 : 112, y: 246, width: goal.things ? 352 : 136, height: 96, rx: 20, style: flat('face') });
      if (name) thing(under, name, ...at[side]);
      if (goal.blocks) {
        const [px, py] = at[free()];
        if (help && !yes) for (let i = have; i < goal.blocks; i++) { const [dx, dy] = pile(i); empty(under, px + dx - 12, py - dy - 25, 24, 24); }
        for (let i = 0; i < have; i++) { const [dx, dy] = pile(i), now = glide(`${round_}-${i}`, { x: dx, y: -dy }); thing(under, 'block', px + now.x, py + now.y); }
        if (!yes && have < most()) {
          for (const [dx, dy] of [[-28, 0], [0, 0], [28, 0], [-14, -26]]) thing(under, 'block', 180 + dx, LOWER - 12 + dy);
          const [x, y] = hand ?? [194, LOWER - 25];
          glide(`${round_}-${have}`, { x: x - px, y: y + 13 - py }, true);
          thing(under, 'block', x, y + 13);
          if (!moved) way(under, free() ? 232 : 128, 262, px, py + 30, free() ? 20 : -20);
        } else if (yes) {
          under.add('rect', { x: 112, y: 254, width: 136, height: 80, rx: 18, style: `fill:${MIX('good', 26)};stroke:var(--good);stroke-width:2.5` });
          number(under, 154, 294, have, 54);
          thing(under, 'block', 206, 312, 1.4);
        }
      }
      items.forEach((o, i) => {
        const [x, y] = o.at ?? place(i), on = o.side >= 0 && !o.at, [px, py] = on ? at[o.side] : [0, 0], key = `${round_}-${o.name}`;
        // On a pan it goes up and down with that.
        if (o.was !== undefined && on !== o.was) glide(key, { x: o.seen[0] - px, y: o.seen[1] - py }, true);
        const now = glide(key, { x: x - px, y: y - py }, !!o.at);
        o.was = on;
        o.seen = [now.x + px, now.y + py];
        thing(under, o.name, ...o.seen);
        if (!moved && goal.put) { const [tx, ty] = at[free()]; way(under, x + (tx > x ? 42 : -42), y - 52, tx, ty + 30, tx > x ? 16 : -16); }
      });
      rings.forEach((r, i) => {
        const [x, y] = goal.blocks ? (i ? [0, 0] : [180, LOWER - 34]) : items[i] ? [place(i)[0], place(i)[1] - THINGS[items[i].name].h / 2] : [0, 0], on = goal.blocks ? !i && !yes && !hand : !!items[i] && items[i].side < 0 && !items[i].at;
        svg.show(r, on);
        svg.set(r, { cx: x, cy: y, r: goal.blocks || !items[i] ? 34 : Math.max(THINGS[items[i].name].w, THINGS[items[i].name].h) / 2 + 5 });
        r.classList.toggle('here', !moved);
      });
      handles.forEach((h, i) => h.show(goal.blocks ? i === 0 && !yes : !!items[i] && !(yes && goal.put)));
    });
    load();
    for (let i = 0; i < Math.max(1, ...[start, ...Object.values(goals)].map((g) => g.things?.length ?? 1)); i++) {
      const middle = () => { const o = items[i]; if (!o) return [180, 300]; const [x, y] = o.at ?? place(i); return [x, y - THINGS[o.name].h / 2]; };
      handles.push(stage.handle({
        at: () => (goal.blocks ? hand ?? [180, LOWER - 34] : middle()),
        to(x, y) { moved = true; if (goal.blocks) { if (have < most()) hand = [limit(x, 20, 340), limit(y, 40, 320)]; } else if (items[i]) { items[i].side = -1; items[i].at = [limit(x, 30, 330), limit(y + THINGS[items[i].name].h / 2, 60, LOWER)]; } },
        axes: [{
          label: `What is put on the balance${i ? ` ${i + 1}` : ''}`, min: 0, max: goal.blocks ? 6 : 2, step: 1, get: () => (goal.blocks ? have : items[i] ? items[i].side + 1 : 0),
          set(v) {
            const full = Math.floor(v + 1e-6), part = v - full, mix = (p, q) => [0, 1].map((k) => p[k] + (q[k] - p[k]) * part);
            moved = true;
            if (goal.blocks) { have = Math.min(full, most()); const [x, y] = pans()[free()]; hand = part > 1e-6 && have < most() ? mix([180, LOWER - 34], [x, y - 20]) : null; return; }
            const o = items[i];
            if (!o) return;
            if (part > 1e-6 && stage.held) { o.side = -1; o.at = mix(full ? pans()[0] : home(i), goal.put ? pans()[free()] : pans()[full]); } else { o.at = null; o.side = v < 0.5 ? -1 : goal.put ? free() : Math.round(v) - 1; }
          },
        }],
      }));
    }
    let from = null;
    const box = stage.parts.at(-handles.length).box;
    box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', (e) => { if (goal.blocks && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) { hand = null; put(); stage.update(); } from = null; });
    // A tap on the blocks takes one off again.
    stage.tap((x, y) => { if (goal.blocks && have && (goal.free || !reached()) && y < 220 && SIDE(x) === free()) { have--; stage.update(); } });
    stage.update();
    return {
      begin(name) { goal = goals[name] ?? start; if (name === 'right') goal = { ...goal, free: true }; help = false; load(); stage.update(); },
      show() { have = 0; hand = null; moved = false; help = true; round_++; stage.update(); },
      checks: () => reached(),
      solve(g) { moved = true; if (g.blocks) { have = g.blocks; hand = null; } else { items[0].at = null; items[0].side = free(); } },
      film: async (film, g) => { if (g.blocks) for (let i = 1; i <= g.blocks; i++) await film.set(0, i); else { await film.set(0, free() + 1); } await film.wait(1.2); },
    };
  },

  // ---- Water goes from one cup into another ----
  // A goal is { from: 'wide' or 'tall', water: how high it stands there, to: how high it has to stand in the other one, or 'all' or 'full' }.
  pour(stage, { goals = {}, start = { from: 'wide', water: 46 } }, svg) {
    const EDGE = [186, 94], FLOOR = 318, MID = 240, RIM = 4, LAST = 1.553;
    const under = svg.group(), grip = gripper(svg), over = svg.group(), glide = glider(stage);
    let goal = start, a = 0, water = {}, flow = 0, moved = false, help = false, been = 0, line_ = 0;
    const from = () => CUPS[goal.from], other = () => (goal.from === 'wide' ? 'tall' : 'wide'), into = () => CUPS[other()];
    /** As much water, in a cup that is [r] wide. */
    const same = (v, one, two) => v * one.r ** 2 / two.r ** 2;
    const load = () => { water = { [goal.from]: goal.water, [other()]: 0 }; a = 0; flow = 0; moved = false; been++; line_ = goal.to > 0 ? needs(goal) * TAU / 360 : 0; };
    load();
    const close = (v, to) => Math.abs(v - to) < 1.2;
    const reached = () => !stage.held && !!goal.to && (goal.to === 'all' ? water[goal.from] < 0.4 : goal.to === 'full' ? close(water[other()], into().h - RIM) : Math.abs(water[other()] - goal.to) < 7);
    const motion = stage.motion((s) => { flow *= Math.exp(-s * 7); if (flow < 0.05) { flow = 0; motion.rest(); } stage.draw(); }, { go: false, held: false });
    /** Tilts the cup: what it can't hold any more runs into the other one. When that is full, it can't be tilted further. */
    const turn = (to) => {
      moved = true;
      let next = limit(to, 0, LAST);
      // At the line that is wanted the cup waits for a moment, as poured water can't be taken back: a finger isn't as exact as that.
      if (goal.to > 0 && a <= line_ + 1e-6) next = next < line_ ? next : Math.max(line_, next - 0.16);
      const room = same(into().h - RIM - water[other()], into(), from()), least = Math.max(0, water[goal.from] - room);
      if (next > 1.545 && least === 0) { pass(water[goal.from]); a = next; return; }
      if (holds(from(), next) < least - 1e-6) { let [low, high] = [0, next]; for (let i = 0; i < 24; i++) { const mid = (low + high) / 2; if (holds(from(), mid) < least) high = mid; else low = mid; } next = low; }
      a = next;
      pass(Math.max(0, water[goal.from] - holds(from(), a)));
      if (least > 0 && water[goal.from] - least < 0.3) pass(water[goal.from] - least);
    };
    const pass = (much) => {
      if (much <= 0) return;
      water[goal.from] -= much;
      water[other()] += same(much, from(), into());
      flow = Math.min(9, Math.max(flow, 3 + much * 1.6));
      if (!stage.calm) motion.go();
    };
    /** The place that a finger holds: on the left side of the cup. */
    const spot_ = () => [-2 * from().r - 4, from().h * 0.55], zero = () => Math.atan2(spot_()[1], spot_()[0]), far = () => Math.hypot(...spot_());
    const hold = (b = a) => [EDGE[0] + far() * Math.cos(zero() + b), EDGE[1] + far() * Math.sin(zero() + b)];
    stage.drawn(() => {
      if (!stage.held) {
        // To play with: when all is poured, the cups change places, and it can be poured back.
        if (!goal.to && a && (water[goal.from] < 0.4 || close(water[other()], into().h - RIM))) goal = { from: other() };
        a = flow = 0;
      }
      const yes = reached(), now = glide(`turn-${been}-${goal.from}`, { a: a * 100 }, stage.held).a / 100, c = { [goal.from]: [...EDGE], [other()]: [MID + into().r, FLOOR - into().h] };
      under.clear();
      over.clear();
      under.add('rect', { x: 12, y: FLOOR, width: 336, height: 9, rx: 4, style: flat('wood') });
      const at = Object.fromEntries(Object.entries(c).map(([name, [x, y]]) => [name, glide(name, { x, y })])), table = glide('table', { y: EDGE[1] + from().h }).y;
      under.add('rect', { x: 84, y: table, width: 108, height: FLOOR - table, rx: 5, style: flat('rim') });
      under.add('path', { d: `M84 ${table + 16}H192`, style: line('wood', 3) });
      // The water that runs, from the edge down to the water in the other cup.
      const top = FLOOR - Math.max(water[other()], 3), x2 = MID - into().r * 0.35;
      if (flow > 0 && (stage.held || !stage.calm)) under.add('path', { d: `M${EDGE[0] - 1} ${EDGE[1] - 1}Q${x2 - 3} ${EDGE[1] + 2} ${x2} ${Math.min(EDGE[1] + 70, top)}V${top}`, style: `stroke:${MIX('info', 72)};stroke-width:${round(limit(flow, 2, 9), 1)}` });
      const mark = (name) => (goal.to > 0 && name === other() ? goal.to : name === goal.from && goal.to === 'all' ? goal.water : 0);
      cup(under, CUPS[other()], at[other()].x, at[other()].y, glide(`turn-${been}-${other()}`, { a: 0 }).a / 100, water[other()], mark(other()), yes ? 'good' : 'accent');
      cup(under, from(), at[goal.from].x, at[goal.from].y, now, water[goal.from], mark(goal.from), 'pale');
      if (yes && goal.more) under.add('rect', { x: EDGE[0] - 2 * CUPS[goal.more].r - 10, y: EDGE[1] - 10, width: 2 * CUPS[goal.more].r + 20, height: CUPS[goal.more].h + 18, rx: 16, style: `fill:none;stroke:var(--good);stroke-width:4` });
      if (!moved) { const p = (b) => hold(b); const [x1, y1] = p(0.34), [xe, ye] = p(1.25), bend = far() * 0.13; way(over, x1, y1, xe, ye, -bend * 1.1); }
      const [hx, hy] = hold(now);
      grip(hx, hy, !moved, stage.held || (!yes && water[goal.from] > 0.3));
    });
    stage.handle({
      at: () => hold(), to(x, y) { let b = Math.atan2(y - EDGE[1], x - EDGE[0]) - zero(); while (b < -Math.PI) b += TAU; while (b > Math.PI) b -= TAU; turn(b); },
      axes: [{ label: 'The cup', min: 0, max: 89, step: 1, get: () => a * 360 / TAU, set: (v) => { turn(v * TAU / 360); }, say: (v) => `${Math.round(v)} degrees` }],
    });
    /** How far the cup has to be tilted until the other one is [to] high. */
    const needs = (g) => { if (g.to === 'all' || g.to === 'full') return 89; const rest = g.water - same(g.to, into(), from()); let [low, high] = [0, LAST]; for (let i = 0; i < 30; i++) { const mid = (low + high) / 2; if (holds(from(), mid) > rest) low = mid; else high = mid; } return high * 360 / TAU; };
    return {
      begin(name) { goal = goals[name] ?? start; help = false; load(); stage.update(); },
      show() { load(); help = true; stage.update(); },
      checks: () => reached(),
      solve(g) { turn(needs(g) * TAU / 360); a = 0; flow = 0; },
      film: async (film, g) => { await film.wait(0.6); await film.set(0, needs(g)); await film.wait(0.8); },
    };
  },
};

visual('first-measure', (stage, o) => {
  const svg = stage.svg(360, { longer: 290, blocks: 334, balance: 346, pour: 334 }[o.do], { longer: 'Two things, and a line where both start', blocks: 'A thing, and blocks to put under it', balance: 'A balance with two pans', pour: 'Two cups, one with water' }[o.do]);
  const drawn = DO[o.do](stage, o, svg), goals = o.goals ?? {}, each = (make) => Object.fromEntries(Object.entries(goals).map(([name, g]) => [name, make(g)]));
  return {
    begin: drawn.begin, show: drawn.show, checks: each(() => () => drawn.checks()), solve: each((g) => () => { drawn.solve(g); stage.update(); }),
    ...(drawn.film ? { film: each((g) => (film) => drawn.film(film, g)) } : {}),
  };
});

// { show: 'long', name, l }: a long thing · { show: 'pair', a, la, b, lb }: two at the same line · { show: 'string', l, span } ·
// { show: 'measured', name, n, of }: a thing and n blocks under it, in a picture with room for `of` · { show: 'number', n } · { show: 'thing', name } ·
// { show: 'balance', left, right, turn }: turn -1, 0 or 1 in place of what is true · { show: 'cup', cup, water } · { show: 'cups', water }: before and after
visual('first-measure-picture', (stage, o) => {
  const svg = stage.svg(...{ long: [180, 80], pair: [270, 130], string: [180, 80], measured: [(o.of ?? 6) * 40 + 20, 100], number: [160, 90], thing: [110, 100], balance: [200, 150], cup: [130, 168], cups: [270, 172] }[o.show]);
  if (o.show === 'long') LONG[o.name](svg, 90 - o.l / 2, 42, o.l);
  else if (o.show === 'pair') { startLine(svg, 20, 12, 118); LONG[o.a](svg, 20, 38, o.la); LONG[o.b](svg, 20, 92, o.lb); } else if (o.show === 'string') stringPath(svg, 90 - o.span / 2, 40, o.l, o.span);
  else if (o.show === 'measured') {
    const x = ((o.of ?? 6) - o.n) * 20 + 10;
    LONG[o.name](svg, x, 34, o.n * 40);
    for (let i = 0; i < o.n; i++) block(svg, x + i * 40, 58, 40, 36);
  } else if (o.show === 'number') number(svg, 80, 45, o.n, 68);
  else if (o.show === 'thing') thing(svg, o.name, 55, 50 + THINGS[o.name].h * 0.65, 1.3);
  else if (o.show === 'balance') {
    const at = balance(svg, 100, 30, o.turn === undefined ? tilt(THINGS[o.left].mass, THINGS[o.right].mass) : o.turn * STOP, 0.62);
    thing(svg, o.left, ...at[0], 0.85);
    thing(svg, o.right, ...at[1], 0.85);
  } else if (o.show === 'cup') { const c = CUPS[o.cup]; cup(svg, c, 65 + c.r, 160 - c.h, 0, o.water); } else if (o.show === 'cups') {
    const { wide, tall } = CUPS;
    cup(svg, wide, 104, 160 - wide.h, 0, o.water);
    svg.add('path', { d: 'M130 118H160M150 107L162 118L150 129', style: line('pale', 5) });
    cup(svg, tall, 236, 160 - tall.h, 0, o.water * wide.r ** 2 / tall.r ** 2);
  }
});
