// A magnet is made of many small ones that point the same way. A knife cuts it, and each piece is a magnet again.
// A bar of plain iron has them too, in all directions, until another magnet is drawn along it.
visual('physics-magnet-cut', (stage) => {
  const COLS = 16, ROWS = 3, CELL = 18, TOP = 122, LOW = TOP + ROWS * CELL, GAP = 16, REACH = 38, MOST = 3;
  const W = 360, H = 232, X = (W - COLS * CELL) / 2;
  let mode = 0, cuts = [], hx = 250, hy = 40, locked = false, heated = false, seed = 0;
  /** Directions that come to nothing together, the same each time. */
  const mixed = () => { seed += 1; return Array.from({ length: COLS * ROWS }, (_, i) => TAU * ((i * 0.618034 + seed * 0.37) % 1)); };
  const wobble = (i) => 0.16 * Math.sin(i * 2.4);
  const magnet = Array.from({ length: COLS * ROWS }, (_, i) => wobble(i));
  let iron = mixed();
  /** How well they agree, from -1 (all to the left) to 1. */
  const agree = (all) => all.reduce((s, a) => s + Math.cos(a), 0) / all.length, strong = () => Math.abs(agree(iron)) > 0.6;
  /** The pieces: first column, the one after the last, and where the piece begins. */
  function pieces() {
    const at = mode ? [] : cuts, ends = [0, ...at, COLS], from = X - at.length * GAP / 2;
    return ends.slice(1).map((to, i) => ({ from: ends[i], to, x: from + ends[i] * CELL + i * GAP }));
  }
  /** The place for a cut that is nearest to the knife: two columns at least stay on each side. */
  function nearest() {
    let best = null;
    for (const p of pieces()) for (let c = p.from + 2; c <= p.to - 2; c++) { const px = p.x + (c - p.from) * CELL, d = Math.abs(px - hx); if (!best || d < best.d) best = { c, px, d }; }
    return best;
  }

  const svg = stage.svg(W, H, 'A bar of iron that is made of many small magnets, and a tool above it');
  const back = svg.group(), needles = Array.from({ length: COLS * ROWS }, () => {
    const g = svg.group();
    g.add('path', { d: 'M0 -3L8 0L0 3Z', class: 'c solid plain' });
    g.add('path', { d: 'M0 -3L-8 0L0 3Z', class: 'a solid plain' });
    return g;
  });
  const front = svg.group(), words = svg.add('text', { x: W / 2, y: LOW + 42, class: 'middle' });
  const knife = svg.group();
  knife.add('path', { d: 'M-5 14H5V40L0 48L-5 40Z', class: 'f area' });
  const tool = svg.group();
  tool.add('rect', { x: -11, y: -24, width: 22, height: 36, class: 'a area' });
  tool.add('rect', { x: -11, y: 12, width: 22, height: 36, class: 'c area' });
  tool.add('text', { y: 38, class: 'c strong middle' }, 'N');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  let hold;

  function draw() {
    // A cut is through: the knife comes up again when the finger lets go.
    if (!mode && locked && hy >= 130 && !stage.held) { hy = 40; locked = false; }
    back.clear();
    front.clear();
    const all = mode ? iron : magnet, sum = agree(all), isMagnet = Math.abs(sum) > 0.6;
    for (const p of pieces()) {
      const wide = (p.to - p.from) * CELL, end = Math.min(wide / 2, 2 * CELL);
      back.add('rect', { x: p.x, y: TOP, width: wide, height: ROWS * CELL, rx: 3, class: 'f area', style: 'fill-opacity:.15' });
      if (isMagnet) {
        const [left, right] = sum > 0 ? ['a', 'c'] : ['c', 'a'];
        back.add('rect', { x: p.x, y: TOP, width: end, height: ROWS * CELL, rx: 3, class: `${left} area plain` });
        back.add('rect', { x: p.x + wide - end, y: TOP, width: end, height: ROWS * CELL, rx: 3, class: `${right} area plain` });
        for (const [c, px] of [[left, p.x + 9], [right, p.x + wide - 9]]) front.add('text', { x: px, y: LOW + 19, class: `${c} strong middle` }, c === 'c' ? 'N' : 'S');
      }
      for (let c = p.from; c < p.to; c++) for (let r = 0; r < ROWS; r++) {
        const i = c * ROWS + r;
        svg.set(needles[i].root, { transform: `translate(${round(p.x + (c - p.from + 0.5) * CELL)} ${TOP + (r + 0.5) * CELL}) rotate(${round(all[i] * 360 / TAU)})` });
      }
    }
    svg.set(words, {}, mode ? (isMagnet ? 'the small magnets agree: a magnet' : 'all directions: not a magnet') : cuts.length ? `${cuts.length + 1} pieces, each with N and S` : 'one magnet, with N and S');
    const on = mode === 1 || cuts.length < MOST || locked;
    svg.show(knife, !mode && on);
    svg.show(tool, mode === 1);
    for (const e of [halo, grip]) { svg.show(e, on); svg.set(e, { cx: hx, cy: hy }); }
    for (const g of [knife, tool]) svg.set(g.root, { transform: `translate(${round(hx)} ${round(hy)})` });
    hold?.show(on);
  }
  /** The N end of a magnet at [px]: it pushes N away and pulls S, so each small magnet near it points away from it. */
  function stroke(px) {
    if (hy < 56) return;
    for (let i = 0; i < COLS * ROWS; i++) {
      const cx = X + (Math.floor(i / ROWS) + 0.5) * CELL, down = (i % ROWS + 0.5) * CELL + 10, far = Math.abs(cx - px);
      if (far < REACH) { iron[i] = Math.atan2(down * (1 - far / REACH), cx - px) + wobble(i); heated = false; }
    }
  }
  function move(x, y) {
    if (mode) {
      const from = hx, to = limit(x, 14, W - 14), n = Math.max(1, Math.ceil(Math.abs(to - from) / 5));
      hy = limit(y, 24, 66);
      for (let k = 1; k <= n; k++) stroke(from + (to - from) * k / n);
      hx = to;
      return;
    }
    if (cuts.length >= MOST && !locked) return;
    // In the bar the knife goes only up and down.
    if (!locked) hx = limit(x, 20, W - 20);
    const before = hy;
    hy = limit(y, 30, 136);
    const inside = hy + 48 > TOP + 2;
    if (inside && !locked) { const n = nearest(); if (!n) { hy = TOP - 48; return; } locked = true; hx = n.px; }
    if (locked && before < 130 && hy >= 130 && cuts.length < MOST) { const n = nearest(); if (n) cuts = [...cuts, n.c].sort((p, q) => p - q); }
    if (!inside) locked = false;
  }
  stage.drawn(draw);
  hold = stage.handle({
    at: () => [hx, hy], to: move,
    axes: [
      { label: 'Tool, across', min: 14, max: W - 14, step: 9, get: () => hx, set: (v) => move(v, hy) },
      { label: 'Tool, down to the bar', min: 24, max: 136, step: 6, get: () => hy, set: (v) => move(hx, v) },
    ],
  });
  const home = () => { [hx, hy, locked] = [mode ? 20 : 250, 40, false]; };
  const again = () => { if (mode) { heated = strong() || heated; iron = mixed(); } else cuts = []; home(); };
  stage.buttons([[() => (mode ? 'Make it red hot' : 'One piece again'), again]]);
  const setMode = (i) => { if (i !== mode) { mode = i; home(); } };
  stage.choice({ label: 'The bar', options: ['A magnet', 'Plain iron'], get: () => mode, set: setMode });
  const cut = (n) => () => mode === 0 && cuts.length >= n, rub = () => { setMode(1); move(20, 66); move(346, 66); };
  const solve = (...at) => () => { setMode(0); cuts = at; home(); stage.update(); };
  const down = async (f, x) => { await f.set(0, x, 40); await f.set(0, x, 136); };
  return {
    checks: { halves: cut(1), quarters: cut(3), stroke: () => mode === 1 && Math.abs(agree(iron)) > 0.85, heat: () => mode === 1 && heated },
    solve: {
      halves: solve(8), quarters: solve(4, 8, 12),
      stroke: () => { rub(); stage.update(); },
      heat: () => { setMode(1); if (!strong()) rub(); again(); stage.update(); },
    },
    film: {
      halves: (f) => down(f, 180),
      quarters: async (f) => { await down(f, 100); await down(f, 268); },
      stroke: async (f) => { await f.set(2, 1); await f.set(0, 20, 66); await f.set(0, 346, 66); },
      heat: async (f) => { if (!mode) await f.set(2, 1); if (!strong()) { await f.set(0, 20, 66); await f.set(0, 346, 66); } await f.press('Make it red hot', 1); },
    },
  };
});
