// A long copper rod that ends at the left. What its end demands is met by a second heap of heat beyond the end, where no rod is: the same heap if nothing may flow out,
// one below zero if the end stays at 0°. The finger pulls that heap, and the curve below shows for all times whether the demand is met.
visual('engineering-math-heat-mirror', (stage) => {
  const W = 360, H = 322, EX = 168, U = 28, MID = 88, HIGH = 72, L = 44, R = 350, T = 212, B = 296, LAST = 12, D = 3, S0 = 0.8, A = 1.11; // cm and seconds. Copper at 25 °C: 1.11 cm²/s
  let edge = 0, t = 0, x2 = -4.6, s = 0.4; // edge 0: insulated, 1: in ice water. The second heap: its place and its height, 1 for that of the real one

  // ---- The numbers ----
  const wide = (k) => Math.sqrt(S0 * S0 + 2 * A * k);
  /** A heap of heat at [c] after the time k: it gets wider and lower, and its area stays. */
  const heap = (x, c, k) => { const w = wide(k); return 100 * S0 / w * Math.exp(-((x - c) ** 2) / (2 * w * w)); };
  const both = (x, k) => heap(x, D, k) + s * heap(x, x2, k);
  /** What the end demands to be 0: the slope there, in °C per cm, or the temperature. */
  const slope = (k) => { const w2 = wide(k) ** 2; return (D * heap(0, D, k) + s * x2 * heap(0, x2, k)) / w2; };
  const wrong = (k) => (edge ? both(0, k) : slope(k));
  const met = () => Math.max(...Array.from({ length: 49 }, (_, i) => Math.abs(wrong(i / 48 * LAST)))) < (edge ? 0.3 : 0.1);
  /** Where in the rod it is hottest now. */
  const top = () => { let best = 0; for (let x = 0; x <= 6; x += 0.05) if (both(x, t) > both(best, t) + 1e-9) best = x; return best; };

  // ---- The drawing ----
  const X = (x) => EX + x * U, Y = (v) => MID - v / 100 * HIGH, svg = stage.svg(W, H, 'Above, the temperature in a rod that ends in the middle, with a second heap beyond its end. Below, what goes wrong at the end over time');
  const path = (f, from, to, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }).join('');
  const LEFT = -EX / U, RIGHT = (W - EX) / U;
  svg.add('rect', { x: 0, y: 8, width: EX, height: 160, rx: 8, class: 'f area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M0 ${MID}H${W}`, class: 'axis' });
  const beyond = svg.add('path', { class: 'f dashed' }), one = svg.add('path', { class: 'a', style: 'stroke-opacity:.9' }), two = svg.add('path', { class: 'b dashed bold' }), area = svg.add('path', { class: 'e area plain' }), sum = svg.add('path', { class: 'e heavy' });
  svg.add('path', { d: `M${EX} 8V168`, class: 'c bold' });
  svg.add('text', { x: W - 6, y: 20, class: 'end strong' }, 'the rod');
  svg.add('text', { x: 8, y: 182 }, 'no rod here');
  svg.add('rect', { x: EX, y: 156, width: W - EX - 2, height: 10, rx: 3, class: 'f area' });
  for (const x of [2, 4, 6]) svg.add('text', { x: X(x), y: 182, class: 'middle' }, x === 6 ? '6 cm' : x);
  const tangent = svg.add('path', { class: 'c heavy' }), spot = svg.add('circle', { cx: EX, r: 5.5, class: 'c dot' });
  const title = svg.add('text', { x: L, y: T - 7, class: 'c strong' });
  svg.add('path', { d: `M${L} ${T}V${B}`, class: 'axis' });
  const zero = svg.add('path', { class: 'd bold dashed' }), fault = svg.add('path', { class: 'c heavy' }), now = svg.add('path', { class: 'f dashed' });
  svg.add('text', { x: R, y: B + 20, class: 'end' }, '12 s');
  svg.add('text', { x: L, y: B + 20 }, 'time');
  const nought = svg.add('text', { x: L - 6, class: 'end' }, '0');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  stage.drawn(() => {
    svg.set(one, { d: path((x) => heap(x, D, t), LEFT, RIGHT) });
    svg.set(two, { d: path((x) => s * heap(x, x2, t), LEFT, RIGHT) });
    svg.set(beyond, { d: path((x) => both(x, t), LEFT, 0, 40) });
    const d = path((x) => both(x, t), 0, RIGHT);
    svg.set(sum, { d });
    svg.set(area, { d: `${d}V${MID}H${EX}Z` });
    const y = both(0, t), m = slope(t);
    svg.show(tangent, !edge);
    svg.show(spot, !!edge);
    svg.set(tangent, { d: `M${EX} ${Y(y)}L${X(0.9)} ${Y(y + m * 0.9)}` });
    svg.set(spot, { cy: Y(y) });
    // Both demands have a scale of their own, with 0 in the middle.
    const M = (T + B) / 2, k = (B - T) / 2 / (edge ? 42 : 11), TX = (v) => L + v / LAST * (R - L);
    svg.set(zero, { d: `M${L} ${M}H${R}` });
    svg.set(nought, { y: M + 5 });
    svg.set(fault, { d: Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${TX(i / 60 * LAST).toFixed(1)} ${limit(M - wrong(i / 60 * LAST) * k, T, B).toFixed(1)}`).join('') });
    svg.set(now, { d: `M${TX(t)} ${T}V${B}` });
    svg.set(title, {}, edge ? 'Temperature at the end, should be 0' : 'Slope at the end, should be 0');
    for (const e of [halo, grip]) svg.set(e, { cx: X(x2), cy: Y(s * 100) });
  });
  stage.numbers(() => `[b:second heap] at ${say(x2, 1)} cm, ${say(s * 100, 0)}° high | ${met() ? '[d:demand met at all times]' : `[c:at the end now] ${is(edge ? both(0, t) : slope(t), 1)}${edge ? '°' : ' °C per cm'}`}`);
  function put(x, v, finger) {
    x2 = round(limit(x, -5.4, -1), 2);
    s = round(limit(v, -1, 1), 2);
    if (finger && Math.abs(x2 + D) < 0.3 && Math.abs(Math.abs(s) - 1) < 0.14) [x2, s] = [-D, Math.sign(s)];
  }
  stage.handle({
    at: () => [X(x2), Y(s * 100)], to: (x, y) => put((x - EX) / U, (MID - y) / HIGH, true),
    axes: [
      { label: 'Second heap, place in cm', min: -5.4, max: -1, step: 0.1, get: () => x2, set: (v) => put(v, s), say: (v) => `${say(v, 1)} cm${met() ? ', demand met' : ''}` },
      { label: 'Second heap, height', min: -100, max: 100, step: 5, get: () => s * 100, set: (v) => put(x2, v / 100), say: (v) => `${say(v, 0)} degrees${met() ? ', demand met' : ''}` },
    ],
  });
  stage.choice({ label: 'The end of the rod', options: ['Insulated end', 'End in ice water'], get: () => edge, set: (v) => { edge = v; } });
  stage.slider({ letter: 't', label: 'time', min: 0, max: LAST, step: 0.1, get: () => t, set: (v) => { t = v; }, say: (v) => `${v.toFixed(1)} s` });
  const go = (e, v, k) => () => { edge = e; [x2, s] = [-D, v]; t = k ?? t; stage.update(); };
  return {
    checks: { shut: () => !stage.held && !edge && met(), piled: () => !stage.held && !edge && met() && top() === 0, ice: () => !stage.held && edge === 1 && met() },
    solve: { shut: go(0, 1), piled: go(0, 1, 5), ice: go(1, -1) },
  };
});
