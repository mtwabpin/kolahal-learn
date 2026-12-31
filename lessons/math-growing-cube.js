// Similar shapes: a cube that is pulled larger from one corner. Its edges, its faces and its volume grow differently.
visual('math-growing-cube', (stage) => {
  const X = 180, Y = 166, S = 52, C = Math.cos(Math.PI / 6), MOST = 3;
  let k = 1;
  const setK = (v) => { k = limit(Math.round(v * 4) / 4, 0.5, MOST); };
  // The corner that stays is the one at the back, at the bottom. Seen from a corner: x to the right, y to the left, z up.
  const px = ([x, y, z]) => [X + (x - y) * C * S, Y + ((x + y) / 2 - z) * S];
  const n = (p) => px(p).map((v) => round(v, 1)).join(' ');
  const face = (...list) => `M${list.map(n).join('L')}Z`;
  /** The three faces that are seen of a cube with the edge e: top, left and right. */
  const faces = (e) => [face([0, 0, e], [e, 0, e], [e, e, e], [0, e, e]), face([0, e, 0], [e, e, 0], [e, e, e], [0, e, e]), face([e, 0, 0], [e, e, 0], [e, e, e], [e, 0, e])];
  /** Lines on the faces, one for each unit. */
  function lines(e) {
    let d = '';
    for (let i = 1; i < e; i++) d += `M${n([i, 0, e])}L${n([i, e, e])}L${n([i, e, 0])}M${n([0, i, e])}L${n([e, i, e])}L${n([e, i, 0])}M${n([0, e, i])}L${n([e, e, i])}L${n([e, 0, i])}`;
    return d;
  }
  const svg = stage.svg(360, 330, 'A cube made of small cubes, with a point that makes it larger');
  const rays = svg.add('path', { class: 'f dashed' });
  const sides = ['b', 'a', 'a'].map((c, i) => svg.add('path', { class: `${c} area`, style: i === 2 ? 'fill-opacity:.5' : i ? 'fill-opacity:.2' : '' }));
  const grid = svg.add('path', { class: 'f' });
  const one = [0, 1, 2].map(() => svg.add('path', { class: 'c dashed' }));
  const edge = svg.add('line', { class: 'c heavy' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    // Lines from the corner that stays, through the corners of the first cube to those of this one.
    const far = Math.max(k, 1) + 0.4;
    svg.set(rays, { d: [[1, 0, 1], [0, 1, 1], [0, 0, 1], [1, 1, 0]].map((p) => `M${n(p.map((v) => v * Math.min(k, 1)))}L${n(p.map((v) => v * Math.min(far, 3.12)))}`).join('') });
    faces(k).forEach((d, i) => svg.set(sides[i], { d }));
    svg.set(grid, { d: lines(k) });
    faces(1).forEach((d, i) => svg.set(one[i], { d }));
    const [[x1, y1], [x2, y2]] = [px([k, 0, 0]), px([k, 0, k])];
    svg.set(edge, { x1, y1, x2, y2 });
    const [x, y] = px([0, 0, k]);
    svg.set(grip.root, { transform: `translate(${x} ${y})` });
  });
  stage.numbers(() => `[c:edge · ${say(k)}] | [b:face · ${say(k * k, 4)}] | [a:volume · ${say(k ** 3, 4)}]`);
  stage.handle({
    at: () => px([0, 0, k]), to: (x, y) => setK((Y - y) / S), way: 'upright',
    axes: [{ label: 'The edge of the cube', min: 0.5, max: MOST, step: 0.25, get: () => k, set: setK }],
  });
  const set = (v) => () => { k = v; stage.update(); }, done = (v) => () => k === v;
  return { checks: { double: done(2), nine: done(3), half: done(0.5) }, solve: { double: set(2), nine: set(3), half: set(0.5) } };
});
