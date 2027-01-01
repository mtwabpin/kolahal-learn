// A wheel in a film. A finger turns it on to where the next picture catches it, perhaps by nearly a whole turn. The eye takes the shorter way,
// so from half a turn on the wheel in the film turns backward. Below, the same as a wave with one dot for each picture.
visual('engineering-signals-sampling', (stage) => {
  const RATE = 24, MOST = 30, DOTS = 12; // pictures a second; the fastest wheel, in turns a second
  let n = 4, frame = 3, wait = 0; // n: turns a second, so n / 24 of a turn from picture to picture
  const seen = () => n - RATE * Math.floor(n / RATE + 0.5), part = () => n / RATE;

  const W = 360, H = 322, CY = 100, R = 60, [X1, X2] = [84, 276], svg = stage.svg(W, H, 'Two wheels with a mark, the real one and the one in the film, and a wave with a dot for each picture');
  for (const x of [X1, X2]) { svg.add('circle', { cx: x, cy: CY, r: R, class: 'f bold' }); svg.add('circle', { cx: x, cy: CY, r: 4, class: 'f solid' }); }
  svg.add('text', { x: X1, y: 14, class: 'a strong middle' }, 'from picture to picture');
  svg.add('text', { x: X2, y: 14, class: 'c strong middle' }, 'in the film');
  const point = (x, turn, r = R) => [x + r * Math.sin(turn * TAU), CY - r * Math.cos(turn * TAU)], at = (p) => p.map((v) => round(v, 1)).join(' ');
  svg.add('path', { d: `M${X1} ${CY}V${CY - R}`, class: 'f dashed' });
  svg.add('circle', { cx: X1, cy: CY - R, r: 5, class: 'f dot' });
  const arm = svg.add('path', { class: 'a bold' }), way = svg.add('path', { class: 'a heavy' }), short = svg.add('path', { class: 'c heavy', style: 'stroke-dasharray:2 7' });
  const heads = [svg.add('path', { class: 'a solid' }), svg.add('path', { class: 'c solid' })];
  const knob = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];
  const trail = [0, 1, 2, 3].map((k) => [svg.add('path', { class: k === 3 ? 'c heavy' : 'c bold', style: `stroke-opacity:${[0.15, 0.3, 0.5, 1][k]}` }), svg.add('circle', { r: k === 3 ? 7 : 5, class: 'c dot', style: `fill-opacity:${[0.2, 0.35, 0.6, 1][k]}` })]);
  const plot = stage.plot({ svg, x: [0, DOTS], y: [-1.15, 1.15], box: [14, 206, 346, 300], xStep: 1, yStep: 3, numbers: false });
  const real = plot.points([[0, 0]], 'a bold'), alias = plot.points([[0, 0]], 'c bold');
  alias.e.setAttribute('style', 'stroke-width:3.5');
  const dots = Array.from({ length: DOTS + 1 }, (_, k) => plot.over.add('circle', { cx: plot.X(k), r: 4.5, class: 'dot' }));
  svg.add('text', { x: 346, y: 317, class: 'end' }, `height of the mark, in ${DOTS} pictures`);

  /** The way around from the top, a little farther out with each turn. */
  const arc = (turn, r, grow = 0) => Array.from({ length: 37 }, (_, i) => at(point(X1, turn * i / 36, r + grow * Math.abs(turn) * i / 36))).join('L');
  function head(e, turn, r) {
    if (Math.abs(turn) < 0.02) return svg.set(e, { d: '' });
    const s = Math.sign(turn), back = turn - s * Math.min(0.05, Math.abs(turn) * 0.8);
    svg.set(e, { d: `M${at(point(X1, turn, r))}L${at(point(X1, back, r + 7))}L${at(point(X1, back, r - 7))}Z` });
  }
  function film() { trail.forEach(([line, dot], k) => { const p = point(X2, (frame - 3 + k) * part()); svg.set(line, { d: `M${X2} ${CY}L${at(p)}` }); svg.set(dot, { cx: p[0], cy: p[1] }); }); }
  stage.drawn(() => {
    const t = part(), s = seen() / RATE, p = point(X1, t);
    svg.set(arm, { d: `M${X1} ${CY}L${at(p)}` });
    svg.set(way, { d: `M${arc(t - Math.sign(t) * Math.min(0.03, t), 30, 10)}` });
    head(heads[0], t, 30 + 10 * t);
    svg.set(short, { d: s ? `M${arc(s, R + 11)}` : '' });
    head(heads[1], s, R + 11);
    for (const k of knob) svg.set(k, { cx: p[0], cy: p[1] });
    const list = (f, count) => Array.from({ length: count + 1 }, (_, i) => [DOTS * i / count, Math.cos(TAU * f / RATE * DOTS * i / count)]);
    real.redo(list(n, 360));
    alias.redo(list(seen(), 120));
    dots.forEach((d, k) => svg.set(d, { cy: plot.Y(Math.cos(TAU * t * k)) }));
    film();
  });
  stage.motion((s) => { wait += s; if (wait >= 1 / RATE) { wait %= 1 / RATE; frame = (frame + 1) % RATE; film(); } }, { held: false });
  const words = () => (!n || n === RATE ? 'stands still' : n === RATE / 2 ? '12, either way' : `${Math.abs(seen())}, ${seen() > 0 ? 'forward' : '**backward**'}`);
  stage.numbers(() => `[a:Wheel] ${n} turns a second | [c:film] ${words()}`);
  const set = (v) => { n = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => point(X1, part()), to: (x, y) => { const a = Math.atan2(x - X1, CY - y) / TAU, now = part(); set(RATE * (a + Math.round(now - a))); }, axes: [{ label: 'Turns of the wheel in a second', min: 0, max: MOST, step: 1, get: () => n, set }] });
  const solve = (v) => () => { n = v; stage.update(); }, is_ = (v) => () => !stage.held && n === v;
  return { checks: { fast: is_(11), back: is_(23), still: is_(24) }, solve: { fast: solve(11), back: solve(23), still: solve(24) } };
});
