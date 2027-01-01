// An easing curve: how far a card has got at each moment. A finger pulls the curve's two inner points, and the card above slides by it.
visual('programming-motion-ease', (stage) => {
  const W = 360, H = 316, X0 = 46, Y0 = 288, UX = 290, UY = 146, FROM = 60, LONG = 200, HIGH = 1.4, TIMES = 10, SECONDS = 0.8;
  let p = [[0.3, 0.3], [0.7, 0.7]], t = 1, before = '';

  // The curve is a Bézier curve from (0, 0) to (1, 1): one coordinate of it at s, and how far the card is at the time u.
  const part = (s, a, b) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3;
  function way(u) {
    if (u <= 0 || u >= 1) return limit(u, 0, 1);
    let low = 0, high = 1;
    for (let k = 0; k < 40; k++) { const s = (low + high) / 2; if (part(s, p[0][0], p[1][0]) < u) low = s; else high = s; }
    return part((low + high) / 2, p[0][1], p[1][1]);
  }
  const most = () => Math.max(...Array.from({ length: 101 }, (_, k) => way(k / 100)));

  const svg = stage.svg(W, H, 'A card on its way, drawn at ten equal steps of time, and below it the curve of its way over time');
  const X = (v) => X0 + v * UX, Y = (v) => Y0 - v * UY, place = (v) => FROM + v * LONG;
  svg.add('line', { x1: FROM, x2: FROM + LONG, y1: 52, y2: 52, class: 'axis' });
  const ghosts = Array.from({ length: TIMES + 1 }, () => [svg.add('rect', { y: 8, width: 40, height: 34, rx: 7, class: 'e', style: 'fill:none;stroke-opacity:.4' }), svg.add('circle', { cy: 52, r: 4, class: 'e dot' })]);
  const card = svg.group();
  card.add('rect', { x: -20, y: 8, width: 40, height: 34, rx: 7, class: 'e solid plain' });
  card.add('path', { d: 'M-11 19H11M-11 26H11M-11 33H3', style: 'stroke:var(--card);stroke-width:2.5;fill:none' });
  for (const v of [0, 0.25, 0.5, 0.75, 1]) {
    svg.add('line', { x1: X(v), x2: X(v), y1: Y(1), y2: Y(0), class: 'grid' });
    svg.add('line', { x1: X(0), x2: X(1), y1: Y(v), y2: Y(v), class: 'grid' });
  }
  svg.add('path', { d: `M${X(0)} ${Y(1.3)}V${Y(0)}H${X(1)}`, class: 'axis' });
  svg.add('line', { x1: X(0), x2: X(1), y1: Y(1), y2: Y(1), class: 'd dashed' });
  svg.add('text', { x: X(1), y: 311, class: 'end' }, 'time');
  svg.add('text', { x: X(0) - 16, y: Y(1) + 4, class: 'd end' }, 'goal');
  svg.add('text', { x: X(0) - 10, y: 311, class: 'end' }, 'start');
  const arms = ['a', 'b'].map((c) => svg.add('line', { class: `${c} bold` }));
  const curve = svg.add('path', { class: 'e heavy', style: 'fill:none' }), now = svg.add('circle', { r: 5, class: 'e dot' });
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo`, style: 'fill:none' }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  const run = stage.motion((s) => { t = Math.min(1.35, t + s / SECONDS); draw(); if (t >= 1.35) run.rest(); }, { go: false });
  const play = () => { t = -0.15; run.go(); };
  function draw() {
    const now_ = JSON.stringify(p);
    // It shows by itself what was changed, once.
    if (before && before !== now_ && !stage.calm && !stage.held) play();
    if (!stage.held || !before) before = now_;
    for (let k = 0; k <= TIMES; k++) { const x = place(way(k / TIMES)); svg.set(ghosts[k][0], { x: x - 20 }); svg.set(ghosts[k][1], { cx: x }); }
    const u = limit(stage.held ? 1 : t, 0, 1);
    svg.set(card.root, { transform: `translate(${round(place(way(u)), 1)} 0)` });
    svg.set(now, { cx: X(u), cy: Y(way(u)) });
    svg.set(curve, { d: `M${X(0)} ${Y(0)}C${X(p[0][0])} ${Y(p[0][1])} ${X(p[1][0])} ${Y(p[1][1])} ${X(1)} ${Y(1)}` });
    p.forEach(([x, y], i) => {
      svg.set(arms[i], { x1: X(i), y1: Y(i), x2: X(x), y2: Y(y) });
      for (const e of grips[i]) svg.set(e, { cx: X(x), cy: Y(y) });
    });
  }
  // Each point has its own side, so that the two never lie on each other.
  const SIDES = [[0, 0.4], [0.6, 1]];
  const put = (i, x, y) => { p[i] = [limit(snap(x, 0.05), ...SIDES[i]), limit(snap(y, 0.05), 0, HIGH)]; };
  stage.drawn(draw);
  p.forEach((_, i) => stage.handle({
    at: () => [X(p[i][0]), Y(p[i][1])], to: (x, y) => put(i, (x - X0) / UX, (Y0 - y) / UY),
    axes: [
      { label: `${i ? 'Second' : 'First'} point, time`, min: SIDES[i][0], max: SIDES[i][1], step: 0.05, get: () => p[i][0], set: (v) => put(i, v, p[i][1]) },
      { label: `${i ? 'Second' : 'First'} point, way`, min: 0, max: HIGH, step: 0.05, get: () => p[i][1], set: (v) => put(i, p[i][0], v) },
    ],
  }));
  stage.numbers(() => `cubic-bezier( [a:${say(p[0][0])}, ${say(p[0][1])}], [b:${say(p[1][0])}, ${say(p[1][1])}] )`);
  stage.buttons([['Play', play]]);
  const softEnd = () => Math.abs(p[1][1] - 1) < 0.06 && p[1][0] <= 0.75;
  const go = (...q) => () => { p = q; stage.update(); };
  return {
    checks: {
      soft: () => !stage.held && p[0][1] < 0.06 && p[0][0] >= 0.25 && softEnd(),
      out: () => !stage.held && p[0][1] >= 2 * p[0][0] && p[0][1] >= 0.3 && softEnd(),
      over: () => !stage.held && most() >= 1.04,
    },
    solve: { soft: go([0.4, 0], [0.6, 1]), out: go([0.1, 0.6], [0.6, 1]), over: go([0.1, 0.6], [0.6, 1.4]) },
    test: { way, most, set: (q) => { p = q; } },
  };
});
