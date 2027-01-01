// A rocket cut open: cargo on top, tanks and engines below. A finger moves the place where it comes apart, and the speed that it reaches is calculated.
visual('earth-space-stages', (stage) => {
  // 100 t of rocket, of which 8% stay when the tanks are empty, and 2 t of cargo. Gas leaves the engines with 3.1 km/s: gain = 3.1 · ln(mass before / mass after).
  const TOTAL = 100, EMPTY = 0.08, CARGO = 2, GAS = 3.1, ORBIT = 9.4;
  let count = 1, low = 0.6, high = 0.9, flown = null, flight = null;
  const shares = () => (count === 1 ? [1] : count === 2 ? [low, 1 - low] : [low, high - low, 1 - high]);
  /** What each part adds, from the lowest up, in km/s. */
  function gains(list = shares()) {
    let m = TOTAL + CARGO;
    return list.map((q) => { const part = TOTAL * q, gain = GAS * Math.log(m / (m - part * (1 - EMPTY))); m -= part; return gain; });
  }
  const sum = (list) => list.reduce((a, b) => a + b, 0), speed = () => sum(gains());

  const W = 360, H = 318, X = 84, R = 25, FOOT = 290, TALL = 226, svg = stage.svg(W, H, 'A rocket cut open, with tanks and engines, and beside it a scale for the speed that it reaches');
  const COLORS = ['a', 'b', 'd'], at = (q) => FOOT - q * TALL;
  const cut = `stages${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: cut }).append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const sky = svg.group({ 'clip-path': `url(#${cut})` });
  const parts = COLORS.map((c) => { const g = sky.group(); return { g, c, flame: g.add('path', { class: 'c area' }), bell: g.add('path', { class: 'f solid' }), fuel: g.add('path', { class: `${c} area plain`, style: 'fill-opacity:.55' }), oxygen: g.add('path', { class: `${c} area plain`, style: 'fill-opacity:.3' }), shell: g.add('path', { class: `${c} bold` }), name: g.add('text', { class: `${c} end strong` }) }; });
  const nose = svg.group();
  nose.add('path', { d: `M${X - R} 0V-10Q${X - R + 2} -38 ${X} -52Q${X + R - 2} -38 ${X + R} -10V0Z`, style: 'fill:var(--card)', class: 'f bold' });
  nose.add('path', { d: `M${X - 9} -6V-24H${X + 9}V-6ZM${X - 9} -15H${X - 20}V-9M${X + 9} -15H${X + 20}V-9`, class: 'e area' });
  const cargo = svg.add('text', { x: X + R + 8, class: 'e' }, '2 t of cargo');
  const cuts = [0, 1].map(() => ({ line: svg.add('path', { class: 'e dashed bold' }), halo: svg.add('circle', { r: 14, class: 'e halo' }), dot: svg.add('circle', { r: 8, class: 'e grip' }) }));
  // The scale of speed, 0 to 11 km/s.
  const SX = 272, SY = (v) => FOOT - v * 23.5;
  const marks = [];
  for (const v of [0, 2, 4, 6, 8, 10]) { svg.add('path', { d: `M${SX - 4} ${SY(v)}H${SX}`, class: 'f' }); marks.push(svg.add('text', { x: SX - 9, y: SY(v) + 4, class: 'end' }, v)); }
  svg.add('rect', { x: SX, y: SY(11), width: 30, height: SY(0) - SY(11), rx: 3, class: 'f', style: 'stroke-opacity:.6' });
  const gain = COLORS.map((c) => svg.add('rect', { x: SX, width: 30, class: `${c} area` })), done = svg.add('path', { class: 'heavy', style: 'stroke:var(--text)' });
  svg.add('path', { d: `M${SX - 6} ${SY(ORBIT)}H${SX + 38}`, class: 'd bold dashed' });
  svg.add('text', { x: SX + 40, y: SY(ORBIT) + 5, class: 'd strong' }, 'orbit');
  svg.add('text', { x: SX + 36, y: SY(0), class: '' }, 'km/s');

  // The upper one farther out, so that two fingers' widths are between them however thin the middle part is.
  const spot = (k) => [X + R + 20 + k * 58, at(k ? high : low)];
  function draw() {
    const list = shares(), g = gains(list), run = flight ?? { part: 0, left: 1, fall: 0, speed: flown ? speed() : 0, rest: true };
    let from = 0, under = Infinity;
    parts.forEach((p, k) => {
      const on = k < list.length, q = list[k] ?? 0, y0 = at(from), y1 = at(from + q), gap = 14, h = y0 - gap - y1 - 4, mid = y0 - gap - h * 0.38, w = R - 3;
      from += q;
      const gone = !run.rest && k < run.part;
      svg.show(p.g, on && !gone);
      if (!on) return;
      const left = run.rest || k > run.part ? 1 : run.left, drop = k === run.part && run.fall ? run.fall : 0;
      svg.set(p.g.root, { transform: drop ? `translate(${round(drop * 16)} ${round(drop * 60)}) rotate(${round(drop * 16)} ${X} ${round((y0 + y1) / 2)})` : 'translate(0 0)', style: `opacity:${round(1 - drop * 0.9)}` });
      const tank = (top, bottom) => { const t = bottom - (bottom - top) * left; return left < 0.02 || bottom - top < 1 ? '' : `M${X - w} ${round(bottom, 1)}V${round(t, 1)}H${X + w}V${round(bottom, 1)}Z`; };
      svg.set(p.fuel, { d: tank(mid + 1.5, y0 - gap) });
      svg.set(p.oxygen, { d: tank(y1 + 4, mid - 1.5) });
      svg.set(p.shell, { d: `M${X - R} ${round(y0 - 3, 1)}V${round(y1, 1)}H${X + R}V${round(y0 - 3, 1)}M${X - R} ${round(y0 - gap, 1)}H${X + R}M${X - R} ${round(mid, 1)}H${X + R}` });
      svg.set(p.bell, { d: `M${X - 4} ${round(y0 - gap, 1)}H${X + 4}L${X + 9} ${round(y0 - 2, 1)}H${X - 9}Z` });
      const burns = !run.rest && k === run.part && run.left > 0 && !run.fall;
      svg.show(p.flame, burns);
      svg.set(p.flame, { d: `M${X - 8} ${y0 - 1}Q${X - 12} ${y0 + 12} ${X} ${y0 + 26}Q${X + 12} ${y0 + 12} ${X + 8} ${y0 - 1}Z` });
      under = Math.min((y0 + y1) / 2 + 5, under - 17);
      svg.set(p.name, { x: X - R - 8, y: round(under, 1) }, `${say(q * TOTAL, 0)} t`);
    });
    svg.set(nose.root, { transform: `translate(0 ${at(1)})` });
    svg.set(cargo, { y: at(1) - 14 });
    cuts.forEach((c, k) => {
      const on = k < count - 1, [x, y] = spot(k);
      for (const e of [c.line, c.halo, c.dot]) svg.show(e, on && run.rest);
      svg.set(c.line, { d: `M${X - R - 4} ${round(y, 1)}H${x - 8}` });
      for (const e of [c.halo, c.dot]) svg.set(e, { cx: x, cy: y });
    });
    let v = 0;
    gain.forEach((e, k) => { const q = g[k] ?? 0, y = SY(Math.min(v + q, 11)); svg.set(e, { y, height: SY(v) - y, style: `fill-opacity:${run.rest && flown ? 0.55 : 0.18};stroke-opacity:${q ? 1 : 0}` }); v += q; });
    svg.set(done, { d: run.speed ? `M${SX - 3} ${round(SY(run.speed), 1)}H${SX + 33}` : '' });
  }
  stage.drawn(draw);
  stage.numbers(() => (flight ? `speed **${say(flight.speed, 1)} km/s**` : `${flown ? 'reached' : 'will reach'} **${say(speed(), 2)} km/s** | ${speed() >= ORBIT ? '[d:enough for an orbit]' : 'too slow for an orbit'}`));
  const changed = (act) => (v) => { flight = null; flown = null; act(v); };
  const setLow = changed((v) => { low = limit(snap(v, 0.01), 0.3, count === 3 ? high - 0.05 : 0.97); if (count === 3) low = Math.min(low, 0.9); });
  const setHigh = changed((v) => { high = limit(snap(v, 0.01), Math.max(low + 0.05, 0.35), 0.98); });
  const hands = [[() => low, setLow, 'Where the lowest part ends'], [() => high, setHigh, 'Where the second part ends']].map(([get, set, label], k) => stage.handle({
    at: () => spot(k), way: 'upright', to: (_, y) => set((FOOT - y) / TALL), axes: [{ label, min: 0.3, max: 0.98, step: 0.01, get, set, say: (v) => `at ${Math.round(v * 100)}% of the mass` }],
  }));
  const setCount = changed((n) => { count = n + 1; if (count === 2) low = limit(low, 0.3, 0.97); if (count === 3) { low = Math.min(low, 0.7); high = Math.max(high, low + 0.15); } hands.forEach((h, k) => h.show(k < count - 1)); });
  stage.choice({ label: 'How many parts', options: ['One part', 'Two', 'Three'], get: () => count - 1, set: setCount });
  const land = () => { flight = null; flown = { count, speed: speed() }; };
  const motion = stage.motion((s) => {
    if (!flight) { motion.rest(); return; }
    const g = gains(), last = flight.part === g.length - 1;
    if (flight.left > 0) { flight.left = Math.max(0, flight.left - s / 1.1); flight.speed = sum(g.slice(0, flight.part)) + burnt(flight.part, 1 - flight.left); }
    else if (!last && flight.fall < 1) flight.fall = Math.min(1, flight.fall + s / 0.7);
    else if (!last) Object.assign(flight, { part: flight.part + 1, left: 1, fall: 0 });
    else if (flight.wait > 0) flight.wait -= s;
    else land();
    stage.update();
  }, { go: false });
  /** What part [k] has added when it has burnt [x] of its fuel. */
  const burnt = (k, x) => { const list = shares(), m = CARGO + TOTAL * sum(list.slice(k)); return GAS * Math.log(m / (m - TOTAL * list[k] * (1 - EMPTY) * x)); };
  const launch = () => { if (flight) return; flown = null; if (stage.calm) { land(); return; } flight = { part: 0, left: 1, fall: 0, speed: 0, wait: 0.4 }; motion.go(); };
  stage.buttons([['Launch', launch]]);
  hands.forEach((h, k) => h.show(k < count - 1));
  const go = (n, a, b) => () => { setCount(n - 1); if (b) { low = a; high = b; } else if (a) low = a; land(); stage.update(); };
  const film = (n, a) => async (m) => { if (count !== n) await m.set(2, n - 1); if (a && low !== a) await m.set(0, a); await m.press('Launch', 2.2 + (n - 1) * 1.9); };
  return {
    checks: { one: () => flown?.count === 1, orbit: () => flown?.count === 2 && flown.speed >= ORBIT, best: () => count === 2 && !flight && !stage.held && round(speed(), 2) >= 9.69, three: () => flown?.count === 3 && round(flown.speed, 2) >= 10.2 },
    solve: { one: go(1), orbit: go(2, 0.8), best: go(2, 0.87), three: go(3, 0.7, 0.92) },
    film: { one: film(1), orbit: film(2, 0.8), best: async (m) => { await m.set(0, 0.87); } },
  };
});
