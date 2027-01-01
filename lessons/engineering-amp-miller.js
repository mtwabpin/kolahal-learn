// A seesaw for an amplifier that turns its signal upside down: one end is the gate, the other the drain, and the arms are as 1 to the gain. A finger pulls the pivot. The capacitor between both ends feels the whole difference.
visual('engineering-amp-miller', (stage) => {
  const SMALL = 2, OWN = 5, SOURCE = 10; // pF from gate to drain, pF from gate to source, kΩ of whatever drives the gate
  let gain = 1, phase = 0;
  const acts = (a = gain) => SMALL * (1 + a), corner = (a = gain) => 1e3 / (TAU * SOURCE * (OWN + acts(a))); // pF, and MHz

  const W = 360, H = 328, svg = stage.svg(W, H, 'A seesaw with the gate at its left end and the drain at its right end, and below the gain against the frequency');
  const X0 = 30, LONG = 256, ZERO = 62, X1 = X0 + LONG, pivot = (a = gain) => X0 + LONG / (1 + a);
  svg.add('path', { d: `M${X0} ${ZERO}H${X1}`, class: 'grid' });
  const level = svg.add('path', { class: 'b dashed' }), span = svg.add('path', { class: 'c bold', style: 'fill:none' }), value = svg.add('text', { x: 312, class: 'c strong' });
  const beam = svg.add('path', { class: 'f heavy' }), foot = svg.add('path', { class: 'e area' });
  const ends = ['b solid', 'a solid'].map((c) => svg.add('circle', { r: 6, class: c }));
  svg.add('text', { x: 14, y: 30, class: 'b' }, 'gate ± 10 mV');
  const drain = svg.add('text', { class: 'a end' });
  const halo = svg.add('circle', { cy: 98, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 98, r: 8, class: 'e grip' });
  // The gain against the frequency, both in steps of ten.
  const L = 42, R = 346, T = 206, B = 300, FX = (mhz) => L + (Math.log10(mhz) + 2) / 3 * (R - L), GY = (g) => B - Math.log10(g / 0.5) / Math.log10(20) * (B - T);
  [[0.01, '10 kHz', ''], [0.1, '100 kHz', 'middle'], [1, '1 MHz', 'middle'], [10, '10 MHz', 'end']].forEach(([f, t, c]) => { svg.add('path', { d: `M${FX(f)} ${T}V${B}`, class: 'grid' }); svg.add('text', { x: FX(f), y: B + 18, class: c }, t); });
  for (const g of [1, 10]) { svg.add('path', { d: `M${L} ${GY(g)}H${R}`, class: 'grid' }); svg.add('text', { x: L - 6, y: GY(g) + 5, class: 'end' }, g); }
  svg.add('path', { d: `M${L} ${T}V${B}H${R}`, class: 'axis', style: 'fill:none' });
  svg.add('text', { x: L, y: 196, class: 'd' }, 'gain');
  const curve = svg.add('path', { class: 'd bold', style: 'fill:none' }), mark = svg.add('path', { class: 'd dashed' }), spot = svg.add('circle', { r: 5, class: 'd solid' });
  function tilt() {
    // At rest and under a finger the gate is at its highest point.
    const s = stage.calm || stage.held ? 1 : Math.cos(phase), y0 = ZERO - 10 * s, y1 = ZERO + 10 * gain * s;
    svg.set(beam, { d: `M${X0} ${y0}L${X1} ${y1}` });
    svg.set(ends[0], { cx: X0, cy: y0 });
    svg.set(ends[1], { cx: X1, cy: y1 });
    svg.set(level, { d: `M${X0} ${y0}H306` });
    svg.set(span, { d: `M${X1 + 8} ${y1}H302M302 ${y0}V${y1}` });
  }
  stage.drawn(() => {
    const x = pivot(), f = corner();
    svg.set(foot, { d: `M${x} ${ZERO}l12 26h-24Z` });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(value, { y: 70 + 5 * gain }, `${10 * (1 + gain)} mV`);
    svg.set(drain, { x: X1 + 12, y: ZERO + 10 * gain + 26 }, `drain ±\u00a0${10 * gain} mV`);
    svg.set(curve, { d: Array.from({ length: 61 }, (_, i) => { const m = 10 ** (i / 20 - 2); return [FX(m), GY(gain / Math.hypot(1, m / f))]; }).filter(([, y]) => y <= B).map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('') });
    svg.set(mark, { d: `M${FX(f)} ${T}V${B}` });
    svg.set(spot, { cx: FX(f), cy: GY(gain / Math.SQRT2) });
    tilt();
  });
  stage.motion((s) => { phase = (phase + s * 2) % TAU; tilt(); });
  stage.numbers(() => `[d:gain] −${gain} | [c:2 pF act like] ${acts()} pF | [d:corner] ≈ ${say(corner(), 2)} MHz`);
  const set = (a) => { gain = limit(Math.round(a), 1, 9); };
  stage.handle({ at: () => [pivot(), 98], to: (x) => set(LONG / Math.max(1, x - X0) - 1), way: 'sideways', axes: [{ label: 'Gain', min: 1, max: 9, step: 1, get: () => gain, set, say: (v) => `−${v}` }] });
  const solve = (a) => () => { gain = a; stage.update(); };
  return { checks: { two: () => !stage.held && gain === 2, large: () => !stage.held && acts() >= 16, best: () => !stage.held && gain === 4 }, solve: { two: solve(2), large: solve(8), best: solve(4) } };
});
