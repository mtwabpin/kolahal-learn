// Pythagoras by moving pieces: four equal right triangles in a square leave one tilted square free, or two upright ones.
visual('math-pythagoras-pieces', (stage) => {
  const SIDE = 14, L = 252, X = 54, Y = 34, U = L / SIDE, CATCH = 16;
  let a = 5; // the shorter side of the triangles; the other one is the rest of the 14
  const b = () => SIDE - a;
  /** The corners of the four triangles, with the right angle first. The first one never moves. */
  const triangles = () => { const [s, c] = [SIDE, b()]; return [[[0, 0], [a, 0], [0, c]], [[s, s], [c, s], [s, a]], [[s, 0], [a, 0], [s, a]], [[0, s], [0, c], [c, s]]]; };
  /** How far each has to go to leave two squares free. */
  const goals = () => [[0, 0], [-b(), -a], [0, b()], [a, 0]];
  // For each: 0 at home, 1 at its goal, or how far it was pulled.
  const where = [0, 0, 0, 0];
  const shift = (i) => (where[i] === 0 ? [0, 0] : where[i] === 1 ? goals()[i] : where[i]);
  const heart = (i) => [0, 1].map((k) => triangles()[i].reduce((s, p) => s + p[k], 0) / 3 + shift(i)[k]);
  function put(i, dx, dy) {
    const near = ([x, y]) => Math.hypot(dx - x, dy - y) * U < CATCH;
    where[i] = near([0, 0]) ? 0 : near(goals()[i]) ? 1 : [dx, dy];
  }
  /** Pulls a triangle by its middle, and keeps it inside the square. */
  function pull(i, x, y) {
    const t = triangles()[i], m = [0, 1].map((k) => t.reduce((s, p) => s + p[k], 0) / 3), low = [0, 1].map((k) => Math.min(...t.map((p) => p[k]))), high = [0, 1].map((k) => Math.max(...t.map((p) => p[k])));
    put(i, limit(x - m[0], -low[0], SIDE - high[0]), limit(y - m[1], -low[1], SIDE - high[1]));
  }
  const moving = [1, 2, 3], home = () => where.every((w) => w === 0), apart = () => moving.every((i) => where[i] === 1);

  const px = ([x, y]) => [X + x * U, Y + y * U];
  const svg = stage.svg(360, 300, 'A large square with four equal right triangles in it, which can be moved');
  svg.add('rect', { x: X, y: Y, width: L, height: L, class: 'bold', style: 'stroke:var(--text)' });
  const free = ['e', 'a', 'b'].map((c) => svg.add('path', { class: `${c} area plain` }));
  const shapes = triangles().map(() => svg.add('path', { style: 'fill:var(--line);stroke:var(--text)' }));
  const freeText = ['e', 'a', 'b'].map((c) => svg.add('text', { class: `${c} strong middle` }));
  const names = [svg.add('text', { y: Y - 12, class: 'a strong middle' }), svg.add('text', { x: X - 14, class: 'b strong middle' }, 'b')];
  const sides = [svg.add('line', { class: 'a heavy' }), svg.add('line', { class: 'b heavy' }), svg.add('line', { class: 'e heavy' })];
  const third = svg.add('text', { class: 'e strong middle' }, 'c');
  const grips = [...moving.map(() => 'd'), 'a'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const path = (list) => `M${list.map((p) => px(p).map((v) => round(v, 1)).join(' ')).join('L')}Z`;
  const square = () => a * a + b() * b();
  stage.drawn(() => {
    const [s, c] = [SIDE, b()];
    svg.set(free[0], { d: path([[a, 0], [s, a], [c, s], [0, c]]) });
    svg.set(free[1], { d: path([[0, c], [a, c], [a, s], [0, s]]) });
    svg.set(free[2], { d: path([[a, 0], [s, 0], [s, c], [a, c]]) });
    free.forEach((e, i) => svg.show(e, i ? apart() : home()));
    freeText.forEach((e, i) => svg.show(e, i ? apart() : home()));
    [[s / 2, s / 2], [a / 2, c + a / 2], [a + c / 2, c / 2]].forEach((p, i) => { const [x, y] = px(p); svg.set(freeText[i], { x, y: y + 5 }, [`c² = ${say(square())}`, `a² = ${say(a * a)}`, `b² = ${say(c * c)}`][i]); });
    triangles().forEach((t, i) => svg.set(shapes[i], { d: path(t.map((p) => [p[0] + shift(i)[0], p[1] + shift(i)[1]])) }));
    // The three sides, named at the triangle that stays.
    [[[0, 0], [a, 0]], [[0, 0], [0, c]], [[a, 0], [0, c]]].forEach(([p, q], i) => { const [[x1, y1], [x2, y2]] = [px(p), px(q)]; svg.set(sides[i], { x1, y1, x2, y2 }); });
    svg.set(names[0], { x: px([a / 2, 0])[0] }, 'a');
    svg.set(names[1], { y: px([0, c / 2])[1] + 5 });
    const m = px([a / 2, c / 2]), l = Math.hypot(a, c);
    svg.set(third, { x: m[0] - c / l * 14, y: m[1] - a / l * 14 + 5 });
    moving.forEach((i, k) => svg.set(grips[k].root, { transform: `translate(${px(heart(i)).map((v) => round(v, 1)).join(' ')})` }));
    svg.set(grips[3].root, { transform: `translate(${px([a, 0]).join(' ')})` });
  });
  stage.numbers(() => `[a:a = ${say(a)}] | [b:b = ${say(b())}] | ${apart() ? `[a:${say(a * a)}] + [b:${say(b() * b())}] = **${say(square())}**` : `[e:c ${is(Math.sqrt(square()))}]`}`);
  // A piece on its way stays inside the square when its shape changes.
  const setA = (v) => { a = limit(Math.round(v * 2) / 2, 4, 10); for (const i of moving) if (Array.isArray(where[i])) pull(i, ...heart(i)); };
  moving.forEach((i) => stage.handle({
    at: () => px(heart(i)), to: (x, y) => pull(i, (x - X) / U, (y - Y) / U),
    axes: ['sideways', 'up and down'].map((way, k) => ({
      label: `Triangle ${i}, ${way}`, min: 0, max: SIDE, step: 0.5, get: () => heart(i)[k],
      set: (v) => { const p = heart(i); p[k] = v; pull(i, ...p); }, say: () => (where[i] === 0 ? 'at its first place' : where[i] === 1 ? 'at its new place' : 'on its way'),
    })),
  }));
  stage.handle({
    at: () => px([a, 0]), to: (x) => setA((x - X) / U), way: 'sideways',
    axes: [{ label: 'Side a of the triangles', min: 4, max: 10, step: 0.5, get: () => a, set: setA }],
  });
  const set = (w, side) => () => { for (const i of moving) where[i] = w; if (side) a = side; stage.update(); };
  return {
    checks: { apart, six: () => apart() && a === 6, back: () => home() && a === 6 },
    solve: { apart: set(1), six: set(1, 6), back: set(0, 6) },
  };
});
