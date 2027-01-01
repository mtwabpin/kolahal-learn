// Any shape becomes a bell: the shape of the single values is painted with a finger. Below it, worked out exactly and magnified, how the
// averages of 1, 2, 5 or 30 such values are spread, with the bell curve that has the same middle and the same width.
visual('statistics-averages-shape', (stage) => {
  const W = 360, H = 318, N = 12, LEFT = 18, WIDE = 27, TOP = 24, FLOOR = 126, LOW = 286, HIGH = 176, SIZES = [1, 2, 5, 30];
  let shape = [30, 70, 100, 92, 74, 56, 42, 30, 21, 14, 9, 5], size = 0, at = 0;
  const sum = (list, f = (v) => v) => list.reduce((s, v, i) => s + f(v, i), 0);
  const chances = () => { const all = sum(shape); return shape.map((v) => v / all); };
  /** The chances of each total of n values: the list is multiplied by itself, n times. */
  function total(p, n) {
    let out = [1];
    for (let k = 0; k < n; k++) { const next = Array(out.length + N - 1).fill(0); out.forEach((a, i) => { if (a) p.forEach((b, j) => { next[i + j] += a * b; }); }); out = next; }
    return out;
  }
  /** The share of a bell curve left of z (Abramowitz and Stegun 7.1.26, good to 7 places). */
  const below = (z) => { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; };
  const common = (a, b) => (b ? common(b, a % b) : a);
  function work() {
    const n = SIZES[size], p = chances(), m = sum(p, (v, i) => v * i), sd = Math.sqrt(sum(p, (v, i) => v * (i - m) ** 2)), list = total(p, n), se = sd / Math.sqrt(n);
    const first = shape.findIndex((v) => v > 0), step = shape.reduce((g, v, i) => (v ? common(g, i - first) : g), 0) || 1; // the distance from one possible total to the next
    let under = 0, off = 0;
    list.forEach((v, k) => { under += v; if (v && se) off = Math.max(off, Math.abs(under - below(((k + step / 2) / n - m) / se))); });
    return { n, m, sd, se, list, step, off, skew: sd ? sum(p, (v, i) => v * (i - m) ** 3) / sd ** 3 : 0 };
  }
  const humps = () => { const p = chances(), part = (a, b) => sum(p.slice(a, b)); return part(0, 4) >= 0.25 && part(8, 12) >= 0.25 && part(4, 8) < 0.1; };

  const svg = stage.svg(W, H, 'A shape of twelve bars to paint, and below it the shape of the averages with a bell curve over it');
  const X = (v) => LEFT + (v + 0.5) * WIDE, E0 = -0.5, E1 = N - 0.5;
  svg.add('text', { x: LEFT, y: 14, class: 'a strong' }, 'single values');
  svg.add('rect', { x: LEFT, y: TOP, width: N * WIDE, height: FLOOR - TOP, rx: 4, class: 'f area plain', style: 'fill-opacity:.1' });
  const bars = shape.map((_, i) => svg.add('rect', { x: X(i) - WIDE / 2 + 1, width: WIDE - 2, class: 'a solid plain', style: 'fill-opacity:.75' })), frame = svg.add('rect', { width: WIDE, y: TOP, height: FLOOR - TOP, rx: 4, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('line', { x1: LEFT, x2: LEFT + N * WIDE, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const lens = svg.add('path', { class: 'e area plain', style: 'fill-opacity:.14' });
  const heap = svg.add('path', { class: 'e area', style: 'stroke-width:1.2' }), bell = svg.add('path', { class: 'b bold', style: 'stroke-dasharray:5 5' });
  svg.add('line', { x1: LEFT, x2: LEFT + N * WIDE, y1: LOW, y2: LOW, class: 'axis' });
  const ticks = svg.group(), name = svg.add('text', { x: LEFT, y: 166, class: 'e strong' });

  // The pad takes the finger, which sets every bar it goes over. With a keyboard, left and right choose a bar, up and down change it.
  const pad = make('div');
  pad.tabIndex = 0;
  pad.setAttribute('role', 'group');
  pad.style.cssText = `position:absolute;touch-action:none;cursor:pointer;border-radius:4px;left:${LEFT / W * 100}%;top:${TOP / H * 100}%;width:${N * WIDE / W * 100}%;height:${(FLOOR - TOP) / H * 100}%`;
  stage.box.append(pad);
  let finger = null, last = null;
  const put = (i, v) => { shape[i] = limit(Math.round(v), 0, 100); if (!sum(shape)) shape[i] = 1; at = i; };
  /** From one place to the next, so that a quick finger leaves no gaps. */
  function stroke(x, y) {
    const to = [limit((x - LEFT) / WIDE - 0.5, 0, N - 1), (FLOOR - y) / (FLOOR - TOP) * 100], from = last ?? to, n = Math.max(1, Math.ceil(Math.abs(to[0] - from[0]) * 2));
    for (let k = 0; k <= n; k++) put(Math.round(from[0] + (to[0] - from[0]) * k / n), from[1] + (to[1] - from[1]) * k / n);
    last = to;
    stage.update();
  }
  pad.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    stage.held = true;
    last = null;
    stroke(...stage.place(e));
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(...stage.place(e)); });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = last = null; stage.held = false; stage.update(); } });
  pad.addEventListener('keydown', (e) => {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], up = { ArrowUp: 5, ArrowDown: -5 }[e.key];
    if (side) at = limit(at + side, 0, N - 1); else if (up) put(at, shape[at] + up); else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) pad.addEventListener(e, () => draw());

  function draw() {
    // With one bar alone there is no spread, and nothing to magnify.
    const w = work(), from = w.se ? Math.max(E0, w.m - 4 * w.se) : E0, to = w.se ? Math.min(E1, w.m + 4 * w.se) : E1, Z = (v) => LEFT + (v - from) / (to - from) * N * WIDE;
    pad.setAttribute('aria-label', `The shape, bar ${at + 1} of ${N}: ${shape[at]} of 100. Left and right choose a bar, up and down change it`);
    shape.forEach((v, i) => { const h = v / 100 * (FLOOR - TOP); svg.set(bars[i], { y: FLOOR - h, height: h }); });
    svg.set(frame, { x: X(at) - WIDE / 2 });
    svg.show(frame, pad.matches(':focus-visible'));
    svg.set(lens, { d: `M${X(from)} ${FLOOR}H${X(to)}L${LEFT + N * WIDE} ${LOW}H${LEFT}Z` });
    // Both shapes have an area of 1: the height is a chance for each unit of the axis, times the standard error.
    const half = w.step / 2 / w.n, tall = w.list.map((v) => (w.se ? v * w.n / w.step * w.se : v)), most = Math.max(0.42, ...tall), Y = (v) => LOW - v / most * (LOW - HIGH);
    let d = '', end = null;
    tall.forEach((v, k) => {
      const a = Math.max(k / w.n - half, from), b = Math.min(k / w.n + half, to);
      if (!w.list[k] || b <= a) return;
      // A gap in the shape goes down to the axis.
      if (end === null) d = `M${round(Z(a), 1)} ${LOW}`; else if (a - end > 1e-6) d += `V${LOW}H${round(Z(a), 1)}`;
      d += `V${round(Y(v), 1)}H${round(Z(b), 1)}`;
      end = b;
    });
    svg.set(heap, { d: d ? `${d}V${LOW}` : '' });
    svg.set(bell, { d: w.se ? Array.from({ length: 61 }, (_, k) => { const v = from + (to - from) * k / 60; return `${k ? 'L' : 'M'}${round(Z(v), 1)} ${round(Y(0.39894 * Math.exp(-(((v - w.m) / w.se) ** 2) / 2)), 1)}`; }).join('') : '' });
    ticks.clear();
    const gap = [0.2, 0.5, 1, 2].find((s) => (to - from) / s <= 7) ?? 2;
    for (let v = Math.ceil(from / gap) * gap; v <= to; v += gap) if (Z(v) > LEFT + 6 && Z(v) < W - LEFT - 6) ticks.add('text', { x: Z(v), y: LOW + 18, class: 'middle' }, say(v + 1, 1));
    svg.set(name, {}, `averages of ${w.n}`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const w = work(); return `Average [e:${is(w.m + 1, 1)}] | ${w.se ? `off the [b:bell] by ${say(w.off * 100, 1)}%` : 'all values are alike'}`; });
  stage.choice({ label: 'How many values go into each average', options: ['1 value', '2', '5', '30'], get: () => size, set: (v) => { size = v; } });
  const two = [60, 100, 80, 30, 0, 0, 0, 0, 20, 70, 90, 40], far = [100, 60, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6];
  const paint = (film, list) => film.move([X(0), FLOOR - list[0]], [X(N - 1), FLOOR], 1.8, (x) => { const i = limit(Math.round((x - LEFT) / WIDE - 0.5), 0, N - 1); for (let k = 0; k <= i; k++) shape[k] = list[k]; });
  return {
    checks: { humps: () => !stage.held && humps(), two: () => humps() && size === 1, thirty: () => humps() && size === 3, hard: () => { const w = work(); return !stage.held && size === 3 && w.off >= 0.03 && Math.abs(w.skew) >= 1.5; } },
    solve: { humps: () => { shape = [...two]; stage.update(); }, two: () => { size = 1; stage.update(); }, thirty: () => { size = 3; stage.update(); }, hard: () => { size = 3; shape = [...far]; stage.update(); } },
    film: { humps: (film) => paint(film, two), hard: async (film) => { await film.press('30', 0.9); await paint(film, far); } },
  };
});
