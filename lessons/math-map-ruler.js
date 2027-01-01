// A piece of land on maps of three scales, and a ruler whose two ends are pulled onto places.
visual('math-map-ruler', (stage) => {
  const W = 360, H = 250, CM = 40, SCALES = [25000, 50000, 100000]; // CM: a centimeter of the map, in units of the drawing
  // Places in kilometers east and north of the middle. Bridge to mill is 1 km, bridge to tower 1.5 km, mill to harbor 4 km.
  const PLACES = { Bridge: [-0.5, 0.2], Mill: [0.3, -0.4], Tower: [-1.7, -0.7], Harbor: [3.5, 2] }, BELOW = ['Mill', 'Tower'];
  const RIVER = [[-5.5, 1.8], [-3, 0.8], [-1.6, 0.95], [-0.5, 0.2], [0.2, -0.52], [1.6, -0.5], [3, -1.5], [5.5, -1.9]];
  const ROAD = [[-5.5, -1.7], [-1.7, -0.7], [-0.5, 0.2], [0.6, 0.9], [2, 1.1], [3.5, 2], [3.9, 3.6]];
  const COAST = [[2.2, 3.6], [3, 2.6], [3.6, 1.95], [4.3, 1.5], [5.5, 1.3]];
  const WOODS = [[-0.85, -0.42, 0.22], [0.9, 0.45, 0.2], [-2.6, -2.1, 0.7], [1.5, -1.7, 0.55], [-1.5, 2, 0.5]];
  let scale = 0, ends = [[56, 218], [176, 218]];
  const perKm = () => 100000 / SCALES[scale] * CM, px = ([x, y]) => [W / 2 + x * perKm(), H / 2 - y * perKm()];
  const inside = ([x, y]) => x > 20 && x < W - 20 && y > 20 && y < H - 20;
  const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), cm = () => round(apart(...ends) / CM, 1);
  /** Which places the two ends lie on, in the order of the alphabet: "Bridge Mill". */
  const on = () => ends.map((e) => Object.keys(PLACES).find((k) => inside(px(PLACES[k])) && apart(px(PLACES[k]), e) < 1)).sort().join(' ');
  const real = () => cm() * SCALES[scale] / 100, far = (m) => (m < 1000 ? `${round(m)} m` : `${round(m / 1000, 2)} km`);

  const svg = stage.svg(W, H, 'A map with a river, a road, woods and a few places, and a ruler on it');
  const cut = svg.add('clipPath', { id: 'map-ruler' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14 }));
  const land = svg.group({ 'clip-path': 'url(#map-ruler)' }), river = land.add('path', { class: 'a', style: 'stroke-width:7;stroke-opacity:.45' });
  const sea = land.add('path', { class: 'a area plain' }), woods = WOODS.map(() => land.add('circle', { class: 'd area plain' })), road = land.add('path', { class: 'f bold' });
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14, class: 'f' });
  const marks = Object.keys(PLACES).map((k) => { const g = svg.group(); g.add('circle', { r: 5, class: 'dot' }); return g; });
  const ruler = svg.add('path', { class: 'e bold' });
  const names = Object.keys(PLACES).map((k) => svg.add('text', { class: 'strong middle' }, k));
  const grips = ends.map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 7, class: 'e bold', style: 'fill:var(--card);fill-opacity:.6' }); return g; });
  /** A smooth line through places. */
  function smooth(list) {
    const p = list.map(px), at = (i) => p[limit(i, 0, p.length - 1)];
    return p.slice(1).reduce((d, q, i) => `${d}C${[0, 1].map((k) => at(i)[k] + (at(i + 1)[k] - at(i - 1)[k]) / 6).concat([0, 1].map((k) => q[k] - (at(i + 2)[k] - at(i)[k]) / 6), q).map((v) => round(v, 1)).join(' ')}`, `M${p[0].map((v) => round(v, 1)).join(' ')}`);
  }
  stage.drawn(() => {
    svg.set(river, { d: smooth(RIVER) });
    svg.set(road, { d: smooth(ROAD) });
    svg.set(sea, { d: `${smooth(COAST)}L${px([5.5, 3.6]).join(' ')}Z` });
    WOODS.forEach(([x, y, r], i) => { const [cx, cy] = px([x, y]); svg.set(woods[i], { cx, cy, r: r * perKm() }); });
    Object.entries(PLACES).forEach(([k, p], i) => {
      const [x, y] = px(p), seen = inside([x, y]);
      svg.show(marks[i], seen);
      svg.show(names[i], seen);
      svg.set(marks[i].root, { transform: `translate(${x} ${y})` });
      svg.set(names[i], { x, y: y + (BELOW.includes(k) ? 31 : -20) });
    });
    // The ruler: a line with a mark at each centimeter and a short one at each half.
    const [[x1, y1], [x2, y2]] = ends, l = apart(...ends), [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
    let d = `M${x1} ${y1}L${x2} ${y2}`;
    for (let k = 1; k * CM / 2 < l - 0.5; k++) { const [x, y, h] = [x1 + ux * k * CM / 2, y1 + uy * k * CM / 2, k % 2 ? 4 : 8]; d += `M${round(x - uy * h, 1)} ${round(y + ux * h, 1)}L${round(x + uy * h, 1)} ${round(y - ux * h, 1)}`; }
    svg.set(ruler, { d });
    ends.forEach(([x, y], i) => svg.set(grips[i].root, { transform: `translate(${x} ${y})` }));
  });
  stage.numbers(() => `1 cm is ${far(SCALES[scale] / 100)} | [e:${say(cm(), 1)} cm] on the map | **${far(real())}**`);
  /** An end of the ruler goes to (x, y), or onto a place close by. The two never come so near that a finger can't tell them apart. */
  function setEnd(i, x, y) {
    let p = [limit(x, 12, W - 12), limit(y, 12, H - 12)];
    p = Object.values(PLACES).map(px).filter(inside).find((q) => apart(p, q) < 9) ?? p;
    if (apart(p, ends[1 - i]) >= 50) ends[i] = p;
  }
  [0, 1].forEach((i) => stage.handle({ at: () => ends[i], to: (x, y) => setEnd(i, x, y),
    // Steps of 10: an arrow key always leaves a place again.
    axes: [
      { label: `${i ? 'Right' : 'Left'} end of the ruler, from left to right`, min: 20, max: 340, step: 10, get: () => ends[i][0], set: (v) => setEnd(i, v, ends[i][1]), say: () => `${cm()} centimeters` },
      { label: `${i ? 'Right' : 'Left'} end of the ruler, from top to bottom`, min: 20, max: 230, step: 10, get: () => ends[i][1], set: (v) => setEnd(i, ends[i][0], v), say: () => `${cm()} centimeters` },
    ] }));
  stage.choice({ label: 'Scale of the map', options: ['1 : 25 000', '1 : 50 000', '1 : 100 000'], get: () => scale, set: (s) => { scale = s; } });
  const set = (s, a, b) => () => { scale = s; ends = [px(PLACES[a]), px(PLACES[b])]; stage.update(); };
  return {
    checks: { first: () => scale === 0 && on() === 'Bridge Mill', again: () => scale === 1 && on() === 'Bridge Mill', harbor: () => on() === 'Harbor Mill' },
    solve: { first: set(0, 'Bridge', 'Mill'), again: set(1, 'Bridge', 'Mill'), harbor: set(2, 'Mill', 'Harbor') },
  };
});
