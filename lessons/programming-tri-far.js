// Two equal boxes, one of them to pull. Below from the side, with the eye and the screen, above the picture: every corner divided by its depth.
visual('programming-tri-far', (stage) => {
  const W = 360, M = 32, EYE = [22, 196], DOWN = 2.8, TALL = 2, DEEP = 2, WIDE = 2.6, SCREEN = 1, K = 72, SKY = [180, 20], REST = 3;
  let z = 3;
  const svg = stage.svg(W, 316, 'Above, the picture: two equal boxes. Below, the same from the side: an eye, a screen and the box that can be pulled');
  /** The one rule: a place x beside the eye, y above it and z in front of it, on a screen 1 m away. */
  const project = (x, y, depth) => [x * SCREEN / depth, y * SCREEN / depth];
  const on = (x, y, depth) => { const [a, b] = project(x, y, depth); return [SKY[0] + a * K, SKY[1] - b * K].map((v) => round(v, 1)); };
  const side = (depth, y) => [EYE[0] + depth * M, EYE[1] - y * M];

  const cut = svg.add('clipPath', { id: 'tri-far-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: 168, rx: 12 }));
  const picture = svg.group({ 'clip-path': 'url(#tri-far-cut)' });
  picture.add('rect', { x: 0, y: SKY[1], width: W, height: 148, class: 'f area plain', style: 'fill-opacity:.12' });
  picture.add('line', { x1: 0, x2: W, y1: SKY[1], y2: SKY[1], class: 'axis' });
  /** A box as it is seen: its top, the side toward the middle, and its front. */
  const box = (from, to, near) => {
    const top = picture.group(), faces = [0, 1, 2].map(() => [top.add('path', { class: 'plain', style: 'fill:var(--card)' }), top.add('path', { class: 'f area' })]);
    const back = top.add('path', { class: 'a bold' }), front = top.add('path', { class: 'b bold' });
    return (depth) => {
      const far = depth + DEEP, hi = TALL - DOWN, lo = -DOWN, P = (...all) => `M${all.join('L')}Z`;
      const d = [P(on(from, hi, depth), on(to, hi, depth), on(to, hi, far), on(from, hi, far)), P(on(near, hi, depth), on(near, lo, depth), on(near, lo, far), on(near, hi, far)), P(on(from, hi, depth), on(to, hi, depth), on(to, lo, depth), on(from, lo, depth))];
      faces.forEach((pair, i) => { for (const e of pair) svg.set(e, { d: d[i] }); });
      const other = near === from ? to : from;
      svg.set(back, { d: `M${on(near, lo, far)}L${on(near, hi, far)}L${on(other, hi, far)}` });
      svg.set(front, { d: d[2] });
    };
  };
  const left = box(-0.3 - WIDE, -0.3, -0.3), right = box(0.3, 0.3 + WIDE, 0.3);
  left(REST);

  const ground = EYE[1] + DOWN * M;
  svg.add('line', { x1: 8, x2: W - 6, y1: ground, y2: ground, class: 'axis' });
  for (let m = 2; m <= 10; m += 2) { svg.add('line', { x1: side(m, 0)[0], x2: side(m, 0)[0], y1: ground, y2: ground + 5, class: 'axis' }); svg.add('text', { x: side(m, 0)[0], y: ground + 19, class: 'middle' }, m === 10 ? '10 m' : m); }
  svg.add('rect', { x: side(REST, 0)[0], y: ground - TALL * M, width: DEEP * M, height: TALL * M, class: 'f dashed' });
  const rays = ['a', 'a', 'b', 'b'].map((k) => svg.add('line', { class: k, style: 'stroke-opacity:.7' }));
  const body = svg.add('rect', { y: ground - TALL * M, width: DEEP * M, height: TALL * M, class: 'f area' });
  const edges = ['a', 'b'].map((k) => svg.add('line', { y1: ground - TALL * M, y2: ground, class: `${k} heavy` }));
  svg.add('line', { x1: side(SCREEN, 0)[0], x2: side(SCREEN, 0)[0], y1: EYE[1] - 8, y2: ground, class: 'bold' });
  const marks = ['a', 'b'].map((k, i) => svg.add('line', { x1: side(SCREEN, 0)[0] + (i ? 4 : -4), x2: side(SCREEN, 0)[0] + (i ? 4 : -4), class: `${k} heavy` }));
  svg.add('text', { x: side(SCREEN, 0)[0] + 8, y: EYE[1] - 7 }, 'screen');
  svg.add('path', { d: `M${EYE[0] - 14} ${EYE[1]}q12 -13 22 0q-10 13 -22 0Z`, style: 'stroke:var(--text)' });
  svg.add('circle', { cx: EYE[0] - 2, cy: EYE[1], r: 3.5, class: 'plain', style: 'fill:var(--text)' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const held = () => [side(z + DEEP / 2, 0)[0], ground - TALL * M / 2];

  function draw() {
    right(z);
    const depths = [z + DEEP, z];
    svg.set(body, { x: side(z, 0)[0] });
    depths.forEach((d, i) => {
      svg.set(edges[i], { x1: side(d, 0)[0], x2: side(d, 0)[0] });
      [TALL - DOWN, -DOWN].forEach((y, k) => { const [x2, y2] = side(d, y); svg.set(rays[i * 2 + k], { x1: EYE[0], y1: EYE[1], x2, y2 }); });
      svg.set(marks[i], { y1: side(SCREEN, project(0, TALL - DOWN, d)[1])[1], y2: side(SCREEN, project(0, -DOWN, d)[1])[1] });
    });
    const [x, y] = held();
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const put = (v) => { z = limit(snap(v, 0.5), 1.5, 8); };
  stage.handle({ at: held, way: 'sideways', to: (x) => put((x - EYE[0]) / M - DEEP / 2), axes: [{ label: 'How far away the box is', min: 1.5, max: 8, step: 0.5, get: () => z, set: put, say: (v) => `${say(v)} meters` }] });
  stage.numbers(() => `[b:Front: 2 ÷ ${say(z)} ${is(2 / z, 2)}] | [a:Back: 2 ÷ ${say(z + DEEP)} ${is(2 / (z + DEEP), 2)}]`);
  const go = (v) => () => { z = v; stage.update(); };
  return {
    checks: { half: () => !stage.held && z === 6, near: () => !stage.held && z < 2, far: () => !stage.held && z === 8 },
    solve: { half: go(6), near: go(1.5), far: go(8) },
  };
});
