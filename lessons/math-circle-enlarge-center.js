// Enlarging from a center Z: rays from Z go through the corners of a triangle, and its image is pulled along them.
visual('math-circle-enlarge-center', (stage) => {
  const CM = 15, SHAPE = [[165, 155], [225, 155], [225, 110]], A = SHAPE[0], C = SHAPE[2], HOLD = 50, CLOSE = 60; // the sides are 4, 3 and 5 cm
  let raw = 1.4, zx = 125, zy = 185; // the factor, and the center
  /** The center as it is shown: it catches on the corner A. */
  const Z = () => (Math.hypot(zx - A[0], zy - A[1]) < 7 ? A : [zx, zy]);
  const far = () => Math.hypot(C[0] - Z()[0], C[1] - Z()[1]);
  /** The factor. It is never so near 0 that the image's point lies on the center's. */
  const k = () => { const least = Math.min(1, Math.max(0.5, HOLD / far())), v = Math.abs(raw) < least ? (raw < 0 ? -least : least) : raw; return round([-1, 1, 2].find((t) => Math.abs(v - t) < 0.06) ?? v); };
  const image = ([x, y]) => { const [a, b] = Z(), f = k(); return [a + f * (x - a), b + f * (y - b)]; };

  const svg = stage.svg(360, 300, 'A triangle, a center Z, rays from Z through the corners, and the image of the triangle on these rays');
  const rays = SHAPE.map(() => svg.add('line', { class: 'f dashed' }));
  const body = svg.add('path', { class: 'a area bold' }), copy = svg.add('path', { class: 'c area bold' });
  const names = ['A', 'B', 'C'].map((t) => svg.add('text', { class: 'a strong middle' }, t)), marks = ['A′', 'B′', 'C′'].map((t) => svg.add('text', { class: 'c strong middle' }, t));
  const grips = ['e', 'c'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g.root; });
  const center = svg.add('text', { class: 'e strong middle' }, 'Z');
  const path = (list) => `M${list.map((q) => q.map((v) => round(v, 1)).join(' ')).join('L')}Z`, AWAY = [[-12, -11], [14, 14], [0, -25]];
  stage.drawn(() => {
    const [x, y] = Z(), to = SHAPE.map(image), f = k();
    SHAPE.forEach((q, i) => {
      const [u, v] = [q[0] - x, q[1] - y], l = Math.hypot(u, v), [from, end] = [Math.min(0, f) * l - (f < 0 ? 14 : 0), Math.max(1, f) * l + 14];
      svg.set(rays[i], l < 1 ? { x1: x, y1: y, x2: x, y2: y } : { x1: x + u / l * from, y1: y + v / l * from, x2: x + u / l * end, y2: y + v / l * end });
      svg.set(names[i], { x: q[0] + AWAY[i][0], y: q[1] + AWAY[i][1] + 5 });
      const s = f < 0 ? -1 : 1, [mx, my] = [to[i][0] + AWAY[i][0] * s, to[i][1] + AWAY[i][1] * s + 5];
      // Where there is no room over or under its point, the name stands beside it.
      svg.set(marks[i], i === 2 && (my < 14 || my > 294) ? { x: to[i][0] - 26 * s, y: to[i][1] + 5 } : { x: limit(mx, 10, 350), y: limit(my, 14, 294) });
      // Near k = 1 the two triangles lie on each other, and one set of names is enough.
      svg.show(marks[i], Math.hypot(to[i][0] - q[0], to[i][1] - q[1]) > 32 && Math.hypot(mx - x + 22, my - y + (f < 0 ? 8 : -5)) > 20);
    });
    svg.set(body, { d: path(SHAPE) });
    svg.set(copy, { d: path(to) });
    svg.set(grips[0], { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(grips[1], { transform: `translate(${to[2].map((v) => round(v, 1)).join(' ')})` });
    svg.show(names[0], Math.hypot(x - A[0], y - A[1]) > 30);
    svg.set(center, { x: x - 22, y: y + (f < 0 ? -8 : 5) });
  });
  stage.numbers(() => { const f = k(); return `k = ${say(f)} | [a:AB = 4 cm] | [c:A′B′ ${is(4 * Math.abs(f), 1)} cm] | [a:ZC ${is(far() / CM, 1)} cm] | [c:ZC′ ${is(far() / CM * Math.abs(f), 1)} cm]`; });
  const setK = (v) => { raw = limit(v, -1, 2.1); };
  const setZ = (x, y) => {
    [x, y] = [limit(x, 120, 205), limit(y, 125, 196)];
    const d = Math.hypot(x - C[0], y - C[1]);
    if (d < CLOSE) { // never under the corner C, which the other point needs
      const [u, v] = d > 1 ? [(x - C[0]) / d, Math.max(0, (y - C[1]) / d)] : [-1, 0], l = Math.hypot(u, v) || 1;
      [x, y] = [limit(C[0] + u / l * CLOSE, 120, 205), C[1] + v / l * CLOSE];
    }
    [zx, zy] = [x, y];
  };
  stage.handle({
    at: Z, to: setZ,
    axes: [{ label: 'The center Z, sideways', min: 120, max: 205, step: 2, get: () => zx, set: (v) => setZ(v, zy) }, { label: 'The center Z, up and down', min: 125, max: 196, step: 2, get: () => zy, set: (v) => setZ(zx, v) }],
  });
  stage.handle({
    at: () => image(C), to: (x, y) => { const [a, b] = Z(), [u, v] = [C[0] - a, C[1] - b]; setK(((x - a) * u + (y - b) * v) / (u * u + v * v)); },
    axes: [{ label: 'The factor k', min: -1, max: 2.1, step: 0.1, get: () => raw, set: setK, say: () => say(k()) }],
  });
  const set = (f, x, y) => () => { raw = f; setZ(x, y); stage.update(); };
  return {
    checks: { twice: () => k() === 2, turned: () => k() === -1, corner: () => k() === 2 && Z() === A },
    solve: { twice: set(2, 125, 185), turned: set(-1, 125, 185), corner: set(2, 165, 155) },
  };
});
