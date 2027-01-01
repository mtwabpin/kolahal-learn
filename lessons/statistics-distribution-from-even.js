// One heap from another: balls start evenly spread along the left side, fly to the curve and fall. A finger bends the curve at two points, and the same
// balls make another heap: high under the steep parts, nothing under the flat ones. The curve is the share that lands at or below each place.
visual('statistics-distribution-from-even', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const BALLS = 500, BINS = 40, TOP = 12, BASE = 166, FLOOR = 300, LEFT = 44, RIGHT = 350, WAYS = 15, APART = 1.5; // APART: so that a thumb can hold either point
  let pins = [[3.3, 0.33], [6.7, 0.67]], seed = 2, starts;
  function fresh() { const random = draws(seed); starts = Array.from({ length: BALLS }, () => random()); }
  fresh();
  /**
   * The curve through the two points and the two ends. It never falls, and is level between points of the same height
   * (a cubic for each piece, with the slopes of F. N. Fritsch and J. Butland).
   */
  function pieces() {
    const p = [[0, 0], ...pins, [10, 1]], h = [0, 1, 2].map((i) => p[i + 1][0] - p[i][0]), d = h.map((w, i) => (p[i + 1][1] - p[i][1]) / w);
    const inner = [1, 2].map((i) => (d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])));
    const end = (a, m) => limit(1.5 * a - 0.5 * m, 0, 3 * a), slopes = [end(d[0], inner[0]), ...inner, end(d[2], inner[1])];
    return h.map((w, i) => ({ x: p[i][0], y: p[i][1], w, rise: p[i + 1][1] - p[i][1], a: slopes[i], b: slopes[i + 1] }));
  }
  let curve = pieces();
  const at = ({ y, w, rise, a, b }, s) => y + rise * (3 - 2 * s) * s * s + w * s * (1 - s) * (a * (1 - s) - b * s);
  const share = (x) => { const q = curve.find((c) => x <= c.x + c.w) ?? curve[2]; return at(q, (x - q.x) / q.w); };
  /** Where the curve has the height u: the way back. */
  function lands(u) { let lo = 0, hi = 10; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (share(m) < u) lo = m; else hi = m; } return (lo + hi) / 2; }

  const X = (v) => LEFT + v / 10 * (RIGHT - LEFT), Y = (v) => BASE - v * (BASE - TOP);
  const svg = stage.svg(360, 322, 'Balls fly from the left side to a rising curve and fall down into a heap');
  for (const v of [0, 0.5, 1]) { svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: LEFT - 12, y: Y(v) + (v === 1 ? 7 : 4), class: 'end' }, `${say(v * 100)}%`); }
  const ways = svg.add('path', { class: 'b', style: 'stroke-opacity:.55;stroke-width:1.2' }), balls = svg.add('path', { class: 'b', style: 'stroke-width:7' });
  const heap = svg.add('path', { class: 'a area', style: 'stroke-width:1;fill-opacity:.45' });
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (let v = 0; v <= 10; v += 2) svg.add('text', { x: X(v), y: FLOOR + 18, class: 'middle' }, v);
  const line = svg.add('path', { class: 'e heavy' }), grips = pins.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);

  function draw() {
    curve = pieces();
    svg.set(line, { d: Array.from({ length: 101 }, (_, k) => `${k ? 'L' : 'M'}${round(X(k / 10), 1)} ${round(Y(share(k / 10)), 1)}`).join('') });
    // A few balls are shown with their way, evenly spread. The heap is made by all 500, which start anywhere.
    const few = Array.from({ length: WAYS }, (_, i) => (i + 0.5) / WAYS).map((u) => [u, lands(u)]);
    svg.set(ways, { d: few.map(([u, x]) => `M${LEFT} ${round(Y(u), 1)}H${round(X(x), 1)}V${BASE + 8}`).join('') });
    svg.set(balls, { d: few.map(([u]) => `M${LEFT - 4} ${round(Y(u), 1)}h0`).join('') });
    const count = Array(BINS).fill(0);
    for (const u of starts) count[Math.min(BINS - 1, Math.floor(lands(u) / 10 * BINS))]++;
    const scale = Math.min(2.6, (FLOOR - BASE - 12) / Math.max(...count)), wide = (RIGHT - LEFT) / BINS;
    svg.set(heap, { d: count.map((c, i) => (c ? `M${round(LEFT + i * wide, 1)} ${FLOOR}v${round(-c * scale, 1)}h${round(wide, 1)}v${round(c * scale, 1)}Z` : '')).join('') });
    pins.forEach(([x, y], i) => { for (const e of grips[i]) svg.set(e, { cx: X(x), cy: Y(y) }); });
  }
  stage.drawn(draw);
  const percent = (a, b) => say((share(b) - share(a)) * 100, 0);
  stage.numbers(() => `Below 4: [a:${percent(0, 4)}%] | 4 to 6: [a:${percent(4, 6)}%] | above 6: [a:${percent(6, 10)}%] | half are below [e:${say(lands(0.5), 1)}]`);
  /** Each point stays on its side of the other, and not lower or higher, as a share can't fall. */
  function set(i, x, y) {
    const o = pins[1 - i];
    pins[i] = i ? [limit(snap(x, 0.1), o[0] + APART, 9.5), limit(snap(y, 0.01), o[1], 1)] : [limit(snap(x, 0.1), 0.5, o[0] - APART), limit(snap(y, 0.01), 0, o[1])];
  }
  pins.forEach((_, i) => stage.handle({
    at: () => [X(pins[i][0]), Y(pins[i][1])], to: (x, y) => set(i, (x - LEFT) / (RIGHT - LEFT) * 10, (BASE - y) / (BASE - TOP)),
    axes: [
      { label: `Point ${i + 1}, sideways`, min: 0, max: 10, step: 0.1, get: () => pins[i][0], set: (v) => set(i, v, pins[i][1]) },
      { label: `Point ${i + 1}, up`, min: 0, max: 1, step: 0.01, get: () => pins[i][1], set: (v) => set(i, pins[i][0], v), say: (v) => `${say(v * 100)}%` },
    ],
  }));
  stage.buttons([['500 other balls', () => { seed++; fresh(); }], ['Straight again', () => { pins = [[3.3, 0.33], [6.7, 0.67]]; }]]);
  const part = (a, b) => { curve = pieces(); return share(b) - share(a); };
  const put = (p, q) => () => { pins = [p, q]; stage.update(); };
  return {
    checks: { middle: () => part(4, 6) >= 0.6, gap: () => part(4, 6) <= 0.03 && part(0, 4) >= 0.3 && part(6, 10) >= 0.3, tail: () => part(0, 2) >= 0.5 && part(6, 10) >= 0.1 && part(6, 10) <= 0.25 },
    solve: { middle: put([3.9, 0.12], [6.1, 0.88]), gap: put([3.6, 0.5], [6.4, 0.5]), tail: put([1.8, 0.52], [6, 0.88]) },
  };
});
