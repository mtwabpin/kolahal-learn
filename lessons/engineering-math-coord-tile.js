// A tile of a polar grid: always as deep, always over the same angle. A finger pulls it outward, and its arc gets longer: that is where the r in r dr dφ comes from.
visual('engineering-math-coord-tile', (stage) => {
  const W = 360, H = 300, CX = 46, CY = 276, U = 58, FAR = 4, DEEP = 0.5, QUARTER = Math.PI / 2, HAND = DEEP / 2 + 0.36; // 58 units are 1 m; the grip stands HAND beyond the tile, so that the tile can be seen
  let r = 1, phi = 0.7, wide = 0.3; // the middle of the tile, and its angle in radians

  // ---- The numbers: r in the middle of the tile makes its area exact ----
  const arc = () => round(r * wide, 6), area = () => round(r * DEEP * wide, 6);
  const put = (v, a) => { r = limit(snap(v, 0.05), DEEP / 2, FAR - DEEP / 2); phi = limit(a, wide / 2, QUARTER - wide / 2); };

  // ---- The drawing ----
  const at = (v, a) => [CX + v * U * Math.cos(a), CY - v * U * Math.sin(a)], p = (v, a) => at(v, a).map((n) => n.toFixed(1)).join(' ');
  const curve = (v, from, to) => `${p(v, from)}A${v * U} ${v * U} 0 0 ${to > from ? 0 : 1} ${p(v, to)}`;
  const tile = (from, to, a, b) => `M${curve(to, a, b)}L${from > 1e-6 ? curve(from, b, a) : p(0, 0)}Z`;
  const svg = stage.svg(W, H, 'A quarter of a polar grid with one tile that can be pulled outward');
  const rays = svg.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.45' });
  for (let k = 1; k <= 8; k++) svg.add('path', { d: `M${curve(k * 0.5, 0, QUARTER)}`, class: 'f', style: `stroke-width:1;stroke-opacity:${k % 2 ? 0.35 : 0.8}` });
  svg.add('path', { d: `M${p(0, 0)}L${p(FAR + 0.15, 0)}M${p(0, 0)}L${p(FAR + 0.1, QUARTER)}`, class: 'axis' });
  for (let k = 1; k <= 4; k++) svg.add('text', { x: CX + k * U, y: CY + 17, class: 'middle' }, `${k}${k === 4 ? ' m' : ''}`);
  const wedge = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.12' }), body = svg.add('path', { class: 'b area', style: 'fill-opacity:.5' });
  const middle = svg.add('path', { class: 'c heavy' }), side = svg.add('path', { class: 'a heavy' });
  const thread = svg.add('path', { class: 'e dashed' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const [a, b] = [phi - wide / 2, phi + wide / 2];
    let d = '';
    for (let k = -20; k <= 20; k++) { const t = phi + (k + 0.5) * wide; if (t > 0.02 && t < QUARTER - 0.02) d += `M${p(0, 0)}L${p(FAR, t)}`; }
    svg.set(rays, { d });
    svg.set(wedge, { d: tile(0, FAR, a, b) });
    svg.set(body, { d: tile(r - DEEP / 2, r + DEEP / 2, a, b) });
    svg.set(middle, { d: `M${curve(r, a, b)}` });
    svg.set(side, { d: `M${p(r - DEEP / 2, a)}L${p(r + DEEP / 2, a)}` });
    const [x, y] = at(r + HAND, phi);
    svg.set(thread, { d: `M${p(r + DEEP / 2, phi)}L${p(r + HAND - 0.14, phi)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `$r$ ${is(r)} m | [a:Depth] = 0.5 m | [c:Width] ${is(arc(), 3)} m | [b:Area] ${is(area(), 3)} m²`);
  stage.handle({
    at: () => at(r + HAND, phi),
    to: (x, y) => { const dx = x - CX, dy = CY - y; put(Math.hypot(dx, dy) / U - HAND, Math.atan2(Math.max(0, dy), Math.max(0, dx))); },
    axes: [
      { label: 'Distance r of the tile from the middle', min: DEEP / 2, max: FAR - DEEP / 2, step: 0.05, get: () => r, set: (v) => put(v, phi), say: (v) => `${say(v)} meters, area ${say(area(), 3)} square meters` },
      { label: 'Direction of the tile', min: 0.25, max: 1.3, step: 0.05, get: () => phi, set: (v) => put(r, v), say: (v) => `${say(v)} radians` },
    ],
  });
  stage.slider({ label: 'Angle of the tile, dφ', color: 'c', min: 0.1, max: 0.5, step: 0.05, get: () => wide, set: (v) => { wide = round(v, 2); put(r, phi); }, say: (v) => `${say(v)} rad` });
  const go = (v, w) => () => { wide = w; put(v, phi); stage.update(); };
  return {
    checks: { out: () => !stage.held && r === 3 && wide === 0.3, narrow: () => !stage.held && r === 3 && wide === 0.1, square: () => !stage.held && Math.abs(arc() - DEEP) < 0.011 },
    solve: { out: go(3, 0.3), narrow: go(3, 0.1), square: go(2, 0.25) },
  };
});
