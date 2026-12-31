// One triangle in two sizes: with its long side 1 it stands on the unit circle, and pulled out to the wall at the distance 1
// its upright side is the tangent. All three sides grow by the same factor.
visual('math-ident-triangle-at-wall', (stage) => {
  const W = 360, H = 312, X = 34, Y = 276, R = 152, LOW = 0.6;
  let alpha = 37, long = 1, stuck = false; // stuck: the upright side lies on the wall, and stays there when the angle changes
  const rad = () => alpha * Math.PI / 180, cos = () => Math.cos(rad()), sin = () => Math.sin(rad()), most = () => 1 / cos();
  const setLong = (v) => {
    stuck = v > most() - 0.05;
    long = stuck ? most() : Math.abs(v - 1) < 0.03 ? 1 : Math.max(LOW, v); // it catches at the circle and at the wall
  };
  const setAlpha = (v) => { alpha = v; long = stuck ? most() : Math.min(long, most()); };

  const svg = stage.svg(W, H, 'A right triangle in a quarter of the unit circle, and an upright wall that touches the circle');
  svg.add('path', { d: `M${X} ${Y - R}A${R} ${R} 0 0 1 ${X + R} ${Y}`, class: 'f bold' });
  svg.add('line', { x1: X - 14, x2: X + R + 26, y1: Y, y2: Y, class: 'axis' });
  svg.add('line', { x1: X, x2: X, y1: Y + 8, y2: Y - R - 14, class: 'axis' });
  svg.add('rect', { x: X + R, y: 6, width: 9, height: Y - 6, class: 'f area plain' });
  svg.add('line', { x1: X + R, x2: X + R, y1: 6, y2: Y, class: 'f bold' });
  svg.add('text', { x: 218, y: 22 }, 'wall');
  svg.add('text', { x: X + 8, y: Y - R - 8 }, 'radius 1');
  const ray = svg.add('line', { x1: X, y1: Y, class: 'f dashed' }), face = svg.add('path', { class: 'e area plain' });
  const arc = svg.add('path', { class: 'e bold' }), angle = svg.add('text', { class: 'e strong middle' }, 'α');
  const base = svg.add('line', { x1: X, y1: Y, y2: Y, class: 'a heavy' }), up = svg.add('line', { y1: Y, class: 'c heavy' }), slope = svg.add('line', { x1: X, y1: Y, class: 'b heavy' });
  const square = svg.add('path', { class: 'f' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The three sides, one under the other on the free side of the wall.
  const rows = [['b', 'long side'], ['c', 'upright side'], ['a', 'side on the ground']].map(([c, name], i) => {
    const y = 74 + i * 66;
    svg.add('text', { x: 218, y }, name);
    return svg.add('text', { x: 218, y: y + 22, class: `${c} strong` });
  });

  function draw() {
    const x = X + R * long * cos(), y = Y - R * long * sin(), a = rad();
    svg.set(ray, { x2: X + R, y2: Y - R * Math.tan(a) });
    svg.set(face, { d: `M${X} ${Y}L${x} ${Y}L${x} ${y}Z` });
    svg.set(arc, { d: `M${X + 34} ${Y}A34 34 0 0 0 ${X + 34 * cos()} ${Y - 34 * sin()}` });
    svg.set(angle, { x: X + 48 * Math.cos(a / 2), y: Y - 48 * Math.sin(a / 2) + 5 });
    svg.set(base, { x2: x });
    svg.set(up, { x1: x, x2: x, y2: y });
    svg.set(slope, { x2: x, y2: y });
    svg.set(square, { d: `M${x - 11} ${Y}v-11h11` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    const names = stuck ? ['1 ÷ cos α ', 'tan α ', ''] : long === 1 ? ['', 'sin α ', 'cos α '] : ['', '', ''];
    [long, long * sin(), long * cos()].forEach((v, i) => svg.set(rows[i], {}, `${names[i]}${names[i] ? is(v) : exact(v) ? say(v) : `≈ ${say(v)}`}`));
  }
  stage.drawn(draw);
  const part = (v) => say(v);
  stage.numbers(() => {
    const list = [(long * cos()) ** 2, (long * sin()) ** 2, long ** 2];
    return `Squares: [a:${part(list[0])}] + [c:${part(list[1])}] ${list.every((v) => exact(v)) ? '=' : '≈'} [b:${part(list[2])}]`;
  });
  stage.handle({
    at: () => [X + R * long * cos(), Y - R * long * sin()],
    to: (x, y) => setLong(((x - X) * cos() + (Y - y) * sin()) / R),
    axes: [{ label: 'Length of the long side', min: LOW, max: 2, step: 0.01, get: () => long, set: setLong }],
  });
  stage.slider({ label: 'Angle', letter: 'α', color: 'e', min: 20, max: 60, get: () => alpha, set: setAlpha, say: (v) => `${v}°` });
  const set = (a) => () => { setAlpha(a); setLong(9); stage.update(); };
  return {
    checks: { wall: () => stuck, equal: () => stuck && alpha === 45, two: () => stuck && alpha === 60 },
    solve: { wall: set(37), equal: set(45), two: set(60) },
  };
});
