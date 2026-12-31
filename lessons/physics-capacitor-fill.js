// A capacitor is filled from a battery and emptied through a lamp. A finger pulls the switch over, and the lower plate up or down. Below, the
// voltages are bars, and what drives the current is the difference: it gets smaller while the capacitor fills, so it fills more and more slowly.
visual('physics-capacitor-fill', (stage) => {
  const W = 360, H = 292, FULL = 12, HALF = 1, CX = 180, PLATE = 58, TOP = 98, FLOOR = 178, PIVOT = 68, ARM = 40, NEAREST = 12, FARTHEST = 48;
  let lamp = true, gap = 24, charge = 0, time = 0, marks = [];
  /** In millifarads: 1 mF with the plates as at the start, twice as much at half the distance. */
  const size = () => 24 / gap, volts = () => charge / size(); // mC and V
  const OHM = HALF / Math.LN2 * 1000; // so that half of the difference is gone after 1 s with 1 mF
  const drive = () => (lamp ? volts() : FULL - volts()), current = () => drive() / OHM * 1000; // mA, always drawn as positive
  const rests = () => Math.abs(drive()) < 0.02;
  function pass(s) {
    const goal = lamp ? 0 : FULL * size();
    for (let rest = s; rest > 1e-9;) {
      const d = Math.min(rest, Math.floor(time + 1 + 1e-9) - time);
      charge = goal + (charge - goal) * Math.exp(-d * 1000 / OHM / size());
      time += d;
      rest -= d;
      if (Math.abs(time - Math.round(time)) < 1e-6 && Math.abs(drive()) > 0.3) marks.push(volts());
    }
    if (rests()) charge = goal;
  }

  const svg = stage.svg(W, H, 'A circuit with a battery, a switch, a capacitor and a lamp, and bars for the voltages');
  svg.add('path', { d: `M40 100V38H${CX - 28}M40 116V${FLOOR}H320V122M320 86V38H${CX + 28}M${CX} ${PIVOT}V${TOP}`, class: 'f bold' });
  const lower = svg.add('path', { class: 'f bold' });
  svg.add('path', { d: 'M24 100H56', class: 'a bold' });
  svg.add('path', { d: 'M32 116H48', class: 'a heavy' });
  svg.add('text', { x: 62, y: 104, class: 'a strong' }, '+');
  svg.add('text', { x: 62, y: 126, class: 'a strong' }, '12 V');
  const glow = svg.add('circle', { cx: 320, cy: 104, r: 30, class: 'b solid plain' });
  svg.add('circle', { cx: 320, cy: 104, r: 18, style: 'fill:var(--card)', class: 'b bold' });
  const bulb = svg.add('circle', { cx: 320, cy: 104, r: 18, class: 'b solid bold' });
  svg.add('path', { d: 'M307.5 91.5l25 25M332.5 91.5l-25 25', class: 'b bold' });
  for (const s of [-1, 1]) svg.add('circle', { cx: CX + s * 28, cy: 38, r: 4, class: 'f solid' });
  const arm = svg.add('path', { class: 'e heavy' });
  svg.add('circle', { cx: CX, cy: PIVOT, r: 5, class: 'e dot' });
  const lines = svg.add('path', { class: 'd' }), plus = svg.add('path', { class: 'c bold' }), minus = svg.add('path', { class: 'a bold' });
  svg.add('path', { d: `M${CX - PLATE} ${TOP}H${CX + PLATE}`, class: 'f heavy' });
  const plate = svg.add('path', { class: 'f heavy' });
  const knobs = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const flow = svg.arrow('c heavy');

  const L = 90, V = 20, bar = (row, className) => svg.add('rect', { x: L, y: row, height: 16, rx: 3, class: className });
  ['Battery', 'Capacitor', 'Driving'].forEach((t, i) => svg.add('text', { x: L - 8, y: 214 + i * 26, class: `${'aec'[i]} end` }, t));
  const bars = [bar(201, 'a area'), bar(227, 'e area'), bar(253, 'c area')], ticks = svg.add('path', { class: 'e bold' });
  for (const v of [0, 3, 6, 9, 12]) svg.add('text', { x: L + v * V, y: 287, class: 'middle' }, v === 12 ? '12 V' : v);
  svg.add('path', { d: [0, 3, 6, 9, 12].map((v) => `M${L + v * V} 197V273`).join(''), class: 'grid' });

  const tip = () => [CX + (lamp ? 28 : -28), PIVOT - 30];
  function draw() {
    const low = TOP + gap, count = Math.round(charge / 2), v = volts();
    svg.set(lower, { d: `M${CX} ${low}V${FLOOR}` });
    svg.set(plate, { d: `M${CX - PLATE} ${low}H${CX + PLATE + 20}` });
    let [p, m, f] = ['', '', ''];
    for (let k = 0; k < count; k++) {
      const x = CX - PLATE + (k + 0.5) * 2 * PLATE / count;
      p += `M${x - 3.5} ${TOP - 9}h7M${x} ${TOP - 12.5}v7`;
      m += `M${x - 3.5} ${low + 9}h7`;
      f += `M${x} ${TOP + 3}V${low - 3}`;
    }
    svg.set(plus, { d: p });
    svg.set(minus, { d: m });
    svg.set(lines, { d: f });
    svg.set(arm, { d: `M${CX} ${PIVOT}L${tip().join(' ')}` });
    knobs[0].forEach((c) => svg.set(c, { cx: tip()[0], cy: tip()[1] }));
    knobs[1].forEach((c) => svg.set(c, { cx: CX + PLATE + 20, cy: low }));
    const light = lamp ? limit(v / 9, 0, 1) : 0;
    svg.set(glow, { style: `fill-opacity:${round(light * 0.35)}` });
    svg.set(bulb, { style: `fill-opacity:${round(light * 0.9)}` });
    // The current from + to −: out of the battery, or out of the upper plate through the lamp.
    const l = Math.min(Math.abs(current()) * 6, 52);
    if (l < 2) flow.show(false); else if (lamp) flow.to(258 - l / 2, 22, 258 + l / 2, 22); else if (drive() > 0) flow.to(96 - l / 2, 22, 96 + l / 2, 22); else flow.to(96 + l / 2, 22, 96 - l / 2, 22);
    svg.set(bars[0], { width: FULL * V, 'fill-opacity': lamp ? 0.1 : null, 'stroke-opacity': lamp ? 0.35 : null });
    svg.set(bars[1], { width: limit(v, 0, 13) * V });
    // With more than the battery's voltage, after the plates were pulled apart, what drives the current back is what is over.
    svg.set(bars[2], { width: (lamp ? limit(v, 0, 13) : Math.abs(FULL - Math.min(v, 13))) * V, x: lamp ? L : L + Math.min(v, FULL) * V });
    svg.set(ticks, { d: marks.map((n) => `M${L + limit(n, 0, 13) * V} 227v16`).join('') });
  }
  const run = stage.motion((s) => { pass(s); if (rests()) run.rest(); stage.update(); }, { go: false, held: false });
  const changed = () => { [time, marks] = [0, []]; if (stage.calm) pass(12); else run.go(); };
  const turn = (on) => { if (on !== lamp) { lamp = on; changed(); } };
  const spread = (n) => { const g = limit(snap(n, 4), NEAREST, FARTHEST); if (g !== gap) { gap = g; changed(); } };
  stage.drawn(draw);
  stage.numbers(() => `Charge ${is(charge, 1)} mC | [c:Current] ${is(Math.abs(current()), 1)} mA | $C$ ${is(size() * 1000, 0)} µF`);
  stage.handle({ at: tip, way: 'sideways', to: (x) => turn(x > CX), axes: [{ label: 'The switch', min: 0, max: 1, step: 1, get: () => Number(lamp), set: (v) => turn(v > 0.5), say: (v) => (v ? 'to the lamp' : 'to the battery') }] });
  stage.handle({ at: () => [CX + PLATE + 20, TOP + gap], way: 'upright', to: (x, y) => spread(y - TOP), axes: [{ label: 'The distance of the plates', min: NEAREST, max: FARTHEST, step: 4, get: () => gap, set: spread, say: () => `${Math.round(size() * 1000)} microfarads` }] });
  const set = (on, g) => () => { [lamp, gap, time, marks] = [on, g, 0, []]; pass(40); run.rest(); stage.update(); };
  const seen = (...moves) => async (film) => { for (const [i, v] of moves) await film.set(i, v); await film.wait(4.5); };
  return {
    checks: { full: () => !lamp && volts() > 11.4, empty: () => lamp && volts() < 0.6, more: () => !lamp && charge > 23 },
    solve: { full: set(false, 24), empty: set(true, 24), more: set(false, 12) },
    film: { full: seen([0, 0]), empty: seen([0, 1]), more: async (film) => { await film.set(1, 12); await film.set(0, 0); await film.wait(9.3); } },
  };
});
