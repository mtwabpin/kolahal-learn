// Measuring with darts: a pond in a square field, with four points of its shore to pull. Darts fall anywhere by chance. The share that lands in the water is about the share of
// the area, and the band below says how far off it may well be.
visual('programming-random-pond', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, SIDE = 244, LEFT = 58, TOP = 4, AXIS = 296, H = 322, MOST = 6;
  // The shore: how far it is from the middle of the field at the right, below, at the left and above, as a share of the field's side.
  let shore = [0.3, 0.2, 0.34, 0.24], power = 1, seed = 5, darts;
  const count = (p = power) => 10 * 4 ** p;
  function fresh() { const random = draws(seed); darts = Array.from({ length: count(MOST) }, () => [random() - 0.5, random() - 0.5]); }
  fresh();
  /** The distance of the shore in a direction: smooth from one of the four points to the next. */
  function reach(angle) { const q = ((angle / TAU) % 1 + 1) % 1 * 4, k = Math.floor(q) % 4, s = (1 - Math.cos((q - Math.floor(q)) * Math.PI)) / 2; return shore[k] * (1 - s) + shore[(k + 1) % 4] * s; }
  const wet = ([x, y]) => Math.hypot(x, y) <= reach(Math.atan2(y, x));
  /** The area, worked out with very many thin slices: as good as exact here. */
  const area = () => { let sum = 0; const N = 720; for (let k = 0; k < N; k++) sum += reach((k + 0.5) / N * TAU) ** 2 / 2 * TAU / N; return sum; };
  /** The share of the first [n] darts that are in the pond, and how far off it is in 95 of 100 cases, at most. Without a hit, or without a miss, the formula would say 0: there it is 3 / n. */
  function guess(n = count()) { let hit = 0; for (let i = 0; i < n; i++) if (wet(darts[i])) hit++; const p = hit / n; return { p, hit, off: hit && hit < n ? 1.96 * Math.sqrt(p * (1 - p) / n) : 3 / n }; }
  const MX = LEFT + SIDE / 2, MY = TOP + SIDE / 2, WAYS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const g = stage.canvas(W, H, 'A square field with a pond in it, darts all over, and below a scale from 0% to 100% with the measured share');
  const X = (p) => 20 + p * (W - 40);
  stage.drawn(() => {
    g.clear();
    const color = (c) => stage.color(c), n = count(), { p, off } = guess(), size = [4, 3.2, 2.4, 1.8, 1.3, 0.9, 0.6][power];
    g.fillStyle = color('d'); g.globalAlpha = 0.16; g.beginPath(); g.roundRect(LEFT, TOP, SIDE, SIDE, 8); g.fill();
    g.fillStyle = color('a'); g.globalAlpha = 0.3; g.beginPath();
    for (let k = 0; k < 120; k++) { const a = k / 120 * TAU, r = reach(a) * SIDE; g.lineTo(MX + r * Math.cos(a), MY + r * Math.sin(a)); }
    g.closePath(); g.fill();
    g.globalAlpha = 1; g.strokeStyle = color('a'); g.lineWidth = 2.5; g.stroke();
    for (const inside of [true, false]) {
      g.fillStyle = color(inside ? 'a' : 'muted'); g.globalAlpha = inside ? 1 : 0.75; g.beginPath();
      for (let i = 0; i < n; i++) if (wet(darts[i]) === inside) { const x = MX + darts[i][0] * SIDE, y = MY + darts[i][1] * SIDE; g.moveTo(x + size, y); g.arc(x, y, size, 0, TAU); }
      g.fill();
    }
    g.globalAlpha = 1;
    WAYS.forEach(([x, y], k) => { g.beginPath(); g.arc(MX + x * shore[k] * SIDE, MY + y * shore[k] * SIDE, 8.5, 0, TAU); g.fillStyle = color('accent'); g.fill(); g.lineWidth = 3; g.strokeStyle = color('card'); g.stroke(); });
    // The scale: the exact area as a line, what the darts say as a point with its band.
    g.strokeStyle = color('muted'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), AXIS); g.lineTo(X(1), AXIS);
    for (let k = 0; k <= 10; k++) { g.moveTo(X(k / 10), AXIS); g.lineTo(X(k / 10), AXIS + (k % 5 ? 4 : 7)); }
    g.stroke();
    g.fillStyle = color('muted'); g.font = '13px system-ui, sans-serif'; g.textAlign = 'center';
    for (const v of [0, 0.5, 1]) g.fillText(`${v * 100}%`, X(v), AXIS + 21);
    g.fillStyle = color('b'); g.globalAlpha = 0.4; g.beginPath(); g.roundRect(X(Math.max(0, p - off)), AXIS - 17, Math.max(2, X(Math.min(1, p + off)) - X(Math.max(0, p - off))), 12, 4); g.fill(); g.globalAlpha = 1;
    g.beginPath(); g.arc(X(p), AXIS - 11, 5, 0, TAU); g.fill();
    g.strokeStyle = color('text'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(area()), AXIS - 27); g.lineTo(X(area()), AXIS + 3); g.stroke();
  });
  const many = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const NAMES = ['right', 'lower', 'left', 'upper'];
  WAYS.forEach(([x, y], k) => stage.handle({
    at: () => [MX + x * shore[k] * SIDE, MY + y * shore[k] * SIDE], to: (px, py) => { shore[k] = limit(snap(((px - MX) * x + (py - MY) * y) / SIDE, 0.01), 0.18, 0.46); },
    axes: [{ label: `The ${NAMES[k]} shore`, min: 0.18, max: 0.46, step: 0.01, get: () => shore[k], set: (v) => { shore[k] = v; } }],
  }));
  stage.numbers(() => { const { p, hit, off } = guess(); return `${many(hit)} of ${many(count())} in the water | [b:${say(p * 100, 1)}% ± ${say(off * 100, 1)}] | exact: ${say(area() * 100, 1)}%`; });
  stage.slider({ label: 'Darts', color: 'b', min: 0, max: MOST, step: 1, get: () => power, set: (v) => { power = v; }, say: (v) => many(count(v)) });
  stage.buttons([['Throw them again', () => { seed++; fresh(); thrown++; }]]);
  let thrown = 0;
  const half = () => Math.abs(area() - 0.5) <= 0.02;
  const set = (s, p, t) => () => { shore = [...s]; power = p; thrown = t; stage.update(); };
  return {
    checks: { again: () => thrown >= 3, half: () => !stage.held && half(), fine: () => power === MOST },
    solve: { again: set(shore, 1, 3), half: set([0.41, 0.4, 0.4, 0.4], 1, 3), fine: set([0.41, 0.4, 0.4, 0.4], MOST, 3) },
    film: { again: async (film) => { for (let k = 0; k < 3; k++) await film.press('Throw them again', 0.5); } },
  };
});
