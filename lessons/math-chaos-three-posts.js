// A small ball between three round posts. The finger aims, and the ball leaves through one of three gaps. The strip below has the way out for every aim, and however much it is enlarged, the borders never become clean.
visual('math-chaos-three-posts', (stage) => {
  const W = 360, H = 328, R = 55, SIDE = 160, CX = 180, LOW = 196, C = [[-SIDE / 2, 0], [SIDE / 2, 0], [0, SIDE * Math.sqrt(3) / 2]], START = 5; // the posts, from the middle between the two lower ones, y up
  const WIDE = 120 * TAU / 360, CELLS = 320, X0 = 20, TOP = 262, LANE = 11, MOST = 5, FAR = 60; // the strip: 120° at first, in 320 cells. It can be enlarged 5 times by 10
  let middle = 0, zoom = 0, aim = 0.34; // the aim is an angle from straight up, in radians
  const wide = (z = zoom) => WIDE / 10 ** z;

  /**
   * The way of a ball with no size, which is thrown back like light from a mirror: its points, and the gap it went through last (0 left, 1 right, 2 down).
   * Each hit makes an error several times as large. Checked with 33 digits: 1920 aims in the two closest views have the right way out and the right number of hits.
   */
  function shoot(angle) {
    let x = 0, y = START, u = Math.sin(angle), v = Math.cos(angle), last = -1, out = -1;
    const way = [[x, y]];
    /** The last of the three lines between two posts that is crossed before [until]. */
    const cross = (until) => {
      let best = -1;
      for (const [i, j, gap] of [[0, 1, 2], [1, 2, 1], [2, 0, 0]]) {
        const [px, py] = C[i], ex = C[j][0] - px, ey = C[j][1] - py, d = u * ey - v * ex;
        if (Math.abs(d) < 1e-14) continue;
        const t = ((px - x) * ey - (py - y) * ex) / d, s = ((px - x) * v - (py - y) * u) / d;
        if (t > 1e-9 && t < until && s > 0 && s < 1 && t > best) [best, out] = [t, gap];
      }
    };
    while (way.length <= FAR) {
      let t = Infinity, hit = -1;
      for (let i = 0; i < 3; i++) {
        if (i === last) continue;
        const dx = x - C[i][0], dy = y - C[i][1], b = dx * u + dy * v, q = b * b - dx * dx - dy * dy + R * R;
        if (q > 0 && b < 0 && -b - Math.sqrt(q) < t) [t, hit] = [-b - Math.sqrt(q), i];
      }
      cross(t);
      if (hit < 0) break;
      [x, y] = [x + u * t, y + v * t];
      const nx = (x - C[hit][0]) / R, ny = (y - C[hit][1]) / R, d = 2 * (u * nx + v * ny);
      [u, v, last] = [u - d * nx, v - d * ny, hit];
      way.push([x, y]);
    }
    return { way, hits: way.length - 1, out, end: [x + u * 500, y + v * 500] };
  }
  const place = (k, z = zoom, m = middle) => m + ((k + 0.5) / CELLS - 0.5) * wide(z), cell = () => limit(Math.round(((aim - middle) / wide() + 0.5) * CELLS - 0.5), 0, CELLS - 1);
  let strip = { key: '', outs: [] };
  const outs = () => { const key = `${zoom} ${middle}`; if (strip.key !== key) strip = { key, outs: Array.from({ length: CELLS }, (_, k) => shoot(place(k)).out) }; return strip.outs; };

  const svg = stage.svg(W, H, 'A ball that flies between three round posts, and a strip with the way out for each aim');
  const cut = svg.add('clipPath', { id: 'chaos-posts' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: 250 }));
  const field = svg.group({ 'clip-path': 'url(#chaos-posts)' }), see = ([x, y]) => `${(CX + x).toFixed(1)} ${(LOW - y).toFixed(1)}`;
  const COLORS = ['a', 'b', 'd'], NAMES = ['left', 'right', 'down'];
  for (const [x, y] of C) { field.add('circle', { cx: CX + x, cy: LOW - y, r: R, class: 'f area', style: 'fill-opacity:.22' }); field.add('circle', { cx: CX + x, cy: LOW - y, r: R, class: 'f bold' }); }
  const way = field.add('path', { style: 'stroke-width:2.5;stroke-linejoin:round' }), hits = field.group(), ball = svg.add('circle', { cx: CX, cy: LOW - START, r: 6, class: 'e dot' });
  [[42, 112, 'Left'], [318, 112, 'Right'], [180, 243, 'Down']].forEach(([x, y, name], k) => svg.add('text', { x, y, class: `${COLORS[k]} strong middle`, style: 'paint-order:stroke;stroke:var(--card);stroke-width:5px' }, name));
  // The strip has a lane for each way out, so that it can be read without the colors.
  svg.add('rect', { x: X0, y: TOP, width: CELLS, height: LANE * 3, class: 'f area plain', style: 'fill-opacity:.12' });
  const lanes = COLORS.map((c) => svg.add('path', { class: `${c} solid plain` })), stem = svg.add('path', { class: 'e bold' });
  const halo = svg.add('circle', { cy: TOP + LANE * 3 + 15, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: TOP + LANE * 3 + 15, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const s = shoot(aim), list = outs(), d = ['', '', ''];
    svg.set(way, { d: `M${[...s.way, s.end].map(see).join('L')}`, class: COLORS[s.out] ?? 'f' });
    hits.clear();
    for (const p of s.way.slice(1)) { const [x, y] = see(p).split(' '); hits.add('circle', { cx: x, cy: y, r: 4, class: 'e dot', style: 'stroke-width:1' }); }
    for (let k = 0, from = 0; k < CELLS; k++) if (list[k + 1] !== list[k]) { if (list[k] >= 0) d[list[k]] += `M${X0 + from} ${TOP + list[k] * LANE}H${X0 + k + 1}v${LANE}H${X0 + from}Z`; from = k + 1; }
    lanes.forEach((e, i) => svg.set(e, { d: d[i] }));
    const x = X0 + cell() + 0.5;
    svg.set(stem, { d: `M${x} ${TOP - 5}V${TOP + LANE * 3 + 15}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
  });
  const times = () => (zoom ? `strip ${'1'.padEnd(zoom + 1, '0').replace(/\B(?=(\d{3})+$)/g, zoom > 3 ? '\u00a0' : '')} times closer${zoom === MOST ? ', the closest' : ''}` : 'strip: all aims');
  stage.numbers(() => { const s = shoot(aim); return `**${s.hits}** ${s.hits === 1 ? 'hit' : 'hits'} | ${s.out < 0 ? 'still inside' : `out: [${COLORS[s.out]}:${NAMES[s.out]}]`} | ${times()}`; });
  const set = (k) => { aim = place(limit(Math.round(k), 0, CELLS - 1)); };
  stage.handle({ at: () => [X0 + cell() + 0.5, TOP + LANE * 3 + 15], to: (x) => set(x - X0 - 0.5), way: 'sideways', axes: [{ label: 'Aim, along the strip', min: 0, max: CELLS - 1, step: 1, get: cell, set, say: () => { const s = shoot(aim); return `${s.hits} hits, out ${NAMES[s.out] ?? 'nowhere'}`; } }] });
  const closer = () => { if (zoom < MOST) { zoom++; middle = aim; } }, back = () => { if (zoom) { zoom--; middle = zoom ? limit(aim, -WIDE / 2, WIDE / 2) : 0; } };
  stage.buttons([['10 times closer', closer], ['Back', back]]);
  /** The cell after which the way out changes, nearest to the middle of the strip. */
  const border = () => { const o = outs(); let best = -1; for (let k = 0; k < CELLS - 1; k++) if (o[k] !== o[k + 1] && Math.abs(k - 160) < Math.abs(best - 160)) best = k; return best; };
  const many = () => zoom >= 3 && new Set(outs().filter((o) => o >= 0)).size === 3;
  return {
    checks: { down: () => { const s = shoot(aim); return s.hits >= 3 && s.out === 2 && !stage.held; }, five: () => shoot(aim).hits >= 6 && !stage.held, deep: () => many() && !stage.held },
    solve: {
      down: () => { const k = outs().findIndex((_, i) => { const s = shoot(place(i)); return s.hits >= 3 && s.out === 2; }); set(k); stage.update(); },
      five: () => { let best = 0; for (let k = 0; k < CELLS; k++) if (shoot(place(k)).hits > shoot(place(best)).hits) best = k; set(best); stage.update(); },
      deep: () => { while (zoom < 3) { set(border()); closer(); } stage.update(); },
    },
    film: {
      deep: async (film) => { for (let n = 0; n < 3; n++) { await film.set(0, border()); await film.press('10 times closer', 0.2); } },
    },
  };
});
