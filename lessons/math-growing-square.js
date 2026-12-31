// The power rule seen: what a square and a cube get when their side grows a little. The new parts have a color each.
visual('math-growing-square', (stage) => {
  const W = 360, H = 316, LEAST = 0.05, MOST = 0.8;
  let cube = false, x = 3, more = 0.6; // the side, and how much it grows
  /** What comes in addition: the strips or plates, and all of it. */
  const flat = () => (cube ? 3 * x * x * more : 2 * x * more), all = () => (cube ? (x + more) ** 3 - x ** 3 : (x + more) ** 2 - x * x);

  const svg = stage.svg(W, H, 'A square, or a cube, whose side grows by a small piece');
  // The square.
  const S = 68, LEFT = 50, LOW = 284, plane = svg.group();
  const part = (color) => plane.add('rect', { class: `${color} area` });
  const [body, right, over, corner] = ['a', 'b', 'b', 'c'].map(part);
  const on = { style: 'stroke:none' }; // for a text on a filled part
  const names = {
    x: plane.add('text', { class: 'a strong middle' }), up: plane.add('text', { class: 'a strong end' }, 'x'), dx: plane.add('text', { class: 'strong middle' }, 'Δx'),
    body: plane.add('text', { class: 'a strong middle', ...on }), right: plane.add('text', { class: 'b strong middle', ...on }, 'x · Δx'), over: plane.add('text', { class: 'b strong middle', ...on }, 'x · Δx'),
  };
  // The cube, seen from above one corner, its parts a little apart.
  const U = 35, APART = 0.22, space = svg.group(), CX = 180, CY = 160;
  const flatten = ([a, b, c]) => [(a - b) * U * 0.866, (a + b) * U * 0.5 - c * U];
  const spot = (p) => { const [u, v] = flatten(p); return [CX + u, CY + v]; };
  const boxes = [];
  for (const place of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]) {
    const color = 'abcc'[place[0] + place[1] + place[2]];
    boxes.push([place, [0.5, 0.32, 0.18].map((o) => [space.add('polygon', { style: 'fill:var(--card)' }), space.add('polygon', { class: `${color} area`, style: `fill-opacity:${o}` })])]);
  }
  const cubeName = space.add('text', { x: 14, y: 26, class: 'b strong' }, '3 plates: x · x · Δx');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const hold = () => (cube ? spot([x + more + APART, 0, x + more + APART]) : [LEFT + (x + more) * S, LOW - (x + more) * S]);
  function drawSquare() {
    const s = x * S, d = more * S;
    svg.set(body, { x: LEFT, y: LOW - s, width: s, height: s });
    svg.set(right, { x: LEFT + s, y: LOW - s, width: d, height: s });
    svg.set(over, { x: LEFT, y: LOW - s - d, width: s, height: d });
    svg.set(corner, { x: LEFT + s, y: LOW - s - d, width: d, height: d });
    svg.set(names.x, { x: LEFT + s / 2, y: LOW + 20 }, `x = ${say(x)}`);
    svg.set(names.up, { x: LEFT - 9, y: LOW - s / 2 + 5 });
    svg.set(names.dx, { x: LEFT + s + Math.max(d / 2, 8), y: LOW + 20 });
    svg.set(names.body, { x: LEFT + s / 2, y: LOW - s / 2 + 5 }, 'x · x');
    const room = d >= 24 && s > 60;
    svg.show(names.right, room);
    svg.show(names.over, room);
    svg.set(names.over, { x: LEFT + s / 2, y: LOW - s - d / 2 + 5 });
    svg.set(names.right, { transform: `translate(${LEFT + s + d / 2 + 5} ${LOW - s / 2}) rotate(-90)` });
  }
  function drawCube() {
    for (const [place, faces] of boxes) {
      const from = place.map((k) => (k ? x + APART : 0)), to = place.map((k, i) => from[i] + (k ? more : x));
      const [[a, b, c], [A, B, C]] = [from, to];
      const sides = [[[a, b, C], [A, b, C], [A, B, C], [a, B, C]], [[A, b, c], [A, B, c], [A, B, C], [A, b, C]], [[a, B, c], [A, B, c], [A, B, C], [a, B, C]]];
      faces.forEach((pair, i) => { for (const e of pair) svg.set(e, { points: sides[i].map((p) => spot(p).map((v) => v.toFixed(1)).join()).join(' ') }); });
    }
  }
  function draw() {
    svg.show(plane, !cube);
    svg.show(space, cube);
    if (cube) drawCube(); else drawSquare();
    const [hx, hy] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
  }
  stage.drawn(draw);
  const near = (n) => (exact(n, 3) ? '' : '≈ ') + say(n, 3);
  stage.numbers(() => `$\\Delta x = ${say(more)}$ | [b:${cube ? 'plates' : 'strips'}] ${near(flat())} + [c:rest] ${near(all() - flat())} | growth for each 1 of $\\Delta x$: **${near(all() / more)}**`);
  const set = (v) => { more = limit(snap(v, 0.05), LEAST, MOST); };
  stage.handle({
    at: hold,
    to: (px, py) => {
      if (cube) set((px - CX) / U / 0.866 - x - APART);
      else set(((px - LEFT) + (LOW - py)) / 2 / S - x);
    },
    axes: [{ label: 'How much the side grows', min: LEAST, max: MOST, step: 0.05, get: () => more, set }],
  });
  stage.choice({ label: 'Shape', options: ['Square', 'Cube'], get: () => Number(cube), set: (i) => { cube = i === 1; } });
  stage.stepper({ label: 'Side x', color: 'a', min: 1, max: 3, get: () => x, set: (v) => { x = v; } });
  const put = (c, side, grown) => () => { [cube, x, more] = [c, side, grown]; stage.update(); };
  return {
    checks: { corner: () => !cube && x === 3 && more <= 0.1, plates: () => cube && more >= 0.4, thin: () => cube && x === 2 && more <= 0.1 },
    solve: { corner: put(false, 3, 0.1), plates: put(true, 3, 0.6), thin: put(true, 2, 0.05) },
  };
});
