// Where the cells of A, B and C meet, and the circle through the three. A finger pulls a fourth station D: when it comes into the circle, this corner is gone.
visual('math-nearest-three-meet', (stage) => {
  const W = 360, H = 300, KM = 20, THREE = [[112, 78], [262, 112], [136, 226]], NAMES = 'ABCD', COLORS = ['a', 'b', 'd', 'e'];
  let d = [318, 244];
  const all = () => [...THREE, d], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  /** The place that is equally far from three points. */
  function center([ax, ay], [bx, by], [cx, cy]) {
    const k = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), s = (x, y) => x * x + y * y;
    return Math.abs(k) < 1e-6 ? null : [(s(ax, ay) * (by - cy) + s(bx, by) * (cy - ay) + s(cx, cy) * (ay - by)) / k, (s(ax, ay) * (cx - bx) + s(bx, by) * (ax - cx) + s(cx, cy) * (bx - ax)) / k];
  }
  const M = center(...THREE), R = far(M, THREE[0]), on = () => Math.abs(far(d, M) - R) < 0.01, inside = () => far(d, M) < R - 0.01;
  function cell(k) {
    const p = all()[k];
    let shape = [[0, 0], [W, 0], [W, H], [0, H]];
    all().forEach((o, n) => {
      if (n === k) return;
      const f = ([x, y]) => (x - (p[0] + o[0]) / 2) * (o[0] - p[0]) + (y - (p[1] + o[1]) / 2) * (o[1] - p[1]), out = [];
      shape.forEach((c, i) => { const e = shape[(i + 1) % shape.length], u = f(c), v = f(e); if (u <= 0) out.push(c); if (u * v < 0) out.push([c[0] + (e[0] - c[0]) * u / (u - v), c[1] + (e[1] - c[1]) * u / (u - v)]); });
      shape = out;
    });
    return shape;
  }
  /** The corners where three cells meet: centers of three stations with no fourth one nearer. */
  function corners() {
    const out = [], list = all();
    for (const t of [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]) { const c = center(...t.map((k) => list[k])); if (c && list.every((p) => far(p, c) > far(list[t[0]], c) - 0.02)) out.push({ c, t }); }
    return out;
  }

  const svg = stage.svg(W, H, 'The cells of four stations, and the circle through three of them');
  const cells = COLORS.map((c) => svg.add('path', { class: `${c} area`, style: 'fill-opacity:.2;stroke:var(--text);stroke-width:2' }));
  const ring = svg.add('circle', { cx: M[0], cy: M[1], r: R, class: 'c bold' }), spokes = THREE.map(([x, y], k) => svg.add('line', { x1: M[0], y1: M[1], x2: x, y2: y, class: `${COLORS[k]} dashed bold` })), dots = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' });
  const points = NAMES.split('').map((n, k) => { const g = svg.group(); g.add('circle', { r: k === 3 ? 8 : 7, class: `${COLORS[k]} ${k === 3 ? 'grip' : 'dot'}` }); g.add('text', { y: -14, class: `${COLORS[k]} strong middle`, style: 'paint-order:stroke;stroke:var(--card);stroke-width:4px' }, n); return g; });
  stage.drawn(() => {
    cells.forEach((e, k) => svg.set(e, { d: `M${cell(k).map((c) => `${round(c[0], 1)} ${round(c[1], 1)}`).join('L')}Z` }));
    svg.set(ring, { class: inside() ? 'c dashed bold' : 'c bold' });
    for (const s of spokes) svg.show(s, !inside());
    dots.clear();
    for (const { c, t } of corners().reverse()) if (c[0] > 0 && c[0] < W && c[1] > 0 && c[1] < H) dots.add('circle', { cx: c[0], cy: c[1], r: t[2] === 2 ? 7 : 5, style: `fill:var(--${t[2] === 2 ? 'bad' : 'text'});stroke:var(--card);stroke-width:2` });
    all().forEach(([x, y], k) => svg.set(points[k].root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` }));
    svg.set(points[3].root.lastChild, { y: d[1] < 34 ? 27 : -16 });
    svg.set(halo, { cx: d[0], cy: d[1] });
  });
  stage.numbers(() => `[c:circle: ${say(R / KM, 1)} km from its center] | [e:D: ${say(far(d, M) / KM, 1)} km from it] | ${on() ? 'on the circle: four cells meet' : inside() ? 'inside: the corner of A, B, C is gone' : 'outside: A, B and C meet'}`);
  function go(x, y) {
    let to = [limit(x, 10, W - 10), limit(y, 10, H - 10)];
    const l = far(to, M);
    if (Math.abs(l - R) < 6) { const c = [M[0] + (to[0] - M[0]) * R / l, M[1] + (to[1] - M[1]) * R / l]; if (c[0] >= 10 && c[0] <= W - 10 && c[1] >= 10 && c[1] <= H - 10) to = c; } // it catches on the circle
    if (THREE.every((p) => far(p, to) >= 30)) d = to;
  }
  stage.handle({
    at: () => d, to: go,
    axes: [{ label: 'D, from left to right', min: 10, max: W - 10, step: 1, get: () => Math.round(d[0]), set: (v) => go(v, d[1]) }, { label: 'D, from top to bottom', min: 10, max: H - 10, step: 1, get: () => Math.round(d[1]), set: (v) => go(d[0], v) }],
  });
  const put = (x, y) => () => { go(x, y); stage.update(); };
  const edge = (a, more = 0) => [M[0] + (R + more) * Math.cos(a), M[1] + (R + more) * Math.sin(a)];
  return {
    checks: { inside: () => !stage.held && inside(), on: () => !stage.held && on(), outside: () => !stage.held && !inside() && !on() },
    solve: { inside: put(216, 190), on: put(...edge(0.75)), outside: put(...edge(0.75, 40)) },
  };
});
