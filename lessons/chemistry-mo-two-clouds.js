// One electron and two protons. A finger pulls the right proton: the two 1s waves are added or subtracted, and the picture, the cut along the axis
// and the energy are calculated from that.
visual('chemistry-mo-two-clouds', (stage) => {
  // Lengths in Bohr radii, energies in hartree: E = 1/R − (J ± K) / (1 ± S), against a hydrogen atom and a proton far apart.
  const A0 = 52.918, EV = 27.2114, NEAR = 50, FAR = 400;
  let apart = 300, sign = 1;
  const overlap = (R) => Math.exp(-R) * (1 + R + R * R / 3);
  const energy = (pm = apart, s = sign) => {
    const R = pm / A0, J = (1 - (1 + R) * Math.exp(-2 * R)) / R, K = Math.exp(-R) * (1 + R);
    return EV * (1 / R - (J + s * K) / (1 + s * overlap(R)));
  };
  /** The outline of where a field is above a level: [v] has its values at nx by ny points, `step` units apart, and none at the edge is above it. */
  function outline(v, nx, ny, step, level) {
    const next = new Map(), places = new Map(), D = [0, 1, nx + 1, nx];
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = j * nx + i, over = D.map((d) => v[o + d] > level), edges = [2 * o, 2 * o + 3, 2 * (o + nx), 2 * o + 1];
      for (let k = 0; k < 4; k++) {
        if (!over[k] || over[(k + 1) % 4]) continue;
        // Out of the area over this side: the line goes on at the side where the area was entered.
        let p = k;
        while (over[p]) p = (p + 3) % 4;
        next.set(edges[k], edges[p]);
      }
    }
    for (const e of next.keys()) {
      const o = e >> 1, up = e & 1, a = v[o], b = v[o + (up ? nx : 1)], t = (level - a) / (b - a), i = o % nx, j = (o - i) / nx;
      places.set(e, `${((i + (up ? 0 : t)) * step).toFixed(1)} ${((j + (up ? t : 0)) * step).toFixed(1)}`);
    }
    let d = '';
    for (const first of places.keys()) {
      if (!next.has(first)) continue;
      const ring = [];
      for (let e = first; next.has(e);) { ring.push(places.get(e)); const n = next.get(e); next.delete(e); e = n; }
      d += `M${ring.join('L')}Z`;
    }
    return d;
  }
  const W = 360, H = 328, SCALE = 0.5, LEFT = 62, MID = 80, ROW = 156, STEP = 4, NX = 80, NY = ROW / STEP + 1, BASE = 246, TALL = 62, EX = 342;
  const LEVELS = [0.09, 0.16, 0.27, 0.42, 0.62], right = () => LEFT + apart * SCALE;
  const wave = (x, y, at) => Math.exp(-Math.hypot(x - at, y - MID) / SCALE / A0);
  const svg = stage.svg(W, H, 'Two protons with the wave of their one electron, the same wave along the line between them, and its energy');
  const clouds = LEVELS.map(() => [svg.add('path', { class: 'a area plain' }), svg.add('path', { class: 'c area plain' })]);
  const node = svg.add('line', { y1: 17, y2: BASE + 48, class: 'f dashed' }), nodeName = svg.add('text', { y: 11, class: 'middle' }, 'zero here');
  svg.add('line', { x1: 8, x2: 316, y1: BASE, y2: BASE, class: 'axis' });
  const parts = [svg.add('path', { class: 'f dashed', style: 'fill:none' }), svg.add('path', { class: 'f dashed', style: 'fill:none' })];
  const sum = [svg.add('path', { class: 'a bold', style: 'fill:none' }), svg.add('path', { class: 'c bold', style: 'fill:none' })];
  svg.add('text', { x: 292, y: 180, class: 'end' }, 'along the line');
  const marks = [0, 1].map(() => svg.add('circle', { cy: BASE, r: 3.5, class: 'dot' }));
  // The energy, on a scale of its own at the right.
  const YE = (e) => 100 - limit(e, -2.6, 3.4) * 26;
  svg.add('line', { x1: EX, x2: EX, y1: YE(3.4), y2: YE(-2.6), class: 'axis' });
  svg.add('line', { x1: EX - 11, x2: EX + 11, y1: YE(0), y2: YE(0), class: 'f bold' });
  svg.add('text', { x: 356, y: YE(-2.6) + 20, class: 'end' }, 'energy');
  const ball = svg.add('circle', { cx: EX, r: 7, class: 'e dot' });
  const pLeft = svg.add('circle', { cx: LEFT, cy: MID, r: 7, class: 'dot' }), halo = svg.add('circle', { cy: MID, r: 15, class: 'e halo' }), pRight = svg.add('circle', { cy: MID, r: 8, class: 'e grip' });
  const span = svg.add('path', { class: 'f' }), wide = svg.add('text', { y: 324, class: 'middle strong' });
  function draw() {
    const xr = right(), norm = 1 / Math.sqrt(2 + 2 * sign * overlap(apart / A0)), v = new Float64Array(NX * NY), minus = new Float64Array(NX * NY);
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const k = j * NX + i, f = norm * (wave(i * STEP, j * STEP, LEFT) + sign * wave(i * STEP, j * STEP, xr));
      v[k] = f; minus[k] = -f;
    }
    LEVELS.forEach((level, n) => { svg.set(clouds[n][0], { d: outline(v, NX, NY, STEP, level) }); svg.set(clouds[n][1], { d: outline(minus, NX, NY, STEP, level) }); });
    const line = (f) => { let d = ''; for (let x = 8; x <= 316; x += 2) d += `${d ? 'L' : 'M'}${x} ${(BASE - f(x) * TALL).toFixed(1)}`; return d; };
    const one = (x) => norm * wave(x, MID, LEFT), two = (x) => norm * sign * wave(x, MID, xr);
    svg.set(parts[0], { d: line(one) }); svg.set(parts[1], { d: line(two) });
    svg.set(sum[0], { d: line((x) => Math.max(0, one(x) + two(x))) });
    svg.set(sum[1], { d: line((x) => Math.min(0, one(x) + two(x))) });
    svg.show(sum[1], sign < 0);
    const m = (LEFT + xr) / 2;
    svg.set(node, { x1: m, x2: m }); svg.set(nodeName, { x: m });
    svg.show(node, sign < 0); svg.show(nodeName, sign < 0);
    svg.set(marks[0], { cx: LEFT }); svg.set(marks[1], { cx: xr });
    svg.set(halo, { cx: xr }); svg.set(pRight, { cx: xr });
    svg.set(ball, { cy: YE(energy()) });
    svg.set(span, { d: `M${LEFT} 297V307M${LEFT} 302H${xr}M${xr} 297V307` });
    svg.set(wide, { x: m }, `${say(apart, 0)} pm`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const e = round(energy()); return `[e:energy] against two apart: **${e > 0 ? '+' : ''}${say(e)} eV**`; });
  const pull = (pm) => { apart = limit(pm, NEAR, FAR); };
  stage.handle({
    at: () => [right(), MID], way: 'sideways', to: (x) => pull((x - LEFT) / SCALE),
    axes: [{ label: 'Distance of the two protons', min: NEAR, max: FAR, step: 2, get: () => apart, set: pull, say: (v) => `${round(v, 0)} pm` }],
  });
  stage.choice({ label: 'The two waves', options: ['Add', 'Subtract'], get: () => (sign > 0 ? 0 : 1), set: (i) => { sign = i ? -1 : 1; } });
  const go = (s, pm) => () => { sign = s; apart = pm; stage.update(); };
  return {
    checks: {
      valley: () => !stage.held && sign > 0 && energy() < -1.745,
      gap: () => !stage.held && sign < 0 && apart <= 150,
      away: () => !stage.held && sign < 0 && energy() < 0.1,
    },
    solve: { valley: go(1, 132), gap: go(-1, 132), away: go(-1, 390) },
  };
});
