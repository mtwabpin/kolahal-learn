// A comet and its two tails: the finger carries it along its orbit. The gas tail points straight away from the Sun. The dust tail is made of grains that left the comet
// days ago and go their own ways, pushed by sunlight. Each grain is calculated from Newton's law, with the Sun's pull made weaker by the push of its light.
visual('earth-comet-tails', (stage) => {
  // Distances in units of the Earth's distance from the Sun, time in days.
  const A = 2.4, E = 0.85, B = A * Math.sqrt(1 - E * E), GM = (TAU / 365.25) ** 2, KMS = 1731.5; // KMS: one unit a day in km/s
  const MEAN = Math.sqrt(GM / A ** 3), DEG = 360 / TAU;
  let along = -58; // where on the orbit: the eccentric anomaly in degrees, 0 is nearest to the Sun, and plus is on the way out
  const ecc = (m) => { let e = m; for (let k = 0; k < 12; k++) e -= (e - E * Math.sin(e) - m) / (1 - E * Math.cos(e)); return e; };
  /** Place and velocity for an eccentric anomaly in radians. The Sun is at 0, 0 and the nearest point on the left. */
  const state = (e) => { const r = A * (1 - E * Math.cos(e)), v = A * A * MEAN / r; return { x: -A * (Math.cos(e) - E), y: B * Math.sin(e), vx: v * Math.sin(e), vy: v * B / A * Math.cos(e), r }; };
  const AGES = Array.from({ length: 26 }, (_, k) => 0.8 + 1.1 * k + 0.073 * k * k), LIGHT = [0.06, 0.12, 0.19, 0.27, 0.36, 0.46, 0.58, 0.72, 0.9, 1.1, 1.35]; // how old the grains are, and how hard light pushes them against the Sun's pull
  /** Where the grains are now that left the comet [age] days ago, and how many did. */
  function dust(e) {
    const m = e - E * Math.sin(e), list = [];
    for (const age of AGES) {
      const from = state(ecc(m - MEAN * age)), many = Math.min(1, 2 / from.r ** 2);
      if (many < 0.07) continue;
      for (const push of LIGHT) {
        let { x, y, vx, vy } = from;
        const n = Math.max(2, Math.ceil(age / 1.2)), h = age / n, k = GM * (1 - push), pull = () => { const q = k / Math.hypot(x, y) ** 3; vx -= x * q * h / 2; vy -= y * q * h / 2; };
        for (let i = 0; i < n; i++) { pull(); x += vx * h; y += vy * h; pull(); }
        list.push([x, y, many * (1 - age / 84) * (1 - push * 0.4)]);
      }
    }
    return list;
  }
  /** How much of the tails is to be seen: they fade with the sunlight, and are gone beyond 3.4 times the Earth's distance. An estimate. */
  const fades = (r) => limit((3.4 - r) / 1.2, 0, 1);

  const W = 360, H = 312, SX = 140, SY = 156, AU = 45, X = (x) => SX + x * AU, Y = (y) => SY - y * AU;
  const svg = stage.svg(W, H, 'The Sun, the long orbit of a comet, and the comet with a straight and a bent tail');
  const cut = svg.add('clipPath', { id: 'comet-space' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  const scene = svg.group({ 'clip-path': 'url(#comet-space)' });
  scene.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:#0e1126;stroke:none' });
  for (let k = 0; k < 50; k++) scene.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * H, r: 0.5 + (k * 0.41) % 1 * 0.9, style: 'fill:#fff;fill-opacity:.6;stroke:none' });
  scene.add('ellipse', { cx: X(A * E), cy: SY, rx: A * AU, ry: B * AU, style: 'stroke:#8d97c8;stroke-dasharray:3 5' });
  scene.add('circle', { cx: SX, cy: SY, r: AU, style: 'stroke:#5b9be0;stroke-opacity:.75' });
  scene.add('text', { x: SX + 44, y: SY + 24, style: 'stroke:none;fill:#8fc0f2' }, 'Earth\'s way');
  const gas = scene.add('path', { style: 'fill:#6fb4ff;stroke:none' }), gasCore = scene.add('path', { style: 'stroke:#cfe6ff;stroke-width:1.5;stroke-linecap:round' });
  const shade = [0.14, 0.3, 0.5, 0.75].map((o) => scene.add('path', { style: `stroke:#ffd98a;stroke-width:8;stroke-linecap:round;stroke-opacity:${o}` }));
  scene.add('circle', { cx: SX, cy: SY, r: 15, style: 'fill:#ffcf4d;fill-opacity:.25;stroke:none' });
  scene.add('circle', { cx: SX, cy: SY, r: 7, style: 'fill:#ffcf4d;stroke:none' });
  scene.add('text', { x: SX + 12, y: SY + 5, style: 'stroke:none;fill:#ffcf4d;font-weight:600' }, 'Sun');
  const coma = scene.add('circle', { style: 'fill:#eaf6ff;fill-opacity:.35;stroke:none' }), ring = scene.add('circle', { r: 14, style: 'stroke:#fff;stroke-opacity:.7;stroke-width:1.5' }), core = scene.add('circle', { r: 4, style: 'fill:#fff;stroke:none' });
  const go = scene.arrow('');
  go.line.setAttribute('style', 'stroke:#a6e3b0;stroke-width:2.5'); go.head.setAttribute('style', 'fill:#a6e3b0;stroke:none');
  const gasName = scene.add('text', { class: 'middle', style: 'stroke:none;fill:#a9d2ff' }, 'gas'), dustName = scene.add('text', { class: 'middle', style: 'stroke:none;fill:#ffd98a' }, 'dust');

  const now = () => state(along / DEG);
  /** The direction of the gas tail: the solar wind, 400 km/s outward, as the moving comet feels it. */
  function tail() { const { x, y, vx, vy, r } = now(), a = 400 * x / r - vx * KMS, b = 400 * y / r - vy * KMS, l = Math.hypot(a, b); return [a / l, b / l, 118 * Math.min(1, 0.9 / r ** 1.2) * fades(r)]; }
  /** How much the tail points the way the comet flies: 1 is right ahead, −1 right behind. */
  const ahead = () => { const { vx, vy } = now(), [a, b] = tail(); return (vx * a + vy * b) / Math.hypot(vx, vy); };
  function draw() {
    const c = now(), [ux, uy, long] = tail(), x = X(c.x), y = Y(c.y), v = Math.hypot(c.vx, c.vy), wide = 5;
    for (const e of [coma, ring, core]) svg.set(e, { cx: x, cy: y });
    svg.set(coma, { r: 11 * Math.min(1, 1 / c.r) });
    const tip = [x + ux * long, y - uy * long], side = [uy * wide, ux * wide];
    svg.set(gas, { d: long > 6 ? `M${x} ${y}L${tip[0] + side[0]} ${tip[1] + side[1]}L${tip[0] - side[0]} ${tip[1] - side[1]}Z` : '', 'fill-opacity': 0.5 });
    svg.set(gasCore, { d: long > 6 ? `M${x} ${y}L${tip[0]} ${tip[1]}` : '' });
    const grains = dust(along / DEG).map(([a, b, m]) => [a, b, m * fades(c.r)]), groups = shade.map(() => []);
    for (const [a, b, m] of grains) if (m > 0.03) groups[m > 0.55 ? 3 : m > 0.3 ? 2 : m > 0.13 ? 1 : 0].push(`M${X(a).toFixed(1)} ${Y(b).toFixed(1)}h.01`);
    groups.forEach((l, k) => svg.set(shade[k], { d: l.join('') }));
    // The names at the ends of the tails.
    svg.show(gasName, long > 26);
    const upright = Math.abs(ux) < 0.5; // beside the end of a tail that goes up or down, and past the end of the others
    svg.set(gasName, upright ? { x: limit(tip[0] + 22, 18, W - 18), y: limit(tip[1] + 5, 16, H - 8) } : { x: limit(tip[0] + ux * 16, 18, W - 18), y: limit(tip[1] - uy * 14 + (Math.abs(ux) > 0.7 ? -9 : 5), 14, H - 6) });
    const last = grains.filter((d) => d[2] > 0.1).sort((p, q) => Math.hypot(q[0] - c.x, q[1] - c.y) - Math.hypot(p[0] - c.x, p[1] - c.y))[0];
    const px = last ? X(last[0]) : 0, py = last ? Y(last[1]) : 0, away = Math.hypot(px - x, py - y), [dx, dy] = [(px - x) / (away || 1), (py - y) / (away || 1)];
    svg.show(dustName, !!last && away > 30);
    if (last) svg.set(dustName, { x: limit(px + dx * 22, 20, W - 20), y: limit(py + dy * 16 + 5, 14, H - 6) });
    const k = (16 + 16 * v * KMS / 56) / v;
    go.to(x + c.vx / v * 16, y - c.vy / v * 16, x + c.vx * k + c.vx / v * 10, y - c.vy * k - c.vy / v * 10, 9);
  }
  stage.drawn(draw);
  stage.numbers(() => { const c = now(); return `${say(c.r, 1)} times the Earth's distance | [d:flies] ${say(Math.hypot(c.vx, c.vy) * KMS, 0)} km/s ${Math.abs(along) < 3 || Math.abs(along) > 177 ? '' : along < 0 ? 'inward' : 'outward'}`; });
  const put = (v) => { along = Math.round(limit(v, -180, 180)); };
  stage.handle({
    at: () => { const c = now(); return [X(c.x), Y(c.y)]; }, to: (x, y) => put(Math.atan2(-(y - SY) / B, -(x - X(A * E)) / A) * DEG),
    axes: [{ label: 'The comet on its way', min: -180, max: 180, step: 1, get: () => along, set: put, say: () => `${say(now().r, 1)} times as far from the Sun as the Earth` }],
  });
  const solve = (v) => () => { put(v); stage.update(); };
  return {
    checks: { near: () => now().r < 0.5 && !stage.held, ahead: () => along > 0 && ahead() > 0.75 && now().r < 2.3 && !stage.held, bare: () => now().r > 3.4 && !stage.held },
    solve: { near: solve(4), ahead: solve(60), bare: solve(150) },
  };
});
