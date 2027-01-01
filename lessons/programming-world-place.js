// A world without an end, of which only what is in sight exists. A finger pulls the map. With chance in the order of the visit, home is another place on coming back. With chance
// worked out from the place, it is the same.
visual('programming-world-place', (stage) => {
  const W = 360, H = 268, P = 60, KINDS = 6, FAR = 8;
  /** Mixes whole numbers to one between 0 and 1: the same ones always give the same. */
  function mix(...list) { let h = 0x9E3779B9; for (const v of list) { h = Math.imul(h ^ (v | 0), 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; } return (h >>> 0) / 2 ** 32; }
  let seed = 1, way = 0, x = 0, y = 0, visited = 0, seen = new Map(), photo = [], farthest = 0; // x and y: the middle of the view, in plots from the flag
  const key = (c, r) => `${c} ${r}`, AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  /** What stands on a plot: 0 meadow, 1 tree, 2 two trees, 3 pond, 4 house, 5 rocks. */
  const kind = (v) => [0, 0, 1, 1, 2, 2, 3, 4, 5, 5][Math.floor(v * 10)];
  /** The plots in sight are made, and those out of sight forgotten. */
  function look() {
    const c0 = Math.floor(x - W / P / 2 + 0.5), c1 = Math.floor(x + W / P / 2 + 0.499), r0 = Math.floor(y - H / P / 2 + 0.5), r1 = Math.floor(y + H / P / 2 + 0.499);
    for (const k of seen.keys()) { const [c, r] = k.split(' ').map(Number); if (c < c0 || c > c1 || r < r0 || r > r1) seen.delete(k); }
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (!seen.has(key(c, r))) seen.set(key(c, r), kind(way ? mix(seed, c, r) : mix(seed, visited++)));
  }
  const around = () => AROUND.map(([c, r]) => seen.get(key(c, r)));
  function begin() { x = y = visited = farthest = 0; seen = new Map(); look(); photo = around(); }
  /** Goes to a place in steps, as what lies between is seen too. */
  function go(u, v) {
    const n = Math.max(1, Math.min(60, Math.ceil(Math.hypot(u - x, v - y) * 2))), [a, b] = [x, y];
    for (let k = 1; k <= n; k++) { x = a + (u - a) * k / n; y = b + (v - b) * k / n; look(); }
    farthest = Math.max(farthest, Math.hypot(x, y));
  }
  const g = stage.canvas(W, H, 'A map seen from above, with trees, ponds, houses and a flag, and a small picture of how it was around the flag at first');
  const shape = (d, fill, line) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (line) { g.strokeStyle = line; g.stroke(p); } };
  /** A plot with its left upper corner at 0 0, [P] units wide. */
  function plot(k, c) {
    const tree = (u, v) => { shape(`M${u} ${v}v9`, null, c.trunk); shape(`M${u - 11} ${v + 1}a11 12 0 1 1 22 0a11 9 0 1 1 -22 0Z`, c.leaf); };
    g.lineWidth = 3;
    if (k === 1) tree(30, 27);
    if (k === 2) { tree(19, 22); tree(42, 36); }
    if (k === 3) shape('M10 32C8 18 24 14 34 17S54 22 51 35S34 48 24 46S11 42 10 32Z', c.water);
    if (k === 4) { shape('M16 29H44V48H16Z', c.wall); shape('M11 30L30 13L49 30Z', c.roof); shape('M27 37h7v11h-7Z', c.card); }
    if (k === 5) { shape('M12 44L22 24L31 36L36 29L49 44Z', c.stone); }
  }
  const same = (i) => { const [c, r] = AROUND[i], v = seen.get(key(c, r)); return v === undefined ? null : v === photo[i]; };
  const near = () => AROUND.every(([c, r]) => seen.has(key(c, r)));
  stage.drawn(() => {
    g.clear();
    const s = (n) => stage.color(n), c = { leaf: s('d'), trunk: s('muted'), water: s('a'), wall: s('b'), roof: s('c'), stone: s('muted'), card: s('card') };
    g.save();
    g.beginPath(); g.roundRect(0, 0, W, H, 14); g.clip();
    g.fillStyle = s('d'); g.globalAlpha = 0.16; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    for (const [k, v] of seen) {
      const [u, w] = k.split(' ').map(Number), px = W / 2 + (u - x - 0.5) * P, py = H / 2 + (w - y - 0.5) * P;
      if (px > W || py > H || px < -P || py < -P) continue;
      g.save(); g.translate(px, py);
      if ((u + w) % 2) { g.globalAlpha = 0.07; g.fillStyle = s('d'); g.fillRect(0, 0, P, P); g.globalAlpha = 1; }
      if (u || w) plot(v, c);
      else { g.lineWidth = 3; shape('M22 50V12', null, s('text')); shape('M22 12L44 20L22 29Z', s('accent')); }
      g.restore();
    }
    // The way home, when the flag is out of sight.
    if (Math.abs(x) > W / P / 2 + 0.2 || Math.abs(y) > H / P / 2 + 0.2) {
      const d = Math.hypot(x, y), [u, v] = [-x / d, -y / d];
      g.save(); g.translate(W / 2 + u * 84, H / 2 + v * 84); g.rotate(Math.atan2(v, u)); g.lineWidth = 3;
      shape('M15 0L-9 11L-3 0L-9 -11Z', s('accent'), s('card')); g.restore();
    }
    // The photo of the first look: what is another thing now has a frame.
    g.fillStyle = s('card'); g.beginPath(); g.roundRect(W - 92, 8, 84, 102, 8); g.fill(); g.strokeStyle = s('muted'); g.lineWidth = 1.5; g.stroke();
    g.fillStyle = s('text'); g.font = '13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('at first', W - 50, 102);
    const cell = 24.6, left = W - 87, top = 13;
    g.fillStyle = s('d'); g.globalAlpha = 0.16; g.fillRect(left, top, 3 * cell, 3 * cell); g.globalAlpha = 1;
    AROUND.forEach(([a, b], i) => {
      g.save(); g.translate(left + (a + 1) * cell, top + (b + 1) * cell); g.scale(cell / P, cell / P); plot(photo[i], c); g.restore();
      if (near() && same(i) === false) { g.strokeStyle = s('c'); g.lineWidth = 2.5; g.strokeRect(left + (a + 1) * cell + 1.5, top + (b + 1) * cell + 1.5, cell - 3, cell - 3); }
    });
    g.save(); g.translate(left + cell, top + cell); g.scale(cell / P, cell / P); g.lineWidth = 5; shape('M22 50V12', null, s('text')); shape('M22 12L46 20L22 30Z', s('accent')); g.restore();
    g.restore();
  });
  const board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'application');
  board.setAttribute('aria-label', 'The map. The arrow keys move it');
  board.style.cssText = 'position:absolute;inset:0;touch-action:none;cursor:grab;border-radius:14px';
  stage.box.append(board);
  let finger = null, from = null;
  board.addEventListener('pointerdown', (e) => { if (finger !== null) return; finger = e.pointerId; try { board.setPointerCapture(finger); } catch { /* a finger that is gone already */ } const [u, v] = stage.place(e); from = [u / P + x, v / P + y]; stage.held = true; });
  board.addEventListener('pointermove', (e) => { if (e.pointerId !== finger) return; const [u, v] = stage.place(e); go(from[0] - u / P, from[1] - v / P); stage.update(); });
  for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  board.addEventListener('keydown', (e) => {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault(); go(x + d[0], y + d[1]); stage.update();
  });
  begin();
  stage.numbers(() => `${say(Math.round(Math.hypot(x, y)))} ${Math.round(Math.hypot(x, y)) === 1 ? 'plot' : 'plots'} from the flag | ${seen.size} plots in memory`);
  stage.choice({ label: 'Where chance comes from', options: ['In order', 'From the place'], get: () => way, set: (v) => { if (v !== way) { way = v; begin(); } } });
  stage.stepper({ label: 'Seed of the world', color: 'e', min: 1, max: 99, get: () => seed, set: (v) => { seed = v; begin(); changed++; } });
  stage.buttons([['Far away', () => go(x + 700, y - 400)], ['To the flag', () => go(0, 0)]]);
  let changed = 0, before = 0; // before: how many times the seed had been changed when the second task was done
  const back = () => Math.round(farthest) >= FAR && Math.hypot(x, y) < 1.1 && near() && !stage.held, differ = () => AROUND.filter((_, i) => same(i) === false).length;
  const trip = (w) => () => { if (way !== w) { way = w; } begin(); go(9, -4); go(0, 0); stage.update(); };
  const swipe = async (film) => { await film.move([60, 130], [330, 200], 0.6); await film.move([60, 130], [330, 200], 0.6); await film.press('To the flag', 0.6); };
  return {
    checks: { other: () => !way && back() && differ() >= 2, same: () => { const ok = way === 1 && back() && !differ(); if (ok) before = changed; return ok; }, seed: () => way === 1 && changed > before && near() },
    solve: { other: trip(0), same: trip(1), seed: () => { way = 1; seed = seed % 99 + 1; changed++; begin(); stage.update(); } },
    film: { other: swipe, same: async (film) => { await film.press('From the place', 0.4); await swipe(film); } },
    test: { mix, kind, begin, go, around, set: (s, w) => { seed = s; way = w; begin(); }, differ },
  };
});
