// The Miura fold: a sheet of equal parallelograms that stay flat and only turn at their edges. One angle decides where every corner is.
// The formulas are those for a cell with sides 1 and a slanted angle g: each edge keeps its length, and each parallelogram its angle.
visual('things-fold-map', (stage) => {
  const N = 6, U = 37, W = 360, H = 300, rad = Math.PI / 180, MOST = 86;
  let fold = MOST, lean = 20;
  /** The sizes of a cell: [s, v] are the steps of an edge across, [l, h] those of an edge along. */
  function cell(t = fold, g = (90 - lean) * rad) {
    const c = Math.cos(t * rad), s = Math.sin(t * rad), k = Math.sqrt(Math.cos(g) ** 2 + c * c * Math.sin(g) ** 2);
    return { s: c * Math.sin(g) / k, v: Math.cos(g) / k, l: k, h: s * Math.sin(g) };
  }
  const corner = (i, j, c = cell()) => [i * c.s, j * c.l + (i % 2 ? c.v : 0), (j % 2 ? c.h : 0)];
  // Seen from the front, from above. The far left corner is held.
  const YAW = -28 * rad, PITCH = 48 * rad, HX = 38, HY = 56;
  function seen([x, y, z]) {
    const a = x * Math.cos(YAW) + y * Math.sin(YAW), b = -x * Math.sin(YAW) + y * Math.cos(YAW);
    return [HX + 84 + U * a * 1.06, HY + U * 1.06 * (b * Math.sin(PITCH) - z * Math.cos(PITCH)), b * Math.cos(PITCH) + z * Math.sin(PITCH)];
  }
  const share = (c = cell()) => { const o = cell(0); return [c.s / o.s, (N * c.l + c.v) / (N * o.l + o.v)]; };
  const svg = stage.svg(W, H, 'A sheet with a pattern of slanted creases, held at one corner and pulled at the other');
  const ghost = svg.add('path', { class: 'f dashed' }), tiles = Array.from({ length: N * N }, () => svg.add('path', { class: 'e', style: 'stroke-width:1.2' }));
  const pin = svg.add('circle', { r: 5, class: 'f solid' }), pinText = svg.add('text', { class: 'f end' }, 'held');
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const at = (t = fold) => seen(corner(N, N, cell(t))).slice(0, 2);
  function draw() {
    const c = cell(), flat = cell(0), list = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => corner(a, b, c)), u = q[1].map((v, k) => v - q[0][k]), w = q[3].map((v, k) => v - q[0][k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], size = Math.hypot(...n) || 1, e = q.map(seen);
      list.push({ d: `M${e.map((p) => `${round(p[0], 1)} ${round(p[1], 1)}`).join('L')}Z`, deep: e.reduce((s, p) => s + p[2], 0), light: limit((n[0] * -0.5 + n[1] * -0.55 + n[2] * 0.67) / size, -0.3, 1) });
    }
    list.sort((a, b) => a.deep - b.deep).forEach((t, k) => svg.set(tiles[k], { d: t.d, style: `stroke-width:1.2;fill:color-mix(in srgb, var(--accent) ${Math.round(18 + 46 * (1 - t.light))}%, var(--card))` }));
    const rim = [];
    for (let i = 0; i <= N; i++) rim.push([i, 0]);
    for (let i = N; i >= 0; i--) rim.push([i, N]);
    svg.set(ghost, { d: `M${rim.map(([i, j]) => seen(corner(i, j, flat)).slice(0, 2).map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    const [hx, hy] = seen(corner(0, 0, c)), [gx, gy] = at();
    svg.set(pin, { cx: hx, cy: hy });
    svg.set(pinText, { x: hx - 9, y: hy - 6 });
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  const to = (x, y) => {
    // Pulled as far from the held corner as the flat sheet reaches, or farther: it is open.
    const [px, py] = seen([0, 0, 0]), [fx, fy] = at(0);
    if (y > 180 && Math.hypot(x - px, y - py) >= Math.hypot(fx - px, fy - py) - 3) { fold = 0; return; }
    let best = [Infinity, fold];
    for (let t = 0; t <= MOST; t++) { const [a, b] = at(t), d = Math.hypot(a - x, b - y); if (d < best[0]) best = [d, t]; }
    fold = best[1] <= 14 ? 0 : best[1]; // the last degrees hardly move the corner
  };
  stage.drawn(draw);
  stage.numbers(() => { const [w, l] = share(); return `Width ${Math.round(w * 100)}% | length ${Math.round(l * 100)}% | area **${Math.round(w * l * 100)}%**`; });
  stage.handle({ at: () => at(), to, axes: [{ label: 'How far it is folded', min: 0, max: MOST, step: 1, get: () => fold, set: (v) => { fold = limit(Math.round(v), 0, MOST); }, say: (v) => `${v} degrees` }] });
  stage.slider({ label: 'Slant of the creases', min: 0, max: 30, step: 5, get: () => lean, set: (v) => { lean = v; }, say: (v) => `${v}°` });
  const area = () => { const [w, l] = share(); return w * l; };
  const set = (t, s) => () => { fold = t; lean = s; stage.update(); };
  return {
    checks: { open: () => !stage.held && lean > 0 && area() >= 0.97, shut: () => !stage.held && lean > 0 && area() <= 0.15, straight: () => !stage.held && lean === 0 && share()[1] <= 0.25 },
    solve: { open: set(0, 20), shut: set(MOST, 20), straight: set(MOST, 0) },
  };
});
