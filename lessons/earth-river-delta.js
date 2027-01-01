// A river that builds land into the sea. What it carries falls at its mouth, so its way gets longer, until a shorter way to the sea opens at the side and it jumps.
// Waves move the sand along the shore and smooth it. A small model on a grid: the same each time.
visual('earth-river-delta', (stage) => {
  const COLS = 72, ROWS = 54, CELL = 5, W = 360, H = 270, ALL = COLS * ROWS, END = 4000, STEP = 40, DAM = 2400; // a cell is 500 m wide
  const FIRST = [36, 5]; // from here on the river can choose its way
  let year = 0, waves = 2, dam = false;

  // ---- The numbers ----
  const coast = (x) => 11 + 0.8 * Math.sin(x * 0.16 + 1) + 0.5 * Math.sin(x * 0.41);
  const old = Uint8Array.from({ length: ALL }, (_, i) => (Math.floor(i / COLS) < coast(i % COLS) ? 1 : 0));
  /** The mean around each cell. Beyond the edge it goes on as at the edge. */
  function blur(f, times) {
    let a = Float32Array.from(f), b = new Float32Array(ALL);
    for (let n = 0; n < times; n++) {
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const i = x + y * COLS; b[i] = (a[x ? i - 1 : i] + 2 * a[i] + a[x < COLS - 1 ? i + 1 : i]) / 4; }
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const i = x + y * COLS; a[i] = (b[y ? i - COLS : i] + 2 * b[i] + b[y < ROWS - 1 ? i + COLS : i]) / 4; }
    }
    return a;
  }
  /** Everything after each STEP of years: { land, way, arms, jumps }. */
  let past = null, key = '';
  function history() {
    if (key === `${waves} ${dam}`) return past;
    key = `${waves} ${dam}`;
    let seed = 21, land = Uint8Array.from(old), angle = 0, arms = [], jumps = 0;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    const dry = (x, y) => y < 0 || (x >= 0 && x < COLS && y < ROWS && land[Math.floor(x) + Math.floor(y) * COLS] === 1);
    /** How far it is to the sea from the first point, in a direction: 0 is straight down the map. */
    const far = (a) => { let r = 0; while (r < 60 && dry(FIRST[0] + 0.5 + r * Math.sin(a), FIRST[1] + 0.5 + r * Math.cos(a))) r += 0.5; return r; };
    /** The river goes on from its end until it reaches the sea, winding a little. */
    const grow = (way) => {
      let [x, y] = way.at(-1);
      for (let n = 0; n < 90 && dry(x, y); n++) {
        angle = limit(angle + (random() - 0.5) * 0.5, -1.35, 1.35);
        const a = (angle + Math.atan2(x - FIRST[0], Math.max(1, y - FIRST[1] + 3)) * 0.5) / 1.5;
        [x, y] = [x + Math.sin(a), y + Math.cos(a)];
        way.push([x, y]);
      }
      return way;
    };
    let way = grow([[...FIRST]]);
    past = [{ land, way, arms, jumps }];
    for (let t = STEP; t <= END; t += STEP) {
      land = Uint8Array.from(land);
      way = way.map((p) => [...p]);
      const brings = dam && t > DAM ? 1 : 9, [mx, my] = way.at(-1), a = Math.atan2(mx - way.at(-Math.min(6, way.length))[0], my - way.at(-Math.min(6, way.length))[1]);
      // What the river brings falls near its mouth, more in front of it than at the sides, and only where land is beside it.
      for (let n = 0; n < brings; n++) {
        let best = -1, least = 1e9;
        for (let y = Math.max(1, Math.floor(my) - 9); y < Math.min(ROWS - 1, my + 9); y++) {
          for (let x = Math.max(1, Math.floor(mx) - 9); x < Math.min(COLS - 1, mx + 9); x++) {
            const i = x + y * COLS;
            if (land[i] || !(land[i - 1] || land[i + 1] || land[i - COLS] || land[i + COLS])) continue;
            const dx = x + 0.5 - mx, dy = y + 0.5 - my, on = dx * Math.sin(a) + dy * Math.cos(a), side = dx * Math.cos(a) - dy * Math.sin(a), cost = Math.hypot(on * (on > 0 ? 0.8 : 1.1), side * 1.5) + random() * 1.2;
            if (cost < least) [least, best] = [cost, i];
          }
        }
        if (best >= 0) land[best] = 1;
      }
      // Waves take from what sticks out and fill what lies back, and the land stays as much as it was. The ground sinks and the sea takes a little.
      const fresh = land.reduce((s, v, i) => s + (v && !old[i] ? 1 : 0), 0), gone = Math.round(fresh * 0.014 + random() * 0.5);
      if (waves || gone) {
        const soft = blur(land, 1 + waves * 2), mix = waves / 4, list = [];
        for (let i = 0; i < ALL; i++) if (!old[i] && soft[i] > 0.02 && soft[i] < 0.98) list.push(i);
        const score = (i) => soft[i] * (0.15 + mix) + land[i] * (waves ? 0.34 - 0.07 * waves : 0.6), keep = list.reduce((s, i) => s + land[i], 0) - gone;
        list.sort((p, q) => score(q) - score(p));
        list.forEach((i, n) => { land[i] = n < keep ? 1 : 0; });
      }
      // The river ends where the sea begins now, or goes on over the land it made.
      const wet = way.findIndex(([x, y]) => !dry(x, y));
      if (wet > 0) way.length = wet + 1;
      grow(way);
      let short = [1e9, 0];
      const from = Math.atan2(way.at(-1)[0] - FIRST[0], way.at(-1)[1] - FIRST[1]);
      for (let g = -1.35; g <= 1.35; g += 0.05) { if (Math.abs(g - from) < 0.35) continue; const r = (far(g - 0.2) + far(g - 0.1) + far(g) + far(g + 0.1) + far(g + 0.2)) / 5; if (r < short[0]) short = [r, g]; }
      if (way.length > short[0] * 1.4 + 4 || way.at(-1)[1] > ROWS - 9) {
        arms = [...arms.slice(-3), way];
        jumps++;
        angle = short[1];
        way = [[...FIRST]];
        while (dry(...way.at(-1)) && way.length < 90) { const [x, y] = way.at(-1); way.push([x + Math.sin(angle + 0.14 * Math.sin(way.length * 0.5)), y + Math.cos(angle + 0.14 * Math.sin(way.length * 0.5))]); }
      }
      past.push({ land, way, arms, jumps });
    }
    return past;
  }
  const now = () => history()[year / STEP];
  const fresh = (h = now()) => h.land.reduce((s, v, i) => s + (v && !old[i] ? 1 : 0), 0) * 0.25; // in km²

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A river that flows into the sea, seen from above, and the land that it builds there');
  const clip = svg.add('clipPath', { id: 'earth-delta-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-delta-clip)' });
  map.add('rect', { width: W, height: H, class: 'a area plain', style: 'fill-opacity:.26' });
  /** The outline of a field where it is over one half. */
  function outline(f) {
    const next = new Map(), at = (x, y) => (y < -1 || x < -1 || x > COLS || y > ROWS ? 0 : f[limit(x, 0, COLS - 1) + limit(y, 0, ROWS - 1) * COLS]);
    const cut = (x1, y1, x2, y2) => { const a = at(x1, y1), k = limit((0.5 - a) / (at(x2, y2) - a), 0.02, 0.98); return `${((x1 + (x2 - x1) * k + 0.5) * CELL).toFixed(1)} ${((y1 + (y2 - y1) * k + 0.5) * CELL).toFixed(1)}`; };
    for (let y = -2; y <= ROWS; y++) {
      for (let x = -2; x <= COLS; x++) {
        const k = (at(x, y) > 0.5 ? 8 : 0) + (at(x + 1, y) > 0.5 ? 4 : 0) + (at(x + 1, y + 1) > 0.5 ? 2 : 0) + (at(x, y + 1) > 0.5 ? 1 : 0);
        if (!k || k === 15) continue;
        const T = () => cut(x, y, x + 1, y), R = () => cut(x + 1, y, x + 1, y + 1), B = () => cut(x, y + 1, x + 1, y + 1), L = () => cut(x, y, x, y + 1);
        for (const [a, b] of { 1: [[B, L]], 2: [[R, B]], 3: [[R, L]], 4: [[T, R]], 5: [[T, L], [B, R]], 6: [[T, B]], 7: [[T, L]], 8: [[L, T]], 9: [[B, T]], 10: [[L, B], [R, T]], 11: [[R, T]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]] }[k]) next.set(a(), b());
      }
    }
    let d = '';
    while (next.size) {
      let p = next.keys().next().value, pen = 'M';
      while (next.has(p)) { const q = next.get(p); next.delete(p); d += `${pen}${p}`; pen = 'L'; p = q; }
      d += 'Z';
    }
    return d;
  }
  const made = map.add('path', { style: 'fill:color-mix(in srgb, var(--warn) 42%, var(--card));stroke:var(--warn);stroke-width:1.5' }), rings = map.group();
  map.add('path', { d: outline(blur(old, 1)), style: 'fill:color-mix(in srgb, var(--good) 24%, var(--card));stroke:var(--good);stroke-width:1.5' });
  const shore = svg.add('clipPath', { id: 'earth-delta-shore' }), dryland = svg.add('path');
  shore.append(dryland, svg.add('rect', { width: W, height: 50 }));
  const arms = map.group({ 'clip-path': 'url(#earth-delta-shore)' }), stream = map.add('path', { class: 'a', style: 'stroke-width:5' }), wall = map.add('path', { class: 'c heavy', d: 'M168 14H194' });
  svg.add('text', { x: 12, y: 24, class: 'd' }, 'old land');
  svg.add('text', { x: 12, y: H - 12, class: 'a' }, 'sea');
  svg.add('path', { d: `M${W - 112} ${H - 12}v-6m0 3h50m0 -3v6`, style: 'stroke:var(--text)' });
  svg.add('text', { x: W - 54, y: H - 11 }, '5 km');
  const wallText = svg.add('text', { x: 202, y: 19, class: 'c' }, 'dam'), jumpText = svg.add('text', { x: W - 12, y: 24, class: 'end' });
  const line = (way) => `M${(FIRST[0] + 0.5) * CELL} 0L${way.map(([x, y]) => `${((x + 0.5) * CELL).toFixed(1)} ${((y + 0.5) * CELL).toFixed(1)}`).join('L')}`;
  function draw() {
    const all = history(), h = now();
    const d = outline(blur(h.land, 1));
    for (const e of [made, dryland]) svg.set(e, { d });
    // The shore as it was, each 1000 years.
    rings.clear();
    for (let y = 1000; y < year; y += 1000) rings.add('path', { d: outline(blur(all[y / STEP].land, 1)), style: 'stroke:var(--warn);stroke-opacity:.5;stroke-width:1' });
    arms.clear();
    h.arms.forEach((w) => arms.add('path', { d: line(w), class: 'a', style: 'stroke-width:2;stroke-opacity:.6' }));
    svg.set(stream, { d: line(h.way) });
    for (const e of [wall, wallText]) svg.show(e, dam && year > DAM);
    svg.set(jumpText, {}, h.jumps ? `new ways: ${h.jumps}` : '');
  }
  stage.drawn(draw);
  stage.numbers(() => `New land: **${say(fresh(), 0)} km²** | the river's way through it: ${say(now().way.length * 0.5, 0)} km`);
  stage.slider({ label: 'Years that pass', color: 'e', min: 0, max: END, step: STEP, get: () => year, set: (v) => { year = v; }, say: (v) => `${v} years` });
  stage.slider({ label: 'Waves', color: 'a', min: 0, max: 4, step: 1, get: () => waves, set: (v) => { waves = v; }, say: (v) => ['none', 'small', 'medium', 'large', 'very large'][v] });
  stage.choice({ label: 'What the river brings', options: ['No dam', `Dam in year ${DAM}`], get: () => (dam ? 1 : 0), set: (i) => { dam = !!i; } });
  const set = (y, w, d) => () => { [year, waves, dam] = [y, w, d]; stage.update(); };
  return {
    checks: {
      grow: () => year >= 400 && fresh() >= 15,
      fingers: () => waves === 0 && year >= 2000 && !dam,
      waves: () => waves === 4 && year >= 3000 && !dam,
      dam: () => dam && year === END,
    },
    solve: { grow: set(800, 2, false), fingers: set(2400, 0, false), waves: set(END, 4, false), dam: set(END, 2, true) },
  };
});
