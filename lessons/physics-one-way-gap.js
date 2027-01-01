// A diode lets a current through one way: a crystal that is half p and half n, a resistor and a battery, which the finger pulls up or
// down through zero. The gap in the middle closes or opens, and a current flows or it doesn't.
visual('physics-one-way-gap', (stage) => {
  const OHMS = 430;
  let volts = 0.2, phase = 0.3;
  // ---- The numbers: a small silicon diode, with 10 mA at 0.7 V, and ten times less for each 60 mV below. ----
  const through = (v) => 10 * (Math.exp((v - 0.7) / 0.026) - Math.exp(-0.7 / 0.026)); // mA at the voltage v on the diode
  /** The voltage on the diode, when diode and resistor share that of the battery. */
  function diode() {
    if (volts <= 0) return volts;
    let low = 0, high = Math.min(volts, 0.8);
    for (let k = 0; k < 50; k++) { const v = (low + high) / 2; if (through(v) * OHMS / 1000 > volts - v) high = v; else low = v; }
    return low;
  }
  const current = () => Math.max(0, volts <= 0 ? 0 : through(diode()));

  const W = 360, H = 322, L = 38, R = 330, LEFT = 74, RIGHT = 310, MID = 192, Y1 = 26, Y2 = 106, WIRE = 66, BATTERY = 198, FLOOR = 298, PX = 17;
  const svg = stage.svg(W, H, 'A crystal with a p half and an n half, connected to a battery and a resistor');
  svg.add('path', { d: `M${LEFT} ${WIRE}H${L}V${FLOOR}H${R}V${WIRE}H${RIGHT}`, class: 'f heavy' });
  svg.add('rect', { x: LEFT, y: Y1, width: MID - LEFT, height: Y2 - Y1, class: 'c area plain', style: 'fill-opacity:.16' });
  svg.add('rect', { x: MID, y: Y1, width: RIGHT - MID, height: Y2 - Y1, class: 'a area plain', style: 'fill-opacity:.16' });
  const ions = svg.group(), gap = svg.add('path', { class: 'f dashed' });
  svg.add('rect', { x: LEFT, y: Y1, width: RIGHT - LEFT, height: Y2 - Y1, rx: 4, class: 'f' });
  svg.add('text', { x: LEFT + 4, y: 17, class: 'c strong' }, 'p');
  svg.add('text', { x: LEFT + 19, y: 17, class: 'c' }, 'holes');
  svg.add('text', { x: RIGHT - 4, y: 17, class: 'a strong end' }, 'n');
  svg.add('text', { x: RIGHT - 19, y: 17, class: 'a end' }, 'electrons');
  const gapName = svg.add('text', { x: MID, y: 17, class: 'middle' }, 'gap');
  const carriers = svg.group(), flash = svg.add('path', { class: 'b bold' });
  // The symbol of a diode under the crystal: its arrow points the way the current can go.
  svg.add('path', { d: `M${MID - 34} 130H${MID + 34}`, class: 'f' });
  svg.add('path', { d: `M${MID - 9} 121V139L${MID + 8} 130Z`, class: 'f solid' });
  svg.add('path', { d: `M${MID + 9} 120V140`, class: 'f bold' });
  // The battery grows out of its zero, up with plus at the top, or down.
  const under = svg.add('rect', { x: L - 11, width: 22, rx: 3, style: 'fill:var(--card);stroke:none' });
  const cell = svg.add('rect', { x: L - 11, width: 22, rx: 3, class: 'b area bold' });
  svg.add('path', { d: `M${L - 16} ${BATTERY}H${L + 16}`, class: 'f bold' });
  const plus = svg.add('text', { x: L + 24, class: 'c strong middle' }, '+'), minus = svg.add('text', { x: L + 24, class: 'a strong middle' }, '−');
  const grip = [svg.add('circle', { cx: L, r: 14, class: 'b halo' }), svg.add('circle', { cx: L, r: 8, class: 'b grip' })];
  svg.add('rect', { x: 180, y: FLOOR - 10, width: 70, height: 20, rx: 4, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 215, y: FLOOR - 18, class: 'middle' }, `${OHMS} Ω`);
  const flow = svg.arrow('c bold'), back = svg.arrow('a bold');
  const flowName = svg.add('text', { x: 215, y: 187, class: 'c middle' }, 'current in the diode'), backName = svg.add('text', { x: 215, y: 243, class: 'a middle' }, 'electrons in the diode');
  const amount = svg.add('text', { x: 215, y: 217, class: 'middle strong' });

  // The charges stand a little out of line, always the same way.
  const SPOTS = Array.from({ length: 15 }, (_, i) => [Math.floor(i / 5) / 3 + [0.04, 0.2, 0.1, 0.27, 0.15][i % 5], (i % 5 + 0.5) / 5]);
  const half = () => 11 * Math.sqrt(Math.max(0.05, (0.75 - diode()) / 0.75));
  function draw() {
    const g = half(), mA = current(), on = mA > 0.05, y = BATTERY - volts * PX;
    svg.set(gap, { d: `M${MID - g} ${Y1}V${Y2}M${MID + g} ${Y1}V${Y2}` });
    svg.show(gap, g > 4);
    svg.show(gapName, g > 4);
    ions.clear();
    for (let x = 7; x < g; x += 12) for (let k = 0; k < 4; k++) {
      const h = Y1 + 10 + k * 20;
      ions.add('path', { d: `M${MID - x - 3} ${h}h6`, class: 'a bold' });
      ions.add('path', { d: `M${MID + x - 3} ${h}h6M${MID + x} ${h - 3}v6`, class: 'c bold' });
    }
    carriers.clear();
    for (const [u, v] of SPOTS) {
      const s = (u + phase) % 1, h = Y1 + 8 + v * (Y2 - Y1 - 16), a = LEFT + 7 + s * (MID - g - LEFT - 15), b = RIGHT - 7 - s * (RIGHT - MID - g - 15);
      carriers.add('circle', { cx: a, cy: h, r: 4.5, class: 'c bold', style: 'fill:var(--card)' });
      carriers.add('circle', { cx: b, cy: h, r: 5, class: 'a solid plain' });
      carriers.add('path', { d: `M${b - 2.5} ${h}h5`, style: 'stroke:var(--card);stroke-width:1.5' });
    }
    // Where they meet, both are gone.
    svg.set(flash, { d: on ? [0, 1, 2].map((k) => { const h = Y1 + 16 + k * 24; return `M${MID - 6} ${h}h12M${MID - 3} ${h - 5}l6 10m0 -10l-6 10`; }).join('') : '' });
    const top = Math.min(y, BATTERY), tall = Math.abs(volts) * PX;
    for (const e of [under, cell]) svg.set(e, { y: top, height: tall });
    for (const e of grip) svg.set(e, { cy: y });
    svg.show(plus, tall > 5);
    svg.show(minus, tall > 5);
    svg.set(plus, { y: volts > 0 ? y + 5 : BATTERY + 5 });
    svg.set(minus, { y: volts > 0 ? BATTERY + 5 : y + 5 });
    if (tall < 20) { svg.set(plus, { y: volts > 0 ? BATTERY - 12 : BATTERY - 6 }); svg.set(minus, { y: volts > 0 ? BATTERY + 14 : BATTERY + 20 }); }
    const long = 24 + Math.min(1, mA / 10) * 60;
    if (on) { flow.to(215 - long / 2, 195, 215 + long / 2, 195); back.to(215 + long / 2, 251, 215 - long / 2, 251); } else { flow.show(false); back.show(false); }
    svg.show(flowName, on);
    svg.show(backName, on);
    svg.set(amount, {}, on ? `≈ ${say(mA, mA < 1 ? 2 : 1)} mA` : 'no current');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const d = diode();
    return `[b:Battery] ${say(volts, 1)} V | on the diode ${exact(d, 2) ? '' : '≈ '}${say(d, 2)} V | on the resistor ${volts <= 0 ? '0' : `≈ ${say(volts - d, 2)}`} V`;
  });
  stage.motion((s) => { const mA = current(); if (mA > 0.05) { phase += s * (0.05 + 0.25 * Math.min(1, mA / 10)); draw(); } });
  const put = (v) => { volts = snap(limit(v, -5, 5), 0.1); };
  stage.handle({
    at: () => [L, BATTERY - volts * PX], way: 'upright', to: (x, y) => put((BATTERY - y) / PX),
    axes: [{ label: 'Voltage of the battery, above 0 with plus at the p side', min: -5, max: 5, step: 0.1, get: () => volts, set: put, say: (v) => `${say(v, 1)} volts` }],
  });
  const set = (v) => () => { put(v); stage.update(); };
  return {
    checks: { ten: () => volts > 4.85, back: () => volts <= -4.8, begin: () => current() >= 0.1 && current() <= 1 },
    solve: { ten: set(5), back: set(-5), begin: set(0.8) },
  };
});
