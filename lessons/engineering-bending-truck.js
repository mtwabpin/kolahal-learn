// A truck with two equal axles rolls over a bridge on two supports. The bending moment is drawn for where it stands, and the highest value so far at each place stays.
visual('engineering-bending-truck', (stage) => {
  // Meters, kN, kN·m. What stands on the road before or behind the bridge isn't carried by it.
  const LONG = 8, AXLE = 16, BASE = 4, LAST = [-1, 9];
  let mid = 0;
  const wheels = (c = mid) => [c - BASE / 2, c + BASE / 2], on = (w) => w > -1e-6 && w < LONG + 1e-6;
  const left = (c = mid) => wheels(c).filter(on).reduce((s, w) => s + AXLE * (LONG - w) / LONG, 0), right = () => wheels().filter(on).length * AXLE - left();
  const moment = (x, c = mid) => left(c) * x - wheels(c).filter(on).reduce((s, w) => s + AXLE * Math.max(0, x - w), 0);
  const most = (c = mid) => Math.max(0, ...wheels(c).filter(on).map((w) => moment(w, c)));
  // The highest M so far at 81 places, for every step the truck has passed.
  const N = 80, high = Array(N + 1).fill(0);
  let seen = mid;
  const pass = () => { const n = Math.max(1, Math.round(Math.abs(mid - seen) / 0.1)); for (let i = 1; i <= n; i++) { const c = seen + (mid - seen) * i / n; for (let k = 0; k <= N; k++) high[k] = Math.max(high[k], moment(k * LONG / N, c)); } seen = mid; };

  const W = 360, H = 306, X = 60, M = 30, Y = 94, svg = stage.svg(W, H, 'A truck on a bridge with two supports, and below it the bending moment along the bridge');
  const px = (v) => X + v * M;
  svg.add('rect', { x: X, y: Y, width: LONG * M, height: 12, class: 'f area' });
  for (const [x, w] of [[0, X - 3], [px(LONG) + 3, W - px(LONG) - 3]]) svg.add('path', { d: `M${x} ${Y}h${w}`, class: 'f heavy' });
  for (const v of [0, LONG]) svg.add('path', { d: `M${px(v)} ${Y + 12}l-9 12h18Z`, class: 'f' });
  const pushes = [0, LONG].map((v) => ({ v, arrow: svg.arrow('d heavy'), text: svg.add('text', { class: `d strong ${v ? 'end' : ''}`, x: px(v) + (v ? -13 : 13), y: Y + 44 }) }));
  const plot = stage.plot({ svg, x: [0, LONG], y: [0, 40], box: [X, 180, px(LONG), 288], xStep: 1, yStep: 10, numbers: false });
  for (const y of [0, 10, 20, 30, 40]) svg.add('text', { x: X - 6, y: plot.Y(y) + 4, class: 'end' }, String(y));
  svg.add('text', { x: px(LONG), y: 174, class: 'b end' }, 'M in kN·m');
  svg.add('text', { x: X, y: 174, class: 'e' }, 'highest so far');
  const past = plot.points([[0, 0]], 'e area'), area = plot.points([[0, 0]], 'b area plain'), line = plot.points([[0, 0]], 'b bold');
  const drops = svg.add('path', { class: 'a dashed' }), dots = [0, 1].map(() => svg.add('circle', { r: 5, class: 'b dot' }));
  const truck = svg.group();
  truck.add('path', { d: `M-76 -20V-62H40V-20Z`, class: 'a area' });
  truck.add('path', { d: 'M44 -20V-52H66L78 -36V-20Z', class: 'a area' });
  truck.add('path', { d: 'M-78 -19H79', class: 'a bold' });
  for (const s of [-60, 60]) { truck.add('circle', { cx: s, cy: -10, r: 10, class: 'a', style: 'fill:var(--card)' }); truck.add('circle', { cx: s, cy: -10, r: 3, class: 'a solid' }); }
  truck.add('circle', { cx: 0, cy: -40, r: 8, class: 'a grip' });
  truck.add('circle', { cx: 0, cy: -40, r: 14, class: 'a halo' });
  function draw() {
    pass();
    truck.root.setAttribute('transform', `translate(${round(px(mid), 1)} ${Y})`);
    for (const p of pushes) { const f = p.v ? right() : left(); p.arrow.to(px(p.v), Y + 30 + 4 + f * 1.3, px(p.v), Y + 26, 10); if (f < 0.05) p.arrow.show(false); svg.set(p.text, {}, `${say(f, 1)} kN`); }
    const w = wheels().filter(on), list = [[0, 0], ...w.map((v) => [v, moment(v)]), [LONG, 0]];
    line.redo(list);
    area.redo(list);
    past.redo([[0, 0], ...high.map((v, k) => [k * LONG / N, v]), [LONG, 0]]);
    dots.forEach((e, i) => { svg.show(e, i < w.length); if (i < w.length) svg.set(e, { cx: px(w[i]), cy: plot.Y(moment(w[i])) }); });
    svg.set(drops, { d: w.map((v) => `M${px(v)} 180V${round(plot.Y(moment(v)), 1)}`).join('') });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Largest M] now ${say(most(), 1)} kN·m | [e:so far] ${say(Math.max(...high), 1)} kN·m`);
  // A wheel that is almost over a support is put there.
  const put = (v) => { mid = limit(snap(v, 0.1), ...LAST); for (const c of [2, 6]) if (Math.abs(mid - c) < 0.15) mid = c; };
  stage.handle({ at: () => [px(mid), Y - 40], way: 'sideways', to: (x) => put((x - X) / M), axes: [{ label: 'Place of the truck\'s middle on the bridge', min: LAST[0], max: LAST[1], step: 0.1, get: () => mid, set: (v) => { mid = snap(v, 0.1); }, say: (v) => `${say(v, 1)} m` }] });
  const near = (v, room) => !stage.held && Math.abs(mid - v) < room, solve = (v) => () => { mid = v; stage.update(); };
  return {
    checks: { middle: () => near(4, 0.05), worst: () => near(3, 0.11) || near(5, 0.11), support: () => near(2, 0.01) },
    solve: { middle: solve(4), worst: solve(5), support: solve(2) },
  };
});
