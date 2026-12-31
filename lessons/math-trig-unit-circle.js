// A point on a circle of radius 1: its two coordinates are the cosine and the sine, and their squares fill a bar of length 1.
visual('math-trig-unit-circle', (stage) => {
  const W = 360, H = 306, X = 180, Y = 124, R = 100, LEFT = 30, WIDE = 300, BAR = 262;
  let turn = 50; // in whole degrees, 0 to 359
  const rad = () => turn * Math.PI / 180;
  // Without the dust of 6e-17 at the axes.
  const cos = () => round(Math.cos(rad()), 12), sin = () => round(Math.sin(rad()), 12);
  const to = (d) => { turn = ((Math.round(d) % 360) + 360) % 360; };

  const svg = stage.svg(W, H, 'A circle of radius 1 with a point on it, and a bar made of the squares of cosine and sine');
  const sector = svg.add('path', { class: 'e area plain' });
  svg.add('line', { x1: X - R - 14, x2: X + R + 14, y1: Y, y2: Y, class: 'axis' });
  svg.add('line', { x1: X, x2: X, y1: Y - R - 14, y2: Y + R + 14, class: 'axis' });
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'f bold' });
  // The signs in the four quarters, in the corners. The one the point is in stands out.
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([cx, cy]) => ['cos', 'sin'].map((name, i) => svg.add('text', {
    x: cx > 0 ? W - 6 : 6, y: (cy > 0 ? 18 : 214) + i * 19, class: cx > 0 ? 'end' : '',
  }, `${name} ${(i ? cy : cx) > 0 ? '+' : '−'}`)));
  const arc = svg.add('path', { class: 'e bold' }), alpha = svg.add('text', { class: 'e strong middle' }, 'α');
  const c = svg.add('line', { x1: X, y1: Y, y2: Y, class: 'a heavy' }), s = svg.add('line', { y1: Y, class: 'c heavy' });
  const one = svg.add('line', { x1: X, y1: Y, style: 'stroke:var(--text)', class: 'bold' }), oneText = svg.add('text', { class: 'strong middle' }, '1');
  const cText = svg.add('text', { class: 'a strong middle' }), sText = svg.add('text', { class: 'c strong' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const c2 = svg.add('rect', { x: LEFT, y: BAR, height: 18, class: 'a area plain' }), s2 = svg.add('rect', { y: BAR, height: 18, class: 'c area plain' });
  svg.add('rect', { x: LEFT, y: BAR, width: WIDE, height: 18, class: 'f' });
  const cut = svg.add('line', { y1: BAR, y2: BAR + 18, style: 'stroke:var(--text)', class: 'bold' });
  const c2Text = svg.add('text', { x: LEFT, y: BAR + 36, class: 'a strong' }), s2Text = svg.add('text', { x: LEFT + WIDE, y: BAR + 36, class: 'c strong end' });

  function draw() {
    const a = rad(), px = X + R * cos(), py = Y - R * sin(), up = sin() >= 0, right = cos() >= 0, half = a / 2;
    const quarter = Math.floor(turn / 90), q = (k) => `${X + R * Math.cos(k * Math.PI / 2)} ${Y - R * Math.sin(k * Math.PI / 2)}`;
    svg.set(sector, { d: `M${X} ${Y}L${q(quarter)}A${R} ${R} 0 0 0 ${q(quarter + 1)}Z` });
    corners.forEach((pair, i) => pair.forEach((t, k) => svg.set(t, { class: `${i === 0 || i === 3 ? 'end ' : ''}${i === quarter ? `strong ${k ? 'c' : 'a'}` : ''}` })));
    svg.set(arc, { d: turn ? `M${X + 24} ${Y}A24 24 0 ${turn > 180 ? 1 : 0} 0 ${X + 24 * Math.cos(a)} ${Y - 24 * Math.sin(a)}` : '' });
    svg.set(alpha, { x: X + 38 * Math.cos(half), y: Y - 38 * Math.sin(half) + 5 });
    svg.show(alpha, turn >= 15); // no room between the arms of a smaller one
    svg.set(c, { x2: px });
    svg.set(s, { x1: px, x2: px, y2: py });
    svg.set(one, { x2: px, y2: py });
    // Beside the radius, on the side away from the triangle.
    const side = up === right ? 1 : -1;
    svg.set(oneText, { x: X + 66 * Math.cos(a) - side * 13 * Math.sin(a), y: Y - 66 * Math.sin(a) - side * 13 * Math.cos(a) + 5 });
    svg.set(cText, { x: X + limit(R * cos() / 2, -60, 60) + (right ? 1 : -1) * 8, y: Y + (up ? 19 : -9) }, say(cos()));
    svg.set(sText, { x: px + (right ? 20 : -20), y: (Y + py) / 2 + 5, class: `c strong ${right ? '' : 'end'}` }, say(sin()));
    for (const e of [halo, grip]) svg.set(e, { cx: px, cy: py });
    const w = WIDE * cos() ** 2;
    svg.set(c2, { width: w });
    svg.set(s2, { x: LEFT + w, width: WIDE - w });
    svg.set(cut, { x1: LEFT + w, x2: LEFT + w });
    svg.set(c2Text, {}, `cos² α ${is(cos() ** 2)}`);
    svg.set(s2Text, {}, `sin² α ${is(sin() ** 2)}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `**α = ${turn}°** | [a:cos α ${is(cos())}] | [c:sin α ${is(sin())}]`);
  stage.handle({
    at: () => [X + R * cos(), Y - R * sin()], to: (x, y) => { const d = Math.atan2(Y - y, x - X) * 180 / Math.PI, known = Math.round(d / 15) * 15; to(Math.abs(d - known) < 2 ? known : d); }, // it catches at 30°, 45° and the like
    axes: [{ label: 'The angle alpha', min: 0, max: 359, step: 1, get: () => turn, set: to, say: (v) => `${v}°` }],
  });
  const set = (d) => () => { to(d); stage.update(); };
  return {
    checks: {
      fourth: () => cos() > 0.05 && sin() < -0.05,
      twin: () => turn === 150,
      halves: () => turn === 225,
    },
    solve: { fourth: set(310), twin: set(150), halves: set(225) },
  };
});
