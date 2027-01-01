// Water in a long canal. A finger sets how deep it runs, and sees whether its weight or the friction of the bed is stronger.
visual('engineering-channel-deep', (stage) => {
  const G = 9.81, Q = 6, B = 3, BEDS = [{ name: 'Smooth concrete', n: 0.012 }, { name: 'Gravel and earth', n: 0.025 }]; // m/s², m³/s, m
  let deep = 1.6, slope = 1, bed = 0; // m, meters of fall for each kilometer
  /** Forces along the canal on 1 m of water, in N: its weight downhill, and the friction that Manning's equation gives for this depth. */
  function forces(y = deep) {
    const area = B * y, wet = B + 2 * y, r = area / wet, v = Q / area, lost = (BEDS[bed].n * v) ** 2 / r ** (4 / 3);
    return { v, r, pull: 1000 * G * area * slope / 1000, drag: 1000 * G * area * lost };
  }
  const even = () => { const f = forces(); return Math.abs(f.drag / f.pull - 1) < 0.1; };

  const W = 360, H = 310, M = 64, LEFT = 20, FLOOR = 290, Y = (m) => FLOOR - m * M, RIGHT = LEFT + B * M, STEEP = 30;
  const svg = stage.svg(W, H, 'Above, a piece of a sloping canal from the side, with two arrows for the forces on the water. Below, the canal cut across');
  svg.add('text', { x: W - 8, y: 16, class: 'end' }, 'from the side');
  const side = svg.add('path', { class: 'a area plain' }), top = svg.add('path', { class: 'a bold' }), ground = svg.add('path', { class: 'f heavy' });
  const pull = svg.arrow('d heavy'), drag = svg.arrow('c heavy'), pullText = svg.add('text', { class: 'd strong end' }, 'weight'), dragText = svg.add('text', { class: 'c strong' }, 'friction');
  const water = svg.add('rect', { x: LEFT, width: B * M, class: 'a area plain' }), line = svg.add('path', { class: 'a bold' });
  const wall = svg.add('path', { d: `M${LEFT - 3} ${Y(2.1)}V${FLOOR + 3}H${RIGHT + 3}V${Y(2.1)}`, class: 'f heavy' }), wet = svg.add('path', { class: 'c heavy' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  svg.add('text', { x: LEFT + B * M / 2, y: FLOOR + 17, class: 'middle' }, 'cut across, 3 m wide');
  const X2 = RIGHT + 18, says = [188, 208, 236, 256].map((y, i) => svg.add('text', { x: X2, y, class: i < 2 ? 'strong' : '' }));
  function draw() {
    const f = forces(), t = slope / 1000 * STEEP, mid = 92, at = (x) => mid + (x - W / 2) * t, h = deep * 24;
    svg.set(ground, { d: `M0 ${at(0)}L${W} ${at(W)}` });
    svg.set(side, { d: `M0 ${at(0)}L${W} ${at(W)}V${at(W) - h}L0 ${at(0) - h}Z` });
    svg.set(top, { d: `M0 ${at(0) - h}L${W} ${at(W) - h}` });
    // Both arrows grow with the root of the force, so that small and large ones can be seen together.
    const long = (n) => Math.min(128, 9 * Math.sqrt(n)), p = long(f.pull), d = long(f.drag), c = W / 2, up = Math.min(h / 2, 20);
    pull.to(c + 6, at(c + 6) - up, c + 6 + p, at(c + 6 + p) - up, 13);
    drag.to(c - 6, at(c - 6) - up, c - 6 - d, at(c - 6 - d) - up, 13);
    svg.set(pullText, { x: W - 8, y: at(W) + 20 });
    svg.set(dragText, { x: 8, y: at(0) + 20 });
    svg.set(water, { y: Y(deep), height: deep * M });
    svg.set(line, { d: `M${LEFT} ${Y(deep)}H${RIGHT}` });
    svg.set(wet, { d: `M${LEFT} ${Y(deep)}V${FLOOR}H${RIGHT}V${Y(deep)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: LEFT + B * M / 2, cy: Y(deep) });
    const state = even() ? ['In balance:', 'the normal depth'] : f.drag > f.pull ? ['Friction wins:', 'it is too shallow'] : ['Weight wins:', 'it is too deep'];
    svg.set(says[0], { class: `strong ${even() ? 'e' : f.drag > f.pull ? 'c' : 'd'}` }, state[0]);
    svg.set(says[1], { class: '' }, state[1]);
    svg.set(says[2], { class: 'd' }, `weight ${say(f.pull, 0)} N`);
    svg.set(says[3], { class: 'c' }, `friction ${say(f.drag, 0)} N`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:h] = ${say(deep)} m | v ≈ ${say(forces().v, 1)} m/s | R ≈ ${say(forces().r)} m | Q = ${Q} m³/s`);
  const set = (m) => { deep = limit(snap(m, 0.02), 0.4, 2); };
  stage.handle({ at: () => [LEFT + B * M / 2, Y(deep)], way: 'upright', to: (x, y) => set((FLOOR - y) / M), axes: [{ label: 'Depth of the water', min: 0.4, max: 2, step: 0.02, get: () => deep, set, say: (m) => `${say(m)} meters` }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Fall of the bed', letter: 'S', color: 'd', min: 1, max: 6, step: 0.5, get: () => slope, set: (v) => { slope = v; }, say: (v) => `${say(v)} m in 1 km` });
  stage.choice({ label: 'The bed', options: BEDS.map((b) => b.name), get: () => bed, set: (i) => { bed = i; } });
  const go = (y, s, b) => () => { deep = y; slope = s; bed = b; stage.update(); }, done = (s, b) => () => !stage.held && !sliding && slope === s && bed === b && even();
  return { checks: { first: done(1, 0), steep: done(4, 0), rough: done(4, 1) }, solve: { first: go(1.04, 1, 0), steep: go(0.64, 4, 0), rough: go(1.08, 4, 1) } };
});
