// First off, then on: the bromine is pulled from a carbon with none to three CH₃ groups. Where the charge that is left is spread out, it stays off, and water
// joins from either side. Below, the measured speeds of both ways.
visual('chemistry-arrow-first-off', (stage) => {
  const C = [176, 84], ARM = 56, NEAR = 72, AWAY = 148, HOME = [176, 192], SIDE = 66;
  // OpenStax, Organic Chemistry 11.3 (bromides with chloride ions), and Bateman and Hughes (bromides in water with formic acid, 100 °C).
  const BEHIND = [2e6, 4e4, 500, 1], FIRST = [1, 1.7, 45, 1e8];
  let groups = 3, pull = NEAR, off = false, water = [...HOME], on = 0, left = false, right = false, tried = false, was = false, flat = null;
  const reset = () => { [pull, off, water, on, left, right, flat] = [NEAR, false, [...HOME], 0, false, false, null]; };
  const join = (side) => { on = side; water = side ? [C[0] + side * SIDE, C[1]] : [...HOME]; if (side < 0) left = true; if (side > 0) right = true; };
  function letGo() {
    if (!off && pull > 112 || off && pull > NEAR + 14) { if (groups === 3) { off = true; pull = AWAY; } else { tried = true; off = false; pull = NEAR; } } else { off = false; pull = NEAR; }
    if (!on && off) { const d = [-1, 1].map((s) => Math.hypot(water[0] - C[0] - s * SIDE, water[1] - C[1])); join(Math.min(...d) < 62 ? (d[0] < d[1] ? -1 : 1) : 0); } else if (!on) water = [...HOME];
  }

  const svg = stage.svg(360, 322, 'A carbon with groups around it, a bromine that can be pulled off, a water molecule, and bars for the speed of two ways');
  const picture = svg.group();
  const atom = (x, y, r, c, text) => { picture.add('circle', { cx: x, cy: y, r, class: `${c} dot` }); picture.add('text', { x, y: y + 4.5, class: 'middle on', style: r > 17 && text === 'CH₃' ? 'font-size:12px' : null }, text); };
  const bond = (x1, y1, x2, y2, part, c = 'f') => picture.add('line', { x1, y1, x2, y2, class: `${c} ${part ? 'bold dashed' : 'heavy'}` });
  const rows = [['In from behind', 'd', BEHIND, 246], ['First off, then on', 'b', FIRST, 298]].map(([name, c, values, y]) => {
    svg.add('text', { x: 16, y: y - 9 }, name);
    svg.add('rect', { x: 16, y, width: 328, height: 12, rx: 6, class: 'plain', style: 'fill:var(--text);fill-opacity:.1' });
    return { c, values, y, bar: svg.add('rect', { x: 16, y, height: 12, rx: 6, class: `${c} solid plain` }), word: svg.add('text', { x: 344, y: y - 9, class: `${c} strong end` }) };
  });
  const times = (v, k) => (v === 1 && k === 3 ? 'under 1' : v >= 1e4 ? `about ${String(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}` : `about ${v}`);
  function draw() {
    if (stage.held) was = true; else if (was) { was = false; letGo(); }
    picture.clear();
    const gone = limit((pull - NEAR) / (118 - NEAR), 0, 1), goal = on ? -on : -(1 - gone), lean = (flat = stage.calm || flat === null || !off ? goal : flat);
    const bx = C[0] + pull, charged = off && !on;
    const ribs = [-90, 24, 156].map((t, i) => { const k = t * Math.PI / 180, r = ARM * Math.sqrt(1 - (lean * 0.36) ** 2); return { x: C[0] + lean * 0.36 * ARM + Math.cos(k) * r * 0.55, y: C[1] + Math.sin(k) * r * (i ? 1.5 : 1), group: i < groups, back: i === 2 }; });
    const one = (g) => { const k = g.back ? 0 : 0.34; bond(C[0] + (g.x - C[0]) * k, C[1] + (g.y - C[1]) * k, g.x, g.y, false); atom(g.x, g.y, g.group ? 19 : 12, g.group ? 'e' : 'f', g.group ? 'CH₃' : 'H'); };
    if (on) bond(C[0], C[1], water[0], water[1], false, 'a');
    if (!off && pull < 118) bond(C[0], C[1], bx, C[1], pull > NEAR + 2);
    ribs.filter((g) => g.back).forEach(one);
    atom(C[0], C[1], 17, charged ? 'c' : 'f', 'C');
    ribs.filter((g) => !g.back).forEach(one);
    if (charged || gone > 0.5 && !on) picture.add('text', { x: C[0] - 27, y: C[1] - 12, class: 'c strong middle', style: 'font-size:21px' }, '+');
    // The two free sides of the flat ion.
    if (charged) for (const s of [-1, 1]) picture.add('circle', { cx: C[0] + s * SIDE, cy: C[1], r: 20, class: 'a dashed', style: 'fill:none' });
    picture.add('circle', { cx: bx, cy: C[1], r: on ? 0 : 27, class: 'c halo' });
    atom(bx, C[1], 21, 'c', 'Br');
    if (off || gone > 0.5) picture.add('text', { x: Math.min(bx, 338), y: C[1] - 29, class: 'a strong middle', style: 'font-size:21px' }, '−');
    picture.add('circle', { cx: water[0], cy: water[1], r: 25, class: 'a halo' });
    atom(water[0], water[1], 19, 'a', 'H₂O');
    if (on) picture.add('text', { x: water[0], y: water[1] - 28, class: 'c strong middle', style: 'font-size:21px' }, '+');
    for (const r of rows) {
      svg.set(r.bar, { width: 12 + 316 * Math.log10(r.values[groups]) / 8 });
      svg.set(r.word, {}, times(r.values[groups], r.c === 'd' ? groups : 0));
    }
  }
  stage.drawn(draw);
  const bromine = stage.handle({
    at: () => [C[0] + pull, C[1]], way: 'sideways', to: (x) => { if (!on) pull = limit(x - C[0], NEAR, AWAY); },
    axes: [{ label: 'Pull the bromine off', min: 0, max: 1, step: 1, get: () => Number(off), set: (v) => { if (on) return; if (v >= 0.5) { pull = AWAY; off = false; letGo(); } else { off = false; pull = NEAR; } }, say: (v) => (v ? 'off' : 'bound') }],
  });
  stage.handle({
    at: () => water, to: (x, y) => { on = 0; water = [limit(x, 22, 338), limit(y, 24, 200)]; },
    axes: [{ label: 'Bring the water', min: -1, max: 1, step: 1, get: () => on, set: (v) => { join(off ? Math.round(v) : 0); }, say: (v) => (v < 0 ? 'bound from the left' : v > 0 ? 'bound from the right' : 'apart') }],
  });
  const shown = () => bromine.show(!on);
  stage.again.push(shown);
  shown();
  stage.stepper({ label: 'CH₃ groups', color: 'e', min: 0, max: 3, get: () => groups, set: (v) => { if (v !== groups) { groups = v; reset(); } } });
  const loose = () => { if (groups !== 3) { groups = 3; reset(); } off = true; pull = AWAY; };
  return {
    checks: { off: () => !stage.held && off && groups === 3, sides: () => !stage.held && left && right && !!on, none: () => !stage.held && groups === 0 && tried },
    solve: {
      off: () => { loose(); stage.update(); }, sides: () => { loose(); join(-1); join(1); stage.update(); },
      none: () => { groups = 0; reset(); tried = true; stage.update(); },
    },
    film: {
      sides: async (film) => { await film.move([...water], [C[0] - SIDE, C[1]], 1.1); await film.wait(0.6); await film.move([...water], HOME, 0.8); await film.move([...water], [C[0] + SIDE, C[1]], 1.1); },
      none: async (film) => { await film.set(2, 0); await film.move([C[0] + NEAR, C[1]], [C[0] + AWAY, C[1]], 1.1); },
    },
  };
});
