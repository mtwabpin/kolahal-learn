// The gradient on a hiking map: a hiker stands on a hill seen from above, and a finger turns the way ahead. The red arrow is the gradient,
// and its shadow on the way is how steep that way is.
visual('engineering-physics-gradient-map', (stage) => {
  const W = 360, H = 300, M = 2, EDGE = 64, FAR = 62; // a unit of the drawing is 2 m
  const HILLS = [[220, 350, 110, 130], [520, 240, 75, 95]]; // middle, height and width, in meters
  let x = 340, y = 400, way = 145; // degrees, from the east toward the north

  // ---- The numbers, in meters ----
  const height = (px, py) => HILLS.reduce((sum, [hx, hy, top, w]) => sum + top * Math.exp(-((px - hx) ** 2 + (py - hy) ** 2) / (2 * w * w)), 10 + 0.03 * px + 0.05 * py);
  const gradient = (px, py) => HILLS.reduce(([gx, gy], [hx, hy, top, w]) => {
    const k = -top * Math.exp(-((px - hx) ** 2 + (py - hy) ** 2) / (2 * w * w)) / (w * w);
    return [gx + k * (px - hx), gy + k * (py - hy)];
  }, [0.03, 0.05]);
  /** Where the ground is level near a place: a few steps of Newton's method. */
  const level = (px, py) => {
    for (let k = 0; k < 30; k++) {
      const [gx, gy] = gradient(px, py), [ax, ay] = gradient(px + 0.01, py), [bx, by] = gradient(px, py + 0.01);
      const a = (ax - gx) * 100, b = (bx - gx) * 100, c = (ay - gy) * 100, d = (by - gy) * 100, det = a * d - b * c;
      [px, py] = [px - (d * gx - b * gy) / det, py - (a * gy - c * gx) / det];
    }
    return [px, py];
  };
  const TOPS = [level(225, 355), level(522, 245)], PASS = level(405, 285);
  const steep = () => Math.hypot(...gradient(x, y)), uphill = () => { const [gx, gy] = gradient(x, y); return Math.atan2(gy, gx) * 360 / TAU; };
  const along = () => { const [gx, gy] = gradient(x, y), a = way * TAU / 360; return gx * Math.cos(a) + gy * Math.sin(a); };
  const apart = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const FLAT = 0.03; // less steep than this, and there is no arrow

  // ---- The map ----
  const at = (px, py) => [px / M, H - py / M];
  const svg = stage.svg(W, H, 'A map with two hills as contour lines. A hiker stands on it, with an arrow for the gradient and one for the way ahead');
  const lines = (v) => {
    const s = 12;
    let d = '';
    for (let i = 0; i < W * M; i += s) for (let j = 0; j < H * M; j += s) {
      const c = [[i, j], [i + s, j], [i + s, j + s], [i, j + s]], h = c.map((p) => height(...p) - v), cut = [];
      for (let k = 0; k < 4; k++) {
        const a = h[k], b = h[(k + 1) % 4];
        if ((a < 0) !== (b < 0)) { const t = a / (a - b), p = c[k], q = c[(k + 1) % 4]; cut.push(at(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t).map((n) => n.toFixed(1)).join(' ')); }
      }
      for (let k = 0; k + 1 < cut.length; k += 2) d += `M${cut[k]}L${cut[k + 1]}`;
    }
    return d;
  };
  svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12, class: 'd area plain', style: 'fill-opacity:.1' });
  for (let v = 20; v <= 140; v += 10) svg.add('path', { d: lines(v), class: 'f', style: `stroke-opacity:${v % 50 ? 0.45 : 1};stroke-width:${v % 50 ? 1 : 1.8}` });
  // The lines at 50 and 100 m have their height written on them, to the lower left of the large hill.
  for (const v of [50, 100]) {
    let far = 0;
    while (height(TOPS[0][0] - far * 0.5, TOPS[0][1] - far * 0.87) > v) far += 1;
    const [tx, ty] = at(TOPS[0][0] - far * 0.5, TOPS[0][1] - far * 0.87);
    svg.add('text', { x: tx, y: ty + 4, class: 'middle' }, `${v} m`);
  }
  for (const t of TOPS) { const [tx, ty] = at(...t); svg.add('path', { d: `M${tx - 4} ${ty + 3}L${tx} ${ty - 4}L${tx + 4} ${ty + 3}Z`, class: 'f solid' }); }

  const ring = svg.add('circle', { r: FAR, class: 'a', style: 'stroke-opacity:.35' }), ahead = svg.add('path', { class: 'a' });
  const shadow = svg.add('path', { class: 'a', style: 'stroke-width:8;stroke-opacity:.45' }), drop = svg.add('path', { class: 'f dashed' });
  const up = svg.arrow('c heavy'), name = svg.add('text', { class: 'c strong middle' }, '∇h');
  const tip = svg.add('circle', { r: 8, class: 'a grip' }), tipHalo = svg.add('circle', { r: 14, class: 'a halo' });
  const me = svg.add('circle', { r: 8, class: 'e grip' }), meHalo = svg.add('circle', { r: 14, class: 'e halo' });
  const turned = (r, a = way * TAU / 360) => { const [px, py] = at(x, y); return [px + r * Math.cos(a), py - r * Math.sin(a)]; };
  function draw() {
    const [px, py] = at(x, y), [gx, gy] = gradient(x, y), g = steep(), k = 95, [ux, uy] = [px + gx * k, py - gy * k], [tx, ty] = turned(FAR), [sx, sy] = turned(along() * k);
    for (const c of [ring, me, meHalo]) svg.set(c, { cx: px, cy: py });
    for (const c of [tip, tipHalo]) svg.set(c, { cx: tx, cy: ty });
    svg.set(ahead, { d: `M${px} ${py}L${tx} ${ty}` });
    const on = g >= FLAT;
    for (const e of [shadow, drop, name]) svg.show(e, on);
    svg.set(shadow, { d: `M${px} ${py}L${sx} ${sy}` });
    svg.set(drop, { d: `M${ux} ${uy}L${sx} ${sy}` });
    if (on) up.to(px, py, ux, uy); else up.show(false);
    // The name stands beside the arrow, on the side away from the way ahead.
    const a = uphill() * TAU / 360, side = Math.sin(way * TAU / 360 - a) > 0 ? -1 : 1, far = g * k * 0.55 + 6;
    svg.set(name, { x: px + Math.cos(a) * far + Math.cos(a + side * TAU / 4) * 20, y: py - Math.sin(a) * far - Math.sin(a + side * TAU / 4) * 20 + 5 });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const g = steep(), s = round(along());
    return `[c:Gradient] ${is(g < FLAT ? 0 : g)} | [a:Your way] ${g < FLAT || !s ? 'is level' : `${s > 0 ? 'climbs' : 'falls'} ≈ ${say(Math.abs(s) * 100, 0)} m in 100 m`}`;
  });
  const move = (nx, ny) => { [x, y] = [limit(nx, EDGE * M, (W - EDGE) * M), limit(ny, EDGE * M, (H - EDGE) * M)]; };
  stage.handle({
    at: () => at(x, y),
    // Close to a place where the ground is level, a finger is put exactly there.
    to: (px, py) => { const p = [px * M, (H - py) * M], near = [...TOPS, PASS].find((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 12); move(...(near ?? p)); },
    axes: [
      { label: 'The hiker, from west to east', min: 130, max: 590, step: 5, get: () => x, set: (v) => move(v, y), say: () => `${say(height(x, y), 0)} m high` },
      { label: 'The hiker, from south to north', min: 130, max: 470, step: 5, get: () => y, set: (v) => move(x, v), say: () => `${say(height(x, y), 0)} m high` },
    ],
  });
  stage.handle({
    at: () => turned(FAR),
    to: (px, py) => {
      const [cx, cy] = at(x, y), u = uphill();
      way = Math.atan2(cy - py, px - cx) * 360 / TAU;
      for (const a of [u, u + 90, u - 90, u + 180]) if (apart(way, a) < 3) way = a;
      way = (way % 360 + 360) % 360;
    },
    axes: [{ label: 'The way ahead', min: 0, max: 360, step: 1, get: () => (way % 360 + 360) % 360, set: (v) => { way = v; }, say: () => `${say(along() * 100, 0)} m in 100 m` }],
  });
  const near = (p) => Math.hypot(x - p[0], y - p[1]) < 30 && steep() < FLAT;
  const turn = (by) => () => { way = ((uphill() + by) % 360 + 360) % 360; stage.update(); }, go = (p) => () => { move(...p); stage.update(); };
  return {
    checks: {
      steepest: () => !stage.held && steep() >= FLAT && apart(way, uphill()) < 3.01,
      level: () => !stage.held && steep() >= FLAT && Math.abs(apart(way, uphill()) - 90) < 2.01,
      top: () => !stage.held && TOPS.some(near),
      pass: () => !stage.held && near(PASS),
    },
    solve: { steepest: turn(0), level: turn(-90), top: go(TOPS[0]), pass: go(PASS) },
  };
});
