// A cut through a hill: a finger lays a line over the contour lines of a map, and below it the hill appears from the side, along this line and to the same scale.
visual('earth-map-slice', (stage) => {
  const W = 360, MH = 186, BASE = 290, M = 4, X0 = 14, LINES = 20; // M: meters for each unit, in all directions
  const bump = (x, y, cx, cy, a, b) => Math.exp(-((x - cx) ** 2) / (2 * a * a) - (y - cy) ** 2 / (2 * b * b));
  const TOP = [214, 94];
  /** The height in units, at a place of the map. The hill is long and gentle in the west, and short and steep in the east. */
  const high = (x, y) => 2 + 60 * bump(x, y, ...TOP, x < TOP[0] ? 92 : 25, 42), h = (x, y) => high(x, y) * M;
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
  let p = [58, 158], q = [150, 128];
  const size = () => Math.hypot(q[0] - p[0], q[1] - p[1]), on = (s) => [p[0] + (q[0] - p[0]) * s / size(), p[1] + (q[1] - p[1]) * s / size()];
  /** The steepest 12 units of the way: where they begin, and their angle. */
  function steepest() {
    let best = [0, 0];
    for (let s = 0; s <= size() - 12; s += 2) { const a = Math.abs(high(...on(s + 12)) - high(...on(s))) / 12; if (a > best[1]) best = [s, a]; }
    return [best[0], Math.atan(best[1]) * 360 / TAU];
  }
  const most = () => { let m = 0; for (let s = 0; s <= size(); s += 1) m = Math.max(m, h(...on(s))); return m; };

  const svg = stage.svg(W, BASE + 8, 'A map with the contour lines of a hill and a line across it. Below, the hill from the side along this line');
  const clip = svg.add('clipPath', { id: 'map-slice' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: MH, rx: 10 }));
  const map = svg.group({ 'clip-path': 'url(#map-slice)' });
  map.add('rect', { x: 0, y: 0, width: W, height: MH, class: 'd area plain', style: 'fill-opacity:.16' });
  for (let v = LINES; v < 250; v += LINES) map.add('path', { d: trace(v), class: 'f', style: v % 100 ? 'stroke-opacity:.75;stroke-width:1' : 'stroke-width:2.2' });
  for (const v of [100, 200]) { let x = TOP[0]; while (h(x, TOP[1]) > v) x -= 0.5; svg.add('text', { x: x - 2, y: TOP[1] + 4, class: 'middle' }, v); }
  svg.add('path', { d: `M${TOP[0] - 5} ${TOP[1] + 4}L${TOP[0]} ${TOP[1] - 5}L${TOP[0] + 5} ${TOP[1] + 4}Z`, style: 'fill:var(--text);stroke:none' });
  svg.add('path', { d: 'M300 172v-5m0 2.5h50m0 -2.5v5', style: 'stroke:var(--text)' });
  svg.add('text', { x: 325, y: 162, class: 'middle' }, '200 m');

  const Y = (v) => BASE - 2 - v / M;
  for (const v of [100, 200]) { svg.add('path', { d: `M${X0} ${Y(v)}H${W - 32}`, class: 'grid' }); svg.add('text', { x: W - 28, y: Y(v) + 4 }, v); }
  const body = svg.add('path', { class: 'd area plain' }), hairs = svg.add('path', { class: 'f', style: 'stroke-opacity:.5;stroke-width:1' }), ridge = svg.add('path', { class: 'e bold' }), hot = svg.add('path', { class: 'c', style: 'stroke-width:5' });
  svg.add('path', { d: `M${X0} ${BASE - 2}H${W - 32}`, class: 'axis' });
  const line = svg.add('path', { class: 'e bold' }), hotMap = svg.add('path', { class: 'c', style: 'stroke-width:5' }), marks = svg.add('path', { style: 'stroke:var(--text);stroke-width:4.5' }), dots = svg.add('path', { style: 'stroke:var(--text);stroke-width:5' });
  const ends = ['A', 'B'].map((name) => ({ halo: svg.add('circle', { r: 14, class: 'e halo' }), grip: svg.add('circle', { r: 9, class: 'e grip' }), name: svg.add('text', { class: 'e strong middle' }, name), foot: svg.add('text', { class: 'e strong middle' }, name) }));

  function draw() {
    const l = size(), all = Array.from({ length: 61 }, (_, k) => [l * k / 60, h(...on(l * k / 60))]), d = all.map(([s, v], k) => `${k ? 'L' : 'M'}${round(X0 + s, 1)} ${round(Y(v), 1)}`).join('');
    svg.set(ridge, { d });
    svg.set(body, { d: `${d}V${BASE - 2}H${X0}Z` });
    svg.set(line, { d: `M${p.join(' ')}L${q.join(' ')}` });
    // Each crossing with a line of the map, there and in the cut.
    const cuts = [];
    for (let s = 1; s <= l; s += 1) {
      const a = h(...on(s - 1)), b = h(...on(s)), v = Math.ceil(Math.min(a, b) / LINES) * LINES;
      if (v < Math.max(a, b) && v >= LINES) cuts.push([s - 1 + (v - a) / (b - a), v]);
    }
    svg.set(marks, { d: cuts.map(([s]) => `M${on(s).map((n) => round(n, 1)).join(' ')}h0.01`).join('') });
    svg.set(dots, { d: cuts.map(([s, v]) => `M${round(X0 + s, 1)} ${round(Y(v), 1)}h0.01`).join('') });
    svg.set(hairs, { d: cuts.map(([s, v]) => `M${round(X0 + s, 1)} ${round(Y(v), 1)}V${BASE - 2}`).join('') });
    const [from, angle] = steepest(), steep = angle > 5;
    for (const e of [hot, hotMap]) svg.show(e, steep);
    svg.set(hotMap, { d: `M${on(from).join(' ')}L${on(from + 12).join(' ')}` });
    svg.set(hot, { d: `M${X0 + from} ${Y(h(...on(from)))}L${X0 + from + 12} ${Y(h(...on(from + 12)))}` });
    [p, q].forEach((e, i) => {
      for (const c of [ends[i].halo, ends[i].grip]) svg.set(c, { cx: e[0], cy: e[1] });
      const o = [p, q][1 - i], k = 24 / l, x = e[0] + (e[0] - o[0]) * k, y = e[1] + (e[1] - o[1]) * k, out = x < 8 || x > W - 8 || y < 10 || y > MH - 6;
      svg.set(ends[i].name, out ? { x: e[0], y: e[1] + (e[1] > MH / 2 ? -19 : 29) } : { x, y: y + 5 });
      svg.set(ends[i].foot, { x: X0 + i * l, y: Y(h(...e)) - 9 });
    });
  }
  stage.drawn(draw);
  const near = (e) => Math.hypot(e[0] - TOP[0], e[1] - TOP[1]) < 10;
  /** A way from the foot of the hill, under 80 m, to the top. */
  const climb = () => (near(p) && h(...q) < 80) || (near(q) && h(...p) < 80);
  stage.numbers(() => `From [e:A] to [e:B] ${Math.round(size() * M / 10) * 10} m | Highest point ${Math.round(most())} m | [c:Steepest part] ${Math.round(steepest()[1])}°`);
  const LEAST = 62;
  const move = (e, other, x, y) => {
    [x, y] = [limit(Math.round(x), 16, W - 16), limit(Math.round(y), 16, MH - 16)];
    if (Math.hypot(x - TOP[0], y - TOP[1]) < 7) [x, y] = TOP;
    const d = Math.hypot(x - other[0], y - other[1]);
    if (d >= LEAST && d <= W - 46) [e[0], e[1]] = [x, y];
  };
  [p, q].forEach((e, i) => {
    const o = [q, p][i], name = 'AB'[i];
    stage.handle({
      at: () => [...e], to: (x, y) => move(e, o, x, y), // a copy: the kit keeps the place where a drag began, and move changes e itself
      axes: [
        { label: `Point ${name}, from west to east`, min: 16, max: W - 16, step: 1, get: () => e[0], set: (v) => move(e, o, v, e[1]), say: () => `${Math.round(h(...e))} m high` },
        { label: `Point ${name}, from north to south`, min: 16, max: MH - 16, step: 1, get: () => e[1], set: (v) => move(e, o, e[0], v), say: () => `${Math.round(h(...e))} m high` },
      ],
    });
  });
  const go = (a, b) => () => { [p[0], p[1]] = a; [q[0], q[1]] = b; stage.update(); };
  return {
    checks: { over: () => most() > 242 && !near(p) && !near(q), gentle: () => climb() && steepest()[1] <= 25, steep: () => climb() && steepest()[1] >= 45 },
    solve: { over: go([58, 158], [310, 53]), gentle: go([24, 94], TOP), steep: go([290, 94], TOP) },
  };
});
