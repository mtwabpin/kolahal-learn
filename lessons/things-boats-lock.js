// A lock cut open from the side: a chamber between two gates. Small sluices let water in from above and out below, and nothing is pumped. A gate opens only when the water is level on both sides.
visual('things-boats-lock', (stage) => {
  const RISE = 3, LONG = 40, BROAD = 5, W = 360, H = 292, LOW = 206, HIGH = 138, PER = (LOW - HIGH) / RISE, BED = 244, SILL = 176; // meters, and units
  const GATE = [104, 262], HALF = 36, MIN = 40, MAX = 322, QUICK = 0.9; // the chamber is 40 m long and 5 m wide; the ship is half of HALF long
  let level = 0, x = 52, open = [true, false], sluice = [0, 0], used = 0, word = null, was = { up: false };
  /** The water's height at the ship: below the lower gate, in the chamber, above the upper one. In meters over the lower water. */
  const where = () => (x < GATE[0] ? 0 : x > GATE[1] ? 2 : 1), height = () => [0, level, RISE][where()];
  function step(s) {
    const q = (i, d) => sluice[i] * QUICK * Math.sqrt(Math.max(0, d)) * s;
    if (open[0]) { level = 0; return; }
    if (open[1]) { level = RISE; return; }
    const into = Math.min(q(1, RISE - level), RISE - level), out = Math.min(q(0, level), level);
    level = limit(level + into - out, 0, RISE);
    used += into * LONG * BROAD;
    if (level > RISE - 0.012 && sluice[1]) { used += (RISE - level) * LONG * BROAD; level = RISE; }
    if (level < 0.012 && sluice[0]) level = 0;
  }
  const flows = () => !open[0] && !open[1] && ((sluice[1] > 0 && level < RISE) || (sluice[0] > 0 && level > 0));

  const svg = stage.svg(W, H, 'A lock cut open from the side: low water on the left, a chamber with a gate at each end, high water on the right');
  const Y = (m) => LOW - m * PER;
  const pools = [0, 1, 2].map(() => svg.add('path', { class: 'a area plain' })), tops = [0, 1, 2].map(() => svg.add('path', { class: 'a bold' }));
  svg.add('path', { d: `M0 ${H}V${BED}H${GATE[1] - 8}V${SILL}H${W}V${H}Z`, class: 'f area', style: 'fill-opacity:.35' });
  svg.add('path', { d: `M${GATE[0] - 12} 118H${GATE[1] + 14}`, class: 'f', style: 'stroke-width:2;stroke-dasharray:3 5' }); // the top of the chamber's wall, behind the water
  const leaves = [0, 1].map(() => svg.add('rect', { class: 'e area bold' })), jets = [0, 1].map(() => svg.add('path', { class: 'a heavy' }));
  const rods = [0, 1].map(() => svg.add('path', { class: 'b bold' })), plates = [0, 1].map(() => svg.add('rect', { width: 10, height: 15, class: 'b solid' }));
  const halos = [0, 1].map((i) => svg.add('circle', { cx: GATE[i], r: 14, class: 'b halo' })), grips = [0, 1].map((i) => svg.add('circle', { cx: GATE[i], r: 8, class: 'b grip' }));
  const ship = svg.group();
  ship.add('path', { d: 'M-36 -9H36L29 13H-30Z', class: 'c area bold', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card));fill-opacity:1' });
  ship.add('path', { d: 'M-26 -10V-24H-4V-10M-20 -19h10', class: 'c bold' });
  const hold = [ship.add('circle', { cx: 12, cy: 0, r: 14, class: 'c halo' }), ship.add('circle', { cx: 12, cy: 0, r: 8, class: 'c grip' })];
  svg.add('text', { x: 6, y: 232, class: 'a' }, 'low water');
  svg.add('text', { x: W - 6, y: 168, class: 'a end' }, 'high water');
  svg.add('text', { x: (GATE[0] + GATE[1]) / 2, y: 264, class: 'middle' }, 'the chamber');
  const says = [0, 1].map((i) => svg.add('text', { x: 6, y: 20 + i * 19, class: i ? '' : 'strong' }));
  const rodAt = (i) => [GATE[i], (i ? 92 : 92) - sluice[i] * 26], hole = [BED - 17, SILL - 17];
  function draw() {
    const y = [0, level, RISE].map(Y), edge = [0, GATE[0], GATE[1], W];
    svg.set(pools[0], { d: `M0 ${y[0]}H${edge[1]}V${BED}H0Z` });
    svg.set(pools[1], { d: `M${edge[1]} ${round(y[1], 1)}H${edge[2]}V${SILL}H${edge[2] - 8}V${BED}H${edge[1]}Z` });
    svg.set(pools[2], { d: `M${edge[2]} ${y[2]}H${W}V${SILL}H${edge[2]}Z` });
    tops.forEach((t, i) => svg.set(t, { d: `M${edge[i]} ${round(y[i], 1)}H${edge[i + 1]}` }));
    for (const i of [0, 1]) {
      const g = GATE[i], foot = i ? SILL : BED;
      // Shut: seen on its edge. Open: it lies flat against the wall, on the side of the higher water, and is seen whole.
      svg.set(leaves[i], open[i] ? { x: g, y: 118, width: 30, height: foot - 118, style: 'fill-opacity:.12;stroke-opacity:.4;stroke-dasharray:5 4' } : { x: g - 5, y: 118, width: 10, height: foot - 118, style: 'fill-opacity:.75' });
      const [, ry] = rodAt(i), py = hole[i] - sluice[i] * 15;
      svg.set(rods[i], { d: `M${g} ${ry}V${py}`, style: open[i] ? 'stroke-opacity:.35' : null });
      svg.set(plates[i], { x: g - 5, y: py, style: open[i] ? 'fill-opacity:.3' : null });
      for (const e of [halos[i], grips[i]]) svg.set(e, { cy: ry });
      const on = !open[i] && sluice[i] > 0 && (i ? level < RISE : level > 0);
      svg.show(jets[i], on);
      const jy = hole[i] + 9;
      svg.set(jets[i], { d: i ? `M${g + 16} ${jy}H${g - 14}Q${g - 26} ${jy + 4} ${g - 30} ${Math.max(jy + 10, Math.min(y[1], BED - 8))}` : `M${g + 18} ${jy}H${g - 26}m9 -6l-9 6l9 6` });
    }
    ship.root.setAttribute('transform', `translate(${round(x, 1)} ${round(Y(height()), 1)})`);
    const w = flows() ? [sluice[1] && sluice[0] ? 'water runs through' : sluice[1] ? 'the chamber fills' : 'the chamber empties', `${say(level, 1)} m over the low water`] : word ?? [where() === 2 ? 'up, 3 m higher' : where() === 0 ? (was.up ? 'down again' : 'on the low water') : open[0] || open[1] ? 'in the chamber, gate open' : 'in the chamber', ''];
    svg.set(says[0], {}, w[0]);
    svg.set(says[1], {}, w[1]);
  }
  stage.drawn(draw);
  stage.numbers(() => `Water let down from above so far: [a:${Math.round(used / 10) * 10} m³]`);
  const run = stage.motion((s) => { step(s); if (flows()) draw(); else { run.rest(); stage.update(); } }, { go: false, held: false });
  const flow = () => { if (!flows()) return; if (stage.calm) { for (let k = 0; k < 9000 && flows(); k++) step(0.02); } else run.go(); };
  const sail = (v) => {
    word = null;
    const from = where(), lo = from === 0 ? MIN : from === 1 ? (open[0] ? MIN : GATE[0] + HALF + 6) : open[1] ? MIN : GATE[1] + HALF + 6, hi = from === 2 ? MAX : from === 1 ? (open[1] ? MAX : GATE[1] - HALF - 6) : open[0] ? (open[1] ? MAX : GATE[1] - HALF - 6) : GATE[0] - HALF - 6;
    x = limit(snap(v, 2), lo, hi);
    if (x > MAX - 8 && level === RISE) was.up = true;
  };
  /** A lock has a catch: one sluice at a time, and none while the gate across from it is open. */
  const lift = (i, v) => {
    word = null;
    if (v > 0 && (open[1 - i] || sluice[1 - i])) { word = open[1 - i] ? ['the catch holds it', 'shut the other gate first'] : ['the catch holds it', 'let the other sluice down first']; return; }
    sluice[i] = limit(snap(v, 0.25), 0, 1);
    flow();
  };
  const door = (i) => {
    word = null;
    if (open[i]) { if (Math.abs(x - GATE[i] - 8) < HALF + 14) { word = ['the ship is in the way', '']; return; } open[i] = false; return; }
    const d = i ? RISE - level : level;
    if (d > 0.001) { word = ['it can\'t be moved', `${say(d, 1)} m of water press on it`]; return; }
    open[i] = true;
    sluice[i] = 0;
  };
  for (const i of [0, 1]) stage.handle({ at: () => rodAt(i), way: 'upright', to: (_, y) => lift(i, (92 - y) / 26), axes: [{ label: i ? 'The upper sluice' : 'The lower sluice', min: 0, max: 1, step: 0.25, get: () => sluice[i], set: (v) => lift(i, v), say: (v) => (v ? `${Math.round(v * 100)}% open` : 'shut') }] });
  stage.handle({ at: () => [x + 12, Y(height())], way: 'sideways', to: (v) => sail(v - 12), axes: [{ label: 'The ship', min: MIN, max: MAX, step: 2, get: () => x, set: sail, say: (v) => (v < GATE[0] ? 'on the low water' : v > GATE[1] ? 'on the high water' : 'in the chamber') }] });
  stage.buttons([[() => (open[0] ? 'Shut lower gate' : 'Open lower gate'), () => door(0)], [() => (open[1] ? 'Shut upper gate' : 'Open upper gate'), () => door(1)]]);
  const wait = () => { run.rest(); for (let k = 0; k < 9000 && flows(); k++) step(0.02); }, MID = 182;
  /** Goes on from wherever it is: into the chamber, up, and down. */
  const into = () => { if (where() === 0) { if (!open[0]) { lift(1, 0); lift(0, 1); wait(); door(0); } sail(MID); door(0); } };
  const rise = () => { into(); lift(0, 0); if (open[0]) door(0); if (!open[1]) { lift(1, 1); wait(); } };
  const solve = {
    in: () => { into(); stage.update(); },
    up: () => { rise(); if (!open[1]) door(1); sail(MAX); stage.update(); },
    down: () => { solve.up(); sail(MID); door(1); lift(0, 1); wait(); door(0); sail(52); stage.update(); },
  };
  return {
    checks: { in: () => where() === 1 && !open[0] && x > GATE[0] + HALF, up: () => x > MAX - 10, down: () => was.up && where() === 0 && x < GATE[0] - HALF },
    solve,
    film: {
      in: async (f) => { await f.set(2, MID); await f.press('Shut lower gate'); },
      up: async (f) => { if (where() === 0) { await f.set(2, MID); await f.press('Shut lower gate'); } await f.set(1, 1); await f.wait(4.2); await f.press('Open upper gate'); await f.set(2, MAX); },
      down: async (f) => { if (where() !== 2) solve.up(); await f.set(2, MID); await f.press('Shut upper gate'); await f.set(0, 1); await f.wait(4.2); await f.press('Open lower gate'); await f.set(2, 52); },
    },
  };
});
