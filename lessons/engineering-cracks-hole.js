// An elliptical hole in a wide plate that is pulled. The lines carry equal shares of the force, from the exact solution of Kolosov and Inglis, and below is the stress beside the hole.
visual('engineering-cracks-hole', (stage) => {
  let a = 10, b = 10; // half the width and half the height, in mm
  // Complex numbers as [re, im].
  const mul = ([p, q], [r, s]) => [p * r - q * s, p * s + q * r], over = ([p, q], [r, s]) => { const n = r * r + s * s; return [(p * r + q * s) / n, (q * r - p * s) / n]; };
  const root = ([p, q]) => { const n = Math.hypot(p, q), u = Math.sqrt((n + p) / 2), v = Math.sqrt(Math.max(0, (n - p) / 2)); return [u, q < 0 ? -v : v]; };
  /**
   * The force that runs through the plate between the middle line and the point x, y, for a pull of 1 upward and each mm of thickness: Re(φ + z·conj(φ′) + conj(ψ)),
   * with the outside of a circle laid onto the outside of the ellipse, z = R(ζ + m/ζ). Far away it is x, and along the edge of the hole 0.
   */
  function force(x, y) {
    const R = (a + b) / 2, m = (a - b) / (a + b), z = [x, y], zz = mul(z, z), w = root([zz[0] - 4 * R * R * m, zz[1]]);
    let t = [(x + w[0]) / (2 * R), (y + w[1]) / (2 * R)];
    if (t[0] * t[0] + t[1] * t[1] < 1) t = [(x - w[0]) / (2 * R), (y - w[1]) / (2 * R)];
    const i = over([1, 0], t), i2 = mul(i, i), k = R / 4;
    const phi = [k * (t[0] - (2 + m) * i[0]), k * (t[1] - (2 + m) * i[1])];
    const slope = over([(1 + (2 + m) * i2[0]) / 4, (2 + m) * i2[1] / 4], [1 - m * i2[0], -m * i2[1]]);
    const psi = mul([R * (i[0] + m * t[0]), R * (i[1] + m * t[1])], slope);
    return phi[0] + x * slope[0] + y * slope[1] - k * (i[0] - (2 + m) * t[0]) - psi[0];
  }
  const most = () => 1 + 2 * a / b;
  /** The stress beside the hole, on the line through its middle, as a multiple of the pull. */
  const beside = (x) => (x < a + 0.02 ? most() : (force(x + 0.01, 0) - force(x - 0.01, 0)) / 0.02);

  const W = 360, MX = 180, MY = 86, S = 4, HIGH = 19, svg = stage.svg(W, 318, 'A plate with a hole, pulled up and down. Lines show how the force goes around the hole. Below, the stress beside the hole');
  svg.add('rect', { x: 20, y: MY - HIGH * S, width: 320, height: 2 * HIGH * S, class: 'f area plain', style: 'fill-opacity:.14' });
  const lines = svg.add('path', { class: 'a' }), hole = svg.add('ellipse', { cx: MX, cy: MY, class: 'f bold', style: 'fill:var(--card)' });
  const mark = [-1, 1].map(() => svg.add('circle', { r: 5, class: 'c dot' }));
  const halo = svg.add('circle', { cy: MY, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: MY, r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [-40, 40], y: [0, 10], box: [20, 196, 340, 290], xStep: 20, yStep: 5, numbers: false });
  for (const v of [1, 3, 5, 10]) svg.add('text', { x: 15, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [-40, -20, 0, 20, 40]) svg.add('text', { x: plot.X(v), y: 307, class: 'middle' }, v === 40 ? '40 mm' : say(Math.abs(v)));
  svg.add('text', { x: 20, y: 186 }, 'stress beside the hole, as a multiple of the pull');
  plot.inside.add('path', { d: `M20 ${plot.Y(1)}H340`, class: 'f dashed' });
  const fills = [-1, 1].map(() => plot.area(() => 0, 0, 1, 'c area plain')), curves = [-1, 1].map(() => plot.curve(() => 0, 'c bold', 0, 1));
  function draw() {
    let d = '';
    for (let level = 1.25; level < 40; level += 2.5) {
      const way = [];
      for (let k = 0; k <= 19; k++) {
        const y = HIGH * (1 - k / 19) ** 1.3;
        let low = y < b ? a * Math.sqrt(1 - (y / b) ** 2) : 0, high = 46;
        // Where the force is this level: along the straight line between both ends, again and again. An end that stays counts half, so that it goes fast.
        let under = -level, above = force(high, y) - level, x = high, side = 0;
        for (let n = 0; n < 24; n++) {
          x = (low * above - high * under) / (above - under);
          const f = force(x, y) - level;
          if (Math.abs(f) < 0.01) break;
          if (f < 0) { low = x; under = f; if (side < 0) above /= 2; side = -1; } else { high = x; above = f; if (side > 0) under /= 2; side = 1; }
        }
        way.push([x, y]);
      }
      if (way[19][0] > 40 || way[0][0] > 40) continue;
      for (const s of [-1, 1]) d += `M${[...way.map(([x, y]) => [x, -y]), ...way.slice(0, -1).reverse()].map(([x, y]) => `${round(MX + s * x * S, 1)} ${round(MY + y * S, 1)}`).join('L')}`;
    }
    svg.set(lines, { d });
    svg.set(hole, { rx: a * S, ry: b * S });
    mark.forEach((e, i) => svg.set(e, { cx: MX + (i ? 1 : -1) * a * S, cy: MY }));
    for (const e of [halo, grip]) svg.set(e, { cx: MX + a * S + 20 });
    [-1, 1].forEach((s, i) => { const f = (x) => beside(Math.abs(x)), [from, to] = s < 0 ? [-40, -a] : [a, 40]; fills[i].redo(f, from, to); curves[i].redo(f, from, to); });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:At the edge] ${is(most(), 1)} times the pull | tip radius ${is(b * b / a, 1)} mm`);
  const wide = (v) => { a = limit(Math.round(v), 5, 30); };
  stage.handle({ at: () => [MX + a * S + 20, MY], way: 'sideways', to: (x) => wide((x - 20 - MX) / S), axes: [{ label: 'Width of the hole', min: 5, max: 30, step: 1, get: () => a, set: wide, say: (v) => `${2 * v} mm` }] });
  stage.slider({ label: 'Height of the hole', min: 4, max: 32, step: 2, get: () => 2 * b, set: (v) => { b = v / 2; }, say: (v) => `${v} mm` });
  const to = (p, q) => () => { a = p; b = q; stage.update(); };
  return {
    checks: { wide: () => !stage.held && a === 2 * b, slit: () => !stage.held && b === 2 && a >= 20, along: () => !stage.held && b >= 2 * a },
    solve: { wide: to(20, 10), slit: to(20, 2), along: to(6, 12) },
  };
});
