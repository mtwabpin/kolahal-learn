// A beam on two supports, and a jack under its middle that a finger raises. What the jack carries comes out of the sag that it takes away.
visual('engineering-bending-third', (stage) => {
  // Meters, kN, kN·m, heights in mm. EI in kN·m².
  const LONG = 8, Q = 6, EI = 16000, SAG = 5 * Q * LONG ** 4 / 384 / EI * 1000, LOW = -24, HIGH = 2;
  let jack = -12;
  /** The load alone bends the middle down by SAG, a force R there bends it up by R L³ / 48 EI. Together they have to give the height of the jack. */
  const force = () => Math.max(0, (SAG + jack) * 48 * EI / LONG ** 3 / 1000), side = () => (Q * LONG - force()) / 2;
  const half = (x) => Math.min(x, LONG - x), moment = (x) => side() * half(x) - Q * half(x) ** 2 / 2;
  const height = (x) => { const s = half(x); return 1000 / EI * (force() * s * (3 * LONG ** 2 - 4 * s * s) / 48 - Q * s * (LONG ** 3 - 2 * LONG * s * s + s ** 3) / 24); };
  const top = () => Math.min(side() / Q, LONG / 2);

  const W = 360, H = 330, X = 40, M = 35, Y = 50, K = 3, svg = stage.svg(W, H, 'A beam with an even load on two supports, with a jack under its middle, and below it the bending moment');
  const px = (v) => X + v * M, MID = px(LONG / 2);
  svg.add('text', { x: MID, y: 14, class: 'a strong middle' }, '6 kN on each meter');
  svg.add('path', { d: `M${X} 21H${px(LONG)}`, class: 'a bold' });
  const loads = Array.from({ length: 9 }, () => svg.arrow('a'));
  svg.add('path', { d: `M${X} ${Y}H${px(LONG)}`, class: 'f dashed' });
  const body = svg.add('path', { class: 'f area' });
  const pushes = [0, LONG].map((v) => ({ v, arrow: svg.arrow('d heavy'), text: svg.add('text', { class: `d strong ${v ? 'end' : ''}`, x: px(v) + (v ? -14 : 14), y: Y + 62 }) }));
  for (const v of [0, LONG]) svg.add('path', { d: `M${px(v)} ${Y + 7}l-9 12h18Z`, class: 'f' });
  const post = svg.add('path', { class: 'e area' }), head = svg.add('path', { class: 'e heavy' }), lift = svg.arrow('d heavy'), liftText = svg.add('text', { x: MID + 22, y: 196, class: 'd strong' });
  const plot = stage.plot({ svg, x: [0, LONG], y: [-20, 50], box: [X, 222, px(LONG), 318], xStep: 1, yStep: 10, numbers: false });
  for (const v of [-20, 0, 20, 40]) svg.add('text', { x: X - 6, y: plot.Y(v) + 4, class: 'end' }, say(v));
  svg.add('text', { x: px(LONG), y: 216, class: 'b end' }, 'M in kN·m');
  plot.curve((x) => Q * x * (LONG - x) / 2, 'f dashed');
  const area = plot.points([[0, 0]], 'b area plain'), line = plot.points([[0, 0]], 'b bold'), dots = [0, 1, 2].map(() => svg.add('circle', { r: 5, class: 'b dot' }));
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })], at = () => [MID, Y + 7 - jack * K + 46];
  function draw() {
    const all = Array.from({ length: 41 }, (_, k) => k * LONG / 40), y = (x) => Y - height(x) * K, spot = (x, s) => `${round(px(x), 1)} ${round(y(x) + s, 1)}`;
    svg.set(body, { d: `M${all.map((x) => spot(x, -6)).join('L')}L${[...all].reverse().map((x) => spot(x, 6)).join('L')}Z` });
    loads.forEach((e, x) => e.to(px(x), 21, px(x), y(x) - 7, 7));
    for (const p of pushes) { p.arrow.to(px(p.v), Y + 32 + side() * 1.2, px(p.v), Y + 22, 10); svg.set(p.text, {}, `${say(side(), 1)} kN`); }
    const t = Y + 7 - jack * K;
    svg.set(head, { d: `M${MID - 15} ${round(t + 2, 1)}h30` });
    svg.set(post, { d: `M${MID - 6} ${round(t + 4, 1)}h12V200h-12Z` });
    const f = force();
    if (f > 0.1) lift.to(MID + 24, t + 8 + f * 1.2, MID + 24, t + 2, 10); else lift.show(false);
    svg.set(liftText, {}, `${say(f, 1)} kN`);
    const list = all.map((x) => [x, moment(x)]);
    line.redo(list);
    area.redo([[0, 0], ...list, [LONG, 0]]);
    [LONG / 2, top(), LONG - top()].forEach((x, i) => { svg.show(dots[i], !i || top() < LONG / 2 - 0.05); svg.set(dots[i], { cx: px(x), cy: plot.Y(moment(x)) }); });
    for (const e of grip) svg.set(e, { cx: at()[0], cy: at()[1] });
  }
  stage.drawn(draw);
  const where = () => (Math.abs(jack) < 0.01 ? 'level with the ends' : `${say(Math.abs(jack), 1)} mm ${jack < 0 ? 'too low' : 'too high'}`);
  stage.numbers(() => `[e:Jack] ${where()} | [b:M] over it ${say(moment(LONG / 2), 1)}, largest in a span ${say(moment(top()), 1)} kN·m`);
  const put = (v) => { jack = limit(snap(v, 0.5), LOW, HIGH); };
  stage.handle({ at, way: 'upright', to: (x, y) => put((Y + 53 - y) / K), axes: [{ label: 'Height of the jack', min: LOW, max: HIGH, step: 0.5, get: () => jack, set: put, say: (v) => `${say(v, 1)} mm` }] });
  const near = (v) => !stage.held && Math.abs(jack - v) < 0.1, solve = (v) => () => { put(v); stage.update(); };
  return { checks: { level: () => near(0), zero: () => near(-4), gone: () => !stage.held && jack <= -SAG + 0.01 }, solve: { level: solve(0), zero: solve(-4), gone: solve(-21) } };
});
