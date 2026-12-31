// A small current opens a large one: a transistor from the inside. The finger pulls the arrow of the current into the thin middle
// layer, and a stream of electrons a hundred times as large goes through, and lights a lamp.
visual('physics-small-opens-large', (stage) => {
  const GAIN = 100, MOST = 50; // MOST: what 9 V drive through the lamp, in mA, with the 0.2 V that stay on the transistor left out
  let base = 0.1, time = 0;
  const main = () => Math.min(MOST, base * GAIN), full = () => base * GAIN >= MOST - 1e-9;

  const W = 360, H = 318, X1 = 172, X2 = 262, X = (X1 + X2) / 2, TOP = 92, B1 = 164, B2 = 182, FOOT = 254, PX = 100, TIP = X1 - 16;
  const svg = stage.svg(W, H, 'A transistor of three layers, with a lamp and a battery, and a small current into its thin middle layer');
  // The wires: the lamp's loop on the right, the small one on the left.
  svg.add('path', { d: `M${X} ${TOP}V34H338V292H${X}V${FOOT}`, class: 'f heavy' });
  svg.add('path', { d: `M${X1} ${(B1 + B2) / 2}H20V292H${X}`, class: 'f bold' });
  svg.add('path', { d: `M338 150V178`, style: 'stroke:var(--card);stroke-width:8' });
  svg.add('path', { d: 'M324 150H352', class: 'f bold' });
  svg.add('path', { d: 'M330 178H346', class: 'f heavy' });
  svg.add('text', { x: 318, y: 155, class: 'end strong' }, '+');
  svg.add('text', { x: 318, y: 184, class: 'end strong' }, '−');
  svg.add('text', { x: 320, y: 204, class: 'end' }, '9 V');
  const LAMP = [X, 34], glow = svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 32, class: 'b solid plain' });
  svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 17, style: 'fill:var(--card);stroke:none' });
  const lamp = svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 17, class: 'b bold' });
  svg.add('path', { d: `M${LAMP[0] - 12} ${LAMP[1] - 12}l24 24m0 -24l-24 24`, class: 'f' });
  // The three layers.
  svg.add('rect', { x: X1, y: TOP, width: X2 - X1, height: B1 - TOP, class: 'a area plain', style: 'fill-opacity:.2' });
  svg.add('rect', { x: X1, y: B1, width: X2 - X1, height: B2 - B1, class: 'c area plain', style: 'fill-opacity:.35' });
  svg.add('rect', { x: X1, y: B2, width: X2 - X1, height: FOOT - B2, class: 'a area plain', style: 'fill-opacity:.2' });
  svg.add('rect', { x: X1, y: TOP, width: X2 - X1, height: FOOT - TOP, rx: 4, class: 'f bold' });
  const dots = svg.group();
  for (const [y, t, n, c] of [[122, 'n', 'collector', 'a'], [178, 'p', 'base', 'c'], [230, 'n', 'emitter', 'a']]) {
    svg.add('text', { x: X2 + 8, y, class: `${c} strong` }, t);
    if (n !== 'base') svg.add('text', { x: X1 - 8, y, class: 'end' }, n);
  }
  // The small loop has a cell of its own.
  svg.add('path', { d: 'M20 226V242', style: 'stroke:var(--card);stroke-width:8' });
  svg.add('path', { d: 'M8 226H32', class: 'f bold' });
  svg.add('path', { d: 'M14 242H26', class: 'f heavy' });
  svg.add('text', { x: 38, y: 231, class: 'strong' }, '+');
  svg.add('text', { x: 38, y: 250, class: 'strong' }, '−');
  svg.add('text', { x: 40, y: 200 }, 'into the base');
  const small = svg.arrow('c heavy'), grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];
  const amount = svg.add('text', { class: 'c strong middle' });
  const large = svg.arrow('c bold'), largeName = svg.add('text', { x: 292, y: 82, class: 'c strong middle' });
  const Y = (B1 + B2) / 2, tail = () => TIP - 14 - base * PX;

  function draw() {
    const i = main(), on = i > 0;
    svg.set(glow, { style: `fill:#ffc93c;fill-opacity:${0.5 * i / MOST}` });
    svg.set(lamp, { class: on ? 'b area bold' : 'f bold', style: on ? `fill:#ffc93c;fill-opacity:${0.15 + 0.85 * i / MOST}` : null });
    small.to(tail(), Y, TIP, Y, 10);
    small.show(base > 0);
    for (const e of grip) svg.set(e, { cx: tail(), cy: Y });
    svg.set(amount, { x: limit(tail(), 40, 140), y: Y - 22 }, base ? `${say(base, 2)} mA` : '0');
    // From right to left through the lamp's wire, down into the collector: that is the way of the current. The arrow gets larger with it.
    const size = 8 + 10 * i / MOST;
    if (on) large.to(322, 50, 322 - 22 - 26 * i / MOST, 50, size); else large.show(false);
    svg.set(largeName, {}, on ? `${say(i, 0)} mA` : '0 mA');
    dots.clear();
    // Electrons from the emitter up through the thin base. With nothing in the base, they stay below it.
    for (let k = 0; k < 30; k++) {
      const lane = X1 + 12 + (k * 0.7549 % 1) * 66, long = FOOT - TOP - 10, u = (k * 0.5698 + time * 0.55) % 1;
      const y = on ? FOOT - 5 - u * long : k < 12 ? FOOT - 6 - (k * 0.5698 % 1) * (FOOT - B2 - 14) : B1 - 10 - (k * 0.5698 % 1) * (B1 - TOP - 16);
      if (on && k >= 6 + 24 * i / MOST) continue;
      dots.add('circle', { cx: lane, cy: y, r: 5, class: 'a solid plain' });
      dots.add('path', { d: `M${lane - 2.5} ${y}h5`, style: 'stroke:var(--card);stroke-width:1.5' });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:base] ${say(base, 2)} mA | lamp ${say(main(), 0)} mA${full() ? ' | **fully open**' : base ? ` = ${GAIN} × ${say(base, 2)} mA` : ' | **closed**'}`);
  stage.motion((s) => { if (main() > 0) { time += s * (0.3 + main() / MOST); draw(); } });
  const put = (v) => { base = snap(limit(v, 0, 1), 0.05); };
  stage.handle({
    at: () => [tail(), Y], way: 'sideways', to: (x) => put((TIP - 14 - x) / PX),
    axes: [{ label: 'Current into the base', min: 0, max: 1, step: 0.05, get: () => base, set: put, say: (v) => `${say(v, 2)} milliamperes` }],
  });
  const set = (v) => () => { put(v); stage.update(); };
  return {
    checks: { twenty: () => main() === 20, full: () => full() && base < 0.525, off: () => base === 0 },
    solve: { twenty: set(0.2), full: set(0.5), off: set(0) },
  };
});
