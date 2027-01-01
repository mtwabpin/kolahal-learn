// Tunneling: the wave of an electron runs against a wall that is higher than its energy. Inside it dies away, but behind a thin wall something is left.
visual('engineering-physics-tunnel-wall', (stage) => {
  const W = 360, H = 306, LEFT = 128, NM = 100, FLOOR = 262, EV = 36, ENERGY = 2, K2 = 26.2468; // K2: 2 m / ħ² for an electron, in 1/(eV nm²)
  let wide = 0.3, high = 4, phase = 0.08;

  // ---- The numbers: the exact solution for a wall with straight sides ----
  /** The wave in the wall and its slope, [far] before the back side, if behind the wall it is e^(ikx). Both are [real, imaginary]. */
  function wall(far) {
    const k = Math.sqrt(K2 * ENERGY), q2 = K2 * (high - ENERGY), q = Math.sqrt(Math.abs(q2));
    const c = q2 > 0 ? Math.cosh(q * far) : Math.cos(q * far), s = q < 1e-6 ? far : (q2 > 0 ? Math.sinh(q * far) : Math.sin(q * far)) / q;
    return [[c, -k * s], [-q2 * s, k * c]];
  }
  /** What comes in, for 1 that gets through: [real, imaginary]. */
  function incoming() {
    const k = Math.sqrt(K2 * ENERGY), [[a, b], [c, d]] = wall(wide);
    return [(a + d / k) / 2, (b - c / k) / 2];
  }
  const through = () => { const [a, b] = incoming(); return 1 / (a * a + b * b); };
  /** The wave at a place in nm from the front of the wall, at this moment. */
  function waves() {
    const k = Math.sqrt(K2 * ENERGY), [a, b] = incoming(), all = a * a + b * b, [[fa, fb], [ga, gb]] = wall(wide);
    const back = [(fa - gb / k) / 2, (fb + ga / k) / 2], turn = -phase * TAU;
    // Divided by what comes in, turned by the time, and of that the real part.
    const real = ([p, q]) => { const x = (p * a + q * b) / all, y = (q * a - p * b) / all; return x * Math.cos(turn) - y * Math.sin(turn); };
    const spin = ([p, q], w) => [p * Math.cos(w) - q * Math.sin(w), p * Math.sin(w) + q * Math.cos(w)];
    return (x) => {
      if (x > wide) return real(spin([1, 0], k * (x - wide)));
      if (x >= 0) return real(wall(wide - x)[0]);
      return real(spin([a, b], k * x)) + real(spin(back, -k * x));
    };
  }

  const Y = (e) => FLOOR - e * EV, far = () => LEFT + wide * NM;
  const svg = stage.svg(W, H, 'A wave runs from the left against a wall that is higher than its energy. Behind the wall a small wave goes on');
  const block = svg.add('rect', { x: LEFT, class: 'f area bold' });
  svg.add('path', { d: `M8 ${FLOOR}H352`, class: 'axis' });
  svg.add('path', { d: `M8 ${Y(ENERGY)}H352`, class: 'b dashed' });
  svg.add('text', { x: 10, y: 24, class: 'b strong' }, 'Energy of the');
  svg.add('text', { x: 10, y: 42, class: 'b strong' }, 'electron: 2 eV');
  const before = svg.add('path', { class: 'a bold' }), within = svg.add('path', { class: 'c heavy' }), behind = svg.add('path', { class: 'd heavy' });
  const arrow = svg.arrow('a bold');
  arrow.to(14, Y(ENERGY) - 62, 56, Y(ENERGY) - 62);
  const top = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })], side = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const height = svg.add('text', { class: 'strong' }), width = svg.add('text', { class: 'strong' });
  const TALL = 23;
  function run() {
    const f = waves(), y = Y(ENERGY), b = far(), put = (shape, from, to, step) => {
      const count = Math.max(2, Math.ceil((to - from) / step));
      let d = '';
      for (let i = 0; i <= count; i++) { const px = from + (to - from) * i / count, x = (px - LEFT) / NM; d += `${i ? 'L' : 'M'}${px.toFixed(1)} ${(y - TALL * f(i === count && shape === before ? -1e-9 : shape === within ? limit(x, 0, wide) : Math.max(x, shape === behind ? wide + 1e-9 : x))).toFixed(1)}`; }
      svg.set(shape, { d });
    };
    put(before, 8, LEFT, 5);
    put(within, LEFT, b, 3);
    put(behind, b, 352, 5);
  }
  function draw() {
    const y = Y(high), b = far();
    svg.set(block, { y, width: b - LEFT, height: FLOOR - y });
    for (const c of top) svg.set(c, { cx: (LEFT + b) / 2, cy: y });
    for (const c of side) svg.set(c, { cx: b, cy: FLOOR + 18 });
    svg.set(height, { x: Math.max(b, (LEFT + b) / 2 + 14) + 8, y: y > 140 ? FLOOR - 16 : y + 5 }, `${say(high)} eV`);
    svg.set(width, { x: b + 22, y: FLOOR + 24 }, `${say(wide)} nm`);
    run();
  }
  stage.drawn(draw);
  /** One of how many, with two digits that count. */
  const ofAll = () => { const one = 1 / through(); if (one < 10) return say(one, one < 1.095 ? 2 : 1); const p = 10 ** (Math.floor(Math.log10(one)) - 1); return String(Math.round(one / p) * p).replace(/(\d)(?=(\d{3})+$)/g, '$1 '); };
  stage.numbers(() => `[d:Gets through]: 1 electron of ≈ ${ofAll()} | ${through() >= 0.01 ? `≈ ${say(through() * 100, 0)}%` : 'less than 1%'}`);
  const size = (w, h) => { wide = limit(snap(w, 0.01), 0.1, 1); high = limit(snap(h, 0.1), 1.5, 6); };
  stage.handle({
    at: () => [(LEFT + far()) / 2, Y(high)], way: 'upright', to: (px, py) => size(wide, (FLOOR - py) / EV),
    axes: [{ label: 'The height of the wall', min: 1.5, max: 6, step: 0.1, get: () => high, set: (v) => size(wide, v), say: (v) => `${say(v)} electron volts` }],
  });
  stage.handle({
    at: () => [far(), FLOOR + 18], way: 'sideways', to: (px) => size((px - LEFT) / NM, high),
    axes: [{ label: 'The width of the wall', min: 0.1, max: 1, step: 0.01, get: () => wide, set: (v) => size(v, high), say: (v) => `${say(v)} nanometers` }],
  });
  stage.motion((s) => { phase = (phase + s * 0.6) % 1; run(); });
  const set = (w, h) => () => { size(w, h); stage.update(); };
  return {
    checks: {
      thousand: () => !stage.held && high > ENERGY && through() < 1e-3,
      tenth: () => !stage.held && high > ENERGY && through() > 0.1,
      over: () => !stage.held && high < ENERGY && wide >= 0.38 && wide <= 0.42,
    },
    solve: { thousand: set(0.6, 4), tenth: set(0.2, 4), over: set(0.4, 1.5) },
  };
});
