// Waves seen from above. They are slower where the water is shallow, so they turn toward the shallow side: toward a headland, and away from a bay. The finger pulls the
// coast out or pushes it in, and turns the waves. Each line is the way of a piece of wave, found from how the speed changes with the depth; all pieces set out with the same energy.
visual('earth-coast-bend', (stage) => {
  const W = 360, H = 290, M = 5, G = 9.81, T = 9, COAST = 78, MID = 180, WIDE = 48, START = 268, RAYS = 120, WIDTH = 720, LEAST = 1, CELL = 4, COLS = 91, ROWS = 76; // M meters are one unit
  let out = 20, aim = 0;

  // ---- The numbers ----
  const bump = (x) => Math.exp(-(((x - MID) / WIDE) ** 2));
  const coast = (x) => COAST + out * bump(x);
  /** The depth in m. The ground follows the coast, less and less the farther out. */
  const depth = (x, y) => { const d = y - coast(x), f = Math.exp(-Math.max(0, d) / 110); return Math.max(0, (y - COAST - out * bump(x) * f)) * M * 0.017; };
  const w2 = (TAU / T) ** 2 / G, far = G * T / TAU;
  /** The speed of a wave in m/s: near the formula c² = g/k · tanh(k d), in one step (Eckart). */
  const speed = (d) => far * Math.sqrt(Math.tanh(w2 * Math.max(d, 0.05)));
  /** How the speed changes at each point of a grid, sideways and up and down, as a part of it: one table for all pieces, so that a finger can pull. */
  function changes() {
    const log = new Float32Array(COLS * ROWS), to = [new Float32Array(COLS * ROWS), new Float32Array(COLS * ROWS)];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) log[i + j * COLS] = Math.log(speed(depth(i * CELL, j * CELL)));
    for (let j = 1; j < ROWS - 1; j++) {
      for (let i = 1; i < COLS - 1; i++) { const k = i + j * COLS; to[0][k] = (log[k + 1] - log[k - 1]) / (2 * CELL); to[1][k] = (log[k + COLS] - log[k - COLS]) / (2 * CELL); }
      for (const t of to) { t[j * COLS] = t[j * COLS + 1]; t[j * COLS + COLS - 1] = t[j * COLS + COLS - 2]; }
    }
    /** The value of a table between its points. Left and right of the map the coast is straight, as at its edge. */
    return to.map((t) => (x, y) => {
      const u = limit(x / CELL, 0, COLS - 1.001), v = limit(y / CELL, 1, ROWS - 2.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = i + j * COLS;
      return (t[k] * (1 - a) + t[k + 1] * a) * (1 - b) + (t[k + COLS] * (1 - a) + t[k + COLS + 1] * a) * b;
    });
  }
  let key = '', last;
  /** The ways of the pieces: { path: [[x, y, seconds]], end } and how much energy comes to each part of the coast, 1 for a straight one. */
  function run() {
    if (key === `${out} ${aim}`) return last;
    key = `${out} ${aim}`;
    const a0 = aim * Math.PI / 180, rays = [], gap = WIDTH / RAYS, [sideways, upright] = changes(), STEP = 4;
    for (let i = 0; i < RAYS; i++) {
      let x = MID - WIDTH / 2 + (i + 0.5) * gap - Math.tan(a0) * 150, y = START, a = a0, t = (x - MID) * Math.sin(a0) * M / far;
      const path = [[x, y, t]];
      for (let n = 0; n < 130 && y > 0 && Math.abs(a) < 1.5; n++) {
        const d = depth(x, y), was = [x, y, a, t];
        if (d < LEAST) break;
        // It goes up the map, dx = sin a and dy = −cos a, and turns toward the side where it is slower.
        a -= STEP * (sideways(x, y) * Math.cos(a) + upright(x, y) * Math.sin(a));
        x += STEP * Math.sin(a);
        y -= STEP * Math.cos(a);
        t += STEP * M / speed(d);
        // The last step ends where the water is LEAST deep.
        const k = (d - LEAST) / (d - depth(x, y));
        if (k > 0 && k < 1) { const now = [x, y, a, t]; [x, y, a, t] = was.map((v, i) => v + (now[i] - v) * k); path.push([x, y, t]); break; }
        path.push([x, y, t]);
      }
      rays.push({ path, x, y, a });
    }
    // Energy per length of coast: how many pieces end near a place, against how many would end at a straight coast.
    const near = (x, r = 15) => rays.reduce((s, p) => s + Math.exp(-(((p.x - x) / r) ** 2)), 0) * gap / (r * Math.sqrt(Math.PI)) / Math.hypot(1, (coast(x + 1) - coast(x - 1)) / 2);
    const strip = Array.from({ length: 46 }, (_, i) => near(i * 8));
    last = { rays, strip, tip: near(MID), side: (near(MID - 78) + near(MID + 78)) / 2, turned: rays.filter((p) => p.x > 0 && p.x < W).reduce((s, p, _, l) => s + Math.abs(p.a) / l.length, 0) * 180 / Math.PI };
    return last;
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A coast from above, land at the top and sea below. Lines show how waves turn on their way to it');
  const clip = svg.add('clipPath', { id: 'earth-bend-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-bend-clip)' });
  map.add('rect', { width: W, height: H, class: 'a area plain', style: 'fill-opacity:.14' });
  const shallow = [map.add('path', { class: 'a area plain', style: 'fill-opacity:.13' }), map.add('path', { class: 'a area plain', style: 'fill-opacity:.15' })];
  const ways = map.add('path', { class: 'a', style: 'stroke-width:1.2;stroke-opacity:.75' }), crests = map.add('path', { class: 'a', style: 'stroke-width:3' });
  const land = map.add('path', { style: 'fill:color-mix(in srgb, var(--good) 26%, var(--card));stroke:var(--good);stroke-width:2' });
  const bars = map.group(), tip = svg.add('text', { class: 'c strong middle' }), left = svg.add('text', { class: 'c strong middle', x: MID - 110 }), right = svg.add('text', { class: 'c strong middle', x: MID + 110 });
  svg.add('text', { x: 10, y: 20 }, 'land');
  svg.add('text', { x: 10, y: 280 }, 'sea');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), arrows = svg.add('path', { class: 'e' });
  const arrow = svg.arrow('b bold'), halo2 = svg.add('circle', { r: 14, class: 'b halo' }), grip2 = svg.add('circle', { r: 8, class: 'b grip' });
  const hold = () => [MID, coast(MID)], turn = () => [MID - Math.sin(aim * Math.PI / 180) * 62, 205 + Math.cos(aim * Math.PI / 180) * 58];
  const level = (add) => { let d = ''; for (let x = 0; x <= W; x += 8) { let y = coast(x); while (depth(x, y) < add && y < H) y += 1; d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`; } return `${d}L${W} 0L0 0Z`; };
  function draw() {
    const { rays, strip, tip: t, side } = run();
    let d = '';
    for (let x = 0; x <= W; x += 6) d += `${x ? 'L' : 'M'}${x} ${coast(x).toFixed(1)}`;
    svg.set(land, { d: `${d}L${W} -4L0 -4Z` });
    svg.set(shallow[0], { d: level(8) });
    svg.set(shallow[1], { d: level(4) });
    svg.set(ways, { d: rays.filter((_, i) => i % 2).map((r) => r.path.filter((_, i, l) => i % 3 === 0 || i === l.length - 1).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')).join('') });
    // A crest is where all pieces are after the same time: every two periods one.
    let c = '';
    for (let n = -14; n < 30; n++) {
      const at = n * 2 * T;
      let pen = 'M', before = null;
      for (const r of rays) {
        const i = r.path.findIndex((p) => p[2] >= at);
        if (i < 1) { pen = 'M'; before = null; continue; }
        const [p, q] = [r.path[i - 1], r.path[i]], k = (at - p[2]) / (q[2] - p[2]), x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
        if (before && Math.hypot(x - before[0], y - before[1]) > 22) pen = 'M';
        c += `${pen}${x.toFixed(1)} ${y.toFixed(1)}`;
        [pen, before] = ['L', [x, y]];
      }
    }
    svg.set(crests, { d: c });
    bars.clear();
    strip.forEach((v, i) => { const x = i * 8, tall = v * 17, y = coast(x); if (tall > 0.5) bars.add('path', { class: 'c', style: 'stroke-width:5;stroke-opacity:.75', d: `M${x} ${(y - 2).toFixed(1)}V${(y - 2 - tall).toFixed(1)}` }); });
    const text = (v) => `${say(v, 1)} ×`;
    svg.set(tip, { x: MID, y: coast(MID) - Math.max(30, 12 + t * 17) }, text(t));
    for (const e of [left, right]) svg.set(e, { y: COAST - 34 }, text(side));
    const [x, y] = hold(), [u, v] = turn(), a = aim * Math.PI / 180;
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(arrows, { d: `M${x - 4} ${y - 19}l4 -5l4 5M${x - 4} ${y + 19}l4 5l4 -5` });
    for (const e of [halo2, grip2]) svg.set(e, { cx: u, cy: v });
    arrow.to(u + Math.sin(a) * 8, v - Math.cos(a) * 8, u + Math.sin(a) * 50, v - Math.cos(a) * 50);
  }
  stage.drawn(draw);
  stage.numbers(() => { const { turned } = run(); return `angle to the coast: at sea **${Math.abs(aim)}°** | at the beach, on average **${Math.round(turned)}°**`; });
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { out = limit(Math.round(y - COAST), -34, 86); },
    axes: [{ label: 'How far the headland reaches out', min: -34, max: 86, step: 2, get: () => out, set: (v) => { out = v; }, say: (v) => (v < 0 ? `a bay, ${-v * M} m deep` : `${v * M} m`) }],
  });
  stage.handle({
    at: turn, way: 'sideways', to: (x) => { aim = limit(Math.round(Math.asin(limit((MID - x) / 62, -1, 1)) * 180 / Math.PI), -40, 40); },
    axes: [{ label: 'Direction of the waves', min: -40, max: 40, step: 1, get: () => aim, set: (v) => { aim = v; }, say: (v) => (v ? `${Math.abs(v)}° from the ${v > 0 ? 'left' : 'right'}` : 'straight on') }],
  });
  const put = (o, a) => () => { out = o; aim = a; stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { double: still(() => round(run().tip, 1) >= 2), bay: still(() => round(run().tip, 1) <= 0.7), turn: still(() => Math.abs(out) <= 12 && Math.abs(aim) >= 35) },
    solve: { double: put(78, 0), bay: put(-30, 0), turn: put(0, 38) },
  };
});
