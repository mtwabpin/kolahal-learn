// The height of a tree or a tower, from where one stands and the angle up to its top.
visual('math-trig-measure-height', (stage) => {
  const W = 360, H = 292, GROUND = 246, AT = 326, M = 9, EYE = 1.5, ARM = 84;
  // How tall each is, and how near one can come to it, in meters.
  const THINGS = [{ name: 'Tree', tall: 16.5, near: 10 }, { name: 'Tower', tall: 21.5, near: 14 }];
  let which = 0, away = 24, up = 18;
  const rad = (d) => d * Math.PI / 180, thing = () => THINGS[which];
  /** Whether the line meets the top, to the nearest whole degree. */
  const aimed = () => Math.abs(up - Math.atan((thing().tall - EYE) / away) * 180 / Math.PI) <= 0.5;
  /** The height, from what was measured, and not from how tall it is drawn. */
  const tangent = () => round(Math.tan(rad(up)), 3), measured = () => away * tangent() + EYE;
  const walk = (m) => { away = limit(Math.round(m), thing().near, 27); };
  const aim = (d) => { up = limit(Math.round(d), 8, 70); };

  const svg = stage.svg(W, H, 'A person looks up at the top of a tree or a tower');
  const water = svg.group();
  water.add('rect', { x: AT - 12 * M, y: GROUND, width: 8 * M, height: 9, class: 'a area plain' });
  water.add('path', { d: `M${AT - 11.5 * M} ${GROUND + 4}q6 -4 12 0t12 0t12 0t12 0t12 0`, class: 'a' });
  const ground = svg.add('path', { class: 'axis' });
  const tree = svg.group(), tower = svg.group();
  tree.add('path', { d: `M${AT - 3} ${GROUND}L${AT - 2} ${GROUND - 60}M${AT + 3} ${GROUND}L${AT + 2} ${GROUND - 60}`, class: 'f bold' });
  tree.add('path', { d: `M${AT} ${GROUND - 16.5 * M}c14 12 28 40 27 66c-1 26 -13 36 -27 36s-26 -10 -27 -36c-1 -26 13 -54 27 -66z`, class: 'd area' });
  tower.add('path', { d: `M${AT - 14} ${GROUND}V${GROUND - 15 * M}h-4v-12h36v12h-4V${GROUND}`, class: 'f area' });
  tower.add('path', { d: `M${AT - 18} ${GROUND - 15 * M - 12}L${AT} ${GROUND - 21.5 * M}L${AT + 18} ${GROUND - 15 * M - 12}Z`, class: 'f area' });
  for (const y of [5, 9, 13]) tower.add('rect', { x: AT - 3, y: GROUND - y * M, width: 6, height: 11, class: 'f' });
  const fill = svg.add('path', { class: 'e area plain' }), level = svg.add('line', { class: 'a bold' }), ray = svg.add('line', { class: 'b bold' });
  const rise = svg.add('line', { class: 'c heavy' }), eye = svg.add('line', { x1: AT, x2: AT, y1: GROUND, y2: GROUND - EYE * M, class: 'f heavy' });
  const arc = svg.add('path', { class: 'e bold' }), hit = svg.add('circle', { r: 5, class: 'b dot' });
  const person = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' }), head = svg.add('circle', { r: 3.5, style: 'fill:var(--text);stroke:none' });
  const along = svg.add('path', { class: 'a' });
  const angleText = svg.add('text', { class: 'e strong end' }), far = svg.add('text', { class: 'a strong middle' });
  const top = svg.add('text', { class: 'strong middle' }), part = svg.add('text', { class: 'c strong end' });
  const dots = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const me = () => [AT - away * M, GROUND - EYE * M];

  function draw() {
    const [x, y] = me(), a = rad(up), on = aimed();
    svg.show(tree, which === 0); svg.show(tower, which === 1); svg.show(water, which === 1);
    svg.set(ground, { d: which ? `M6 ${GROUND}H${AT - 12 * M}v9h${8 * M}v-9H354` : `M6 ${GROUND}H354` });
    // The line goes on to the height of the thing, or out at the top of the picture.
    const run = Math.min(away * M, (y - 8) / Math.tan(a)), hx = x + run, hy = y - run * Math.tan(a), there = run > away * M - 0.1;
    svg.set(ray, { x1: x, y1: y, x2: hx, y2: hy });
    svg.set(level, { x1: x, y1: y, x2: AT, y2: y });
    svg.set(arc, { d: `M${x + 32} ${y}A32 32 0 0 0 ${x + 32 * Math.cos(a)} ${y - 32 * Math.sin(a)}` });
    svg.set(hit, { cx: hx, cy: hy });
    svg.show(hit, there);
    for (const e of [fill, rise, part, eye]) svg.show(e, on);
    svg.set(fill, { d: `M${x} ${y}H${AT}V${hy}Z` });
    svg.set(rise, { x1: AT, x2: AT, y1: y, y2: hy });
    svg.set(part, { x: AT - 8, y: (y + hy) / 2 + 40 }, `${say(away * tangent(), 1)} m`);
    svg.set(top, { x: AT, y: GROUND - thing().tall * M - 12 }, on ? `${say(measured(), 1)} m` : '? m');
    svg.set(person, { d: `M${x} ${y + 3}V${GROUND - 5}M${x} ${GROUND - 5}l-3 5M${x} ${GROUND - 5}l3 5M${x - 4} ${y + 6}h8` });
    svg.set(head, { cx: x, cy: y });
    svg.set(angleText, { x: x - 10, y: y - 12 }, `α = ${up}°`);
    const line = GROUND + 20;
    svg.set(along, { d: `M${x + 18} ${line}H${AT}M${AT} ${line - 5}v10` });
    svg.set(far, { x: (x + AT) / 2, y: line + 20 }, `d = ${away} m`);
    [[x, line], [x + ARM * Math.cos(a), y - ARM * Math.sin(a)]].forEach(([px, py], i) => dots[i].forEach((c) => svg.set(c, { cx: px, cy: py })));
  }
  stage.drawn(draw);
  stage.numbers(() => `tan [e:${up}°] ${up === 45 ? '=' : '≈'} ${say(tangent(), 3)} | ${aimed() ? `height ${up === 45 ? '=' : '≈'} [a:${away}] · ${say(tangent(), 3)} + ${EYE} ${up === 45 ? '=' : '≈'} **${say(measured(), 1)} m**` : 'The line doesn\'t meet the top'}`);
  stage.choice({ label: 'What to measure', options: THINGS.map((t) => t.name), get: () => which, set: (i) => { which = i; walk(away); } });
  stage.handle({
    at: () => [me()[0], GROUND + 20], to: (x) => walk((AT - x) / M), way: 'sideways',
    axes: [{ label: 'Distance in meters', min: 10, max: 27, step: 1, get: () => away, set: walk }],
  });
  stage.handle({
    at: () => { const [x, y] = me(); return [x + ARM * Math.cos(rad(up)), y - ARM * Math.sin(rad(up))]; },
    to: (px, py) => { const [x, y] = me(); aim(Math.atan2(y - py, Math.max(px - x, 1)) * 180 / Math.PI); },
    axes: [{ label: 'The angle up', min: 8, max: 70, step: 1, get: () => up, set: aim, say: (v) => `${v}°` }],
  });
  const set = (i, m, d) => () => { [which, away, up] = [i, m, d]; stage.update(); };
  return {
    checks: { tree: () => which === 0 && aimed(), same: () => which === 0 && aimed() && up === 45, tower: () => which === 1 && aimed() },
    solve: { tree: set(0, 24, 32), same: set(0, 15, 45), tower: set(1, 25, 39) },
  };
});
