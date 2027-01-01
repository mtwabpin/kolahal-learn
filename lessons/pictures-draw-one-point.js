// A street seen through a fixed window of 9 m. Pull the vanishing point, which is where the eye is in front of the window, and every line that leads away follows.
visual('pictures-draw-one-point', (stage) => {
  const W = 360, H = 300, S = 40, BASE = 288, NEAR = 7, WALL = 3.1, CURB = 2, END = 400; // on the window, 7 m away, one meter is 40 units
  const eye = { x: -1.1, y: 1.9 };
  const on = (x, y, far) => [180 + (eye.x + (x - eye.x) * NEAR / far) * S, BASE - (eye.y + (y - eye.y) * NEAR / far) * S].map((v) => round(v, 1));
  const shape = (...all) => `M${all.map((p) => on(...p)).join('L')}Z`, line = (p, q) => `M${on(...p)}L${on(...q)}`;
  const mix = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card));stroke:var(--text);stroke-width:1`;
  // Houses on both sides: where they begin and end, how high the walls are, and their color.
  const HOUSES = [[7, 13, 3.4, 'info'], [13, 20, 4.6, 'warn'], [20, 27, 3.6, 'bad'], [27, 38, 4.4, 'info']], OTHER = [[7, 12, 4.4, 'bad'], [12, 19, 3.3, 'good'], [19, 28, 4.5, 'info'], [28, 38, 3.5, 'warn']];
  const DEEP = 4, RISE = 1.1;

  const svg = stage.svg(W, H, 'A street with houses on both sides. All lines that lead away run to one point, which can be pulled');
  const cut = svg.add('clipPath', { id: 'draw-one-cut' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 12 }));
  const view = svg.group({ 'clip-path': 'url(#draw-one-cut)' });
  view.add('rect', { x: 0, y: 0, width: W, height: H, class: 'plain', style: 'fill:color-mix(in srgb, var(--info) 10%, var(--card))' });
  const land = view.add('rect', { x: 0, width: W, height: H, class: 'plain', style: 'fill:color-mix(in srgb, var(--good) 18%, var(--card))' });
  const walk = view.add('path', { class: 'plain', style: 'fill:color-mix(in srgb, var(--muted) 22%, var(--card))' }), road = view.add('path', { class: 'plain', style: 'fill:color-mix(in srgb, var(--muted) 45%, var(--card))' });
  const dashes = view.add('path', { class: 'plain', style: 'fill:var(--card)' });
  const house = ([from, to, high, color], side) => {
    const far = view.add('path', { style: mix(color, 50) }), near = view.add('path', { style: mix(color, 50) }), wall = view.add('path', { style: mix(color, 32) }), front = view.add('path', { style: mix(color, 16) });
    const holes = view.add('path', { style: 'fill:color-mix(in srgb, var(--text) 45%, var(--card));stroke:none' });
    const a = side * WALL, b = side * (WALL + DEEP), m = side * (WALL + DEEP / 2), count = Math.round((to - from) / 2.2), wide = (to - from) / count;
    return () => {
      svg.set(far, { d: shape([m, high + RISE, from], [b, high, from], [b, high, to], [m, high + RISE, to]) });
      svg.set(near, { d: shape([a, high, from], [m, high + RISE, from], [m, high + RISE, to], [a, high, to]) });
      // A roof is seen only from above its plane.
      const slope = RISE / (DEEP / 2);
      svg.show(near, eye.y > high + slope * side * (eye.x - a));
      svg.show(far, eye.y > high + RISE + slope * side * (m - eye.x));
      svg.set(wall, { d: shape([a, 0, from], [a, high, from], [a, high, to], [a, 0, to]) });
      svg.set(front, { d: shape([a, 0, from], [a, high, from], [m, high + RISE, from], [b, high, from], [b, 0, from]) });
      let d = '';
      for (let i = 0; i < count; i++) {
        const s = from + wide * (i + 0.28), e = s + wide * 0.44, door = i === 1;
        d += shape([a, door ? 0.05 : 1, s], [a, 2, s], [a, 2, e], [a, door ? 0.05 : 1, e]);
        if (high > 3.35) d += shape([a, 2.55, s], [a, Math.min(high - 0.3, 3.5), s], [a, Math.min(high - 0.3, 3.5), e], [a, 2.55, e]);
      }
      svg.set(holes, { d });
    };
  };
  const homes = [0, 1, 2, 3].reverse().flatMap((i) => [house(HOUSES[i], -1), house(OTHER[i], 1)]);
  const guides = svg.add('path', { class: 'e', style: 'stroke-dasharray:5 5;stroke-width:2' });
  const halo = svg.add('circle', { r: 15, class: 'e halo', style: 'stroke-width:2.5;stroke-opacity:.9' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => [180 + eye.x * S, BASE - eye.y * S];

  function draw() {
    const [x, y] = at();
    svg.set(land, { y });
    svg.set(walk, { d: shape([-WALL, 0, 5], [WALL, 0, 5], [WALL, 0, END], [-WALL, 0, END]) });
    svg.set(road, { d: shape([-CURB, 0, 5], [CURB, 0, 5], [CURB, 0, END], [-CURB, 0, END]) });
    let d = '';
    for (let far = 7; far < 60; far += 4) d += shape([-0.08, 0, far], [0.08, 0, far], [0.08, 0, far + 2], [-0.08, 0, far + 2]);
    svg.set(dashes, { d });
    for (const h of homes) h();
    const ends = [[-WALL, 0], [WALL, 0], [-CURB, 0], [CURB, 0], [-WALL, HOUSES[0][2]], [WALL, OTHER[0][2]]];
    svg.set(guides, { d: ends.map(([a, b]) => `M${on(a, b, NEAR)}L${round(x, 1)} ${round(y, 1)}`).join('') });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const put = (x, y) => { eye.x = limit(snap(x, 0.1), -2.6, 2.6); eye.y = limit(snap(y, 0.1), 0.3, 6.6); };
  stage.handle({
    at, to: (x, y) => put((x - 180) / S, (BASE - y) / S), axes: [
      { label: 'The point, left and right', min: -2.6, max: 2.6, step: 0.1, get: () => eye.x, set: (v) => put(v, eye.y), say: (v) => (v ? `${say(Math.abs(v))} meters to the ${v < 0 ? 'left' : 'right'}` : 'in the middle') },
      { label: 'The point, up and down', min: 0.3, max: 6.6, step: 0.1, get: () => eye.y, set: (v) => put(eye.x, v), say: (v) => `${say(v)} meters high` }],
  });
  stage.numbers(() => `[e:The point, and your eyes: ${say(eye.y)} m above the road]`);
  const go = (x, y) => () => { put(x, y); stage.update(); };
  return {
    checks: { right: () => !stage.held && eye.x >= 1.9, roofs: () => !stage.held && eye.y >= 6, cat: () => !stage.held && eye.y <= 0.5 },
    solve: { right: go(2.2, 1.9), roofs: go(0.4, 6.5), cat: go(-0.4, 0.3) },
  };
});
