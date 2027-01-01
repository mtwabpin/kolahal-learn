// Two atoms of hydrogen or helium, and the two levels that their 1s orbitals make together. A finger pulls one electron after another to a level; the
// sum of their energies says whether the atoms hold together.
visual('chemistry-mo-four-electrons', (stage) => {
  // A level goes down by 1/(1+S) and up by 1/(1−S), when the energy of the free atom is left out. S is chosen as 1/4.
  const S = 0.25, DOWN = 1 / (1 + S), UP = 1 / (1 - S), A0 = 52.918;
  const ATOMS = [{ name: 'H', all: 2, zeta: 1 }, { name: 'He', all: 4, zeta: 1.69 }];
  let kind = 0, low = 0, high = 0, finger = null, was = false, apart = 150;
  const count = () => low + high, full = () => count() === ATOMS[kind].all, sum = () => high * UP - low * DOWN, order = () => (low - high) / 2;
  /** Measured distances in pm. Atoms that aren't held go as far apart as there is room, and before there are enough electrons they wait. */
  const goal = () => (!kind ? (!count() ? 150 : low === 2 ? 74 : low === 1 && !high ? 106 : 300) : count() < 3 ? 150 : low === 2 && high === 1 ? 108 : 300);
  const move = () => { if (stage.calm) apart = goal(); else motion.go(); };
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
  const W = 360, H = 326, SCALE = 0.5, CX = 180, MID = 58, STEP = 4, NX = 91, NY = 30, LEVELS = [0.025, 0.06, 0.13, 0.25, 0.45];
  const MIDDLE = 212, UNIT = 42, YL = MIDDLE + DOWN * UNIT, YH = MIDDLE - UP * UNIT, TRAY = [46, 290], X1 = 128, X2 = 212;
  const svg = stage.svg(W, H, 'Two atoms with the cloud of their electrons, two levels for the electrons, and the sum of their energies');
  const clouds = LEVELS.map(() => svg.add('path', { class: 'a area plain' }));
  const nuclei = [0, 1].map(() => svg.add('circle', { cy: MID, r: 5, class: 'dot' })), names = [0, 1].map(() => svg.add('text', { y: MID + 5, class: 'middle strong' }));
  svg.add('line', { x1: 20, x2: 72, y1: MIDDLE, y2: MIDDLE, class: 'f bold' });
  svg.add('text', { x: 20, y: MIDDLE - 8 }, 'free atom');
  for (const y of [YL, YH]) svg.add('line', { x1: 72, x2: X1, y1: MIDDLE, y2: y, class: 'f dashed' });
  const lines = [[YL, 'd'], [YH, 'c']].map(([y, c]) => svg.add('line', { x1: X1, x2: X2, y1: y, y2: y, class: `${c} heavy` }));
  svg.add('text', { x: 170, y: YL + 27, class: 'd middle strong' }, 'bonding'); svg.add('text', { x: 170, y: YH - 20, class: 'c middle strong' }, 'antibonding');
  // The sum of all electrons, from the height of the free atoms.
  const SX = 286;
  svg.add('line', { x1: SX - 32, x2: SX + 32, y1: MIDDLE, y2: MIDDLE, class: 'f bold' });
  const bar = svg.add('rect', { x: SX - 15, width: 30 }), barName = svg.add('text', { x: SX, class: 'middle' }, 'all together');
  const dots = svg.group(), tray = svg.add('text', { x: 20, y: TRAY[1] + 28 });
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), next = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => finger ?? TRAY;
  function put(level) {
    if (full()) return;
    if (level === 0 && low < 2) low++; else if (level === 1 && high < 2) high++;
    move();
  }
  function draw() {
    if (stage.held) was = true;
    else if (was) {
      was = false;
      if (finger) {
        const [x, y] = finger;
        finger = null;
        // Let go by a level, it stays there. Anywhere else, or at a full one, it goes back.
        if (x > 84 && x < 260) { if (Math.abs(y - YL) < 36) put(0); else if (Math.abs(y - YH) < 36) put(1); }
      }
    }
    const a = ATOMS[kind], R = apart / A0, x1 = CX - apart * SCALE / 2, x2 = CX + apart * SCALE / 2, v = new Float64Array(NX * NY), z = a.zeta;
    const s = Math.exp(-z * R) * (1 + z * R + (z * R) ** 2 / 3), [p, m] = [low / (2 + 2 * s), high / (2 - 2 * s)];
    if (count()) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const f = (x) => Math.exp(-z * Math.hypot(i * STEP - x, j * STEP - MID) / SCALE / A0), [u, w] = [f(x1), f(x2)];
      v[j * NX + i] = p * (u + w) ** 2 + m * (u - w) ** 2;
    }
    LEVELS.forEach((level, n) => svg.set(clouds[n], { d: outline(v, NX, NY, STEP, level) }));
    [x1, x2].forEach((x, i) => { svg.set(nuclei[i], { cx: x }); svg.set(names[i], { x: x + (i ? 76 : -76) }, a.name); });
    dots.clear();
    for (const [n, y] of [[low, YL], [high, YH]]) for (let i = 0; i < n; i++) dots.add('circle', { cx: 152 + i * 36, cy: y, r: 8, class: 'e dot' });
    const e = sum(), h = Math.abs(e) * UNIT;
    svg.set(bar, { y: e > 0 ? MIDDLE - h : MIDDLE, height: h, class: `${e > 0 ? 'c' : 'd'} area bold` });
    svg.set(barName, { y: e > 0 ? MIDDLE + 20 : MIDDLE - 10 });
    const more = !full();
    svg.show(next, more); svg.show(halo, more);
    if (more) { svg.set(next, { cx: at()[0], cy: at()[1] }); svg.set(halo, { cx: at()[0], cy: at()[1] }); }
    svg.set(tray, {}, more ? `electron ${count() + 1} of ${a.all}` : `all ${a.all} are in`);
    handle?.show(more);
  }
  const motion = stage.motion((s) => {
    const to = goal(), d = to - apart;
    apart = Math.abs(d) < 1 ? to : apart + d * Math.min(1, s * 5);
    if (apart === to) motion.rest();
    stage.update();
  }, { go: false });
  let handle = null;
  stage.drawn(draw);
  const label = () => { const n = count(), a = ATOMS[kind], left = a.all - n; return !n ? `${a.name} and ${a.name}` : kind && n < 3 ? 'too few yet' : `$\\text{${a.name}}_2${left ? '^+' : ''}$`; };
  stage.numbers(() => `${label()} | bond order $\\frac{${low} - ${high}}{2}$ = **${say(order(), 1)}**`);
  let carried = false;
  /** 1 puts the electron on the lower level and 2 on the upper one. The film goes there through the values between, and says the last one twice. */
  function carry(n) {
    if (!Number.isInteger(n)) {
      const k = Math.min(n, 1), l = Math.max(n - 1, 0);
      carried = true;
      finger = [TRAY[0] + (170 - TRAY[0]) * k, TRAY[1] + (YL - TRAY[1]) * k + (YH - YL) * l];
    } else if (n && (finger || !carried)) { finger = null; put(n - 1); } else if (n) carried = false;
  }
  handle = stage.handle({
    at, to: (x, y) => { finger = [limit(x, 14, W - 14), limit(y, 120, H - 20)]; },
    axes: [{ label: 'Put the next electron: 1 bonding, 2 antibonding', min: 0, max: 2, step: 1, get: () => 0, set: carry, say: () => `${low} bonding, ${high} antibonding` }],
  });
  handle.show(!full());
  stage.choice({ label: 'Atoms', options: ['Hydrogen', 'Helium'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; low = 0; high = 0; move(); } } });
  stage.buttons([['Take the top one out', () => { if (high) high--; else if (low) low--; move(); }]]);
  const go = (k, l, h) => () => { kind = k; low = l; high = h; finger = null; apart = goal(); stage.update(); };
  const still = () => !stage.held && Math.abs(apart - goal()) < 1;
  return {
    checks: { hydrogen: () => still() && !kind && low === 2, helium: () => still() && !!kind && full(), ion: () => still() && !!kind && low === 2 && high === 1 },
    solve: { hydrogen: go(0, 2, 0), helium: go(1, 2, 2), ion: go(1, 2, 1) },
    film: {
      hydrogen: async (film) => { for (const l of [1, 1]) { await film.set(0, l); await film.wait(0.4); } },
      helium: async (film) => { if (!kind) await film.set(1, 1); for (const l of [1, 1, 2, 2].slice(count())) { await film.set(0, l); await film.wait(0.2); } },
      ion: async (film) => { await film.set(1, 1); for (const l of [1, 1, 2]) { await film.set(0, l); await film.wait(0.2); } },
    },
  };
});
