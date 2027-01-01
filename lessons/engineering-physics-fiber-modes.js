// The core of a fiber, seen from its end. A finger pulls it wider, and one pattern of light after the other fits in. Below a certain size only one is left.
visual('engineering-physics-fiber-modes', (stage) => {
  const NA = 0.12, WAVES = [0.85, 1.31, 1.55];
  // The patterns of a step-index fiber: around, outward, and the V from which on they fit (zeros of Bessel functions).
  const MODES = [[0, 1, 0], [1, 1, 2.405], [2, 1, 3.832], [0, 2, 3.832], [3, 1, 5.136], [1, 2, 5.52], [4, 1, 6.38], [2, 2, 7.016], [0, 3, 7.016]];
  let wave = 1, core = 6; // the radius in µm

  const V = (r = core) => TAU * r * NA / WAVES[wave], fit = () => MODES.filter(([, , from]) => V() > from).length;
  /** The radius of the one round spot, for each radius of the core (Marcuse). */
  const glow = (v) => 0.65 + 1.619 / v ** 1.5 + 2.879 / v ** 6;

  const W = 360, H = 236, X = 90, Y = 100, UNIT = 10;
  const svg = stage.svg(W, H, 'The end of a fiber at the left, and the patterns of light that fit into it at the right');
  const cut = svg.add('clipPath', { id: 'fiber-modes-cut' });
  cut.append(svg.add('circle', { cx: X, cy: Y, r: 88 }));
  const shine = svg.add('radialGradient', { id: 'fiber-modes-light' });
  // A bell curve: what is left of the light at each distance from the middle.
  for (let i = 0; i <= 6; i++) {
    const stop = svg.add('stop', { offset: i / 6, style: `stop-color:var(--warn);stop-opacity:${Math.exp(-2 * (i / 3) ** 2).toFixed(3)}` });
    shine.append(stop);
  }
  svg.add('circle', { cx: X, cy: Y, r: 88, class: 'd area', style: 'fill-opacity:.15' });
  const spot = svg.add('circle', { cx: X, cy: Y, class: 'plain', style: 'fill:url(#fiber-modes-light)', 'clip-path': 'url(#fiber-modes-cut)' });
  const ring = svg.add('circle', { cx: X, cy: Y, class: 'a bold' });
  svg.add('text', { x: X, y: 206, class: 'd middle' }, 'cladding');
  const across = svg.add('text', { x: X, y: 228, class: 'a strong middle' });
  const radius = svg.add('line', { x1: X, y1: Y, y2: Y, class: 'a dashed' });
  const grip = svg.add('circle', { cy: Y, r: 9, class: 'a grip' }), halo = svg.add('circle', { cy: Y, r: 15, class: 'a halo' });
  const SUB = '₀₁₂₃₄';
  const cells = MODES.map(([l, m, from], i) => {
    const cx = 220 + (i % 3) * 56, cy = 28 + Math.floor(i / 3) * 78, g = svg.group();
    const rim = svg.add('circle', { cx, cy, r: 24 });
    svg.add('text', { x: cx, y: cy + 42, class: 'middle' }, `LP${SUB[l]}${SUB[m]}`);
    // Bright places: rings when nothing changes around, else two for each step around.
    for (let k = 0; k < m; k++) {
      const r = l ? (m === 1 ? 13 : [7.5, 17][k]) : [0, m === 2 ? 15 : 10, 18.5][k];
      if (!l) { g.add('circle', k ? { cx, cy, r, class: 'b', style: `stroke-width:${m === 2 ? 6 : 4}` } : { cx, cy, r: [0, 11, 7, 4.5][m], class: 'b solid plain' }); continue; }
      const count = 2 * l, side = Math.min(7.5, r * Math.sin(TAU / count / 2) * 0.82);
      for (let j = 0; j < count; j++) {
        const a = j / count * TAU;
        g.add('ellipse', { rx: m === 1 ? 7.5 : 4, ry: m === 1 ? side : Math.min(k ? 8 : 5, side * 1.1), class: 'b solid plain', transform: `translate(${round(cx + r * Math.cos(a), 1)} ${round(cy + r * Math.sin(a), 1)}) rotate(${round(j / count * 360)})` });
      }
    }
    return { g, rim, from };
  });
  stage.drawn(() => {
    const r = core * UNIT, v = V();
    svg.set(spot, { r: 2 * glow(v) * r });
    svg.set(ring, { r });
    svg.set(radius, { x2: X + r - 10 });
    svg.set(across, {}, `core radius ${core.toFixed(1)} µm`);
    for (const e of [grip, halo]) svg.set(e, { cx: X + r });
    for (const { g, rim, from } of cells) { svg.show(g, v > from); svg.set(rim, { class: v > from ? 'b' : 'f dashed', style: v > from ? null : 'stroke-opacity:.6' }); }
  });
  stage.numbers(() => `$V$ ≈ **${V().toFixed(2)}** | ${fit() === 1 ? '**one pattern** fits' : `**${fit()} patterns** fit`}`);
  stage.handle({
    at: () => [X + core * UNIT, Y], to: (x) => { core = limit(snap((x - X) / UNIT, 0.1), 2, 8.4); }, way: 'sideways',
    axes: [{ label: 'Radius of the core', min: 2, max: 8.4, step: 0.1, get: () => core, set: (v) => { core = snap(v, 0.1); }, say: (v) => `${say(v, 1)} µm` }],
  });
  stage.choice({ label: 'Wavelength', options: WAVES.map((w) => `${Math.round(w * 1000)} nm`), get: () => wave, set: (i) => { wave = i; } });
  const solve = (w, r) => () => { [wave, core] = [w, r]; stage.update(); };
  return {
    checks: { one: () => wave === 1 && fit() === 1, nine: () => fit() === MODES.length, widest: () => !stage.held && wave === 2 && fit() === 1 && V() >= 2.3 },
    solve: { one: solve(1, 3.8), nine: solve(0, 8.2), widest: solve(2, 4.9) },
  };
});
