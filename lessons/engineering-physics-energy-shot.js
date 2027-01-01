// Schrödinger's equation as a rule for bending: for the energy that is chosen, the wave is worked out step by step from left to right. Only for some
// energies does its tail come to rest on the line. For all others it runs away.
visual('engineering-physics-energy-shot', (stage) => {
  const W = 360, H = 318, MID = 172, NM = 150, EDGE = 1, FLOOR = 292, EV = 33, MOST = 8, K2 = 26.2468; // K2: 2 m / ħ² for an electron, in 1/(eV nm²)
  const HALF = 0.4, DEEP = 8, STEP = 1.5; // the well is 0.8 nm wide and 8 eV deep, and the spring's energies are 1.5 eV apart
  let kind = 0, energy = 1.1;

  // ---- The numbers ----
  const LANDS = [
    // At the side of the well itself the mean, which keeps the steps exact enough.
    (x) => (Math.abs(Math.abs(x) - HALF) < 1e-9 ? DEEP / 2 : Math.abs(x) < HALF ? 0 : DEEP),
    (x) => STEP * STEP * K2 / 4 * x * x,
  ];
  const N = 500, h = 2 * EDGE / N, place = (i) => -EDGE + i * h;
  /** The wave at each place for an energy, by Numerov's method: the next value follows from the two before it and from V − E. */
  function shoot(e, k = kind) {
    const f = (i) => 1 - h * h / 12 * K2 * (LANDS[k](place(i)) - e), out = new Float64Array(N + 1);
    out[0] = 1e-9;
    out[1] = out[0] * Math.exp(h * Math.sqrt(Math.max(0, K2 * (LANDS[k](-EDGE) - e))));
    let before = f(0), at = f(1);
    for (let i = 1; i < N; i++) { const next = f(i + 1); out[i + 1] = ((12 - 10 * at) * out[i] - before * out[i - 1]) / next; before = at; at = next; }
    return out;
  }
  /** The energies for which the wave ends on the line: where its end changes from one side to the other. */
  const FIT = [0, 1].map((k) => {
    const end = (e) => shoot(e, k)[N], list = [];
    for (let e = 0.05; e < MOST - 0.1; e += 0.1) {
      let [low, top] = [e, e + 0.1];
      const sign = Math.sign(end(low));
      if (sign === Math.sign(end(top))) continue;
      for (let i = 0; i < 48; i++) { const m = (low + top) / 2; if (Math.sign(end(m)) === sign) low = m; else top = m; }
      list.push((low + top) / 2);
    }
    return list;
  });
  const fits = () => FIT[kind].indexOf(energy);
  const found = [new Set(), new Set()];

  const X = (x) => MID + x * NM, Y = (e) => FLOOR - e * EV;
  const svg = stage.svg(W, H, 'A valley of energy, a line for the energy of the electron, and its wave along that line');
  const clip = svg.add('clipPath', { id: 'shot-clip' });
  clip.append(svg.add('rect', { x: X(-EDGE), y: Y(MOST) - 8, width: 2 * EDGE * NM, height: FLOOR - Y(MOST) + 14 }));
  const inside = svg.group({ 'clip-path': 'url(#shot-clip)' });
  const ground = inside.add('path', { class: 'f area bold', style: 'fill-opacity:.16' });
  const marks = inside.add('path', { class: 'd bold' }), line = inside.add('path', { class: 'b dashed' }), free = inside.add('path', { class: 'b bold' }), wave = inside.add('path', {});
  for (let e = 0; e <= MOST; e += 2) svg.add('text', { x: 18, y: Y(e) + 4, class: 'end' }, String(e));
  svg.add('text', { x: 4, y: Y(7) + 4 }, 'eV');
  for (const x of [-1, -0.5, 0, 0.5]) svg.add('text', { x: X(x), y: H - 4, class: 'middle' }, say(x));
  svg.add('text', { x: X(1), y: H - 4, class: 'middle' }, '1 nm');
  const grip = [svg.add('circle', { cx: 340, r: 14, class: 'b halo' }), svg.add('circle', { cx: 340, r: 8, class: 'b grip' })];
  let drawn = -1;
  function draw() {
    if (drawn !== kind) {
      drawn = kind;
      let d = `M${X(-EDGE)} ${FLOOR + 6}`;
      if (kind) for (let i = 0; i <= 60; i++) { const x = -EDGE + i / 30 * EDGE; d += `L${X(x).toFixed(1)} ${Math.max(-50, Y(LANDS[1](x))).toFixed(1)}`; }
      else d += `V${Y(DEEP)}H${X(-HALF)}V${FLOOR}H${X(HALF)}V${Y(DEEP)}H${X(EDGE)}`;
      svg.set(ground, { d: `${d}V${FLOOR + 6}Z` });
    }
    const y = Y(energy), turn = kind ? Math.sqrt(4 * energy / K2) / STEP : HALF, on = fits() >= 0;
    svg.set(marks, { d: [...found[kind]].map((i) => `M${X(-EDGE)} ${Y(FIT[kind][i])}h22M${X(EDGE)} ${Y(FIT[kind][i])}h-22`).join('') });
    svg.set(line, { d: `M${X(-EDGE)} ${y}H${X(EDGE)}` });
    svg.set(free, { d: `M${X(-turn)} ${y}H${X(turn)}` });
    for (const c of grip) svg.set(c, { cy: y });
    // As tall as fits, measured where the electron has energy enough. Further right the tail may run off.
    const list = shoot(energy);
    let most = 0;
    for (let i = 0; i <= N && place(i) <= turn; i++) most = Math.max(most, Math.abs(list[i]));
    let d = '', last = Infinity;
    for (let i = 0; i <= N; i += 5) {
      const v = list[i] / most * 27;
      // With the right energy, the end of the tail is on the line. What is left of it there is rounding.
      const q = on && place(i) > turn && Math.abs(v) > last ? 0 : limit(v, -900, 900);
      if (place(i) > turn) last = Math.abs(q);
      d += `${i ? 'L' : 'M'}${X(place(i)).toFixed(1)} ${(y - q).toFixed(1)}`;
      if (Math.abs(v) > 900) break;
    }
    svg.set(wave, { d, class: on ? 'd heavy' : 'a bold' });
  }
  /** An energy that is chosen. Close to one that fits it is put exactly there. */
  function put(e, close) {
    e = limit(e, 0.1, 7.9);
    energy = FIT[kind].find((f) => Math.abs(f - e) <= close) ?? e;
    if (fits() >= 0 && !stage.held) found[kind].add(fits());
  }
  stage.drawn(draw);
  // A finger that lets go on an energy that fits has found it.
  stage.again.push(() => { if (!stage.held && fits() >= 0 && !found[kind].has(fits())) { found[kind].add(fits()); draw(); } });
  stage.numbers(() => `[b:Energy] ${is(energy)} eV | ${fits() >= 0 ? `[d:It fits], ${fits() === 1 ? '1 crossing' : `${fits()} crossings`}` : 'The tail runs away'} | Found: ${found[kind].size}`);
  stage.handle({
    at: () => [340, Y(energy)], way: 'upright', to: (px, py) => put((FLOOR - py) / EV, 0.1),
    axes: [{ label: 'The energy', min: 0.1, max: 7.9, step: 0.05, get: () => energy, set: (v) => put(v, 0.0251), say: (v) => `${say(v)} electron volts, ${fits() >= 0 ? 'it fits' : 'it does not fit'}` }],
  });
  stage.choice({ label: 'The valley', options: ['Well', 'Spring'], get: () => kind, set: (k) => { if (k !== kind) { kind = k; energy = 0.4; } } });
  const set = (k, ...list) => () => { kind = k; for (const i of list) { energy = FIT[k][i]; found[k].add(i); } stage.update(); };
  return {
    checks: {
      lowest: () => !stage.held && kind === 0 && fits() === 0,
      second: () => !stage.held && kind === 0 && fits() === 1,
      spring: () => !stage.held && kind === 1 && found[1].size >= 3,
    },
    solve: { lowest: set(0, 0), second: set(0, 1), spring: set(1, 0, 1, 2) },
    film: { spring: async (film) => { await film.set(1, 1); for (const i of [0, 1, 2]) await film.set(0, FIT[1][i]); } },
  };
});
