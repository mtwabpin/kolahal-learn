// Nothing gets lost: a bottle of water on a scale, a tablet that fizzes in it, and a lid. With the lid off the gas gets
// away and the scale shows less. With the lid on it stays, and so does the number.
visual('chemistry-bottle-on-scale', (stage) => {
  // Each of the 10 dots of gas is 0.1 g. NECK: where the lid goes. PLATE: where it lies when it is off, still on the scale.
  const X = 160, WATER = 178, BASE = 246, N = 10, ALL = 300, NECK = [X, 58], PLATE = [276, 238], HANG = 122, FALLS = 142;
  const inHome = (i) => [i === 9 ? X : X - 22 + i % 3 * 22, 160 - Math.floor(i / 3) * 21], outHome = (i) => [[36, 34], [84, 20], [128, 26], [196, 22], [240, 36], [288, 24], [328, 52], [64, 78], [262, 82], [310, 108]][i];
  let lid, tablet, gas, wasShut, carried = false;
  function fresh() { [lid, tablet, gas, wasShut, carried] = [[...PLATE], HANG, [], false, false]; }
  fresh();
  const on = () => lid[0] === NECK[0] && lid[1] === NECK[1], fizzes = () => tablet === null && gas.length < N;
  const lost = () => gas.filter((g) => g.out).length, shows = () => ALL - lost() / 10;
  /** Another tenth of a gram of gas comes out of the tablet. */
  const bubble = () => { const i = gas.length; if (!i) wasShut = on(); gas.push({ i, x: X - 20 + i * 17 % 41, y: BASE - 12, out: false }); };
  /** The gas moves to its place: over the water, or away through the open neck. Gives whether one still moves. */
  function drift(s) {
    let moving = false;
    for (const g of gas) {
      const free = !on() && !carried;
      if (free && !g.out && Math.hypot(g.x - X, g.y - 52) < 9) g.out = true;
      const to = g.out ? outHome(g.i) : free ? (g.y > 100 && Math.abs(g.x - X) > 12 ? [X, Math.min(g.y, 100)] : [X, 50]) : inHome(g.i), l = Math.hypot(to[0] - g.x, to[1] - g.y), by = Math.min(l, 110 * s);
      if (l > 0.5) { g.x += (to[0] - g.x) / l * by; g.y += (to[1] - g.y) / l * by; moving = true; }
    }
    return moving;
  }
  function settle() {
    if (stage.held) return;
    if (carried) { carried = false; lid = Math.hypot(lid[0] - NECK[0], lid[1] - NECK[1]) < 62 ? [...NECK] : [...PLATE]; }
    if (tablet !== null) tablet = tablet > FALLS ? null : HANG;
    if (stage.calm) {
      while (fizzes()) bubble();
      for (const g of gas) { g.out ||= !on(); [g.x, g.y] = g.out ? outHome(g.i) : inHome(g.i); }
    } else if (gas.length || fizzes()) run.go();
  }

  const svg = stage.svg(360, 306, 'A bottle with water on a scale, a tablet hanging in it, and a lid');
  svg.add('path', { d: `M112 ${WATER}V${BASE - 12}q0 10 10 10H${198}q10 0 10 -10V${WATER}Z`, class: 'a area plain' });
  svg.add('line', { x1: 112, x2: 208, y1: WATER, y2: WATER, class: 'a' });
  svg.add('path', { d: `M${X - 20} 66V92q0 12 -12 16q-18 6 -18 22V${BASE - 10}q0 10 10 10H200q10 0 10 -10V130q0 -16 -18 -22q-12 -4 -12 -16V66`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  svg.add('rect', { x: 50, y: BASE + 3, width: 270, height: 9, rx: 4, class: 'plain', style: 'fill:var(--text)' });
  svg.add('path', { d: `M104 ${BASE + 12}L92 300H278L266 ${BASE + 12}Z`, class: 'plain', style: 'fill:var(--text);fill-opacity:.16' });
  const shown = svg.add('text', { x: 185, y: 285, class: 'middle strong', style: 'font-size:22px' });
  const thread = svg.add('line', { x1: X, x2: X, y1: 68, class: 'axis' }), pill = svg.add('rect', { x: X - 15, width: 30, height: 14, rx: 6, class: 'b dot' });
  const dots = svg.group();
  const cap = svg.group();
  cap.add('rect', { x: -26, y: -9, width: 52, height: 18, rx: 5, class: 'e solid plain' });
  cap.add('text', { y: 5, class: 'middle on' }, 'lid');
  const rings = [svg.add('circle', { cx: X, r: 19, class: 'b halo' }), svg.add('circle', { r: 31, class: 'e halo' })];
  stage.drawn(() => {
    settle();
    svg.set(cap.root, { transform: `translate(${lid.map((v) => round(v, 1)).join(' ')})` });
    svg.set(rings[1], { cx: lid[0], cy: lid[1] });
    // The tablet hangs, then lies at the bottom and gets smaller.
    const left = 1 - gas.length / N, y = tablet ?? BASE - 13;
    svg.show(thread, tablet !== null);
    svg.show(rings[0], tablet !== null);
    svg.set(rings[0], { cy: y });
    svg.set(thread, { y2: Math.min(y, HANG) - 7 });
    svg.show(pill, left > 0);
    svg.set(pill, { x: X - 15 * left, y: y - 7 * left, width: 30 * left, height: 14 * left });
    dots.clear();
    for (const g of gas) dots.add('circle', { cx: g.x, cy: g.y, r: 6.5, class: 'c dot', style: 'stroke-width:1.5' });
    svg.set(shown, {}, `${shows().toFixed(1)} g`);
  });
  let since = 0;
  const run = stage.motion((s) => {
    since += s;
    if (fizzes() && since > 0.28) { since = 0; bubble(); }
    if (!drift(s) && !fizzes()) run.rest();
    stage.update();
  }, { go: false, held: false });
  const lidTo = (x, y) => { lid = [limit(x, 30, 330), limit(y, 16, 240)]; carried = true; };
  const down = (y) => { if (tablet !== null) tablet = limit(y, HANG, BASE - 16); };
  const pull = stage.handle({ at: () => [X, tablet ?? HANG], way: 'upright', to: (x, y) => down(y), axes: [{ label: 'Pull the tablet down', min: 0, max: 100, step: 25, get: () => (tablet === null ? 100 : 0), set: (v) => down(HANG + v), say: (v) => (v ? 'in the water' : 'over the water') }] });
  stage.handle({ at: () => lid, to: lidTo, axes: [{ label: 'The lid', min: 0, max: 1, step: 1, get: () => Number(on()), set: (v) => { lid = v ? [...NECK] : [...PLATE]; }, say: (v) => (v ? 'on the bottle' : 'beside the bottle') }] });
  stage.again.push(() => pull.show(tablet !== null));
  stage.numbers(() => {
    const gone = lost();
    if (!gas.length) return on() ? 'The lid is on' : 'The lid is off, but on the scale';
    if (fizzes()) return '[c:Gas] comes out of the tablet';
    return gone === N ? 'The [c:gas] is in the room, not on the scale' : gone ? 'The [c:gas] gets out' : 'All of the [c:gas] is still in the bottle';
  });
  stage.buttons([['Fresh bottle', fresh]]);
  const done = () => gas.length === N && !stage.held;
  const drop = (shut) => () => { fresh(); if (shut) lid = [...NECK]; tablet = null; stage.update(); };
  return {
    checks: { open: () => done() && !wasShut && lost() === N, shut: () => done() && wasShut && on() && lost() === 0, opened: () => done() && wasShut && lost() === N },
    solve: { open: drop(false), shut: drop(true), opened: () => { if (!gas.length) drop(true)(); lid = [...PLATE]; stage.update(); } },
    film: {
      open: async (film) => { await film.move([X, HANG], [X, 200], 0.8); await film.wait(4.6); },
      shut: async (film) => { await film.press('Fresh bottle', 0.2); await film.move(PLATE, [X + 4, 62], 0.9); await film.move([X, HANG], [X, 200], 0.7); await film.wait(3.6); },
      opened: async (film) => { await film.move(NECK, [270, 200], 0.9); await film.wait(3.4); },
    },
  };
});
