// Two batteries feed one resistor. The three currents are pulled until nothing piles up at the node, and until the walk around each loop ends at the height where it began.
visual('engineering-circuits-two-laws', (stage) => {
  // Volts and ohms. The currents in A: up through the left and the right branch, down through the middle one.
  const V = [12, 9], R = [3, 3, 2], MOST = 4, now = [3, 1, 1];
  const piled = () => now[0] + now[1] - now[2];
  /** The heights on the walk around loop k: at the start, after the battery, after its resistor, after the middle one. */
  const walk = (k) => { const top = V[k], after = top - R[k] * now[k]; return [0, top, after, after - R[2] * now[2]]; };
  const gap = (k) => walk(k)[3];
  /** The currents that fit everything, from the node equation of the upper node (the lower one is at 0 V). */
  function solved() {
    const v = (V[0] / R[0] + V[1] / R[1]) / (1 / R[0] + 1 / R[1] + 1 / R[2]);
    return [(V[0] - v) / R[0], (V[1] - v) / R[1], v / R[2]].map((i) => snap(i, 0.5));
  }

  const W = 360, H = 326, TOP = 32, LOW = 194, AT = [54, 306, 180], PX = 24, svg = stage.svg(W, H, 'A circuit with two batteries and three resistors. Below, the voltage on a walk around its left and its right loop');
  const wire = (d) => svg.add('path', { d, class: 'f bold' });
  wire(`M${AT[0]} ${TOP}H${AT[1]}V${LOW}H${AT[0]}ZM${AT[2]} ${TOP}V${LOW}`);
  const resistor = (x, y, words, side) => {
    svg.add('rect', { x: x - 9, y: y - 22, width: 18, height: 44, rx: 2, class: 'b bold', style: 'fill:var(--card)' });
    words.forEach((t, k) => svg.add('text', { x: x + side * 15, y: y - 4 + k * 17, class: side < 0 ? 'b end' : 'b' }, t));
  };
  const source = (x, y, words, side) => {
    svg.add('circle', { cx: x, cy: y, r: 17, class: 'a bold', style: 'fill:var(--card)' });
    svg.add('text', { x, y: y - 3, class: 'middle a' }, '+');
    svg.add('text', { x, y: y + 13, class: 'middle a' }, '−');
    words.forEach((t, k) => svg.add('text', { x: x + side * 21, y: y - 4 + k * 17, class: side < 0 ? 'a end' : 'a' }, t));
  };
  resistor(AT[0], 76, ['R₁', '3 Ω'], -1); resistor(AT[1], 76, ['R₂', '3 Ω'], 1); resistor(AT[2], 120, ['R₃', '2 Ω'], -1);
  source(AT[0], 150, ['V₁', '12 V'], -1); source(AT[1], 150, ['V₂', '9 V'], 1);
  svg.add('circle', { cx: AT[2], cy: LOW, r: 5, class: 'f dot' });
  const knot = svg.add('circle', { cx: AT[2], cy: TOP, r: 7 }), pile = svg.add('text', { x: AT[2], y: 16, class: 'strong middle' });
  // Each current is an arrow beside its branch: where it begins, and which way it points.
  const ARROWS = [[92, 166, -1, 'I₁'], [268, 166, -1, 'I₂'], [212, 60, 1, 'I₃']];
  const arrows = ARROWS.map(([x, y]) => ({
    line: svg.arrow('c heavy'), base: svg.add('circle', { cx: x, cy: y, r: 3, class: 'c solid' }), halo: svg.add('circle', { cx: x, r: 14, class: 'c halo' }), grip: svg.add('circle', { cx: x, r: 8, class: 'c grip' }),
    text: svg.add('text', { x, class: 'c middle' }),
  }));
  const tip = (k) => [ARROWS[k][0], ARROWS[k][1] + ARROWS[k][2] * PX * now[k]];

  // The two walks. Their height is the voltage, 3.5 units for a volt.
  const ZERO = 282, VOLT = 3.5, walks = [0, 1].map((k) => {
    const x = 14 + k * 180, at = [x, x + 24, x + 42, x + 82, x + 96, x + 132, x + 152];
    svg.add('text', { x, y: 226 }, k ? 'right loop' : 'left loop');
    svg.add('path', { d: `M${x} ${ZERO}H${x + 152}`, class: 'axis' });
    [['V', 24], ['R', 62], ['R₃', 114]].forEach(([t, dx]) => svg.add('text', { x: x + dx, y: 323, class: `middle ${t === 'V' ? 'a' : 'b'}` }, t === 'R₃' ? t : `${t}${k ? '₂' : '₁'}`));
    return { at, line: svg.add('path', { class: 'a bold' }), off: svg.add('path', { class: 'c heavy' }), text: svg.add('text', { x: x + 146, class: 'strong end' }) };
  });

  function draw() {
    const p = piled();
    svg.set(knot, { class: p ? 'c dot' : 'd dot' });
    svg.set(pile, { class: `strong middle ${p ? 'c' : 'd'}` }, p ? `${say(Math.abs(p))} A too ${p > 0 ? 'much' : 'little'}` : 'in = out');
    arrows.forEach((a, k) => {
      const [x, y] = tip(k), [, from, way, name] = ARROWS[k];
      // The head ends under the grip, so the arrow is drawn a little past it.
      a.line.to(x, from, x, now[k] ? y + way * 17 : from);
      svg.set(a.grip, { cy: y }); svg.set(a.halo, { cy: y });
      svg.set(a.text, { y: from - way * (way < 0 ? 18 : 10) }, `${name} ${say(now[k])} A`);
    });
    walks.forEach((w, k) => {
      const h = walk(k).map((v) => ZERO - v * VOLT), [x0, x1, x2, x3, x4, x5, x6] = w.at, g = gap(k);
      svg.set(w.line, { d: `M${x0} ${h[0]}H${x1}V${h[1]}H${x2}L${x3} ${h[2]}H${x4}L${x5} ${h[3]}H${x6}` });
      svg.set(w.off, { d: g ? `M${x6} ${ZERO}V${h[3]}` : '' });
      svg.set(w.text, { class: `strong end ${g ? 'c' : 'd'}`, y: g < 0 ? ZERO - 7 : g ? h[3] - 8 : ZERO - 8 }, g ? `${g > 0 ? '+' : ''}${say(g)} V` : '0 V');
    });
  }
  stage.drawn(draw);
  const put = (k, v) => { now[k] = snap(limit(v, 0, MOST), 0.5); };
  ARROWS.forEach(([, from, way], k) => stage.handle({
    at: () => tip(k), way: 'upright', to: (x, y) => put(k, (y - from) * way / PX),
    axes: [{ label: `Current ${k + 1}, in amperes`, min: 0, max: MOST, step: 0.5, get: () => now[k], set: (v) => put(k, v), say: (v) => `${say(v)} A` }],
  }));
  const solve = (list) => () => { list().forEach((v, k) => put(k, v)); stage.update(); };
  return {
    checks: { knot: () => piled() === 0 && now[2] > 0, left: () => gap(0) === 0, all: () => piled() === 0 && gap(0) === 0 && gap(1) === 0 },
    solve: { knot: solve(() => [3, 1, 4]), left: solve(() => [3, 1, 1.5]), all: solve(solved) },
  };
});
