// The place in a town that is farthest from any school: the middle of the largest circle with no school in it. A finger looks for it, then builds one more school.
visual('math-nearest-farthest', (stage) => {
  const W = 360, H = 276, KM = 20, GAP = 24, SCHOOLS = [[305, 53], [164, 105], [299, 254], [314, 150], [164, 239], [37, 229], [68, 126], [186, 25], [56, 38]];
  let p = [112, 66], built = null, best = null, found = false; // best: the largest circle so far, [x, y, r]
  const list = () => (built ? [...SCHOOLS, built] : SCHOOLS), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), near = (q = p) => Math.min(...list().map((s) => far(s, q)));
  function cell(k) {
    const o = list()[k];
    let shape = [[0, 0], [W, 0], [W, H], [0, H]];
    list().forEach((s, n) => {
      if (n === k) return;
      const f = ([x, y]) => (x - (o[0] + s[0]) / 2) * (s[0] - o[0]) + (y - (o[1] + s[1]) / 2) * (s[1] - o[1]), out = [];
      shape.forEach((c, i) => { const e = shape[(i + 1) % shape.length], u = f(c), v = f(e); if (u <= 0) out.push(c); if (u * v < 0) out.push([c[0] + (e[0] - c[0]) * u / (u - v), c[1] + (e[1] - c[1]) * u / (u - v)]); });
      shape = out;
    });
    return shape;
  }
  /** The corners of all cells, the one farthest from a school first: [x, y, how far]. */
  const corners = () => list().flatMap((_, k) => cell(k)).map(([x, y]) => [x, y, near([x, y])]).sort((a, b) => b[2] - a[2]);
  let ranks = corners();
  /** The schools that the circle touches. */
  const touched = () => { const r = near(); return list().filter((s) => far(s, p) < r + 0.05); };
  const top = () => near() > ranks[0][2] - 0.1;
  function go(x, y) {
    p = [limit(x, 0, W), limit(y, 0, H)];
    const c = ranks.filter((q) => far(q, p) < 11).sort((a, b) => far(a, p) - far(b, p))[0]; // it catches at a corner of the cells
    if (c) p = [c[0], c[1]];
  }
  /** What the finger found when it let go. */
  const keep = () => { if (stage.held) return; const r = near(); if (!best || r > best[2]) best = [...p, r]; if (top()) found = true; };

  const svg = stage.svg(W, H, 'A map of a town with schools, and a circle around a place that is as large as it can be without a school in it');
  const clip = svg.add('clipPath', { id: 'nearest-farthest-town' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  let streets = '';
  for (let x = GAP; x < W; x += GAP) streets += `M${x} 0V${H}`;
  for (let y = GAP; y < H; y += GAP) streets += `M0 ${y}H${W}`;
  svg.add('path', { d: streets, class: 'grid' });
  const town = svg.group({ 'clip-path': 'url(#nearest-farthest-town)' }), borders = town.add('path', { class: 'f bold', style: 'stroke-opacity:.75' }), disc = town.add('circle', { class: 'e area bold', style: 'fill-opacity:.2' });
  svg.add('rect', { x: 0.75, y: 0.75, width: W - 1.5, height: H - 1.5, class: 'f', style: 'stroke-width:1.5' });
  const record = svg.add('circle', { r: 5, class: 'b bold' }), ways = svg.group(), schools = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const r = near(), hit = touched();
    svg.set(disc, { cx: p[0], cy: p[1], r });
    svg.show(borders, found);
    if (found) svg.set(borders, { d: list().map((_, k) => `M${cell(k).map((c) => `${round(c[0], 1)} ${round(c[1], 1)}`).join('L')}Z`).join('') });
    ways.clear();
    schools.clear();
    for (const s of hit) ways.add('line', { x1: p[0], y1: p[1], x2: s[0], y2: s[1], class: 'd bold' });
    // The school that was built is larger, so that it is seen around the point that the finger holds.
    for (const s of list()) { const k = s === built ? 2.1 : 1; schools.add('path', { d: `M${s[0] - 9 * k} ${s[1] + 8 * k}V${s[1] - 2 * k}L${s[0]} ${s[1] - 10 * k}L${s[0] + 9 * k} ${s[1] - 2 * k}V${s[1] + 8 * k}Z`, class: `${s !== built && hit.includes(s) ? 'd' : s === built ? 'b' : 'a'} dot` }); }
    const mark = built ? ranks[0] : best;
    svg.show(record, !!mark);
    if (mark) svg.set(record, { cx: mark[0], cy: mark[1] });
    for (const e of [halo, grip]) svg.set(e, { cx: p[0], cy: p[1] });
  });
  stage.again.push(keep);
  stage.numbers(() => { keep(); return `[e:to the nearest school: ${say(near() / KM, 1)} km] | [b:${built ? 'most in the whole town' : 'farthest so far'}: ${say((built ? ranks[0][2] : Math.max(best?.[2] ?? 0, near())) / KM, 1)} km] | ${near() < 1 ? 'your place is at a school' : `the circle touches ${touched().length}`}`; });
  stage.handle({
    at: () => p, to: go,
    axes: [{ label: 'The place, from left to right', min: 0, max: W, step: 1, get: () => Math.round(p[0]), set: (v) => go(v, p[1]) }, { label: 'The place, from top to bottom', min: 0, max: H, step: 1, get: () => Math.round(p[1]), set: (v) => go(p[0], v) }],
  });
  const build = () => { if (built) built = null; else if (near() > 20) built = [...p]; ranks = corners(); best = null; };
  stage.buttons([[() => (built ? 'Take the school away' : 'Build a school here'), build]]);
  // Right beside a school none can be built: then the button is left out, and its place is kept so that nothing jumps.
  const [site] = stage.parts.at(-1).all, show = () => { site.style.visibility = built || near() > 20 ? '' : 'hidden'; };
  stage.again.push(show);
  show();
  const most = () => ranks[0][2] / KM;
  return {
    checks: { three: () => !stage.held && touched().length >= 3, top: () => !stage.held && !built && top(), build: () => !stage.held && !!built && most() <= 4 },
    solve: {
      three: () => { const c = ranks.filter((q) => { const [x, y] = p; p = [q[0], q[1]]; const n = touched().length; p = [x, y]; return n >= 3; }).at(-1); go(c[0], c[1]); stage.update(); },
      top: () => { if (built) build(); go(ranks[0][0], ranks[0][1]); stage.update(); },
      build: () => { if (!built) { go(ranks[0][0], ranks[0][1]); build(); } stage.update(); },
    },
  };
});
