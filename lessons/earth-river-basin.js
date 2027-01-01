// The land that a river gets its water from. An invented country, made by the rule that makes real valleys: the ground rises slowly everywhere, and running
// water wears it down, more where more water comes together and where it is steeper. The finger puts a point on it: all land above it lights up.
visual('earth-river-basin', (stage) => {
  const COLS = 60, ROWS = 44, CELL = 6, W = COLS * CELL, H = ROWS * CELL, ALL = COLS * ROWS; // a cell is 1 km by 1 km
  const FLOW = 0.01; // m³/s from each km²: about 315 mm of water in a year

  // ---- The land ----
  let seed = 11;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const coast = (x) => 36.5 + 2.2 * Math.sin(x * 0.13 + 0.6) + 1.3 * Math.sin(x * 0.37 + 2);
  const sea = Array.from({ length: ALL }, (_, i) => Math.floor(i / COLS) > coast(i % COLS));
  const high = sea.map((s, i) => (s ? 0 : 0.5 + random() * 0.6 + 0.02 * (38 - Math.floor(i / COLS))));
  const beside = Array.from({ length: ALL }, (_, i) => {
    const x = i % COLS, y = Math.floor(i / COLS), out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < COLS && y + dy >= 0 && y + dy < ROWS) out.push([i + dx + dy * COLS, Math.hypot(dx, dy)]);
    return out;
  });
  let down, order, area;
  /** Where the water of each cell goes: to the steepest neighbor, and out of a hollow over its lowest edge. order is from the sea up. */
  function drain() {
    down = new Int32Array(ALL).fill(-1);
    order = [];
    const done = sea.map((s) => s), full = [...high], edge = new Set();
    for (let i = 0; i < ALL; i++) if (sea[i] && beside[i].some(([n]) => !sea[n])) edge.add(i);
    // From the sea inland, always on from the lowest place reached so far. A list kept in order is quick enough for 2600 cells.
    const list = [...edge];
    while (list.length) {
      const i = list.pop();
      if (!sea[i]) order.push(i);
      for (const [n] of beside[i]) {
        if (done[n]) continue;
        done[n] = true;
        full[n] = Math.max(high[n], full[i] + 1e-5);
        let a = 0, b = list.length;
        while (a < b) { const m = (a + b) >> 1; if (full[list[m]] > full[n]) a = m + 1; else b = m; }
        list.splice(a, 0, n);
      }
    }
    for (const i of order) {
      let best = 0;
      for (const [n, far] of beside[i]) { const s = (full[i] - full[n]) / far; if (s > best) [best, down[i]] = [s, n]; }
    }
    area = new Float64Array(ALL);
    for (let k = order.length - 1; k >= 0; k--) { const i = order[k]; area[i] += 1; area[down[i]] += area[i]; }
  }
  for (let round_ = 0; round_ < 26; round_++) {
    drain();
    for (const i of order) { const f = 0.35 * Math.sqrt(area[i]); high[i] = (high[i] + 0.35 + f * high[down[i]]) / (1 + f); }
  }
  drain();
  const mouth = new Int32Array(ALL).fill(-1);
  for (const i of order) mouth[i] = sea[down[i]] ? i : mouth[down[i]];
  const largest = order.reduce((a, b) => (area[b] > area[a] ? b : a));

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A map of hills and rivers by the sea, with a point that can be moved over the land');
  /** The outline of where value(x, y) is over [level], with its corners cut. */
  function outline(value, level) {
    const next = new Map(), at = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : value(x, y));
    const cut = (x1, y1, x2, y2) => { const a = at(x1, y1), b = at(x2, y2), k = limit((level - a) / (b - a), 0.02, 0.98); return `${((x1 + (x2 - x1) * k + 0.5) * CELL).toFixed(1)} ${((y1 + (y2 - y1) * k + 0.5) * CELL).toFixed(1)}`; };
    for (let y = -1; y < ROWS; y++) {
      for (let x = -1; x < COLS; x++) {
        const k = (at(x, y) > level ? 8 : 0) + (at(x + 1, y) > level ? 4 : 0) + (at(x + 1, y + 1) > level ? 2 : 0) + (at(x, y + 1) > level ? 1 : 0);
        if (!k || k === 15) continue;
        const T = () => cut(x, y, x + 1, y), R = () => cut(x + 1, y, x + 1, y + 1), B = () => cut(x, y + 1, x + 1, y + 1), L = () => cut(x, y, x, y + 1);
        const ways = { 1: [[B, L]], 2: [[R, B]], 3: [[R, L]], 4: [[T, R]], 5: [[T, L], [B, R]], 6: [[T, B]], 7: [[T, L]], 8: [[L, T]], 9: [[B, T]], 10: [[L, B], [R, T]], 11: [[R, T]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]] }[k];
        for (const [a, b] of ways) next.set(a(), b());
      }
    }
    let d = '';
    while (next.size) {
      const [first] = next.keys();
      let p = first;
      d += 'M';
      while (next.has(p)) { const q = next.get(p); next.delete(p); d += `${d.endsWith('M') ? '' : 'L'}${p}`; p = q; }
      d += 'Z';
    }
    return d;
  }
  const X = (i) => (i % COLS + 0.5) * CELL, Y = (i) => (Math.floor(i / COLS) + 0.5) * CELL;
  const half = (i, k) => `${((X(i) + X(k)) / 2).toFixed(1)} ${((Y(i) + Y(k)) / 2).toFixed(1)}`;
  svg.add('rect', { width: W, height: H, rx: 8, class: 'a area plain', style: 'fill-opacity:.28' });
  const clip = svg.add('clipPath', { id: 'earth-basin-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-basin-clip)' });
  const top = Math.max(...high);
  map.add('path', { d: outline((x, y) => coast(x) - y + 0.5, 0), style: 'fill:var(--card);stroke:var(--muted);stroke-width:1' });
  for (let k = 1; k <= 6; k++) map.add('path', { d: outline((x, y) => high[x + y * COLS], top * k / 7), class: 'f area', style: 'fill-opacity:.1;stroke-opacity:.35;stroke-width:.8' });
  const land = map.add('path', { class: 'e area', style: 'fill-opacity:.38;stroke-width:2' });
  // The rivers in five widths, each way from the middle between two cells to the next middle.
  const wide = ['', '', '', '', ''];
  for (const i of order) {
    if (area[i] < 6) continue;
    const k = Math.min(4, Math.floor(Math.log2(area[i] / 6) / 1.5)), r = down[i];
    wide[k] += sea[r] ? `M${X(i)} ${Y(i)}L${half(i, r)}` : `M${half(i, r)}Q${X(r)} ${Y(r)} ${half(r, down[r])}`;
  }
  wide.forEach((d, k) => map.add('path', { d, class: 'a', style: `stroke-width:${[0.8, 1.3, 2, 3, 4.4][k]};stroke-linecap:round` }));
  const way = map.add('path', { class: 'c bold', style: 'stroke-linejoin:round;stroke-linecap:round' });
  svg.add('text', { x: W - 10, y: H - 10, class: 'a end' }, 'sea');
  svg.add('path', { d: `M12 ${H - 10}v-6m0 3h60m0 -3v6`, style: 'stroke:var(--text)' });
  svg.add('text', { x: 80, y: H - 9 }, '10 km');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const START = largest; // the point starts halfway up the largest river
  let at = START;
  for (let n = 0; n < 24; n++) at = order.filter((i) => down[i] === at).reduce((a, b) => (area[b] > area[a] ? b : a));
  const start = at;
  /** All cells whose water comes through cell i, itself too. */
  function above(i) {
    const in_ = new Uint8Array(ALL);
    in_[i] = 1;
    for (const k of order) if (in_[down[k]]) in_[k] = 1;
    return in_;
  }
  function draw() {
    const in_ = above(at);
    svg.set(land, { d: outline((x, y) => in_[x + y * COLS], 0.5) });
    let d = `M${X(at)} ${Y(at)}`, i = at;
    while (!sea[i]) { const n = down[i]; d += sea[n] ? `L${half(i, n)}` : `Q${X(i)} ${Y(i)} ${half(i, n)}`; i = n; }
    svg.set(way, { d });
    for (const e of [halo, grip]) svg.set(e, { cx: X(at), cy: Y(at) });
  }
  const column = (x) => limit(Math.floor(x), 1, COLS - 2); // not in the outermost row of cells, where half of the point would be cut off
  /** The land cell at column x and row y, or the last one before the sea. */
  const cell = (x, y) => { let i = column(x) + limit(Math.floor(y), 1, ROWS - 2) * COLS; while (sea[i]) i -= COLS; return i; };
  stage.drawn(draw);
  const size = (i) => `${area[i]} km²`, water = (i) => { const q = area[i] * FLOW; return q < 1 ? `${say(q * 1000, 0)} liters` : `${say(q, 1)} m³`; };
  stage.numbers(() => `Land above the point: **${size(at)}** | brings about ${water(at)} a second`);
  stage.handle({
    at: () => [X(at), Y(at)],
    to: (x, y) => {
      const near = cell(x / CELL, y / CELL), around = [near, ...beside[near].map(([n]) => n)].filter((i) => !sea[i] && i >= COLS && i % COLS && (i + 1) % COLS), best = around.reduce((a, b) => (area[b] > area[a] ? b : a));
      at = area[best] >= 40 ? best : near; // a finger finds a river, also if it is a little beside it
    },
    axes: [
      { label: 'How far east the point is', min: 1, max: COLS - 2, step: 1, get: () => at % COLS, set: (v) => { at = cell(v, Math.floor(at / COLS)); }, say: (v) => `${v} km, ${size(at)} above it` },
      { label: 'How far south the point is', min: 1, max: ROWS - 2, step: 1, get: () => Math.floor(at / COLS), set: (v) => { at = cell(at % COLS, v); }, say: (v) => `${v} km, ${size(at)} above it` },
    ],
  });
  const put = (i) => () => { at = i; stage.update(); };
  // For the tests: a place on a ridge in the largest area, and one in the next river's.
  const ridge = order.filter((i) => mouth[i] === largest && area[i] === 1 && i > 4 * COLS && i % COLS > 1 && i % COLS < COLS - 2).reduce((a, b) => (high[b] > high[a] ? b : a));
  const other = order.filter((i) => mouth[i] === i && i !== largest && !beside[largest].some(([n]) => n === i)).reduce((a, b) => (area[b] > area[a] ? b : a));
  return {
    checks: { // only where the finger lets go, not on its way
      ridge: () => !stage.held && area[at] <= 2,
      mouth: () => !stage.held && mouth[at] === largest && area[at] >= area[largest] * 0.97,
      other: () => !stage.held && mouth[at] !== largest && area[at] >= 30,
    },
    solve: { ridge: put(ridge), mouth: put(largest), other: put(other), start: put(start) },
  };
});
