// A current makes a magnetic field: a wire seen from its end, or a coil cut open, moved by the finger among compass needles.
// The needles also feel the Earth, which pulls them north, up in the drawing.
visual('physics-current-compass', (stage) => {
  const W = 360, H = 270, GRID = 45, CM = 20, EARTH = 20, MOST = 20, TURNS = 8, PITCH = 22, HALF = 46;
  let coil = 0, amps = 4;
  const at = [{ x: 180, y: 135 }, { x: 180, y: 135 }];
  /** The wires that go through the drawing: where, and 1 for a current toward the eye. */
  const wires = () => {
    const { x, y } = at[coil];
    if (!coil) return [[x, y, 1]];
    return Array.from({ length: TURNS }, (_, i) => x + (i - (TURNS - 1) / 2) * PITCH).flatMap((wx) => [[wx, y - HALF, 1], [wx, y + HALF, -1]]);
  };
  /** The field at a place in microtesla, right and up. A long straight wire: 0.2 · I / r, with r in meters. */
  function field(x, y, list) {
    let [right, up] = [0, EARTH];
    for (const [wx, wy, way] of list) {
      const dx = (x - wx) / CM / 100, dy = (wy - y) / CM / 100, r2 = Math.max(dx * dx + dy * dy, 1e-6), b = 0.2 * amps * way / r2;
      right -= b * dy;
      up += b * dx;
    }
    return [right, up];
  }

  const svg = stage.svg(W, H, 'Compass needles around a wire that carries a current');
  const back = svg.add('path', { class: 'f', style: 'stroke-opacity:.5' });
  const needles = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) {
    const g = svg.group(), x = GRID / 2 + i * GRID, y = GRID / 2 + j * GRID;
    // The north end is a red point, the south end is gray and blunt.
    g.add('path', { d: 'M0 -4.5L17 0L0 4.5Z', class: 'c solid plain' });
    g.add('path', { d: 'M0 -4.5H-13V4.5H0Z', class: 'f area' });
    needles.push({ g, x, y });
  }
  const over = svg.group();
  const spot = () => (coil ? [at[1].x, at[1].y - HALF - 30] : [at[0].x, at[0].y]);

  function draw() {
    const list = wires(), grip = spot();
    over.clear();
    svg.set(back, { d: coil ? list.filter((w) => w[2] > 0).map(([x, y]) => `M${x} ${y}C${x + 13} ${y + 12} ${x + 13} ${y + 2 * HALF - 12} ${x} ${y + 2 * HALF}`).join('') : '' });
    for (const n of needles) {
      const [right, up] = field(n.x, n.y, list);
      svg.set(n.g.root, { transform: `translate(${n.x} ${n.y}) rotate(${-Math.atan2(up, right) * 360 / TAU})` });
      svg.show(n.g, !list.some(([x, y]) => Math.hypot(x - n.x, y - n.y) < (coil ? 16 : 28)) && !(coil && Math.hypot(grip[0] - n.x, grip[1] - n.y) < 24));
    }
    const r = coil ? 9 : 17;
    for (const [x, y, way] of list) {
      over.add('circle', { cx: x, cy: y, r, class: 'b', style: 'fill:var(--card);stroke-width:2.5' });
      const k = r * 0.5;
      // A point for the tip of an arrow that comes, a cross for the feathers of one that goes.
      if (amps * way > 0) over.add('circle', { cx: x, cy: y, r: r * 0.28, class: 'b solid' });
      if (amps * way < 0) over.add('path', { d: `M${x - k} ${y - k}l${2 * k} ${2 * k}M${x + k} ${y - k}l${-2 * k} ${2 * k}`, class: 'b', style: 'stroke-width:2.5' });
    }
    const [x, y] = grip;
    if (coil) {
      over.add('path', { d: `M${x} ${y}V${y + 21}`, class: 'e bold' });
      over.add('circle', { cx: x, cy: y, r: 14, class: 'e halo', style: 'fill:var(--card)' });
      over.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    } else over.add('circle', { cx: x, cy: y, r: 23, class: 'b halo' });
  }
  const move = (x, y) => {
    const p = at[coil];
    p.x = limit(x, coil ? 90 : 24, W - (coil ? 90 : 24));
    p.y = limit(coil ? y + HALF + 30 : y, coil ? 94 : 24, H - (coil ? 58 : 24));
  };
  stage.drawn(draw);
  stage.numbers(() => `[b:Current] ${amps ? `${Math.abs(amps)} A, ${coil ? 'upper wires ' : ''}${amps > 0 ? 'toward you' : 'away from you'}` : '0 A'}`);
  stage.handle({
    at: spot, to: move,
    axes: [
      { label: 'Move it across', min: 24, max: W - 24, step: 12, get: () => spot()[0], set: (x) => move(x, spot()[1]) },
      { label: 'Move it up and down', min: 18, max: H - 24, step: 12, get: () => spot()[1], set: (y) => move(spot()[0], y) },
    ],
  });
  stage.slider({ label: 'Current', color: 'b', min: -MOST, max: MOST, get: () => amps, set: (v) => { amps = v; }, say: (v) => `${say(v)} A` });
  stage.choice({ label: 'Wire or coil', options: ['One wire', 'A coil'], get: () => coil, set: (i) => { coil = i; } });
  const set = (which, a) => () => { coil = which; amps = a; stage.update(); };
  return {
    checks: { rings: () => !coil && amps >= 16, back: () => !coil && amps <= -16, pole: () => coil === 1 && amps >= 3 },
    solve: { rings: set(0, 20), back: set(0, -20), pole: set(1, 10) },
  };
});
