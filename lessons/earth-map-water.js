// Lines of equal height: an island seen from the side and from above. A finger lets the water rise, and at each 20 m the shore leaves a line on the map.
visual('earth-map-water', (stage) => {
  const W = 360, MH = 184, SEA = 118, UP = 0.68, TOP = 134, STEP = 20, MOST = 136; // MH: the height of the map. SEA: where the sea is in the side view. TOP: where the map begins
  const bump = (x, y, cx, cy, a, b) => Math.exp(-((x - cx) ** 2) / (2 * a * a) - (y - cy) ** 2 / (2 * b * b));
  /** The height over the sea in meters, at a place of the map. */
  const h = (x, y) => 168 * bump(x, y, 128, 96, 46, 40) + 118 * bump(x, y, 250, 86, 35, 36) + 14 * bump(x, y, 190, 130, 60, 20) - 20;
  /** The line where h(x, y) is v, as the d of a path: cut out of a grid, put together cell by cell, and drawn through the middles of its pieces. */
  const S = 6, grid = Array.from({ length: Math.ceil(W / S) + 1 }, (_, i) => Array.from({ length: Math.ceil(MH / S) + 1 }, (_, j) => h(i * S, j * S)));
  function trace(v) {
    const spots = new Map(), links = new Map(), ends = (a, b) => links.set(a, [...(links.get(a) ?? []), b]);
    for (let i = 0; i + 1 < grid.length; i++) for (let j = 0; j + 1 < grid[0].length; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
      c.forEach((p, k) => {
        const q = c[(k + 1) % 4], a = grid[p[0]][p[1]] - v, b = grid[q[0]][q[1]] - v;
        if ((a < 0) === (b < 0)) return;
        const t = a / (a - b), key = [p, q].map(String).sort().join(' ');
        spots.set(key, [(p[0] + (q[0] - p[0]) * t) * S, (p[1] + (q[1] - p[1]) * t) * S]);
        cut.push(key);
      });
      for (let k = 0; k + 1 < cut.length; k += 2) { ends(cut[k], cut[k + 1]); ends(cut[k + 1], cut[k]); }
    }
    const seen = new Set(), words1 = (p) => p.map((n) => round(n, 1)).join(' '), mid = (p, q) => words1([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    // Lines that leave the map first, from one end to the other, then the closed ones.
    return [...links.keys()].sort((a, b) => links.get(a).length - links.get(b).length).map((start) => {
      const row = [];
      for (let k = start; k && !seen.has(k); k = links.get(k).find((n) => !seen.has(n))) { seen.add(k); row.push(spots.get(k)); }
      if (row.length < 3) return '';
      const n = row.length, closed = links.get(start).length === 2;
      if (closed) return `M${mid(row[n - 1], row[0])}${row.map((p, k) => `Q${words1(p)} ${mid(p, row[(k + 1) % n])}`).join('')}Z`;
      return `M${words1(row[0])}${row.slice(1, -1).map((p, k) => `Q${words1(p)} ${mid(p, row[k + 2])}`).join('')}L${words1(row[n - 1])}`;
    }).join('');
  }
  // From the side one sees the highest point of each line from front to back.
  const side = Array.from({ length: W / 2 + 1 }, (_, i) => Math.max(...Array.from({ length: MH / 2 + 1 }, (_, j) => h(i * 2, j * 2))));
  const most = (from, to) => Math.max(...side.slice(from / 2, to / 2)), LEFT = most(0, 180), RIGHT = most(200, 360), PASS = Math.min(...side.slice(64, 125));
  let level = 14, left = 14; // left: the highest that the water has been

  const svg = stage.svg(W, TOP + MH, 'An island from the side above, and as a map below, with water around it');
  const Y = (v) => SEA - v * UP;
  const cut = (id, y, tall) => { const c = svg.add('clipPath', { id }); c.append(svg.add('rect', { x: 0, y, width: W, height: tall, rx: 10 })); return svg.group({ 'clip-path': `url(#${id})` }); };
  const view = cut('map-water-side', 0, SEA + 10), map = cut('map-water-top', TOP, MH).group({ transform: `translate(0 ${TOP})` });
  view.add('path', { d: `M0 ${SEA + 12}${side.map((v, i) => `L${i * 2} ${round(Y(v), 1)}`).join('')}V${SEA + 12}Z`, class: 'd area bold' });
  const water = view.add('rect', { x: 0, width: W, class: 'a area plain', style: 'fill-opacity:.5' }), face = view.add('path', { class: 'a bold' });
  map.add('rect', { x: 0, y: 0, width: W, height: MH, class: 'a area plain', style: 'fill-opacity:.5' });
  const land = map.add('path', { style: 'fill:var(--card);stroke:none' }), green = map.add('path', { class: 'd area', style: 'stroke:none' });
  const all = Array.from({ length: Math.floor(MOST / STEP) + 1 }, (_, i) => ({ v: i * STEP, line: map.add('path', { d: trace(i * STEP), style: `stroke:var(--text);stroke-opacity:.75;stroke-width:${i % 5 ? 1.2 : 2}` }) }));
  const shore = map.add('path', { class: 'a heavy' });
  // The height is written on the line, to the left of the large hill.
  for (const l of all) {
    let far = 0;
    while (h(128 - far, 96) > l.v && far < 200) far += 0.5;
    l.name = map.add('text', { x: 128 - far, y: 100, class: 'middle', style: 'font-size:11px' }, l.v);
    l.wanted = l.v % 40 === 0 && l.v > 0;
  }
  const falls = svg.add('path', { class: 'a dashed', style: 'stroke-opacity:.8' });
  svg.add('text', { x: 8, y: 16 }, 'from the side');
  svg.add('text', { x: 8, y: TOP + 17 }, 'map');
  const HX = 334, halo = svg.add('circle', { cx: HX, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: HX, r: 8, class: 'a grip' }), says = svg.add('text', { x: HX + 14, class: 'a strong end' });

  function draw() {
    const y = Y(level), d = trace(level);
    svg.set(water, { y, height: Math.max(0, SEA + 12 - y) });
    svg.set(face, { d: `M0 ${y}H${W}` });
    for (const e of [land, green, shore]) svg.set(e, { d });
    for (const l of all) { svg.show(l.line, l.v <= left); svg.show(l.name, l.wanted && l.v <= left); }
    // Straight down from where the water meets the hills in the side view to the ends of the shore on the map.
    const ends = side.flatMap((v, i) => (i && (v < level) !== (side[i - 1] < level) ? [(i - (v - level) / (v - side[i - 1])) * 2] : []));
    svg.set(falls, { d: ends.map((x) => `M${round(x, 1)} ${y + 3}V${TOP + 90}`).join('') });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    svg.set(says, { y: y < 38 ? y + 32 : y - 20 }, `${level} m`);
  }
  stage.drawn(draw);
  const count = () => (level >= LEFT ? 0 : level > RIGHT ? 1 : level > PASS ? 2 : 1);
  stage.numbers(() => `[a:Water] at ${level} m | ${count() === 2 ? 'two islands' : 'one island'} | ${Math.floor(left / STEP) + 1} line${left < STEP ? '' : 's'} on the map`);
  const set = (v) => { level = limit(Math.round(v / 2) * 2, 0, MOST); left = Math.max(left, level); };
  stage.handle({
    at: () => [HX, Y(level)], way: 'upright', to: (x, y) => { const v = (SEA - y) / UP, line = Math.round(v / STEP) * STEP; set(Math.abs(v - line) < 4 ? line : v); }, // a finger stops at the heights that have a line
    axes: [{ label: 'How high the water stands', min: 0, max: MOST, step: 2, get: () => level, set, say: (v) => `${v} m` }],
  });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { sixty: () => level === 60, two: () => count() === 2 && level > PASS + 2, one: () => level > RIGHT + 2 },
    solve: { sixty: go(60), two: go(86), one: go(124) },
  };
});
