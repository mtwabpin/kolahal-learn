// A cloth of points and threads. In each step every point falls a little, and then the threads that are too long are pulled back, one after the other, in as many rounds as a slider says.
// A finger pulls the two corners by which it hangs.
visual('programming-simulate-cloth', (stage) => {
  const W = 360, H = 322, COLS = 15, ROWS = 9, GAP = 15, WIDE = (COLS - 1) * GAP, DT = 1 / 60, FALL = 900, LOW = 70;
  let rounds = 1, pins = [[70, 30], [70 + WIDE, 30]], worst = 0, still = 0, ready = false;
  const at = (c, r) => r * COLS + c, points = [], threads = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    points.push({ x: 70 + c * GAP, y: 30 + r * GAP, px: 70 + c * GAP, py: 30 + r * GAP });
    if (c) threads.push([at(c - 1, r), at(c, r)]);
    if (r) threads.push([at(c, r - 1), at(c, r)]);
  }
  const fixed = (i) => i === 0 || i === COLS - 1;
  const hold = () => { [[0, 0], [COLS - 1, 1]].forEach(([i, k]) => { const p = points[i]; p.x = p.px = pins[k][0]; p.y = p.py = pins[k][1]; }); };
  /** One step. The speed of a point is the way from its last place to this one: so a corrected place corrects the speed too. */
  function step(n = rounds) {
    hold();
    points.forEach((p, i) => { if (fixed(i)) return; const [u, v] = [(p.x - p.px) * 0.985, (p.y - p.py) * 0.985]; p.px = p.x; p.py = p.y; p.x += u; p.y += v + FALL * DT * DT; });
    for (let k = 0; k < n; k++) for (const [a, b] of threads) {
      const p = points[a], q = points[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1e-6, off = Math.max(0, d - GAP) / d, [s, t] = fixed(a) ? [0, 1] : fixed(b) ? [1, 0] : [0.5, 0.5];
      p.x += dx * off * s; p.y += dy * off * s; q.x -= dx * off * t; q.y -= dy * off * t;
    }
  }
  const measure = () => { worst = Math.max(...threads.map(([a, b]) => Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y))) / GAP - 1; return worst; };
  const speed = () => Math.max(...points.map((p) => Math.hypot(p.x - p.px, p.y - p.py)));
  const settle = (n = 900) => { for (let k = 0; k < n; k++) step(); measure(); still = 1; };

  const g = stage.canvas(W, H, 'A cloth of points and threads, hanging by two corners');
  function draw() {
    if (stage.calm && ready) settle(stage.held ? 40 : 900);
    g.clear();
    const s = (n) => stage.color(n), cloth = s('a'), tight = s('c'), card = s('card');
    g.strokeStyle = s('muted'); g.lineWidth = 3; g.beginPath(); g.moveTo(8, 8); g.lineTo(W - 8, 8); g.stroke();
    g.lineWidth = 1.5; for (const [x, y] of pins) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, y); g.stroke(); }
    g.fillStyle = cloth; g.globalAlpha = 0.28;
    for (let r = 1; r < ROWS; r++) for (let c = 1; c < COLS; c++) { g.beginPath(); for (const i of [at(c - 1, r - 1), at(c, r - 1), at(c, r), at(c - 1, r)]) g.lineTo(points[i].x, points[i].y); g.fill(); }
    g.globalAlpha = 1;
    for (const [a, b] of threads) {
      const p = points[a], q = points[b], long = Math.hypot(p.x - q.x, p.y - q.y) / GAP - 1;
      g.strokeStyle = long > 0.1 ? tight : cloth; g.lineWidth = long > 0.1 ? 2.5 : 1.4; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke();
    }
    for (const [x, y] of pins) { g.fillStyle = s('accent'); g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.strokeStyle = card; g.lineWidth = 3; g.stroke(); g.strokeStyle = s('accent'); g.globalAlpha = 0.5; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  settle();
  ready = true;
  const apart = () => Math.hypot(pins[0][0] - pins[1][0], pins[0][1] - pins[1][1]);
  let wait = 0, idle = 0, awake = 0;
  const run = stage.motion((s) => {
    for (wait += s; wait >= DT; wait -= DT) step();
    measure();
    still = speed() < 0.06 ? still + s : 0;
    idle = still > 0.3 ? idle + 1 : 0;
    stage.update();
    awake = stage.held ? 0 : awake + s;
    if (!stage.held && (idle > 5 || awake > 12)) run.rest(); // pulled too wide it never comes quite to rest
  }, { held: false });
  stage.drawn(draw);
  const wake = () => { still = idle = awake = 0; if (!stage.calm) run.go(); };
  const pull = (k, x, y) => {
    const o = pins[1 - k];
    pins[k] = [limit(snap(x, 2), k ? o[0] + 70 : 20, k ? W - 20 : o[0] - 70), limit(snap(y, 2), 30, LOW)];
    wake();
  };
  for (const k of [0, 1]) stage.handle({ at: () => pins[k], to: (x, y) => pull(k, x, y), axes: [
    { label: `${k ? 'Right' : 'Left'} corner, from left to right`, min: 20, max: W - 20, step: 2, get: () => pins[k][0], set: (v) => pull(k, v, pins[k][1]) },
    { label: `${k ? 'Right' : 'Left'} corner, downward`, min: 30, max: LOW, step: 2, get: () => pins[k][1], set: (v) => pull(k, pins[k][0], v) }] });
  stage.numbers(() => `longest thread: **${Math.round((1 + worst) * 100)}%** of its right length`);
  stage.slider({ label: 'Rounds of putting right in each step', color: 'd', min: 1, max: 40, get: () => rounds, set: (v) => { rounds = v; wake(); } });
  const rest = () => !stage.held && still > 0.15;
  const go = (n, a, b) => () => { rounds = n; pins = [[...a], [...b]]; settle(); stage.update(); };
  return {
    checks: { firm: () => rest() && Math.round((1 + worst) * 100) <= 110 && apart() <= WIDE + 1, drape: () => rest() && apart() <= WIDE * 0.62, wide: () => !stage.held && apart() >= WIDE * 1.05 && rounds >= 20 },
    solve: { firm: go(30, [70, 30], [280, 30]), drape: go(30, [120, 30], [240, 30]), wide: go(40, [40, 30], [320, 30]) },
    test: { settle, measure, apart, speed, set: (n, a, b) => { rounds = n; pins = [a, b]; }, points },
  };
});
