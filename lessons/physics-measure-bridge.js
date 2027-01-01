// A contact slides along a wire of 1 m until a needle shows nothing. Then the two pieces of the wire are to each other as the two resistors above them.
visual('physics-measure-bridge', (stage) => {
  const HIDDEN = [['A', 20], ['B', 4.5]], KNOWN = [30, 3]; // ohms
  let which = 0, own = 0, at = 65, volts = 3;
  const secret = () => HIDDEN[which][1], known = () => KNOWN[own];
  /** Where the needle is at zero, in cm, and the voltage between the middle of the resistors and the contact. */
  const zero = () => 100 * secret() / (secret() + known()), over = () => volts * (at - zero()) / 100, still = () => Math.abs(at - zero()) < 0.01;
  const L = 36, CM = 2.88, X = (v) => L + v * CM, WIRE = 208, ROW = 32, MID = 180, DIAL = 128, svg = stage.svg(360, 302, 'Two resistors in a row, under them a wire of one meter with a sliding contact, and a needle between the two');
  svg.add('path', { d: `M${L} ${WIRE}V${ROW}H${X(100)}V${WIRE}`, class: 'f heavy' });
  const boxes = [[L + 46, 'c'], [MID + 46, 'd']].map(([x, c]) => { svg.add('rect', { x, y: ROW - 15, width: 60, height: 30, rx: 5, class: `${c} bold`, style: `fill:color-mix(in srgb, var(--c) 18%, var(--card))` }); return svg.add('text', { x: x + 30, y: ROW + 5, class: `${c} strong middle`, style: 'stroke:none' }); });
  // The battery under the wire.
  svg.add('path', { d: `M${L} ${WIRE}V284H168M186 284H${X(100)}V${WIRE}`, class: 'f bold' });
  svg.add('path', { d: 'M169 270V298', class: 'f heavy' });
  svg.add('path', { d: 'M184 276V292', class: 'f', style: 'stroke-width:7' });
  const cell = svg.add('text', { x: 200, y: 274, class: 'strong' });
  const left = svg.add('line', { x1: L, y1: WIRE, y2: WIRE, class: 'c', style: 'stroke-width:7' }), right = svg.add('line', { x2: X(100), y1: WIRE, y2: WIRE, class: 'd', style: 'stroke-width:7' });
  const long = ['c', 'd'].map((c) => svg.add('text', { y: WIRE + 34, class: `${c} strong middle` })), lead = svg.add('path', { class: 'a bold' });
  // The meter in the middle, with its zero on top.
  svg.add('path', { d: `M${MID} ${ROW}V60`, class: 'a bold' });
  svg.add('circle', { cx: MID, cy: ROW, r: 5, class: 'a solid' });
  svg.add('path', { d: `M${MID - 62} ${DIAL + 14}V92Q${MID - 62} 60 ${MID} 60Q${MID + 62} 60 ${MID + 62} 92V${DIAL + 14}Z`, class: 'a bold', style: 'fill:var(--card)' });
  for (let k = -4; k <= 4; k++) { const a = k * 12 * Math.PI / 180; svg.add('line', { x1: MID + 56 * Math.sin(a), y1: DIAL - 56 * Math.cos(a), x2: MID + (k ? 50 : 44) * Math.sin(a), y2: DIAL - (k ? 50 : 44) * Math.cos(a), class: k ? 'f' : 'a heavy' }); }
  const needle = svg.add('path', { class: 'a heavy' });
  svg.add('circle', { cx: MID, cy: DIAL, r: 6, class: 'a solid' });
  const grip = [svg.add('circle', { cy: WIRE, r: 14, class: 'a halo' }), svg.add('circle', { cy: WIRE, r: 8, class: 'a grip' })];
  stage.drawn(() => {
    const x = X(at), a = 50 * Math.tanh(over() / 0.5) * Math.PI / 180;
    svg.set(boxes[0], {}, still() ? `${say(secret(), 1)} Ω` : `${HIDDEN[which][0]} = ?`);
    svg.set(boxes[1], {}, `${known()} Ω`);
    svg.set(cell, {}, `${say(volts, 1)} V`);
    svg.set(left, { x2: x });
    svg.set(right, { x1: x });
    svg.set(long[0], { x: Math.max((L + x) / 2, L + 26) }, `${say(at, 1)} cm`);
    svg.set(long[1], { x: Math.min((x + X(100)) / 2, X(100) - 26) }, `${say(100 - at, 1)} cm`);
    svg.set(lead, { d: `M${MID} ${DIAL + 14}V168H${round(x, 1)}V${WIRE}` });
    svg.set(needle, { d: `M${MID} ${DIAL}L${round(MID + 48 * Math.sin(a), 1)} ${round(DIAL - 48 * Math.cos(a), 1)}` });
    for (const g of grip) svg.set(g, { cx: x });
  });
  stage.numbers(() => (still() ? `**Zero**: ${HIDDEN[which][0]} = [d:${known()} Ω] × [c:${say(at, 1)}] ÷ [d:${say(100 - at, 1)}] ≈ **${say(secret(), 1)} Ω**` : `The needle turns to the ${over() > 0 ? 'right' : 'left'}`));
  const put = (v) => { v = snap(limit(v, 2, 98), 0.5); at = Math.abs(v - zero()) <= (stage.held ? 1 : 0.7) ? zero() : v; }; // less for a key, which has to get away again
  stage.handle({ at: () => [X(at), WIRE], way: 'sideways', to: (x) => put((x - L) / CM), axes: [{ label: 'The contact on the wire, from the left', min: 2, max: 98, step: 1.5, get: () => at, set: put, say: (v) => `${say(v, 1)} centimeters` }] });
  stage.slider({ label: 'Battery', color: 'e', min: 1.5, max: 6, step: 0.5, get: () => volts, set: (v) => { volts = v; }, say: (v) => `${say(v, 1)} V` });
  stage.choice({ label: 'The unknown resistor', options: ['Unknown A', 'Unknown B'], get: () => which, set: (i) => { which = i; } });
  stage.choice({ label: 'The known resistor', options: KNOWN.map((r) => `Known: ${r} Ω`), get: () => own, set: (i) => { own = i; } });
  const go = (w, o, v) => () => { [which, own, volts] = [w, o, v]; at = zero(); stage.update(); }, ok = (w) => !stage.held && which === w && still();
  return {
    checks: { zero: () => ok(0) && !own, weak: () => ok(0) && volts === 1.5, other: () => ok(1) && at > 30 && at < 70 },
    solve: { zero: go(0, 0, 3), weak: go(0, 0, 1.5), other: go(1, 1, 3) },
  };
});
