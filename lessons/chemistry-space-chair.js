// The chair and its flip: a finger pulls the two ends of a ring of six carbons up and down. Every bond keeps its length. What stood upright lies out afterwards.
visual('chemistry-space-chair', (stage) => {
  // Angstrom and degrees. The four carbons in the middle stay where they are, and each end turns on them like a flap.
  const BOND = 1.54, ANGLE = 111.5 / 360 * TAU, CH = 1.1, WIDE = BOND * Math.sin(ANGLE / 2), FLAP = BOND * Math.cos(ANGLE / 2), MOST = Math.acos(-BOND * Math.cos(ANGLE) / FLAP);
  const GROUPS = [['H', 0, 6], ['CH₃', 7.6, 14], ['C(CH₃)₃', 22.8, 20]];
  let ends = [1, -1], group = 0; // ends: how far the right and the left end are up, 1 to −1
  const sub = (a, b) => a.map((v, i) => v - b[i]), sum = (a, b, t = 1) => a.map((v, i) => v + b[i] * t), unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** x to the right, y away from us, z up. The whole ring is tipped so that the line through a chair stands upright. */
  const LEAN = Math.atan2(FLAP * Math.sin(MOST), BOND + FLAP * Math.cos(MOST)); // of the plane through every second carbon
  function ring() {
    const end = (side, up) => { const t = up * MOST; return [side * (BOND / 2 + FLAP * Math.cos(t)), 0, FLAP * Math.sin(t)]; }, m = BOND / 2;
    const t = -LEAN * (ends[0] - ends[1]) / 2, c = Math.cos(t), s = Math.sin(t);
    return [end(1, ends[0]), [m, -WIDE, 0], [-m, -WIDE, 0], end(-1, ends[1]), [-m, WIDE, 0], [m, WIDE, 0]].map(([x, y, z]) => [x * c - z * s, y, x * s + z * c]);
  }
  /** The two places for partners on each carbon: one on the upper side of the ring, one on the lower. */
  function partners(c) {
    const half = 54.75 / 360 * TAU;
    return c.map((p, i) => {
      const a = unit(sub(c[(i + 5) % 6], p)), b = unit(sub(c[(i + 1) % 6], p)), out = unit(sum(a, b).map((v) => -v)), face = unit(cross(a, b));
      return [1, -1].map((s) => sum(out.map((v) => v * Math.cos(half)), face, s * Math.sin(half)));
    });
  }
  const upright = (v) => Math.abs(v[2]), chair = () => ends[0] * ends[1] < -0.9;
  /** A model through known values: 0 for a chair, 25 for a boat, 45 with one end flat, and the strain of an upright group. */
  const energy = () => {
    const [p, q] = ends, up = limit((upright(partners(ring())[0][0]) - 0.4) / 0.6, 0, 1);
    return 45 * ((1 - p * p) ** 2 + (1 - q * q) ** 2) + 12.5 * (1 + p * q) * p * p * q * q + GROUPS[group][1] * up;
  };
  /** Of 100 molecules at 25 °C, how many are in this chair. */
  const share = () => { const k = Math.exp(-GROUPS[group][1] * 1000 / (8.314 * 298.15)), lies = upright(partners(ring())[0][0]) < 0.6; return 100 * (lies ? 1 : k) / (1 + k); };

  const svg = stage.svg(360, 296, 'A ring of six carbons with twelve partners, whose two ends can be pulled up and down');
  const S = 56, MID = [148, 148], TURN = -0.1, TILT = 0.26, picture = svg.group();
  const see = ([x, y, z]) => { const u = x * Math.cos(TURN) - y * Math.sin(TURN), v = x * Math.sin(TURN) + y * Math.cos(TURN); return [MID[0] + S * u, MID[1] - S * (z * Math.cos(TILT) + v * Math.sin(TILT)), v * Math.cos(TILT) - z * Math.sin(TILT)]; };
  // Which partners stood upright at the start: they keep their color.
  const first = partners(ring()).map((list) => list.map((v) => upright(v) > 0.8));
  const GX = 342, GY = (e) => 250 - e * 2.05;
  svg.add('line', { x1: GX, x2: GX, y1: GY(0), y2: GY(100), class: 'grid', style: 'stroke-width:12' });
  const bar = svg.add('line', { x1: GX, x2: GX, class: 'b', style: 'stroke-width:12' });
  svg.add('text', { x: 356, y: 276, class: 'end' }, 'energy');
  function draw() {
    picture.clear();
    const c = ring(), h = partners(c), things = [];
    const bond = (a, b, kind, r) => { const [p, q] = [see(a), see(b)]; things.push({ z: (p[2] + q[2]) / 2, draw: () => { picture.add('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], style: `stroke:var(--card);stroke-width:${r + 5}` }); picture.add('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: kind, style: `stroke-width:${r}${kind ? '' : ';stroke:var(--text)'}` }); } }); };
    c.forEach((p, i) => {
      bond(p, c[(i + 1) % 6], '', 5);
      h[i].forEach((v, k) => {
        const big = !i && !k && group, kind = first[i][k] ? 'c' : 'a', far = sum(p, v, big ? BOND : CH), q = see(far);
        bond(p, sum(p, v, (big ? BOND : CH) - (big ? GROUPS[group][2] : 6) / S), kind, 3);
        things.push({ z: q[2] - 0.05, draw: () => { picture.add('circle', { cx: q[0], cy: q[1], r: big ? GROUPS[group][2] : 6, class: `${big ? 'e' : kind} dot` }); if (big) picture.add('text', { x: q[0], y: q[1] + 4, class: 'middle on', style: 'font-size:11px' }, group === 1 ? 'CH₃' : 'C₄H₉'); } });
      });
    });
    // Far ones first.
    things.sort((a, b) => b.z - a.z).forEach((t) => t.draw());
    for (const i of [0, 3]) { const [x, y] = see(c[i]); picture.add('circle', { cx: x, cy: y, r: 15, class: 'd halo', style: 'stroke-opacity:.9' }); picture.add('circle', { cx: x, cy: y, r: 8, class: 'd grip' }); }
    svg.set(bar, { y1: GY(0), y2: GY(Math.max(0.5, energy())) });
  }
  stage.drawn(draw);
  const put = (i, v) => { const t = limit(v, -1, 1); ends[i] = Math.abs(t) > 0.82 ? Math.sign(t) : round(t, 2); };
  const pull = (i, name) => stage.handle({
    at: () => see(ring()[i ? 3 : 0]).slice(0, 2), way: 'upright',
    // The bend at which the end is as high as the finger.
    to: (x, y) => { const now = ends[i]; let best = now, far = 1e9; for (let v = -1; v <= 1.001; v += 0.05) { ends[i] = v; const d = Math.abs(see(ring()[i ? 3 : 0])[1] - y); if (d < far) [best, far] = [v, d]; } ends[i] = now; put(i, best); },
    axes: [{ label: `${name} end of the ring, up or down`, min: -1, max: 1, step: 0.25, get: () => ends[i], set: (v) => put(i, v), say: (v) => (v > 0.8 ? 'up' : v < -0.8 ? 'down' : 'between') }],
  });
  pull(0, 'Right');
  pull(1, 'Left');
  const shape = () => (chair() ? 'a **chair**' : ends[0] * ends[1] > 0.9 ? 'a **boat**' : 'on the way');
  stage.numbers(() => { const n = share(); return `${shape()} | [b:energy] ≈ ${round(energy(), 0)} kJ/mol${chair() && group ? ` | like this: ${n > 99.9 ? 'nearly all' : n < 0.1 ? 'fewer than 1' : Math.round(n)} of 100` : ''}`; });
  stage.choice({ label: 'The partner on the right end', options: ['H', 'CH₃', 'C(CH₃)₃'], get: () => group, set: (v) => { group = v; ends = [1, -1]; } });
  const set = (g, a, b) => () => { group = g; ends = [a, b]; stage.update(); };
  return {
    checks: { boat: () => !stage.held && ends[0] * ends[1] > 0.9, flip: () => !stage.held && ends[0] < -0.9 && ends[1] > 0.9, room: () => !stage.held && group === 1 && ends[0] < -0.9 && ends[1] > 0.9 },
    solve: { boat: set(0, -1, -1), flip: set(0, -1, 1), room: set(1, -1, 1) },
  };
});
