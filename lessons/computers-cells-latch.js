// A cell of two inverters, each fed by the other. A finger pulls one side to a voltage and lets go: the two then run to one of their two states of rest, by the equation of each.
visual('computers-cells-latch', (stage) => {
  const SLOW = 0.16, LEAN = 0.015; // the time constant of a side in seconds of the drawing, and by how much the two inverters differ
  let q = 1, other = 0, supply = 1, pulled = null, back = false, flipped = false, dark = 0;
  // back: let go above the middle, and it came back to 1. dark: 1 once the supply was off while the cell held a 0, 2 when it is on again.
  let low = 1; // how far down a finger left the side
  /** What an inverter gives for a voltage at its input: high for low, low for high, with a steep step in the middle. It needs some supply to work at all. */
  const not = (v, lean) => { const k = 14 * limit((supply - 0.15) / 0.35, 0, 1); return supply / (1 + Math.exp(k * (v / Math.max(supply, 0.05) - 0.5 - lean))); };
  /** Goes on by [dt] seconds. The side that a finger holds stays where it is. */
  function step(dt) {
    for (let n = Math.ceil(dt / 0.01), h = dt / n; n > 0; n--) {
      const a = not(other, LEAN), b = not(q, -LEAN);
      if (pulled === null) q += (a - q) * h / SLOW;
      other += (b - other) * h / SLOW;
    }
  }
  const still = () => Math.abs(q - not(other, LEAN)) < 0.002 && Math.abs(other - not(q, -LEAN)) < 0.002;
  const bit = () => (supply < 0.3 || Math.abs(q - other) < supply * 0.6 ? null : q > other ? 1 : 0);
  function settled() {
    if (pulled !== null) return;
    if (bit() === 1 && low <= 0.86 && low >= 0.6) back = true;
    if (bit() === 0 && supply === 1) flipped = true;
    if (dark === 1 && supply === 1) dark = 2;
  }
  function wake() { if (stage.calm) { for (let n = 0; n < 800 && !still(); n++) step(0.02); settled(); } else motion.go(); }

  const W = 360, H = 300, TOP = 44, FOOT = 214, Y = (v) => FOOT - v * (FOOT - TOP), LX = 76, RX = 284, WIDE = 40;
  const svg = stage.svg(W, H, 'Two inverters in a ring, and the voltage at each side as the level in a vessel'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text)';
  function side(x, v, color, name, words) {
    shapes.add('rect', { x: x - WIDE / 2, y: TOP - 6, width: WIDE, height: FOOT - TOP + 6, rx: 6, class: 'f bold', style: 'fill:var(--card)' });
    if (v > 0.005) shapes.add('rect', { x: x - WIDE / 2 + 2, y: Y(v), width: WIDE - 4, height: FOOT - Y(v) - 1, class: `${color} area plain`, style: 'fill-opacity:.35' });
    shapes.add('path', { d: `M${x - WIDE / 2} ${Y(v)}h${WIDE}`, class: `${color} heavy` });
    shapes.add('text', { x, y: 20, class: `middle strong ${color}`, style: 'font-size:16px' }, name);
    shapes.add('text', { x, y: FOOT + 31, class: `middle strong ${color}` }, `${v.toFixed(2)} V`);
    shapes.add('text', { x, y: FOOT + 49, class: 'middle' }, words);
  }
  /** An inverter with its tip at [x]: a triangle with a small circle. way is 1 to the right, -1 to the left. */
  function inverter(x, y, way, color) {
    shapes.add('path', { d: `M${x - way * 24} ${y - 22}L${x + way * 16} ${y}L${x - way * 24} ${y + 22}Z`, class: `${color} bold`, style: 'fill:var(--card);stroke-linejoin:round' });
    shapes.add('circle', { cx: x + way * 22, cy: y, r: 5.5, class: `${color} bold`, style: 'fill:var(--card)' });
  }
  function draw() {
    shapes.clear();
    const MID = (LX + RX) / 2, a = 88, b = 168;
    shapes.add('path', { d: `M${LX + 20} ${a}H${RX - 20}`, class: 'a bold' });
    shapes.add('path', { d: `M${RX - 20} ${b}H${LX + 20}`, class: 'b bold' });
    inverter(MID, a, 1, 'a');
    inverter(MID, b, -1, 'b');
    shapes.add('text', { x: MID, y: a - 30, class: 'middle' }, 'not');
    shapes.add('text', { x: MID, y: b + 37, class: 'middle' }, 'not');
    if (supply > 0.02) for (const x of [LX, RX]) shapes.add('path', { d: `M${x - 26} ${Y(supply / 2)}h52`, class: 'f dashed' });
    side(LX, q, 'a', 'Q', pulled === null ? '' : 'held');
    side(RX, other, 'b', 'not Q', '');
    const n = bit();
    shapes.add('text', { x: MID, y: FOOT + 46, class: 'middle', style: INK }, n === null ? (supply < 0.3 ? 'holds nothing' : 'between 0 and 1') : 'the cell holds');
    if (n !== null) shapes.add('text', { x: MID, y: FOOT + 74, class: 'middle strong a', style: 'font-size:26px' }, n);
    shapes.add('circle', { cx: LX, cy: Y(q), r: 14, class: 'e halo' });
    shapes.add('circle', { cx: LX, cy: Y(q), r: 8, class: 'e grip' });
  }
  const motion = stage.motion((s) => {
    step(s);
    if (pulled === null && still()) { settled(); motion.rest(); stage.update(); } else draw();
  }, { go: false, held: false });
  stage.drawn(() => {
    if (pulled !== null && !stage.held) { low = pulled; pulled = null; wake(); }
    draw();
  });
  const pull = (v) => { pulled = q = limit(v, 0, supply); if (stage.calm) for (let n = 0; n < 200; n++) step(0.02); else motion.go(); if (!stage.held) { low = pulled; pulled = null; wake(); } };
  stage.handle({ at: () => [LX, Y(q)], to: (x, y) => pull((FOOT - y) / (FOOT - TOP)), way: 'upright', axes: [{ label: 'Voltage of Q', min: 0, max: 1, step: 0.05, get: () => q, set: pull, say: (v) => `${v.toFixed(2)} V` }] });
  stage.slider({ label: 'Supply', min: 0, max: 1, step: 0.05, get: () => supply, say: (v) => `${v.toFixed(2)} V`, set: (v) => {
    if (bit() === 0 && v < supply) dark = Math.max(dark, 0.5);
    supply = v;
    if (v === 0 && dark === 0.5) { dark = 1; if (!stage.calm) { q *= 0.02; other *= 0.02; } }
    wake();
  } });
  const calm = () => !stage.held && !motion.on, set = (...v) => { [q, other, supply] = v; };
  return {
    checks: { back: () => calm() && back && bit() === 1, flip: () => calm() && flipped && bit() === 0, power: () => calm() && dark === 2 && supply === 1 },
    solve: {
      back: () => { set(1, 0, 1); [back, low] = [true, 0.7]; stage.update(); }, flip: () => { set(0, 1, 1); flipped = true; stage.update(); }, power: () => { set(1, 0, 1); dark = 2; stage.update(); },
    },
    film: {
      back: async (film) => { await film.move([LX, Y(q)], [LX, Y(0.68)], 1.2); await film.wait(1.6); },
      flip: async (film) => { await film.move([LX, Y(q)], [LX, Y(0.3)], 1.4); await film.wait(1.6); },
      power: async (film) => { await film.set(1, 0); await film.wait(0.8); await film.set(1, 1); await film.wait(2.4); },
    },
  };
});
