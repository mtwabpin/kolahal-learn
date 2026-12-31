// Two charges that a finger moves: the force between them, and the lines of their field.
visual('physics-two-charges', (stage) => {
  const W = 360, H = 280, CM = 6, NEAREST = 9, R = 15, PER_CHARGE = 6;
  // Places in units of the drawing, 6 of them for a centimeter. Charges in microcoulombs.
  const charges = [{ x: 120, y: 140, q: 2 }, { x: 240, y: 140, q: -2 }], [one, two] = charges;
  const apart = () => Math.round(Math.hypot(two.x - one.x, two.y - one.y) / CM);
  /** Coulomb's law with 9 · 10⁹ N m²/C²: two charges of 1 µC at 10 cm push with 0.9 N. */
  const force = () => 0.9 * one.q * two.q / (apart() / 10) ** 2;

  const svg = stage.svg(W, H, 'Two charges, the lines of their field, and the force on each');
  const clip = svg.add('clipPath', { id: 'two-charges' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const cut = svg.group({ 'clip-path': 'url(#two-charges)' });
  const lines = cut.add('path', { class: 'f', style: 'stroke-width:1.2' }), heads = cut.add('path', { class: 'f solid', style: 'stroke-width:1' });
  const span = cut.add('path', { class: 'f dashed' }), far = svg.add('text', { class: 'strong middle' });
  const arrows = charges.map(() => cut.add('path', { class: 'd heavy' }));
  const balls = charges.map(() => [svg.add('circle', { r: R + 5, class: 'halo' }), svg.add('circle', { r: R, class: 'dot' }), svg.add('text', { class: 'on middle', style: 'font-size:15px' })]);

  /** The direction of the field at a place, as a vector of length 1. */
  function field(x, y) {
    let [fx, fy] = [0, 0];
    for (const c of charges) {
      const dx = x - c.x, dy = y - c.y, r = Math.max(Math.hypot(dx, dy), 1);
      fx += c.q * dx / r ** 3;
      fy += c.q * dy / r ** 3;
    }
    const f = Math.hypot(fx, fy);
    return f < 1e-9 ? null : [fx / f, fy / f];
  }
  /** A line of the field from the edge of a charge, with the field (1) or against it (-1), until it ends at the other or is far out. */
  function trace(from, angle, way) {
    let x = from.x + R * Math.cos(angle), y = from.y + R * Math.sin(angle);
    const list = [[x, y]], other = from === one ? two : one;
    for (let k = 0; k < 260; k++) {
      const a = field(x, y);
      if (!a) break;
      const b = field(x + a[0] * way * 2, y + a[1] * way * 2) ?? a;
      x += b[0] * way * 4;
      y += b[1] * way * 4;
      list.push([x, y]);
      if (Math.hypot(x - other.x, y - other.y) < R || x < -150 || x > W + 150 || y < -150 || y > H + 150) break;
    }
    return list;
  }
  function draw() {
    let d = '', tips = '';
    // From the larger charge all lines. The smaller one has lines of its own only when both have the same sign.
    const [large, small] = Math.abs(one.q) >= Math.abs(two.q) ? [one, two] : [two, one];
    for (const c of large.q * small.q > 0 ? [large, small] : [large]) {
      const count = Math.abs(c.q) * PER_CHARGE, way = Math.sign(c.q), toward = Math.atan2(two.y - one.y, two.x - one.x) + (c === two ? Math.PI : 0);
      for (let i = 0; i < count; i++) {
        const list = trace(c, toward + (i + 0.5) / count * TAU, way), k = Math.min(Math.floor(list.length / 2), 11);
        d += `M${list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
        const [x, y] = list[k], a = field(x, y);
        if (a) tips += `M${x + a[0] * 5} ${y + a[1] * 5}L${x - a[0] * 4 - a[1] * 4} ${y - a[1] * 4 + a[0] * 4}L${x - a[0] * 4 + a[1] * 4} ${y - a[1] * 4 - a[0] * 4}Z`;
      }
    }
    svg.set(lines, { d });
    svg.set(heads, { d: tips });
    svg.set(span, { d: `M${one.x} ${one.y}L${two.x} ${two.y}` });
    const r = Math.hypot(two.x - one.x, two.y - one.y), ux = (two.x - one.x) / r, uy = (two.y - one.y) / r;
    svg.set(far, { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2 + 5 }, `${apart()} cm`);
    svg.show(far, apart() > 14);
    const long = Math.min(8 + Math.abs(force()) * 14, 110), sign = force() > 0 ? -1 : 1;
    charges.forEach((c, i) => {
      // The arrow lies beside its charge, on opposite sides for the two, so that they never lie on each other.
      const s = i ? 1 : -1, wx = ux * -s * sign, wy = uy * -s * sign, x = c.x + uy * -s * 28, y = c.y - ux * -s * 28, ex = x + wx * long, ey = y + wy * long;
      svg.set(arrows[i], { d: `M${x} ${y}L${ex} ${ey}M${ex - wx * 8 - wy * 6} ${ey - wy * 8 + wx * 6}L${ex} ${ey}L${ex - wx * 8 + wy * 6} ${ey - wy * 8 - wx * 6}` });
      const color = c.q > 0 ? 'c' : 'a', [halo, ball, text] = balls[i];
      svg.set(halo, { cx: c.x, cy: c.y, class: `${color} halo` });
      svg.set(ball, { cx: c.x, cy: c.y, class: `${color} dot` });
      svg.set(text, { x: c.x, y: c.y + 5 }, `${c.q > 0 ? '+' : '−'}${Math.abs(c.q)}`);
    });
  }
  /** Puts a charge there, a whole number of centimeters from the other. */
  function move(c, x, y) {
    const other = c === one ? two : one;
    x = limit(x, 24, W - 24);
    y = limit(y, 24, H - 24);
    let dx = x - other.x, dy = y - other.y, r = Math.hypot(dx, dy);
    if (r < 1) [dx, dy, r] = [c.x - other.x, c.y - other.y, Math.hypot(c.x - other.x, c.y - other.y)];
    const wanted = Math.max(Math.round(r / CM), NEAREST) * CM, nx = other.x + dx / r * wanted, ny = other.y + dy / r * wanted;
    // Pressed against the other one at the edge it stays where it is.
    if (nx < 15 || nx > W - 15 || ny < 15 || ny > H - 15) return;
    [c.x, c.y] = [nx, ny];
  }
  stage.drawn(draw);
  stage.numbers(() => `${apart()} cm apart | [d:Force] on each ${is(Math.abs(force()))} N | ${force() > 0 ? 'they push apart' : 'they pull together'}`);
  charges.forEach((c, i) => {
    const name = i ? 'right' : 'left';
    stage.handle({
      at: () => [c.x, c.y], to: (x, y) => move(c, x, y),
      axes: [
        { label: `Charge that starts on the ${name}, across`, min: 24, max: W - 24, step: CM, get: () => c.x, set: (x) => move(c, x, c.y), say: () => `${apart()} cm apart` },
        { label: `Charge that starts on the ${name}, up and down`, min: 24, max: H - 24, step: CM, get: () => c.y, set: (y) => move(c, c.x, y), say: () => `${apart()} cm apart` },
      ],
    });
  });
  // There is no charge of 0 in between: − and + go past it.
  const LIST = [-3, -2, -1, 1, 2, 3];
  charges.forEach((c, i) => stage.stepper({
    label: i ? 'Second charge' : 'First charge', min: 0, max: 5, get: () => LIST.indexOf(c.q), set: (k) => { c.q = LIST[k]; }, say: (k) => `${LIST[k] > 0 ? '+' : '−'}${Math.abs(LIST[k])} µC`,
  }));
  const set = (cm, a, b) => () => { Object.assign(one, { x: 180 - cm * CM / 2, y: 140, q: a }); Object.assign(two, { x: 180 + cm * CM / 2, y: 140, q: b }); stage.update(); };
  return {
    checks: { near: () => apart() === 10 && Math.abs(one.q * two.q) === 4, push: () => force() > 0, six: () => apart() === 20 && Math.abs(one.q * two.q) === 6 },
    solve: { near: set(10, 2, -2), push: set(10, 2, 2), six: set(20, 2, 3) },
  };
});
