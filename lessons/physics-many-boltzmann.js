// One atom takes packets of energy from 100 others. Each packet it takes leaves the others fewer ways to share the rest, by nearly the same factor: that is Boltzmann's factor.
visual('physics-many-boltzmann', (stage) => {
  const ATOMS = 100, STEPS = 6, MOST = 600, W = 360, H = 300;
  let all = 100, taken = 0;
  // ---- The numbers ----
  const logs = [0];
  for (let k = 1; k <= MOST + ATOMS; k++) logs.push(logs[k - 1] + Math.log(k));
  /** ln of the number of ways to share q packets among the 100 atoms. */
  const ways = (q) => logs[q + ATOMS - 1] - logs[q] - logs[ATOMS - 1];
  const left = (e) => Math.exp(ways(all - e) - ways(all)); // the part of the ways that is left when the atom has e packets
  const warmth = () => 1 / Math.log(1 + ATOMS / all); // kT, in packets
  // One way by chance: packets come one after another, each to an atom with a chance of 1 + what it has. So every way of sharing is equally likely.
  let seed = 3;
  const chance = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const order = [], own = Array(ATOMS).fill(1);
  for (let k = 0; k < MOST; k++) { let r = chance() * (ATOMS + k), i = 0; while (i < ATOMS - 1 && (r -= own[i]) >= 0) i++; own[i]++; order.push(i); }

  const svg = stage.svg(W, H, 'A block of 100 atoms with packets of energy, and beside it a ladder on which one atom is lifted, with a bar at each step for the ways that are left');
  const CELL = 16, L = 6, T = 50, Y = (e) => 254 - e * 34, X = 206, BAR = 236, FULL = 74;
  svg.add('text', { x: L, y: 18, class: 'strong' }, 'Surroundings');
  svg.add('text', { x: L, y: 36 }, '100 atoms with packets');
  svg.add('text', { x: X, y: 18, class: 'strong middle a' }, 'Atom');
  svg.add('text', { x: BAR, y: 18, class: 'strong d' }, 'Ways left');
  const cells = own.map((_, i) => svg.add('rect', { x: L + (i % 10) * CELL + 1, y: T + Math.floor(i / 10) * CELL + 1, width: CELL - 2, height: CELL - 2, rx: 4, class: 'b solid plain' }));
  const dim = svg.add('text', { x: L, y: 232 }), note = svg.add('text', { x: L, y: 252, class: 'b' });
  const rows = Array.from({ length: STEPS + 1 }, (_, e) => ({
    step: svg.add('line', { x1: X - 22, x2: X + 22, y1: Y(e) + 12, y2: Y(e) + 12, class: 'axis' }),
    track: svg.add('rect', { x: BAR, y: Y(e) - 7, width: FULL, height: 16, rx: 5, class: 'f area plain', style: 'fill-opacity:.15' }),
    bar: svg.add('rect', { x: BAR, y: Y(e) - 7, height: 16, rx: 3, class: 'd solid plain' }), text: svg.add('text', { x: BAR + FULL + 6, y: Y(e) + 6 }),
  }));
  svg.add('text', { x: X, y: 290, class: 'middle' }, 'step 0');
  const halo = svg.add('circle', { cx: X, r: 15, class: 'a halo' }), grip = svg.add('circle', { cx: X, r: 10, class: 'a grip' });
  stage.drawn(() => {
    const has = Array(ATOMS).fill(0);
    for (let k = 0; k < all - taken; k++) has[order[k]]++;
    has.forEach((n, i) => svg.set(cells[i], { style: `fill-opacity:${round(0.1 + 0.9 * (1 - Math.exp(-n / 3)), 2)}` }));
    svg.set(dim, {}, 'stronger color: more'); svg.set(note, {}, `${all - taken} packets`);
    rows.forEach((r, e) => {
      const p = left(e);
      svg.set(r.bar, { width: FULL * p, style: `fill-opacity:${e === taken ? 1 : 0.45}` });
      svg.set(r.text, { class: e === taken ? 'strong d' : '', style: e === taken ? 'font-size:13px' : null }, `${say(p * 100, p < 0.095 ? 1 : 0)}%`);
    });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(taken) });
  });
  const count = () => { const t = ways(all - taken) / Math.LN10, whole = Math.floor(t); return `$${(10 ** (t - whole)).toFixed(1)} \\cdot 10^{${whole}}$`; };
  stage.numbers(() => `[d:ways left] ≈ ${count()} | $kT$ ≈ ${say(warmth(), 1)} packets`);
  const lift = (e) => { taken = limit(Math.round(e), 0, STEPS); };
  stage.handle({ at: () => [X, Y(taken)], way: 'upright', to: (x, y) => lift((254 - y) / 34), axes: [{ label: 'Packets that the atom has', min: 0, max: STEPS, step: 1, get: () => taken, set: lift }] });
  stage.slider({ label: 'Packets in all', color: 'b', min: 20, max: MOST, step: 20, get: () => all, set: (v) => { all = v; } });
  const go = (a, e) => () => { all = a; taken = e; stage.update(); };
  return {
    checks: { one: () => !stage.held && all === 100 && taken === 1, three: () => !stage.held && all === 100 && taken === 3, warm: () => !stage.held && taken === 3 && left(3) >= 0.5 },
    solve: { one: go(100, 1), three: go(100, 3), warm: go(440, 3) },
  };
});
