// A weather map of an invented sea in the north: lines of equal pressure around a High and a Low. The finger moves a boat, and pulls the Low nearer to the High until the lines crowd.
// The wind comes from the slope of the pressure (geostrophic, at 50° north), and friction makes it slower and turns it a little toward the Low.
visual('earth-weather-map', (stage) => {
  const W = 360, H = 262, KM = 8, CELL = 6, NX = W / CELL, NY = Math.round(H / CELL) + 1, HIGH = [276, 92]; // a unit is 8 km
  let low = [88, 196], boat = [176, 62];
  const bell = (x, y, [cx, cy], wide) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * wide * wide));
  const pressure = (x, y) => 1012 + 17 * bell(x, y, HIGH, 76) - 27 * bell(x, y, low, 62);
  /** The wind at a place: [to the right, down] in m/s. */
  function wind(x, y) {
    const d = 2, gx = (pressure(x + d, y) - pressure(x - d, y)) / (2 * d), gy = (pressure(x, y + d) - pressure(x, y - d)) / (2 * d); // hPa for each unit
    const k = 100 / (KM * 1000) / 1.25 / 1.117e-4 * 0.7, c = Math.cos(20 / 360 * TAU), s = Math.sin(20 / 360 * TAU);
    // Along the lines with the lower pressure on the left, and turned by 20° toward it.
    const along = [-gy, gx].map((v) => v * -k), down = [-gx * k, -gy * k];
    return [along[0] * c + down[0] * s, along[1] * c + down[1] * s];
  }
  const speed = (x, y) => Math.hypot(...wind(x, y));
  const from = ([u, v]) => (Math.atan2(-u, v) / TAU * 360 + 360) % 360, NAMES = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
  const SAY = [[1.5, 'calm'], [5.4, 'a light wind'], [10.7, 'a fresh wind'], [17.1, 'a strong wind'], [24.4, 'a gale'], [99, 'a storm']], word = (v) => SAY.find(([top]) => v <= top)[1];

  const svg = stage.svg(W, H, 'A weather map: lines of equal pressure around a High and a Low, small arrows for the wind, and a boat');
  const clip = svg.add('clipPath', { id: 'weather-map' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#weather-map)' });
  map.add('rect', { width: W, height: H, class: 'a area plain', style: 'fill-opacity:.12' });
  const thin = map.add('path', { style: 'stroke:var(--muted);stroke-width:1.3' }), thick = map.add('path', { style: 'stroke:var(--text);stroke-width:1.8' });
  const flow = map.add('path', { class: 'a', style: 'stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round' });
  const tags = Array.from({ length: 8 }, () => map.add('text', { class: 'middle', style: 'fill:var(--text);font-size:12px;paint-order:stroke;stroke:var(--card);stroke-width:4;stroke-linejoin:round' }));
  const letters = [['H', 'c'], ['L', 'a']].map(([t, c]) => [map.add('text', { class: `middle strong ${c}`, style: 'font-size:22px;paint-order:stroke;stroke:var(--card);stroke-width:5;stroke-linejoin:round' }, t), map.add('text', { class: 'middle', style: 'fill:var(--text);paint-order:stroke;stroke:var(--card);stroke-width:4;stroke-linejoin:round' })]);
  const lowRing = map.add('circle', { r: 22, class: 'a halo' });
  map.add('path', { d: `M332 ${H - 16}v-28m-6 9l6 -11l6 11`, style: 'stroke:var(--text);stroke-width:2;stroke-linejoin:round' });
  map.add('text', { x: 345, y: H - 30, class: 'middle', style: 'fill:var(--text)' }, 'N');
  map.add('path', { d: `M12 ${H - 12}v-6m0 3h62.5m0 -3v6`, style: 'stroke:var(--text)' });
  map.add('text', { x: 82, y: H - 10, style: 'fill:var(--text)' }, '500 km');
  const gust = map.arrow('e heavy'), halo = map.add('circle', { r: 16, class: 'e halo' }), hull = map.add('path', { class: 'e grip', style: 'stroke-width:2;stroke-linejoin:round' });

  /** All lines of one pressure, as pieces through the cells of a grid. */
  function contour(grid, level) {
    let d = '';
    for (let j = 0; j < NY - 1; j++) {
      for (let i = 0; i < NX; i++) {
        const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], e = grid[j + 1][i], cut = [];
        const x = i * CELL, y = j * CELL, f = (p, q) => (level - p) / (q - p) * CELL;
        if ((a > level) !== (b > level)) cut.push([x + f(a, b), y]);
        if ((b > level) !== (c > level)) cut.push([x + CELL, y + f(b, c)]);
        if ((e > level) !== (c > level)) cut.push([x + f(e, c), y + CELL]);
        if ((a > level) !== (e > level)) cut.push([x, y + f(a, e)]);
        for (let k = 0; k + 1 < cut.length; k += 2) d += `M${cut[k][0].toFixed(1)} ${cut[k][1].toFixed(1)}L${cut[k + 1][0].toFixed(1)} ${cut[k + 1][1].toFixed(1)}`;
      }
    }
    return d;
  }
  let before = '';
  function lines() {
    const grid = Array.from({ length: NY }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => pressure(i * CELL, j * CELL)));
    let soft = '', bold = '', n = 0;
    // Numbers stand where a line from the Low to the lower edge, and one from the High to the upper right, crosses the lines.
    const ways = [[low, [low[0] < 180 ? -0.5 : 0.5, low[1] > 131 ? -0.87 : 0.87]], [HIGH, [0.35, 0.94]]];
    for (let p = 980; p <= 1032; p += 4) {
      const d = contour(grid, p);
      if (p % 20 === 0) bold += d; else soft += d;
    }
    for (const [[cx, cy], [ux, uy]] of ways) {
      let last = -30;
      for (let s = 38; s < 220 && n < 8; s += 1) {
        const x = cx + ux * s, y = cy + uy * s, p0 = pressure(x, y), p1 = pressure(x + ux, y + uy), level = Math.ceil(Math.min(p0, p1) / 4) * 4;
        if (x < 18 || x > W - 18 || y < 12 || y > H - 24) break;
        if (level > Math.max(p0, p1) || s - last < 21) continue;
        last = s;
        svg.set(tags[n], { x, y: y + 4 }, String(level));
        svg.show(tags[n++], true);
      }
    }
    for (; n < 8; n++) svg.show(tags[n], false);
    svg.set(thin, { d: soft });
    svg.set(thick, { d: bold });
    let w = '';
    for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) {
      const x = 24 + i * 45, y = 24 + j * 43, v = wind(x, y), s = Math.hypot(...v);
      if (s < 1.5) continue;
      const long = Math.min(3 + s * 1.1, 26), ux = v[0] / s, uy = v[1] / s, tx = x + ux * long / 2, ty = y + uy * long / 2, t = 5;
      w += `M${round(x - ux * long / 2, 1)} ${round(y - uy * long / 2, 1)}L${round(tx, 1)} ${round(ty, 1)}M${round(tx - ux * t - uy * t * 0.6, 1)} ${round(ty - uy * t + ux * t * 0.6, 1)}L${round(tx, 1)} ${round(ty, 1)}L${round(tx - ux * t + uy * t * 0.6, 1)} ${round(ty - uy * t - ux * t * 0.6, 1)}`;
    }
    svg.set(flow, { d: w });
    // The letters stand where the pressure is really highest and lowest, which shifts when the two come close.
    [[HIGH, 1], [low, -1]].map(([[x, y], s]) => { for (let n = 0; n < 80; n++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if ((pressure(x + dx, y + dy) - pressure(x, y)) * s > 0) { x += dx; y += dy; } return [x, y]; }).forEach(([x, y], k) => { svg.set(letters[k][0], { x, y: y + 5 }); svg.set(letters[k][1], { x, y: y + 20 }, String(Math.round(pressure(x, y)))); });
    svg.set(lowRing, { cx: low[0], cy: low[1] + 3 });
  }
  function draw() {
    const key = low.join();
    if (key !== before) { before = key; lines(); }
    const [x, y] = boat, v = wind(x, y), s = Math.hypot(...v), long = limit(s * 3, 0, 75);
    if (s > 0.8) gust.to(x - v[0] / s * long / 2, y - v[1] / s * long / 2, x + v[0] / s * (long / 2 + 12), y + v[1] / s * (long / 2 + 12), 13); else gust.show(false);
    svg.set(halo, { cx: x, cy: y });
    svg.set(hull, { d: `M${x - 10} ${y + 3}h20l-5 7h-10ZM${x - 1} ${y + 1}v-13l9 12Z` });
  }
  stage.drawn(draw);
  const report = () => { const v = wind(...boat), s = Math.hypot(...v); return `${word(s)}, ${say(s, 0)} m/s${s > 1.5 ? ` from the ${NAMES[Math.round(from(v) / 45) % 8]}` : ''}`; };
  stage.numbers(() => `Boat: ${Math.round(pressure(...boat))} hPa | **${report()}**`);
  const inside = ([x, y], m) => [Math.round(limit(x, m, W - m)), Math.round(limit(y, m, H - m))];
  /** The boat stays so far from the Low that a finger can hold each of them. Near an edge it goes round the Low to the nearest free place. */
  const putBoat = (x, y) => {
    const p = inside([x, y], 18), [lx, ly] = low, a = Math.atan2(p[1] - ly, p[0] - lx), free = ([u, v]) => u >= 18 && u <= W - 18 && v >= 18 && v <= H - 18;
    boat = p;
    if (Math.hypot(p[0] - lx, p[1] - ly) >= 62) return;
    for (let k = 0; k <= 36; k++) for (const s of [1, -1]) { const q = [lx + Math.cos(a + s * k * TAU / 72) * 64, ly + Math.sin(a + s * k * TAU / 72) * 64]; if (free(q)) { boat = inside(q, 18); return; } }
  };
  const putLow = (x, y) => { low = inside([limit(x, 50, 190), limit(y, 50, 200)], 30); putBoat(...boat); };
  const axes = (name, at, put, [x0, x1], [y0, y1], words) => [
    { label: `How far east ${name} is`, min: x0, max: x1, step: 2, get: () => at()[0], set: (v) => put(v, at()[1]), say: words },
    { label: `How far south ${name} is`, min: y0, max: y1, step: 2, get: () => at()[1], set: (v) => put(at()[0], v), say: words },
  ];
  stage.handle({ at: () => [low[0], low[1] + 3], to: (x, y) => putLow(x, y - 3), axes: axes('the Low', () => low, putLow, [50, 190], [50, 200], () => `${Math.round(Math.hypot(low[0] - HIGH[0], low[1] - HIGH[1]) * KM)} kilometers from the High`) });
  stage.handle({ at: () => boat, to: putBoat, axes: axes('the boat', () => boat, putBoat, [18, W - 18], [18, H - 18], report) });
  const solve = (b, l = [88, 196]) => () => { low = l; putBoat(...b); stage.update(); };
  const deg = () => from(wind(...boat));
  return {
    checks: { calm: () => !stage.held && speed(...boat) < 1.5 && pressure(...boat) > 1016, north: () => !stage.held && speed(...boat) >= 8 && (deg() <= 15 || deg() >= 345), storm: () => !stage.held && speed(...boat) >= 22 },
    solve: { calm: solve([276, 92]), north: solve([24, 168]), storm: solve([222, 116], [176, 132]) },
  };
});
