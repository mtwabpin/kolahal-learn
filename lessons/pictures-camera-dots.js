// The chip of a camera: each dot sits under a red, green or blue filter and counts that light only. A finger moves a ring over the dots and sees where a dot gets its
// other two colors: from the mean of its neighbors, as the simplest programs do it (bilinear).
visual('pictures-camera-dots', (stage) => {
  const COLS = 11, ROWS = 9, U = 15.4, W = 360, H = 318, TOP = 22, LX = 2, RX = W - 2 - COLS * U, NAME = ['red', 'green', 'blue'], CLASS = ['c', 'd', 'a'];
  let scene = 0, x = 7, y = 3;
  const inside = (u, v, cx, cy, rx, ry, a = 0) => { const p = u - cx, q = v - cy, c = Math.cos(a), s = Math.sin(a); return ((p * c + q * s) / rx) ** 2 + ((q * c - p * s) / ry) ** 2 < 1; };
  /** What light a place of the picture sends, as red, green and blue from 0 to 100. */
  const SCENES = [
    (u, v) => {
      if (inside(u, v, 4.6, 4.9, 3.1, 2.3, -0.4) || inside(u, v, 7.5, 3.7, 0.9, 0.7, -0.4)) return [92, 72, 6];
      if (inside(u, v, 8.5, 6.4, 1.9, 0.9, 0.5)) return [12, 48, 10];
      return [16, 26, 60];
    },
    (u, v) => (Math.abs(u - 3.6 - (v - 4.5) * 0.28) < 0.42 || (Math.hypot(u - 8.2, v - 4.4) < 1.9 && Math.hypot(u - 8.2, v - 4.4) > 1.2) ? [94, 94, 94] : [5, 5, 5]),
  ];
  const kept = new Map();
  /** The mean over a dot: its light in all three colors. Beyond the edge the picture goes on. */
  function truth(i, j) {
    const key = `${scene},${i},${j}`;
    if (!kept.has(key)) { const sum = [0, 0, 0], n = 8; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) SCENES[scene](i + (a + 0.5) / n, j + (b + 0.5) / n).forEach((v, k) => { sum[k] += v / n / n; }); kept.set(key, sum); }
    return kept.get(key);
  }
  /** Which filter: rows of green and red, and of blue and green, by turns. */
  const filter = (i, j) => ((i + j) % 2 === 0 ? 1 : j % 2 === 0 ? 0 : 2), count = (i, j) => truth(i, j)[filter(i, j)];
  const AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  /** The neighbors whose filter has the color k. */
  const givers = (i, j, k) => (filter(i, j) === k ? [[i, j]] : (k === 1 ? AROUND.filter(([a, b]) => !a || !b) : AROUND).map(([a, b]) => [i + a, j + b]).filter(([a, b]) => filter((a + 2), (b + 2)) === k));
  const worked = (i, j) => [0, 1, 2].map((k) => { const g = givers(i, j, k); return g.reduce((s, [a, b]) => s + count(a, b), 0) / g.length; });
  const css = (c) => `rgb(${c.map((v) => Math.round(255 * limit(v / 100, 0, 1) ** (1 / 2.2))).join(',')})`;
  const own = (i, j) => { const c = [0, 0, 0]; c[filter(i, j)] = count(i, j); return c; };

  const svg = stage.svg(W, H, 'The dots of a camera chip under their color filters, the picture that is worked out from them, and one dot with its neighbors');
  svg.add('text', { x: LX, y: 15 }, 'what the chip counts');
  svg.add('text', { x: RX, y: 15 }, 'what comes out');
  const cells = [LX, RX].map((left) => Array.from({ length: COLS * ROWS }, (_, n) => svg.add('rect', { x: left + (n % COLS) * U, y: TOP + Math.floor(n / COLS) * U, width: U - (left === LX ? 1 : -0.3), height: U - (left === LX ? 1 : -0.3), rx: left === LX ? 2.5 : 0 })));
  const rings = [LX, RX].map(() => [svg.add('rect', { width: U + 5, height: U + 5, rx: 4, style: 'fill:none;stroke:#000;stroke-width:5;stroke-opacity:.55' }), svg.add('rect', { width: U + 5, height: U + 5, rx: 4, style: 'fill:none;stroke:#fff;stroke-width:2.5' })]);
  const halo = svg.add('circle', { r: 19, class: 'e halo' });
  // One dot with its neighbors, large, with their counts.
  const B = 42, BX = 2, BY = 186;
  const large = Array.from({ length: 9 }, (_, n) => ({ box: svg.add('rect', { x: BX + (n % 3) * B, y: BY + Math.floor(n / 3) * B, width: B - 2, height: B - 2, rx: 6 }), text: svg.add('text', { x: BX + (n % 3) * B + B / 2 - 1, y: BY + Math.floor(n / 3) * B + 26, class: 'middle strong' }) }));
  svg.add('rect', { x: BX + B - 2, y: BY + B - 2, width: B + 2, height: B + 2, rx: 8, class: 'e heavy' });
  const TX = 142, rows = [0, 1, 2].map((k) => ({ name: svg.add('text', { x: TX, y: 200 + k * 27, class: `${CLASS[k]} strong` }), how: svg.add('text', { x: TX + 84, y: 200 + k * 27 }) }));
  const out = ['comes out', 'really is'].map((t, k) => ({ box: svg.add('rect', { x: TX + k * 110, y: 284, width: 100, height: 28, rx: 8, class: 'f' }), name: svg.add('text', { x: TX + k * 110, y: 277 }, t) }));

  function draw() {
    for (let n = 0; n < COLS * ROWS; n++) { const i = n % COLS, j = Math.floor(n / COLS); svg.set(cells[0][n], { style: `fill:${css(own(i, j))};stroke:none` }); svg.set(cells[1][n], { style: `fill:${css(worked(i, j))};stroke:none` }); }
    rings.forEach((r, k) => { for (const e of r) svg.set(e, { x: [LX, RX][k] + x * U - 3, y: TOP + y * U - 3 }); });
    svg.set(halo, { cx: LX + (x + 0.5) * U, cy: TOP + (y + 0.5) * U });
    large.forEach(({ box, text }, n) => {
      const i = x + n % 3 - 1, j = y + Math.floor(n / 3) - 1, f = filter(i + 2, j + 2), v = Math.round(count(i, j));
      // A dark dot would hide its color, so the large ones are never quite dark.
      const c = [0, 0, 0]; c[f] = 12 + v * 0.75;
      svg.set(box, { style: `fill:${css(c)};stroke:none` });
      svg.set(text, { style: `fill:${f === 1 && v > 45 ? '#000' : '#fff'};stroke:none` }, v);
    });
    const c = worked(x, y);
    rows.forEach(({ name, how }, k) => { const g = givers(x, y, k); svg.set(name, {}, `${NAME[k]} ${Math.round(c[k])}`); svg.set(how, {}, g.length === 1 ? 'counted here' : `mean of ${g.length} beside`); });
    svg.set(out[0].box, { style: `fill:${css(c)}` });
    svg.set(out[1].box, { style: `fill:${css(truth(x, y))}` });
  }
  const setX = (v) => { x = limit(Math.round(v), 0, COLS - 1); }, setY = (v) => { y = limit(Math.round(v), 0, ROWS - 1); };
  stage.drawn(draw);
  stage.handle({
    at: () => [LX + (x + 0.5) * U, TOP + (y + 0.5) * U], to: (u, v) => { setX((u - LX) / U - 0.5); setY((v - TOP) / U - 0.5); },
    axes: [{ label: 'The dot, from left to right', min: 0, max: COLS - 1, step: 1, get: () => x, set: setX, say: (v) => `${v + 1}, ${NAME[filter(x, y)]}` }, { label: 'The dot, from top to bottom', min: 0, max: ROWS - 1, step: 1, get: () => y, set: setY, say: (v) => `${v + 1}, ${NAME[filter(x, y)]}` }],
  });
  stage.choice({ label: 'The picture', options: ['A lemon', 'White thread'], get: () => scene, set: (v) => { scene = v; } });
  const go = (s, i, j) => () => { scene = s; x = i; y = j; stage.update(); };
  const spread = () => { const c = worked(x, y); return Math.max(...c) - Math.min(...c); }, white = () => truth(x, y)[0] > 50;
  return {
    checks: { lemon: () => !stage.held && scene === 0 && filter(x, y) === 2 && truth(x, y)[0] > 80 && worked(x, y)[0] > 60 && worked(x, y)[2] < 15, thread: () => !stage.held && scene === 1 && white() && spread() >= 30 },
    solve: { lemon: go(0, 4, 5), thread: go(1, 3, 3) },
    film: { thread: async (f) => { await f.set(1, 1); await f.set(0, [3, 3]); } },
  };
});
