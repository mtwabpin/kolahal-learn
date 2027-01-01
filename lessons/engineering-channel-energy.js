// A stream over a bump in its bed, and beside it the curve of depth over energy. The surface is worked out without friction, for the same flow everywhere.
visual('engineering-channel-energy', (stage) => {
  const G = 9.81, Q = 3, DEEP = 1.8; // m² each second for each meter of width, and the calm depth in m
  const energy = (y) => y + Q * Q / (2 * G * y * y), E = energy(DEEP), CRIT = Math.cbrt(Q * Q / G), LEAST = 1.5 * CRIT, MOST = E - LEAST;
  let bump = 0, fast = 0;
  /** The depth that has this energy above the bed: the calm one, or the rushing one. */
  function depth(e, quick = fast) {
    let [a, b] = quick ? [0.05, CRIT] : [CRIT, 4];
    for (let i = 0; i < 50; i++) { const y = (a + b) / 2; if (energy(y) > e === !!quick) a = y; else b = y; }
    return (a + b) / 2;
  }
  const W = 360, H = 240, FLOOR = 214, M = 82, Y = (m) => FLOOR - m * M, LONG = 196, MID = 98, HALF = 74;
  const bed = (x, z = bump) => (Math.abs(x - MID) < HALF ? z * (1 + Math.cos((x - MID) / HALF * Math.PI)) / 2 : 0);
  const svg = stage.svg(W, H, 'Left, a stream from the side with a bump in its bed. Right, a curve: the energy of the water for each depth');
  const water = svg.add('path', { class: 'a area plain' }), top = svg.add('path', { class: 'a bold' }), ground = svg.add('path', { class: 'f area' }), before = svg.add('path', { class: 'a dashed' });
  const total = svg.add('path', { d: `M0 ${Y(E)}H${LONG}`, class: 'c bold dashed' }), flow = svg.arrow('f bold');
  svg.add('text', { x: 4, y: Y(E) - 8, class: 'c' }, 'energy line');
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  const g = stage.plot({ svg, x: [0, 2.4], y: [0, 2.4], box: [232, Y(2.4), 352, FLOOR], xStep: 1, yStep: 1, xName: '', yName: '' });
  svg.add('text', { x: 240, y: 14, class: '' }, 'depth');
  svg.add('text', { x: 298, y: FLOOR - 7, class: 'end' }, 'energy');
  const curve = Array.from({ length: 60 }, (_, i) => { const y = 0.43 + i / 59 * 1.97; return [energy(y), y]; });
  g.points(curve, 'f bold');
  const was = g.inside.add('path', { class: 'c dashed' }), now = g.inside.add('path', { class: 'd dashed' }), way = g.inside.add('path', { class: 'a heavy' });
  const dot0 = svg.add('circle', { r: 5, class: 'c dot' }), dot = svg.add('circle', { r: 6.5, class: 'a dot' });
  function draw() {
    const over = bump > MOST - 0.005; // at the limit the calm stream goes on rushing behind the bump
    const list = Array.from({ length: 51 }, (_, i) => { const x = i / 50 * LONG, z = bed(x); return [x, z, z + depth(Math.max(LEAST, E - z), fast || (over && x > MID))]; }), up = (k) => list.map((p) => `${round(p[0], 1)} ${round(Y(p[k]), 1)}`);
    svg.set(ground, { d: `M0 ${FLOOR + 8}L${up(1).join('L')}L${LONG} ${FLOOR + 8}Z` });
    svg.set(water, { d: `M${up(2).join('L')}L${up(1).reverse().join('L')}Z` });
    svg.set(top, { d: `M${up(2).join('L')}` });
    const y0 = depth(E), e = Math.max(LEAST, E - bump), y = depth(e);
    svg.set(before, { d: `M0 ${Y(y0)}H${LONG}` });
    const v = Q / y0; flow.to(6, Y(y0 / 2), 6 + v * 7, Y(y0 / 2), 10);
    for (const s of [halo, grip]) svg.set(s, { cx: MID, cy: Y(bump) });
    svg.set(was, { d: `M${g.X(E)} ${FLOOR}V${g.Y(2.4)}` });
    svg.set(now, { d: `M${g.X(e)} ${FLOOR}V${g.Y(2.4)}` });
    svg.set(way, { d: `M${Array.from({ length: 21 }, (_, i) => { const d = y0 + (y - y0) * i / 20; return `${round(g.X(energy(d)), 1)} ${round(g.Y(d), 1)}`; }).join('L')}` });
    svg.set(dot0, { cx: g.X(E), cy: g.Y(y0) });
    svg.set(dot, { cx: g.X(e), cy: g.Y(y) });
  }
  stage.drawn(draw);
  const change = () => bump + depth(Math.max(LEAST, E - bump)) - depth(E);
  stage.numbers(() => { const y = depth(Math.max(LEAST, E - bump)), c = round(change()); return `[d:Bump] ${say(bump)} m | [a:Depth over it] ≈ ${say(y)} m | Surface there ${c ? `≈ ${say(Math.abs(c))} m ${c < 0 ? 'lower' : 'higher'}` : 'level'}`; });
  const set = (m) => { bump = limit(snap(m, 0.02), 0, MOST); };
  stage.handle({ at: () => [MID, Y(bump)], way: 'upright', to: (x, y) => set((FLOOR - y) / M), axes: [{ label: 'Height of the bump', min: 0, max: MOST, step: 'any', get: () => bump, set, say: (m) => `${say(m)} meters` }] });
  stage.choice({ label: 'How the water comes', options: ['Comes calm, 1.8 m deep', `Comes rushing, ${say(depth(E, 1))} m deep`], get: () => fast, set: (i) => { fast = i; } });
  const go = (z, f) => () => { bump = z; fast = f; stage.update(); };
  return {
    checks: {
      dip: () => !stage.held && !fast && bump >= 0.3,
      least: () => !stage.held && !fast && bump > MOST - 0.015,
      rise: () => !stage.held && !!fast && bump >= 0.2,
    },
    solve: { dip: go(0.36, 0), least: go(MOST, 0), rise: go(0.4, 1) },
  };
});
