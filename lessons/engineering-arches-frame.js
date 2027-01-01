// A frame of a beam and two columns with stiff corners, under an even load. A finger makes the columns thicker, and the bending moves from the beam's middle to the corners.
visual('engineering-arches-frame', (stage) => {
  // Meters, kilonewtons, centimeters for the thickness. 8 m wide, 4 m high, hinges at the feet, 20 kN on each meter. All bars have the same width, so I grows with the thickness cubed.
  const L = 8, H = 4, LOAD = 20, BEAM = 30, UNIT = 27, LEFT = 68, TOP = 46, LOW = 216, FREE = LOAD * L ** 2 / 8;
  let col = 20;
  const ratio = () => (BEAM / col) ** 3 * H / L;
  /** The moment in the corners: the end of the beam and the top of the column turn by the same angle. */
  const corner = () => LOAD * L ** 2 / (4 * (3 + 2 * ratio())), middle = () => FREE - corner(), side = () => corner() / H;
  const bend = (x) => LOAD * x * (L - x) / 2 - corner();
  // How far the bars bend, times the beam's E I. It is drawn much larger than it would be.
  const sink = (x) => LOAD * x * (L - x) * (L ** 2 + L * x - x * x) / 24 - corner() * x * (L - x) / 2;
  const belly = (y) => corner() * ratio() * (L / H) / (6 * H) * (H ** 2 * y - y ** 3), BIG = 0.03;
  const X = (x) => LEFT + x * UNIT, line = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${f(i / n).map((v) => round(v, 1)).join(' ')}`).join('');

  const svg = stage.svg(360, 330, 'A frame with an even load, drawn bent, and below it the bending moments along its bars');
  for (let i = 0; i <= L; i++) svg.arrow('c').to(X(i), 12, X(i), TOP - 12, 8);
  svg.add('path', { d: `M${X(0)} 12H${X(L)}`, class: 'c' });
  svg.add('path', { d: `M${X(0)} ${TOP + H * UNIT}V${TOP}H${X(L)}V${TOP + H * UNIT}`, class: 'f dashed' });
  const posts = [0, 1].map(() => svg.add('path', { class: 'a', style: 'stroke-width:8' })), beam = svg.add('path', { class: 'f', style: 'stroke-width:12' });
  for (const x of [0, L]) { svg.add('path', { d: `M${X(x) - 10} ${TOP + H * UNIT + 14}h20l-10 -14Z`, class: 'f area' }); svg.add('circle', { cx: X(x), cy: TOP + H * UNIT, r: 4, class: 'f dot' }); }
  const GX = () => X(L) + 18 + (col - 12) * 0.85, GY = TOP + 62, tie = svg.add('path', { class: 'a dashed' }), grips = [svg.add('circle', { r: 14, cy: GY, class: 'a halo' }), svg.add('circle', { r: 8, cy: GY, class: 'a grip' })];
  const area = svg.add('path', { class: 'b area' });
  svg.add('path', { d: `M${X(0)} ${LOW + H * UNIT - 6}V${LOW}H${X(L)}V${LOW + H * UNIT - 6}`, class: 'f bold' });
  const says = [svg.add('text', { x: X(4), class: 'b strong middle' }), svg.add('text', { x: 50, y: LOW - 8, class: 'b strong end' })];
  const K = 0.42;

  function draw() {
    svg.set(beam, { d: line((t) => [X(t * L), TOP + sink(t * L) * BIG]) });
    posts.forEach((p, i) => svg.set(p, { d: line((t) => [X(i * L) + (i ? 1 : -1) * belly(t * H) * BIG, TOP + H * UNIT * (1 - t)]), style: `stroke-width:${round(col * 0.4, 1)}` }));
    for (const g of grips) svg.set(g, { cx: GX() });
    svg.set(tie, { d: `M${X(L) + col * 0.2 + 2} ${GY}H${round(GX() - 8, 1)}` });
    const m = corner() * K, beamLine = Array.from({ length: 33 }, (_, i) => `L${round(X(i / 4), 1)} ${round(LOW + bend(i / 4) * K, 1)}`).join(''), foot = LOW + H * UNIT - 6;
    svg.set(area, { d: `M${X(0)} ${foot}L${round(X(0) - m, 1)} ${LOW}L${X(0)} ${LOW}${beamLine}L${X(L)} ${LOW}L${round(X(L) + m, 1)} ${LOW}L${X(L)} ${foot}V${LOW}H${X(0)}Z` });
    svg.set(says[0], { y: LOW + middle() * K + 18 }, `${say(middle(), 0)}`);
    svg.set(says[1], {}, `${say(corner(), 0)}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Moment] in the middle ${is(middle(), 0)} kN m, in the corners ${is(corner(), 0)} kN m | feet pushed out with ${is(side(), 0)} kN`);
  const put = (v) => { col = limit(snap(v, 2), 12, 60); };
  stage.handle({ at: () => [GX(), GY], way: 'sideways', to: (x) => put((x - X(L) - 18) / 0.85 + 12), axes: [{ label: 'Thickness of the columns', min: 12, max: 60, step: 2, get: () => col, set: put, say: (v) => `${v} cm` }] });
  stage.slider({ label: 'Thickness of the columns', color: 'a', min: 12, max: 60, step: 2, get: () => col, set: put, say: (v) => `${v} cm` });
  const go = (v) => () => { col = v; stage.update(); };
  return {
    checks: { equal: () => !stage.held && col === BEAM, slim: () => !stage.held && middle() >= 130, thick: () => !stage.held && middle() <= 64 },
    solve: { equal: go(30), slim: go(12), thick: go(60) },
  };
});
