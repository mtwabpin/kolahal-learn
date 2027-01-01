// The six p orbitals of benzene, seen from above. A wave goes around the ring, a finger turns it, and pairs of electrons are put into it. The bars say how
// much of the electrons each carbon has.
visual('chemistry-mo-ring-wave', (stage) => {
  // Hückel's rule for a ring of six: a wave that goes around k times has the energy 2β·cos(60°·k), wherever its crest is.
  const A0 = 52.918, N = 6, ENERGY = [2, 1, -1, -2];
  let waves = 3, turn = 0, moved = 0, taken = [];
  const free = (k = waves) => k === 1 || k === 2, angle = (j) => j * 60;
  const part = (j, k = waves, t = turn) => Math.cos(k * (angle(j) - (free(k) ? t : 0)) * TAU / 360) / Math.sqrt(free(k) ? 3 : 6);
  /** How much two waves have in common: 0 when both can be filled, 1 when they are the same. */
  const common = (w, k = waves, t = turn) => { let sum = 0; for (let j = 0; j < N; j++) sum += part(j, w.k, w.t) * part(j, k, t); return Math.abs(sum); };
  const room = () => taken.length < 3 && taken.every((w) => common(w) < 0.02);
  const share = (j) => taken.reduce((sum, w) => sum + 2 * part(j, w.k, w.t) ** 2, 0);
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
  const W = 360, H = 318, SCALE = 0.44, RING = 139 * SCALE, CX = 112, CY = 112, STEP = 4, NX = 57, NY = 57, LEVELS = [0.018, 0.045, 0.085, 0.13], GRIP = 96;
  const svg = stage.svg(W, H, 'The ring of benzene from above with a wave of its electrons, four levels of energy, and the electrons at each carbon');
  const clouds = LEVELS.map(() => [svg.add('path', { class: 'a area plain' }), svg.add('path', { class: 'c area plain' })]);
  const at = (deg, r) => [CX + r * Math.sin(deg * TAU / 360), CY - r * Math.cos(deg * TAU / 360)];
  svg.add('path', { d: `M${Array.from({ length: N }, (_, j) => at(angle(j), RING).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`, class: 'f bold', style: 'fill:none' });
  for (let j = 0; j < N; j++) { const [x, y] = at(angle(j), RING), [u, w] = at(angle(j), RING - 19); svg.add('circle', { cx: x, cy: y, r: 4.5, class: 'dot' }); svg.add('text', { x: u, y: w + 5, class: 'middle' }, j + 1); }
  const track = svg.add('circle', { cx: CX, cy: CY, r: GRIP, class: 'f dashed', style: 'fill:none' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const ladder = svg.group(), bars = svg.group();
  const Y = (e) => 116 + e * 42, BASE = 296, TALL = 44, XB = (j) => 62 + j * 50;
  svg.arrow('f').to(238, 206, 238, 28, 9);
  svg.add('text', { x: 238, y: 16, class: 'middle' }, 'energy');
  function draw() {
    const v = new Float64Array(NX * NY), minus = new Float64Array(NX * NY), c = Array.from({ length: N }, (_, j) => part(j)), p = Array.from({ length: N }, (_, j) => at(angle(j), RING));
    // The plane 60 pm above the ring, with Slater's 2p wave of carbon.
    const z = 60 / A0;
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      let f = 0;
      for (let k = 0; k < N; k++) f += c[k] * z * Math.exp(-1.625 * Math.hypot((i * STEP - p[k][0]) / SCALE / A0, (j * STEP - p[k][1]) / SCALE / A0, z));
      v[j * NX + i] = f; minus[j * NX + i] = -f;
    }
    LEVELS.forEach((l, k) => { svg.set(clouds[k][0], { d: outline(v, NX, NY, STEP, l) }); svg.set(clouds[k][1], { d: outline(minus, NX, NY, STEP, l) }); });
    const [x, y] = at(turn, GRIP);
    for (const e of [track, halo, grip]) svg.show(e, free());
    svg.set(halo, { cx: x, cy: y }); svg.set(grip, { cx: x, cy: y });
    ladder.clear(); bars.clear();
    ENERGY.forEach((e, k) => {
      const here = k === waves, slots = free(k) ? [252, 304] : [278], on = taken.filter((w) => w.k === k).length;
      slots.forEach((u, s) => {
        ladder.add('line', { x1: u, x2: u + 42, y1: Y(e), y2: Y(e), class: here ? 'e heavy' : 'f bold' });
        if (s < on) for (const d of [14, 28]) ladder.add('circle', { cx: u + d, cy: Y(e), r: 6, class: 'b dot' });
      });
      ladder.add('text', { x: 299, y: Y(e) + 20, class: 'middle' }, `${k} ${k === 1 ? 'wave' : 'waves'}`);
    });
    bars.add('line', { x1: 40, x2: 334, y1: BASE, y2: BASE, class: 'axis' });
    bars.add('line', { x1: 40, x2: 334, y1: BASE - TALL, y2: BASE - TALL, class: 'f dashed' });
    bars.add('text', { x: 34, y: BASE - TALL + 5, class: 'end' }, '1');
    bars.add('text', { x: 40, y: BASE - TALL - 10 }, 'electrons at each carbon');
    for (let j = 0; j < N; j++) {
      const h = share(j) * TALL;
      if (h > 0.5) bars.add('rect', { x: XB(j) - 15, y: BASE - h, width: 30, height: h, rx: 3, class: 'b area bold' });
      bars.add('text', { x: XB(j), y: BASE + 17, class: 'middle' }, j + 1);
    }
  }
  stage.drawn(draw);
  const pi = () => taken.reduce((sum, w) => sum + 2 * ENERGY[w.k], 0);
  stage.numbers(() => (taken.length === 3 ? `all 6 are in | together they gain **${say(pi(), 0)}**` : room() ? `this wave gains **${say(ENERGY[waves], 0)}** for each electron` : taken.some((w) => common(w) > 0.98) ? 'this wave is full' : 'too much like the wave that is full'));
  const spin = (deg) => {
    let d = ((deg % 360) + 360) % 360;
    const [other] = taken.filter((w) => w.k === waves);
    // Close to the place where it has nothing in common with the one that is taken, it goes there.
    if (other) for (let k = -4; k <= 8; k++) { const right = other.t + (k + 0.5) * 180 / waves, off = ((d - right + 540) % 360) - 180; if (Math.abs(off) < 7) { d = ((right % 360) + 360) % 360; break; } }
    const by = ((d - turn + 540) % 360) - 180;
    moved += by; turn = d;
  };
  const handle = stage.handle({
    at: () => at(turn, free() ? GRIP : 0), to: (x, y) => spin(Math.atan2(x - CX, CY - y) * 360 / TAU),
    axes: [{ label: 'Turn the wave', min: 0, max: 355, step: 5, get: () => turn, set: spin, say: (v) => `${round(v, 0)} degrees` }],
  });
  const again = () => handle.show(free());
  again();
  const pick = (k) => { waves = k; moved = 0; again(); };
  stage.choice({ label: 'Waves around the ring', options: ['0', '1', '2', '3'], get: () => waves, set: pick });
  const fill = () => { if (room()) taken.push({ k: waves, t: turn }); };
  stage.buttons([['Put 2 electrons in', fill], ['Take all out', () => { taken = []; }]]);
  const even = () => taken.length === 3 && Array.from({ length: N }, (_, j) => share(j)).every((s) => Math.abs(s - 1) < 0.02);
  return {
    checks: { lowest: () => taken.length === 1 && taken[0].k === 0, turned: () => !stage.held && waves === 1 && Math.abs(moved) >= 45, all: () => !stage.held && even() && pi() === 8 },
    solve: {
      lowest: () => { pick(0); taken = [{ k: 0, t: 0 }]; stage.update(); },
      turned: () => { pick(1); spin(60); stage.update(); },
      all: () => { taken = [{ k: 0, t: 0 }, { k: 1, t: 60 }]; pick(1); turn = 150; fill(); stage.update(); },
    },
    film: {
      lowest: async (film) => { await film.set(1, 0); await film.press('Put 2 electrons in', 0.6); },
      turned: async (film) => { await film.set(1, 1); await film.set(0, 60); },
      all: async (film) => { await film.press('Put 2 electrons in', 0.6); await film.set(0, 150); await film.press('Put 2 electrons in', 0.6); },
    },
  };
});
