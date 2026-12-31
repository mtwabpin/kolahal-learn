// Water is polar: a molecule in the middle and four around it. A finger turns each of the four by its hydrogens, until
// a hydrogen of one points at the oxygen of the other: a hydrogen bond.
visual('chemistry-water-sticks', (stage) => {
  const W = 360, H = 300, X = W / 2, Y = H / 2, HALF = 52.25 / 360 * TAU, LONG = 44, APART = 130, UP = -Math.PI / 2;
  const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  // The four sit where the middle one's two hydrogens and two free pairs point. The upper two have to turn their oxygen
  // to it, the lower two a hydrogen. turn is the way from the oxygen to between the hydrogens.
  const outer = [UP - HALF, UP + HALF, -UP + HALF, -UP - HALF].map((way, i) => ({
    x: X + APART * Math.cos(way), y: Y + APART * Math.sin(way), upper: i < 2,
    best: i < 2 ? [way] : [way + Math.PI - HALF, way + Math.PI + HALF], turn: [0.75, 2.6, 0.9, 1.3][i],
  }));
  const middle = { x: X, y: Y, turn: UP };
  const hydrogen = (m, k) => { const a = m.turn + (k ? HALF : -HALF); return [m.x + LONG * Math.cos(a), m.y + LONG * Math.sin(a)]; };
  const bonded = (m) => m.best.some((b) => near(m.turn, b) < (m.upper ? 0.45 : 0.22));
  const pushed = (m) => !bonded(m) && m.upper && energy(m) > 0.15;
  const count = () => outer.filter(bonded).length;
  /** The energy between a molecule and the one in the middle, from the charges at their atoms: over 0 they push each other. */
  function energy(m) {
    const charges = (o) => [[o.x, o.y, -2], [...hydrogen(o, 0), 1], [...hydrogen(o, 1), 1]];
    return charges(m).reduce((s, [x, y, q]) => s + charges(middle).reduce((t, [a, b, p]) => t + APART * p * q / Math.hypot(a - x, b - y), 0), 0);
  }

  const svg = stage.svg(W, H, 'Five water molecules: one in the middle, and four around it that can be turned');
  const links = svg.group(), all = svg.group();
  function molecule(m, grips) {
    for (const k of [0, 1]) { const [x, y] = hydrogen(m, k); all.add('line', { x1: m.x, y1: m.y, x2: x, y2: y, class: 'heavy' }); }
    all.add('circle', { cx: m.x, cy: m.y, r: 22, class: 'a dot' });
    all.add('text', { x: m.x, y: m.y + 5, class: 'middle on' }, 'O δ−');
    for (const k of [0, 1]) {
      const [x, y] = hydrogen(m, k);
      if (grips) all.add('circle', { cx: x, cy: y, r: 18, class: 'c halo' });
      all.add('circle', { cx: x, cy: y, r: 14, class: 'c dot' });
      all.add('text', { x, y: y + 4.5, class: 'middle on', style: 'font-size:12px' }, 'δ+');
    }
  }
  function draw() {
    links.clear();
    all.clear();
    for (const m of outer) {
      if (bonded(m)) {
        // From the hydrogen that is nearest to the other oxygen.
        const [from, to] = m.upper ? [middle, m] : [m, middle], ends = [0, 1].map((k) => hydrogen(from, k));
        const [x, y] = ends.sort((a, b) => Math.hypot(a[0] - to.x, a[1] - to.y) - Math.hypot(b[0] - to.x, b[1] - to.y))[0];
        links.add('line', { x1: x, y1: y, x2: to.x, y2: to.y, class: 'd heavy', style: 'stroke-dasharray:1 8' });
      }
    }
    molecule(middle, false);
    for (const m of outer) molecule(m, true);
    for (const m of outer.filter(pushed)) {
      // Two arrows away from each other, between the two hydrogens that are nearest, as long as there is room.
      const pairs = [0, 1].flatMap((i) => [0, 1].map((k) => [hydrogen(middle, i), hydrogen(m, k)])), far = ([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const [p, q] = pairs.sort((s, t) => far(s) - far(t))[0], d = far([p, q]), long = limit((d - 32) / 2 - 2, 5, 16), t = (12 + d - 20) / 2 / d;
      const place = `translate(${p[0] + (q[0] - p[0]) * t} ${p[1] + (q[1] - p[1]) * t}) rotate(${Math.atan2(q[1] - p[1], q[0] - p[0]) * 360 / TAU})`;
      all.add('path', { class: 'b bold', d: `M1 0H${long}m-4 -5l4 5l-4 5M-1 0H${-long}m4 -5l-4 5l4 5`, transform: place });
    }
  }
  stage.drawn(draw);
  outer.forEach((m, i) => {
    // The last bit goes by itself.
    const turn = (a) => { m.turn = m.best.find((b) => near(a, b) < 0.17) ?? a; };
    for (const k of [0, 1]) {
      stage.handle({
        at: () => hydrogen(m, k), to: (x, y) => turn(Math.atan2(y - m.y, x - m.x) + (k ? -HALF : HALF)),
        axes: k ? [] : [{
          label: `Turn the ${['upper left', 'upper right', 'lower left', 'lower right'][i]} molecule`, min: 0, max: 360, step: 5,
          get: () => ((m.turn * 360 / TAU) % 360 + 360) % 360, set: (v) => turn(v / 360 * TAU), say: (v) => `${Math.round(v)}°`,
        }],
      });
    }
  });
  stage.numbers(() => `[d:hydrogen bonds]: **${count()}** of 4${outer.some(pushed) ? ` | [b:pushed away]: ${outer.filter(pushed).length}` : ''}`);
  const hold = (...list) => () => { for (const i of list) outer[i].turn = outer[i].best[0]; stage.update(); };
  return {
    checks: { upper: () => outer.slice(0, 2).some(bonded), lower: () => outer.slice(2).some(bonded), four: () => count() === 4 },
    solve: { upper: hold(0), lower: hold(2), four: hold(0, 1, 2, 3) },
  };
});
