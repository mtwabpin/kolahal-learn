// Knitting on a needle. A finger pulls the yarn up through a loop, and that makes the next loop. In the other way of moving, one loop is off the needle: pulled
// down, the column under it comes out row by row, and pulled up, each bar of yarn goes through the loop below it again.
visual('things-cloth-knit', (stage) => {
  const W = 360, H = 300, N = 4, ROWS = 4, WIDE = 74, LX = 32, HIGH = 41, TOP = 108, AMP = 31, COL = 1;
  let mode = 0, done = 0, made = 0, up = 0, fallen = 0, wasDown = false;
  const svg = stage.svg(W, H, 'Loops of one thread in rows, the top row on a needle');
  const low = svg.group(), high = svg.group();
  const needle = svg.add('path', { class: 'f', style: 'stroke-width:9;stroke-linecap:round;stroke-opacity:.75' }), over = svg.group();
  const halo = svg.add('circle', { r: 15, class: 'b halo' }), grip = svg.add('circle', { r: 9, class: 'b grip' });
  const headY = (r) => TOP + (ROWS - 1 - r) * HIGH; // r = 0 is the lowest row that is seen, ROWS the one being made
  const mid = (c) => LX + (c + 0.5) * WIDE;
  /** A point of row r in column c, s from 0 to 1. size is 1 for a whole loop and 0 for yarn that lies straight. */
  const point = (r, c, s, size) => {
    const t = s * TAU, flat = headY(r) + AMP * 1.05;
    return [LX + c * WIDE + s * WIDE + size * WIDE * 0.16 * Math.sin(2 * t), flat - size * AMP * (1 - Math.cos(t)) + (1 - size) * 4 * Math.sin(s * Math.PI)];
  };
  const size = (r, c) => (r === ROWS ? (c < done ? 1 : c === done ? up : 0) : c === COL && r >= ROWS - fallen ? 0.06 : 1);
  function path(r, c, from, to) { const n = 16; return Array.from({ length: n + 1 }, (_, i) => point(r, c, from + (to - from) * i / n, size(r, c)).map((v) => round(v, 1)).join(' ')).join('L'); }
  function line(into, d, color) {
    into.add('path', { d, style: 'stroke:var(--card);stroke-width:14;stroke-linecap:butt' });
    into.add('path', { d, class: color, style: 'stroke-width:9;stroke-linecap:round' });
  }
  const at = () => (mode ? [mid(COL), headY(ROWS - 1 - fallen) + 1] : [mid(done), headY(ROWS) + AMP * 1.05 - up * AMP * 2 + 1]);
  function draw() {
    for (const g of [low, high, over]) g.clear();
    const last = mode ? ROWS - 1 : ROWS, color = (r, c) => (r === ROWS || (made >= N && r === ROWS - 1 && !mode) ? 'b' : mode && c === COL && r >= ROWS - fallen ? 'c' : 'a');
    // The feet of a loop lie behind the row below, its legs and its head before it.
    for (let r = 0; r <= last; r++) for (let c = 0; c < N; c++) {
      if (r === ROWS && c > done) continue;
      const k = color(r, c);
      low.add('path', { d: `M${path(r, c, 0, 0.24)}`, class: k, style: 'stroke-width:9;stroke-linecap:round' });
      low.add('path', { d: `M${path(r, c, 0.76, 1)}`, class: k, style: 'stroke-width:9;stroke-linecap:round' });
    }
    for (let r = 0; r <= last; r++) for (let c = 0; c < N; c++) if (!(r === ROWS && c > done)) line(high, `M${path(r, c, 0.2, 0.8)}`, color(r, c));
    if (!mode) { const [x, y] = point(ROWS, done, 1, 0); low.add('path', { d: `M${round(x)} ${round(y)}C${x + 20} ${y} ${W - 20} ${y - 10} ${W - 6} ${y - 50}`, class: 'b', style: 'stroke-width:9;stroke-linecap:round' }); }
    // The needle goes through the loops of the top row. Behind each head, before the legs.
    const y = TOP + 13;
    svg.set(needle, { d: `M10 ${y}H${W - 30}` });
    for (let c = 0; c < N; c++) { if (mode && c === COL && fallen) continue; line(over, `M${path(ROWS - 1, c, 0.3, 0.44)}`, color(ROWS - 1, c)); line(over, `M${path(ROWS - 1, c, 0.56, 0.7)}`, color(ROWS - 1, c)); over.add('path', { d: `M${path(ROWS - 1, c, 0.28, 0.72)}`, class: color(ROWS - 1, c), style: 'stroke-width:9;stroke-linecap:round' }); }
    if (!mode) for (let c = 0; c <= done; c++) if (c < done || up > 0.02) line(over, `M${path(ROWS, c, 0.2, 0.8)}`, 'b');
    const [gx, gy] = at();
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  function pull(v) { // the yarn through the loop
    if (wasDown) { if (v > 0.4) return; wasDown = false; } // a finger that goes on after a loop is done begins the next one from below
    up = limit(v, 0, 1);
    if (up > 0.92) { up = 0; wasDown = true; done++; made++; if (done === N) done = 0; }
  }
  const fall = (v) => { fallen = limit(Math.round(v), 0, ROWS - 1); };
  const choose = (v) => { mode = v; fallen = 0; up = 0; done = 0; if (v === 0) made = 0; };
  stage.drawn(draw);
  stage.numbers(() => (mode ? `Rows that came out: **${fallen}**` : `New loops: **${made}**`));
  let base = null;
  stage.handle({
    at, to: (x, y) => {
      if (mode) { fall((y - headY(ROWS - 1)) / HIGH); return; }
      const v = (headY(ROWS) + AMP * 1.05 + 1 - y) / (AMP * 2);
      pull(v);
    },
    axes: [{ label: 'Pull the yarn', min: 0, max: 100, step: 5, get: () => (mode ? 100 - fallen / (ROWS - 1) * 100 : up * 100), set: (v) => (mode ? fall((100 - v) / 100 * (ROWS - 1)) : pull(v / 100)), say: () => (mode ? `${fallen} rows came out` : `${made} new loops`) }],
  });
  stage.choice({ label: 'What to do', options: ['Knit', 'Let a loop fall'], get: () => mode, set: (v) => { if (v !== mode) choose(v); } });
  let fell = false;
  const deep = () => { if (mode && fallen === ROWS - 1) fell = true; if (!mode) fell = false; return fell; };
  return {
    checks: { row: () => !stage.held && !mode && made >= N, run: () => deep() && !stage.held && fallen === ROWS - 1, mend: () => deep() && !stage.held && mode === 1 && fallen === 0 },
    solve: { row() { choose(0); made = N; stage.update(); }, run() { choose(1); fallen = ROWS - 1; stage.update(); }, mend() { choose(1); fallen = ROWS - 1; stage.update(); fallen = 0; stage.update(); } },
    film: {
      row: async (f) => { for (let i = 0; i < N; i++) { await f.set(0, 100); await f.set(0, 0); } },
      run: async (f) => { await f.press('Let a loop fall', 0.3); await f.set(0, 0); await f.wait(0.5); }, mend: async (f) => { if (!mode) await f.press('Let a loop fall', 0.3); if (fallen < ROWS - 1) await f.set(0, 0); await f.wait(0.3); await f.set(0, 100); await f.wait(0.5); },
    },
  };
});
