// A plan of a dig: dark spots are the holes of posts that rotted long ago. A finger lays the outline of a house over them and sees which holes fit.
visual('people-know-house', (stage) => {
  const W = 360, H = 310, NEAR = 7;
  // Two houses, each with two walls and a row of posts in the middle, and pits that belong to neither. Invented, in meters the first would be about 24 m by 6 m.
  const HOUSES = [{ p: [44, 92], q: [272, 168], half: 31 }, { p: [226, 46], q: [312, 272], half: 26 }];
  const spot = (h, along, side) => { const dx = h.q[0] - h.p[0], dy = h.q[1] - h.p[1], l = Math.hypot(dx, dy); return [h.p[0] + dx * along - dy / l * side, h.p[1] + dy * along + dx / l * side]; };
  const shake = (i) => [Math.sin(i * 12.9) * 1.8, Math.sin(i * 7.3 + 1) * 1.8];
  const holes = [];
  HOUSES.forEach((h, k) => {
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) holes.push({ k, at: spot(h, i / 6, side * h.half), r: 4.6 });
    for (let i = 1; i < 5; i++) holes.push({ k, at: spot(h, i / 5, 0), r: 5.6 });
  });
  holes.forEach((o, i) => { const [a, b] = shake(i); o.at = [o.at[0] + a, o.at[1] + b]; });
  const PITS = [[86, 236, 15, 10], [150, 262, 9, 7], [34, 190, 8, 9], [122, 38, 12, 8], [338, 96, 7, 10], [196, 226, 6, 5]];
  let p = [60, 210], q = [190, 210], half = 22;
  const found = new Set();
  const length = () => Math.hypot(q[0] - p[0], q[1] - p[1]);
  /** How far a hole is from the nearest wall or from the line in the middle. */
  function off([x, y]) {
    const l = length(), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, a = (x - p[0]) * ux + (y - p[1]) * uy, s = -(x - p[0]) * uy + (y - p[1]) * ux;
    const out = Math.max(0, -a, a - l);
    return Math.min(...[-half, 0, half].map((w) => Math.hypot(out, s - w)), a > -NEAR && a < l + NEAR && Math.abs(s) < half ? Math.min(Math.abs(a), Math.abs(a - l)) : 99);
  }
  const fits = (k) => holes.filter((o) => o.k === k && off(o.at) <= NEAR).length, count = () => holes.filter((o) => off(o.at) <= NEAR).length;
  /** The middle of one wall, and never outside the drawing, where a finger couldn't get it back. */
  const side = () => { const l = length(); return [limit((p[0] + q[0]) / 2 - (q[1] - p[1]) / l * half, 16, W - 16), limit((p[1] + q[1]) / 2 + (q[0] - p[0]) / l * half, 16, H - 16)]; };

  const svg = stage.svg(W, H, 'A dig seen from above, with small round spots in the ground and the outline of a house to lay over them');
  svg.add('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: 14, class: 'b area plain', style: 'fill-opacity:.13' });
  for (const [x, y, a, b] of PITS) svg.add('ellipse', { cx: x, cy: y, rx: a, ry: b, class: 'f area plain', style: 'fill-opacity:.4' });
  svg.add('ellipse', { cx: 158, cy: 148, rx: 11, ry: 8, class: 'c area', style: 'fill-opacity:.35;stroke-dasharray:2 4' }); // burnt earth: a hearth
  const house = svg.add('path', { class: 'e area bold', style: 'fill-opacity:.1' }), ridge = svg.add('path', { class: 'e dashed' });
  const dots = holes.map((o) => svg.add('circle', { cx: o.at[0], cy: o.at[1], r: o.r }));
  const grips = [0, 1, 2].map((i) => { const c = i === 2 ? 'a' : 'e'; return [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]; });

  function draw() {
    if (!stage.held) [0, 1].forEach((k) => { if (fits(k) >= 15) found.add(k); });
    const h = { p, q }, c = [[0, -half], [1, -half], [1, half], [0, half]].map(([a, s]) => spot(h, a, s).map((v) => round(v, 1)).join(' '));
    svg.set(house, { d: `M${c.join('L')}Z` });
    svg.set(ridge, { d: `M${p.join(' ')}L${q.join(' ')}` });
    holes.forEach((o, i) => svg.set(dots[i], off(o.at) <= NEAR ? { class: 'd solid', style: 'stroke:var(--card);stroke-width:1' } : { class: 'solid plain', style: 'fill:var(--text);fill-opacity:.7' }));
    [p, q, side()].forEach(([x, y], i) => grips[i].forEach((e) => svg.set(e, { cx: x, cy: y })));
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:Holes that fit] ${count()} | Houses found: ${found.size} of 2`);
  const inside = (x, y) => [limit(x, 16, W - 16), limit(y, 16, H - 16)];
  /** The ends of a house are never so near to each other that a finger can't tell them apart. */
  const far = (to, other) => { const d = Math.hypot(to[0] - other[0], to[1] - other[1]); return d >= 110; };
  const end = (get, set, other, name) => stage.handle({
    at: get, to: (x, y) => { const n = inside(x, y); if (far(n, other())) set(n); },
    axes: [0, 1].map((k) => ({ label: `${name}, ${k ? 'down' : 'across'}`, min: 16, max: (k ? H : W) - 16, step: 2, get: () => get()[k], set: (v) => { const n = [...get()]; n[k] = v; if (far(n, other())) set(n); } })),
  });
  end(() => p, (v) => { p = v; }, () => q, 'One end of the house');
  end(() => q, (v) => { q = v; }, () => p, 'The other end of the house');
  stage.handle({
    at: side, to: (x, y) => { const l = length(); half = limit(Math.abs(-(x - p[0]) * (q[1] - p[1]) + (y - p[1]) * (q[0] - p[0])) / l, 16, 48); },
    axes: [{ label: 'Half the width of the house', min: 16, max: 48, step: 1, get: () => half, set: (v) => { half = v; } }],
  });
  const go = (k) => () => { ({ half } = HOUSES[k]); p = [...HOUSES[k].p]; q = [...HOUSES[k].q]; stage.update(); };
  const lay = (k) => async (film) => { const h = HOUSES[k]; await film.set(0, ...h.p); await film.set(1, ...h.q); await film.set(2, h.half); };
  return { checks: { one: () => found.size >= 1, two: () => found.size === 2 }, solve: { one: go(0), two: () => { go(0)(); go(1)(); } }, film: { one: lay(0), two: async (film) => { const h = HOUSES[1]; await film.set(0, 120, 60); await film.set(1, ...h.q); await film.set(0, ...h.p); await film.set(2, h.half); } } };
});
