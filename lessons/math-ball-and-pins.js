// A board of pins: at each row a ball goes left or right, by a chance that a finger sets by tilting the board. The places at the
// bottom count how often it went right, and dashed outlines show how many balls the binomial distribution has there.
visual('math-ball-and-pins', (stage) => {
  const X = 172, Y = 160, MOST = 8, PINS = 172, FLOOR = 276, TALL = 74, ARM = 142, TURN = 45; // degrees for each 1 of p
  let n = 4, p = 0.5, piles, total, falling = [], waiting = 0, wait = 0;
  const choose = (m, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (m - k + i) / i; return Math.round(c); };
  const chance = (k) => choose(n, k) * p ** k * (1 - p) ** (n - k);
  function begin() { piles = Array(n + 1).fill(0); [total, falling, waiting] = [0, [], 0]; }
  /** One ball's way: true for each pin where it goes right. */
  const way = () => Array.from({ length: n }, () => Math.random() < p);
  const land = (turns) => { piles[turns.filter(Boolean).length]++; total++; };
  begin();

  const svg = stage.svg(360, 326, 'A board with rows of pins. Balls fall through it into places at the bottom');
  const board = svg.group(), still = board.group(), moving = board.group();
  const wide = () => Math.min(48, 246 / (n + 1)), high = () => Math.min(30, 134 / n);
  /** Where a ball is after so many rows and so many turns to the right. */
  const place = (row, rights) => [X + (rights - row / 2) * wide(), PINS - (n - row) * high()];
  const angle = () => (p - 0.5) * TURN;
  const grip = () => { const a = angle() * TAU / 360; return [X + ARM * Math.cos(a), Y + ARM * Math.sin(a)]; };

  /** The board, and the piles on it. */
  function fixed() {
    still.clear();
    const w = wide(), top = Math.max(...Array.from({ length: n + 1 }, (_, k) => chance(k))), unit = TALL / Math.max(top, ...piles.map((c) => (total > 50 ? c / total : 0)));
    still.add('rect', { x: X - 132, y: 14, width: 264, height: FLOOR - 14, rx: 12, class: 'f area', style: 'fill-opacity:.1;stroke-opacity:.5' });
    for (let row = 0; row < n; row++) for (let k = 0; k <= row; k++) { const [cx, cy] = place(row, k); still.add('circle', { cx, cy: cy + 5, r: 3.5, class: 'solid plain', style: 'fill:var(--text)' }); }
    for (let k = 0; k <= n; k++) {
      const [x] = place(n, k), h = total ? Math.min(TALL + 10, piles[k] / Math.max(total, 12) * unit) : 0, e = chance(k) * unit;
      still.add('rect', { x: x - w / 2 + 2, y: FLOOR - h, width: w - 4, height: h, class: 'a area plain', style: 'fill-opacity:.65' });
      still.add('path', { d: `M${x - w / 2 + 2} ${FLOOR}V${FLOOR - e}H${x + w / 2 - 2}V${FLOOR}`, class: 'b dashed', style: 'stroke-width:2' });
      still.add('text', { x, y: FLOOR + 16, class: 'strong middle' }, k);
    }
    const y = Y;
    still.add('line', { x1: X + 132, x2: X + ARM, y1: y, y2: y, class: 'e bold' });
    still.add('circle', { cx: X + ARM, cy: y, r: 14, class: 'e halo' });
    still.add('circle', { cx: X + ARM, cy: y, r: 8, class: 'e grip' });
    svg.set(board.root, { transform: `rotate(${round(angle())} ${X} ${Y})` });
  }
  function balls() {
    moving.clear();
    // At rest one ball waits at the top.
    if (!falling.length) { const [cx, cy] = place(0, 0); moving.add('circle', { cx, cy: cy - 8, r: 6, class: 'a dot' }); }
    for (const { turns, at } of falling) {
      const row = Math.min(Math.floor(at), n), part = at - row, from = turns.slice(0, row).filter(Boolean).length;
      const [x, y] = place(row, from), [u, v] = row < n ? place(row + 1, from + (turns[row] ? 1 : 0)) : [x, FLOOR - 6];
      // A small hop off each pin.
      const hop = row < n ? Math.sin(part * Math.PI) * 4 : 0;
      moving.add('circle', { cx: x + (u - x) * part, cy: y - 8 + (v - y) * part ** 1.5 - hop, r: 6, class: 'a dot' });
    }
  }
  const draw = () => { fixed(); balls(); };
  stage.drawn(draw);
  stage.numbers(() => `Goes right: [e:p = ${say(p)}] | ${n} rows | ${total} ball${total === 1 ? '' : 's'}`);
  const motion = stage.motion((s) => {
    wait -= s;
    while (waiting > 0 && wait <= 0) { falling.push({ turns: way(), at: 0 }); waiting--; wait += 0.012; }
    for (const b of falling) b.at += s * 6;
    const down = falling.filter((b) => b.at >= n + 1);
    falling = falling.filter((b) => b.at < n + 1);
    for (const b of down) land(b.turns);
    if (!falling.length && !waiting) motion.rest();
    if (down.length || !motion.on) stage.update(); else balls();
  }, { go: false });
  function drop(count) {
    if (stage.calm) { for (let i = 0; i < count; i++) land(way()); return; }
    if (!waiting) wait = 0;
    waiting = Math.min(waiting + count, 1000);
    motion.go();
  }
  // Another board: what fell before says nothing about it.
  const tilt = (v) => { v = limit(snap(v, 0.05), 0.2, 0.8); if (Math.abs(v - p) > 1e-9) { p = v; begin(); } };
  stage.handle({
    at: grip, way: 'upright', to: (x, y) => tilt(0.5 + Math.asin(limit((y - Y) / ARM, -0.9, 0.9)) * 360 / TAU / TURN),
    axes: [{ label: 'Chance to go right', min: 0.2, max: 0.8, step: 0.05, get: () => p, set: tilt }],
  });
  stage.stepper({ label: 'Rows', min: 1, max: MOST, get: () => n, set: (v) => { if (v !== n) { n = v; begin(); } } });
  stage.buttons([['Drop a ball', () => drop(1)], ['Drop 200', () => drop(200)]]);
  const near = (v) => Math.abs(p - v) < 0.001;
  const go = (rows, v, count) => () => { [n, p] = [rows, v]; begin(); for (let i = 0; i < count; i++) land(way()); stage.update(); };
  return {
    checks: { many: () => total >= 200, tilted: () => near(0.7) && total >= 200, two: () => n === MOST && near(0.25) },
    solve: { many: go(4, 0.5, 200), tilted: go(4, 0.7, 200), two: go(8, 0.25, 0) },
  };
});
