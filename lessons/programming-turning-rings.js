// Three rings, one in the other, and a paper plane in the middle. With the nose straight up, two of the three turns are the same.
visual('programming-turning-rings', (stage) => {
  const W = 360, H = 264, CX = 180, CY = 132, R = [112, 97, 82], LONG = 66;
  const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
  // The nose points along x, the wings along y, and z is up.
  const EYE = unit([0.5, -1, 0.42]), SIDE = unit(cross([0, 0, 1], EYE)), UP = cross(EYE, SIDE);
  const see = (p) => [CX + dot(p, SIDE), CY - dot(p, UP)], text = (p) => see(p).map((v) => v.toFixed(1)).join(' ');
  let outer = -20, nose = 20, inner = 0;

  // ---- The numbers ----
  const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row.reduce((t, v, i) => t + v * b[i][k], 0))), put = (m, p) => m.map((row) => dot(row, p));
  const cs = (g) => [Math.cos(g * TAU / 360), Math.sin(g * TAU / 360)];
  const aboutZ = (g) => { const [c, s] = cs(g); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; }, aboutX = (g) => { const [c, s] = cs(g); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const raise = (g) => { const [c, s] = cs(g); return [[c, 0, -s], [0, 1, 0], [s, 0, c]]; }; // the nose goes up by g
  const frames = (h = outer, p = nose, r = inner) => { const a = aboutZ(h), b = times(a, raise(p)); return [a, b, times(b, aboutX(r))]; };
  /** How far the plane is from the gray one, which stands on its tail. */
  const off = () => { const a = frames()[2], b = frames(0, 90, 0)[2], trace = a.reduce((t, row, i) => t + dot(row, b[i]), 0); return Math.acos(limit((trace - 1) / 2, -1, 1)) * 360 / TAU; };

  const svg = stage.svg(W, H, 'Three rings, one inside the other, with a paper plane in the innermost');
  const back = svg.group(), ghost = svg.add('path', { class: 'f dashed' }), plane = Array.from({ length: 4 }, () => svg.add('path', { style: 'stroke:var(--card)' })), front = svg.group();
  const COLORS = ['a', 'c', 'd'], parts = COLORS.map((c) => ({ behind: back.add('path', { class: `${c} bold`, style: 'stroke-opacity:.4' }), ahead: front.add('path', { class: `${c} heavy` }), pins: [0, 1].map(() => front.add('circle', { r: 4.5, class: `${c} solid` })) }));
  // Each ring holds its own axis and the next one: the outer one z and y, the middle one y and x, the inner one x and z.
  const ROUND = [[[0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 0, 1]]];
  const P = { n: [1, 0, 0.02], l: [-0.75, 0.62, 0.12], r: [-0.75, -0.62, 0.12], k: [-0.75, 0, -0.3], m: [-0.75, 0, 0.06] }, at = (m, p) => put(m, p.map((v) => v * LONG));
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const tip = (h = outer, p = nose) => put(frames(h, p)[1], [R[1], 0, 0]);

  stage.drawn(() => {
    const all = frames();
    parts.forEach(({ behind, ahead, pins }, i) => {
      const [u, v] = ROUND[i].map((d) => put(all[i], d)), draw = (want) => {
        let d = '', pen = false;
        for (let k = 0; k <= 72; k++) { const [c, s] = cs(k * 5), p = u.map((q, j) => (q * c + v[j] * s) * R[i]), on = dot(p, EYE) >= -0.01 === want; if (on) d += `${pen ? 'L' : 'M'}${text(p)}`; pen = on; }
        return d;
      };
      svg.set(behind, { d: draw(false) }); svg.set(ahead, { d: draw(true) });
      // The pins are where a ring hangs in the one around it.
      [1, -1].forEach((s, k) => { const p = u.map((q) => q * s * (i ? (R[i] + R[i - 1]) / 2 : R[0] + 5)), [x, y] = see(p); svg.set(pins[k], { cx: x, cy: y }); });
    });
    const m = all[2], face = (names) => names.map((k) => at(m, P[k]));
    const list = [['nlm', 'e'], ['nrm', 'e'], ['nkm', 'f'], ['lrk', 'f']].map(([names, c]) => { const f = face([...names]), n = unit(cross(f[1].map((v, i) => v - f[0][i]), f[2].map((v, i) => v - f[0][i]))); return { f, c, light: Math.abs(dot(n, EYE)), deep: f.reduce((t, p) => t + dot(p, EYE), 0) }; }).filter((q) => q.c !== 'f' || q.f.length).sort((a, b) => a.deep - b.deep);
    list.forEach((q, i) => svg.set(plane[i], { d: `M${q.f.map(text).join('L')}Z`, class: `${q.c} solid`, style: `stroke:var(--card);fill-opacity:${round(0.55 + 0.45 * q.light, 2)}` }));
    const g = frames(0, 90, 0)[2];
    svg.set(ghost, { d: `M${['n', 'l', 'm', 'r'].map((k) => text(at(g, P[k].map((v) => v * 1.12)))).join('L')}Z` });
    svg.show(ghost, Math.abs(nose) >= 60 && nose > 0 && off() > 2);
    const [x, y] = see(tip());
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  stage.handle({
    at: () => see(tip()),
    to: (x, y) => { let best = Infinity, to = nose; for (let p = -90; p <= 90; p += 10) { const [a, b] = see(tip(outer, p)), d = Math.hypot(a - x, b - y); if (d < best - 1e-9) [best, to] = [d, p]; } nose = to; },
    axes: [{ label: 'Middle ring: how high the nose points', min: -90, max: 90, step: 5, get: () => nose, set: (v) => { nose = v; }, say: (v) => `${v}°` }],
  });
  stage.slider({ label: 'Outer ring', color: 'a', min: -90, max: 90, step: 10, get: () => outer, set: (v) => { outer = v; }, say: (v) => `${say(v)}°` });
  stage.slider({ label: 'Inner ring', color: 'd', min: -90, max: 90, step: 10, get: () => inner, set: (v) => { inner = v; }, say: (v) => `${say(v)}°` });
  stage.numbers(() => `[c:Nose: ${say(nose)}°] | Different turns: **${Math.abs(nose) === 90 ? 2 : 3}**`);
  return {
    checks: { up: () => !stage.held && nose === 90, undo: () => !stage.held && nose === 90 && Math.abs(outer) >= 60 && off() < 1, down: () => !stage.held && nose === -90 },
    solve: { up: () => { nose = 90; stage.update(); }, undo: () => { nose = 90; outer = 70; inner = -70; stage.update(); }, down: () => { nose = -90; stage.update(); } },
  };
});
