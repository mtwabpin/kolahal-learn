// Eleven stations, and circles that grow around all of them equally fast. Where two circles meet, a border stays. A finger pulls one station, and all borders near it follow.
visual('math-nearest-cells', (stage) => {
  const W = 360, H = 276, KM = 20; // KM: units of the drawing for one kilometer
  const FIXED = [[92, 112], [152, 50], [236, 56], [282, 136], [228, 220], [128, 208], [30, 34], [334, 46], [326, 246], [34, 236]], COLORS = ['b', 'd', 'a', 'd', 'b', 'a', 'd', 'b', 'a', 'd'];
  let m = [190, 262], r = 22;
  const all = () => [m, ...FIXED];
  /** The cell of point k: the field, cut at the border to each other point. Each corner has the point it was cut for, or -1 for the edge of the map. */
  function cell(k, list = all()) {
    const p = list[k];
    let shape = [[0, 0, -1], [W, 0, -1], [W, H, -1], [0, H, -1]]; // [x, y, whose border begins here]
    list.forEach((o, n) => {
      if (n === k) return;
      const f = ([x, y]) => (x - (p[0] + o[0]) / 2) * (o[0] - p[0]) + (y - (p[1] + o[1]) / 2) * (o[1] - p[1]), out = [];
      shape.forEach((c, i) => {
        const d = shape[(i + 1) % shape.length], u = f(c), v = f(d), at = () => [c[0] + (d[0] - c[0]) * u / (u - v), c[1] + (d[1] - c[1]) * u / (u - v)];
        if (u <= 0) out.push(c);
        if (u <= 0 && v > 0) out.push([...at(), n]);
        if (u > 0 && v <= 0) out.push([...at(), c[2]]);
      });
      shape = out;
    });
    return shape;
  }
  const area = (s) => Math.abs(s.reduce((t, c, i) => { const d = s[(i + 1) % s.length]; return t + c[0] * d[1] - d[0] * c[1]; }, 0)) / 2;
  /** How far the circles have to grow until no place is left. */
  const need = () => Math.max(...all().flatMap((p, k) => cell(k).map((c) => Math.hypot(c[0] - p[0], c[1] - p[1]))));
  const full = () => r >= need() - 0.5, sides = (s) => s.filter((c) => c[2] >= 0).length, closed = (s) => s.every((c) => c[2] >= 0);

  const svg = stage.svg(W, H, 'A map with eleven stations and a cell around each, with all places that are nearest to it');
  svg.add('rect', { x: 0.75, y: 0.75, width: W - 1.5, height: H - 1.5, class: 'f', style: 'stroke-width:1.5' });
  const cells = all().map((_, k) => { const clip = svg.add('clipPath', { id: `nearest-cells-${k}` }), shape = svg.add('path', {}); clip.append(shape); return { shape, disc: svg.add('circle', { class: `${k ? COLORS[k - 1] : 'e'} area`, style: `stroke-width:2.5;fill-opacity:${k ? 0.2 : 0.42}`, 'clip-path': `url(#nearest-cells-${k})` }) }; });
  const borders = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' });
  FIXED.forEach(([cx, cy], k) => svg.add('circle', { cx, cy, r: 6, class: `${COLORS[k]} dot` }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    let d = '';
    all().forEach((p, k) => {
      const s = cell(k);
      svg.set(cells[k].shape, { d: s.length ? `M${s.map((c) => `${round(c[0], 1)} ${round(c[1], 1)}`).join('L')}Z` : '' });
      svg.set(cells[k].disc, { cx: p[0], cy: p[1], r });
      // Of each border only the part that the circles have reached: as far as half of their chord from its middle.
      s.forEach((c, i) => {
        if (c[2] < k) return;
        const o = all()[c[2]], e = s[(i + 1) % s.length], half = Math.hypot(o[0] - p[0], o[1] - p[1]) / 2, mid = [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2], l = Math.hypot(e[0] - c[0], e[1] - c[1]);
        if (r <= half || l < 0.01) return;
        const u = [(e[0] - c[0]) / l, (e[1] - c[1]) / l], along = (q) => (q[0] - mid[0]) * u[0] + (q[1] - mid[1]) * u[1], reach = Math.sqrt(r * r - half * half), from = Math.max(along(c), -reach), to = Math.min(along(e), reach);
        if (from < to) d += `M${round(mid[0] + u[0] * from, 1)} ${round(mid[1] + u[1] * from, 1)}L${round(mid[0] + u[0] * to, 1)} ${round(mid[1] + u[1] * to, 1)}`;
      });
    });
    svg.set(borders, { d });
    for (const e of [halo, grip]) svg.set(e, { cx: m[0], cy: m[1] });
  });
  stage.numbers(() => {
    if (!full()) return 'Places without color are not reached yet';
    const s = cell(0);
    return `[e:this cell: ${say(area(s) / KM / KM, 0)} km²] | borders with ${sides(s)} ${sides(s) === 1 ? 'other' : 'others'}${closed(s) ? '' : ' | it ends at the edge of the map'}`;
  });
  /** Not onto another station: it stays 16 away from each. */
  const go = (x, y) => { const to = [limit(x, 8, W - 8), limit(y, 8, H - 8)]; if (FIXED.every((o) => Math.hypot(o[0] - to[0], o[1] - to[1]) >= 16)) m = to; };
  stage.handle({
    at: () => m, to: go,
    axes: [{ label: 'The station, from left to right', min: 8, max: W - 8, step: 2, get: () => m[0], set: (v) => go(v, m[1]) }, { label: 'The station, from top to bottom', min: 8, max: H - 8, step: 2, get: () => m[1], set: (v) => go(m[0], v) }],
  });
  stage.slider({ label: 'The circles have grown to', color: 'e', min: 10, max: 180, step: 2, get: () => r, set: (v) => { r = v; }, say: (v) => `${say(v / KM, 1)} km` });
  return {
    checks: { full: () => full(), closed: () => !stage.held && full() && closed(cell(0)), seven: () => !stage.held && full() && closed(cell(0)) && sides(cell(0)) === 7 },
    solve: { full: () => { r = 180; stage.update(); }, closed: () => { r = 180; go(200, 140); stage.update(); }, seven: () => { r = 180; go(126, 148); stage.update(); } },
  };
});
