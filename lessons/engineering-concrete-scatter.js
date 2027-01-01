// A thousand beams, each a dot: how much load comes on it, and how much it bears. A finger makes them stronger on average, and below the line load is greater than strength.
visual('engineering-concrete-scatter', (stage) => {
  const LOAD = 50, WIDE = 10, MANY = 1000; // kN. The load scatters by 20%
  let strength = 75, part = 15; // mean strength in kN, and its standard deviation in percent of it
  // Two numbers of a normal distribution for each beam, from a generator with a fixed start: the same beams each time.
  // This start was picked because its counts lie near the calculated ones.
  let seed = 655;
  const next = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const beams = Array.from({ length: MANY }, () => { const r = Math.sqrt(-2 * Math.log(1 - next())), a = TAU * next(); return [r * Math.cos(a), r * Math.sin(a)]; });
  const spread = () => strength * part / 100, index = () => (strength - LOAD) / Math.hypot(WIDE, spread());
  /** The normal distribution from −∞ to −b, as a continued fraction for large b and by steps for small b. */
  function tail(b) {
    const bell = (x) => Math.exp(-x * x / 2) / Math.sqrt(TAU);
    if (b > 3) { let f = b; for (let k = 40; k > 0; k--) f = b + k / f; return bell(b) / f; }
    let sum = 0;
    for (let k = 0; k < 300; k++) { const h = b / 300; sum += h * (bell(k * h) + 4 * bell((k + 0.5) * h) + bell((k + 1) * h)) / 6; }
    return 0.5 - sum;
  }
  const risk = () => tail(index()), place = ([a, b]) => [LOAD + a * WIDE, strength + b * spread()];
  const broke = () => beams.filter((v) => { const [s, r] = place(v); return r < s; }).length;

  const W = 360, H = 318, svg = stage.svg(W, H, 'A cloud of dots: the strength of each beam against its load, and a line where both are equal');
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 200], box: [40, 22, 346, 284], xStep: 20, yStep: 50 });
  svg.add('text', { x: 6, y: 14 }, 'strength in kN');
  svg.add('text', { x: 346, y: 314, class: 'end' }, 'load in kN');
  plot.area((v) => v, 0, 100, 'c area plain');
  plot.points([[0, 0], [100, 100]], 'c bold');
  const safe = plot.inside.add('path', { class: 'd', style: 'stroke-width:3;stroke-linecap:round;stroke-opacity:.55' }), bad = plot.inside.add('path', { class: 'c', style: 'stroke-width:5;stroke-linecap:round' });
  plot.over.add('text', { x: 338, y: plot.Y(18), class: 'end strong c' }, 'load > strength');
  const level = plot.inside.add('path', { class: 'e dashed bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const d = ['', ''];
    for (const v of beams) { const [s, r] = place(v); d[r < s ? 1 : 0] += `M${plot.X(s).toFixed(1)} ${plot.Y(r).toFixed(1)}h0`; }
    svg.set(safe, { d: d[0] });
    svg.set(bad, { d: d[1] });
    svg.set(level, { d: `M${plot.left} ${plot.Y(strength)}H${plot.X(LOAD)}V${plot.bottom}` });
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(LOAD), cy: plot.Y(strength) });
  });
  const among = () => { const n = 1 / risk(), p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return n > 1e7 ? 'fewer than 1 in 10 million' : `≈ 1 in ${String(Math.round(n / p) * p).replace(/(\d)(?=(\d{3})+$)/g, (d, a, b, at, all) => (all.length > 4 ? `${d}\u00a0` : d))}`; };
  stage.numbers(() => `[e:safety factor] ${say(strength / LOAD, 1)} | [c:here] ${broke()} of 1000 | [c:calculated] ${among()}`);
  const set = (v) => { strength = limit(snap(v, 5), 50, 150); };
  stage.handle({ at: () => [plot.X(LOAD), plot.Y(strength)], to: (x, y) => set(plot.yAt(y)), way: 'upright', axes: [{ label: 'Average strength', min: 50, max: 150, step: 5, get: () => strength, set, say: (v) => `${v} kN` }] });
  stage.slider({ label: 'Strength scatters by', color: 'd', min: 5, max: 25, get: () => part, set: (v) => { part = v; }, say: (v) => `${v}%` });
  const solve = (r, p) => () => { [strength, part] = [r, p]; stage.update(); };
  return {
    checks: { twice: () => !stage.held && strength === 100 && part === 15, even: () => !stage.held && strength === 75 && risk() <= 0.01, rare: () => !stage.held && risk() < 1e-4 },
    solve: { twice: solve(100, 15), even: solve(75, 5), rare: solve(100, 5) },
  };
});
