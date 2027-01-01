// Filling up to the Fermi energy: electrons in a box with a wall that a finger moves. Two fit on each level, and the levels rise
// when the box gets narrow. The energy of the top one depends on how crowded it is.
visual('engineering-physics-fill-levels', (stage) => {
  const W = 360, H = 300, FLOOR = 264, UP = 14.4, LEFT = 52, WIDE = 195, SMALL = 0.6, LARGE = 1.2, ROOF = 17;
  let wide = SMALL, electrons = 2; // wide in nm
  /** The energy of level n in eV: h² n² / (8 m L²), with h² / (8 m) = 0.376 eV nm². */
  const energy = (n) => 0.376 * n * n / (wide * wide);
  const top = () => Math.ceil(electrons / 2);
  const y = (e) => FLOOR - e * UP, wall = () => LEFT + wide * WIDE;

  const svg = stage.svg(W, H, 'A box with energy levels, filled with electrons from below, and a wall that can be moved');
  for (const e of [0, 5, 10, 15]) {
    svg.add('line', { x1: LEFT - 6, x2: LEFT, y1: y(e), y2: y(e) });
    svg.add('text', { x: LEFT - 11, y: y(e) + 4, class: 'end' }, String(e));
  }
  svg.add('text', { x: LEFT - 11, y: y(ROOF) + 2, class: 'end' }, 'eV');
  const room = svg.add('rect', { x: LEFT, y: y(ROOF), height: ROOF * UP, class: 'f area plain', style: 'fill-opacity:.1' });
  const levels = svg.group(), frame = svg.add('path', { class: 'f heavy' });
  const edge = svg.add('path', { class: 'e bold' }), words = svg.add('text', { class: 'e strong' }), width = svg.add('text', { y: FLOOR + 24, class: 'strong middle' });
  const halo = svg.add('circle', { cy: FLOOR + 18, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: FLOOR + 18, r: 8, class: 'b grip' });
  stage.drawn(() => {
    const x = wall(), mid = (LEFT + x) / 2;
    svg.set(room, { width: x - LEFT });
    svg.set(frame, { d: `M${LEFT} ${y(ROOF)}V${FLOOR}H${x}V${y(ROOF)}` });
    levels.clear();
    for (let n = 1; energy(n) <= ROOF; n++) levels.add('line', { x1: LEFT + 3, x2: x - 3, y1: y(energy(n)), y2: y(energy(n)), class: 'f' });
    for (let i = 0; i < electrons; i++) {
      const n = Math.floor(i / 2) + 1, cx = mid + (i % 2 ? 22 : -22), cy = y(energy(n)), up = i % 2 ? 1 : -1;
      levels.add('circle', { cx, cy, r: 6.5, class: 'a dot', style: 'stroke-width:1' });
      // Its spin, as an arrow.
      levels.add('path', { d: `M${cx} ${round(cy - 3.5 * up, 1)}v${7 * up}m-2.5 ${-2.5 * up}l2.5 ${2.5 * up}l2.5 ${-2.5 * up}`, style: 'stroke:var(--card);stroke-width:1.3' });
    }
    const e = y(energy(top()));
    svg.set(edge, { d: `M${LEFT + 3} ${e}H${mid - 32}M${mid + 32} ${e}H${x + 8}` });
    svg.set(words, { x: x + 12, y: e + 5 }, `${say(energy(top()), 1)} eV`);
    svg.set(width, { x: mid }, `${say(wide)} nm`);
    for (const c of [halo, grip]) svg.set(c, { cx: x });
  });
  stage.numbers(() => `${electrons} [a:electrons] in ${say(wide)} nm | Top level ≈ ${say(energy(top()), 1)} eV`);
  const move = (v) => { wide = limit(snap(v, 0.05), SMALL, LARGE); };
  stage.handle({
    at: () => [wall(), FLOOR + 18], way: 'sideways', to: (x) => move((x - LEFT) / WIDE),
    axes: [{ label: 'The wall', min: SMALL, max: LARGE, step: 0.05, get: () => wide, set: move, say: (v) => `${say(v)} nanometers` }],
  });
  stage.stepper({ label: 'Electrons', color: 'a', min: 1, max: 8, get: () => electrons, set: (v) => { electrons = v; } });
  const is = (w, n) => () => !stage.held && Math.abs(wide - w) < 0.001 && electrons === n, go = (w, n) => () => { [wide, electrons] = [w, n]; stage.update(); };
  return { checks: { four: is(SMALL, 4), twice: is(LARGE, 8), squeeze: is(SMALL, 8) }, solve: { four: go(SMALL, 4), twice: go(LARGE, 8), squeeze: go(SMALL, 8) } };
});
