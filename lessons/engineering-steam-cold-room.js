// A cold store with ammonia: 1 kg of it goes around through cold pipes, compressor, warm pipes and valve. The ring of pipes is drawn in the diagram of
// heat content (enthalpy) and pressure, so that each way across is an amount of energy, and the sums below can be read off it.
visual('engineering-steam-cold-room', (stage) => {
  // Ammonia where liquid and vapor are together: °C, pressure in bar, enthalpy of the liquid and of the vapor in kJ for 1 kg.
  // Calculated with the equation of state of Baehr and Tillner-Roth (1994).
  const SAT = [[-30, 1.194, 63.6, 1423.3], [-25, 1.515, 86, 1430.7], [-20, 1.901, 108.6, 1437.7], [-15, 2.362, 131.2, 1444.4], [-10, 2.907, 154, 1450.7], [-5, 3.548, 176.9, 1456.7], [0, 4.294, 200, 1462.2], [5, 5.157, 223.2, 1467.4], [10, 6.15, 246.6, 1472.1], [15, 7.285, 270.1, 1476.4], [20, 8.575, 293.8, 1480.2], [25, 10.032, 317.7, 1483.4], [30, 11.672, 341.8, 1486.2], [35, 13.508, 366.1, 1488.3]];
  // After a compressor without losses, from each of these temperatures up to 13.5 bar: enthalpy and temperature.
  const OUT = { '-30': [1796.5, 149.3], '-25': [1762.3, 135.6], '-20': [1730.6, 123], '-15': [1701.3, 111.4], '-10': [1674, 100.7], '-5': [1648.4, 90.8], 0: [1624.5, 81.7] };
  const WARM = 35, [, TOP, DONE, DRY] = SAT.at(-1), K = 273.15;
  let boil = -20, u = 0.45; // where it boils, and the place in the round: 0 to 1 cold pipes, to 2 compressor, to 3 warm pipes, to 4 valve

  // ---- The numbers ----
  const at = (t) => { const i = limit(Math.floor((t + 30) / 5), 0, SAT.length - 2), q = (t - SAT[i][0]) / 5; return SAT[i].map((v, k) => (k === 1 ? Math.exp(Math.log(v) * (1 - q) + Math.log(SAT[i + 1][1]) * q) : v + (SAT[i + 1][k] - v) * q)); };
  const sizes = () => { const [, low, , gas] = at(boil); return { low, gas, out: OUT[boil][0], hot: OUT[boil][1], taken: gas - DONE, work: OUT[boil][0] - gas }; };
  /** What 1 kg is like at a place: temperature, pressure, enthalpy, and the share that is vapor. */
  function state(w = u) {
    const s = sizes(), q = w - Math.min(3, Math.floor(w)), leg = Math.min(3, Math.floor(w));
    if (leg === 0) { const h = DONE + s.taken * q, [, , f, g] = at(boil); return { t: boil, p: s.low, h, x: (h - f) / (g - f) }; }
    if (leg === 1) { const k = Math.log((s.hot + K) / (boil + K)) / Math.log(TOP / s.low), p = s.low * (TOP / s.low) ** q, t = (boil + K) * (p / s.low) ** k - K; return { t, p, h: s.gas + s.work * (t - boil) / (s.hot - boil), x: 1 }; }
    if (leg === 2) { const h = s.out + (DONE - s.out) * q; return h > DRY ? { t: WARM + (s.hot - WARM) * (h - DRY) / (s.out - DRY), p: TOP, h, x: 1 } : { t: WARM, p: TOP, h, x: (h - DONE) / (DRY - DONE) }; }
    const p = TOP * (s.low / TOP) ** q; let a = boil, b = WARM;
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (at(m)[1] < p) a = m; else b = m; }
    const [, , f, g] = at(a); return { t: a, p, h: DONE, x: Math.max(0, (DONE - f) / (g - f)) };
  }

  // ---- The drawing ----
  const W = 360, H = 330, svg = stage.svg(W, H, 'A ring of pipes between a cold room below and the air outside above, with a compressor on the right, a valve on the left and a point to pull around');
  const X = (h) => 16 + h * 0.168, Y = (p) => 196 - Math.log(p / 1.1) * 48;
  svg.add('rect', { x: 2, y: 2, width: 356, height: 32, rx: 8, class: 'c area plain' });
  svg.add('text', { x: 10, y: 22 }, 'air outside, 25 °C');
  svg.add('rect', { x: 2, y: 216, width: 356, height: 32, rx: 8, class: 'a area plain' });
  svg.add('text', { x: 10, y: 237 }, 'cold room');
  const dome = [...SAT.map(([, p, f]) => [X(f), Y(p)]), [X(DONE), Y(TOP)]], side = SAT.map(([, p, , g]) => [X(g), Y(p)]);
  const path = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
  svg.add('path', { d: path(dome), class: 'f dashed' }); svg.add('path', { d: path(side), class: 'f dashed' });
  const legs = ['a', 'b', 'c', 'f'].map((c) => svg.add('path', { class: c, style: 'stroke-width:7;stroke-linecap:round;stroke-opacity:.75' }));
  const heats = [0, 1, 2].map(() => [svg.arrow('a bold'), svg.arrow('c bold')]), push = svg.arrow('b bold');
  const press = svg.add('text', { class: 'b end' }, 'compressor'), choke = svg.add('path', { class: 'f', style: 'fill:var(--card);stroke-width:2' }), chokeName = svg.add('text', { class: 'f' }, 'valve');
  const big = svg.add('text', { class: 'strong middle' }), small = svg.add('text', { class: 'middle' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const B0 = 12, PER = 0.186, box = (c, y) => [svg.add('rect', { y, height: 20, class: `${c} area bold` }), svg.add('text', { y: y + 15, class: 'middle' })];
  const inA = box('a', 272), inB = box('b', 272), outC = box('c', 296);
  svg.add('text', { x: B0, y: 264 }, 'So far, in kJ:');
  svg.add('text', { x: 158, y: 264, class: 'a middle' }, 'from the cold'); svg.add('text', { x: 232, y: 264, class: 'b middle' }, 'work'); svg.add('text', { x: 348, y: 264, class: 'c end' }, 'given off');
  const spot = (w) => { const s = state(w); return [X(s.h), Y(s.p)]; };

  function draw() {
    const z = sizes(), s = state(), low = Y(z.low), high = Y(TOP);
    for (let i = 0; i < 4; i++) svg.set(legs[i], { d: path(Array.from({ length: i === 1 ? 9 : 2 }, (_, k) => spot(Math.min(i + k / (i === 1 ? 8 : 1), i + 0.99999)))) });
    heats.forEach(([a, c], i) => { const x = X(700 + i * 300); a.to(x, 226, x, low + 7); c.to(x, high - 6, x, 20); });
    const mid = spot(1.5);
    push.to(352, mid[1], mid[0] + 7, mid[1]);
    svg.set(press, { x: 356, y: mid[1] + 19 });
    const cx = X(DONE), cy = (low + high) / 2;
    svg.set(choke, { d: `M${cx - 9} ${cy - 11}H${cx + 9}L${cx - 9} ${cy + 11}H${cx + 9}Z` });
    svg.set(chokeName, { x: cx + 14, y: cy + 5 });
    svg.set(big, { x: 196, y: cy - 3 }, `${say(Math.round(s.t))} °C, ${say(s.p, 1)} bar`);
    svg.set(small, { x: 196, y: cy + 15 }, s.x >= 0.9995 ? 'all vapor' : s.x <= 0.0005 ? 'all liquid' : `${Math.round((1 - s.x) * 100)}% liquid`);
    const [px, py] = spot(u);
    for (const e of grip) svg.set(e, { cx: px, cy: py });
    const a = Math.min(s.h, z.gas) - DONE, first = u >= 1 ? z.taken : a, second = u < 1 ? 0 : u >= 2 ? z.work : s.h - z.gas, off = u < 2 ? 0 : z.out - s.h;
    const put = ([r, t], x, q) => { svg.show(r, q > 0.5); svg.show(t, q > 110); svg.set(r, { x, width: q * PER }); svg.set(t, { x: x + q * PER / 2 }, Math.round(q)); };
    put(inA, B0, first); put(inB, B0 + first * PER, second); put(outC, B0, off);
  }
  stage.drawn(draw);
  const LEG = 1;
  /** The place on the ring that is nearest to the finger, not far from where it is now, so that it can't jump across. */
  function follow(x, y) {
    let best = u, far = Infinity;
    for (let i = -24; i <= 24; i++) {
      let w = u + i / 48 * LEG;
      if (w < 0) continue;
      if (w > 4) { if (u < 4) w = 4; else w -= 4; }
      const [a, b] = spot(w), d = Math.hypot(a - x, b - y);
      if (d < far - 1e-6) [best, far] = [w, d];
    }
    for (const c of [1, 2, 3, 4]) { const [a, b] = spot(c), [i, j] = spot(best); if (Math.abs(best - c) < 0.3 && Math.hypot(a - i, b - j) < 7) best = c; }
    u = best;
  }
  const places = ['cold pipes', 'compressor', 'warm pipes', 'valve'];
  stage.handle({ at: () => spot(u), to: follow, axes: [{ label: 'Place in the round', min: 0, max: 4, step: 0.05, get: () => u, set: (q) => { u = limit(q, 0, 4); }, say: (q) => places[Math.min(3, Math.floor(q))] }] });
  stage.slider({ label: 'It boils at', color: 'a', min: -30, max: 0, step: 5, get: () => boil, set: (q) => { boil = q; }, say: (q) => `${say(q)} °C` });
  const free = (f) => () => !stage.held && f();
  return {
    checks: { dry: free(() => Math.abs(u - 1) < 0.026), hot: free(() => Math.abs(u - 2) < 0.026), round: free(() => u > 3.99), less: free(() => sizes().work < 200) },
    solve: { dry: () => { u = 1; stage.update(); }, hot: () => { u = 2; stage.update(); }, round: () => { u = 4; stage.update(); }, less: () => { boil = -5; stage.update(); } },
    film: { round: async (film) => { await film.set(0, 3); await film.set(0, 4); } },
  };
});
