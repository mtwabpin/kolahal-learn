// A weld in a bridge: the record of one hour, with light trucks and heavy ones, and the sum of the damage over the years.
visual('engineering-cracks-days', (stage) => {
  const LIGHT = 20, HOURS = 8760, CLASS = 80; // a weld that bears 2 million loads of 80 MPa
  let light = 40, heavy = 80, many = 1;
  const life = (s) => 2e6 * (CLASS / s) ** 3;
  /** The damage of one year, by the light ones and by the heavy ones. */
  const byLight = () => LIGHT * HOURS / life(light), byHeavy = () => many * HOURS / life(heavy), years = () => 1 / (byLight() + byHeavy());
  const W = 360, BASE = 132, Y = (s) => BASE - s * 0.6, svg = stage.svg(W, 322, 'The stress in a weld during one hour, a bump for each truck. Below, the sum of the damage over the years');
  for (const s of [80, 160]) { svg.add('path', { d: `M40 ${Y(s)}H346`, class: 'grid' }); svg.add('text', { x: 34, y: Y(s) + 4, class: 'end' }, s); }
  svg.add('path', { d: `M40 ${BASE}H346`, class: 'axis' });
  svg.add('text', { x: 14, y: 14 }, 'stress range in MPa, one hour of traffic');
  const smalls = svg.add('path', { class: 'a bold' }), larges = svg.add('path', { class: 'c heavy' });
  const grips = [['a', () => light], ['c', () => heavy]].map(([c]) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const LX = 60, HX = 200, STEP = 13.2;
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 1.1], box: [40, 180, 346, 288], xStep: 20, yStep: 0.5, numbers: false });
  for (const v of [0, 0.5, 1]) svg.add('text', { x: 34, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [0, 20, 40, 60, 80, 100]) svg.add('text', { x: plot.X(v), y: 304, class: 'middle' }, v);
  svg.add('text', { x: 14, y: 168 }, 'sum of the damage');
  svg.add('text', { x: 346, y: 320, class: 'end' }, 'years');
  plot.inside.add('path', { d: `M40 ${plot.Y(1)}H346`, class: 'f dashed' });
  const low = plot.inside.add('path', { class: 'a area plain' }), high = plot.inside.add('path', { class: 'c area plain' }), sum = plot.inside.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const end = svg.add('circle', { r: 6, class: 'dot' }), endText = svg.add('text', { class: 'strong' });
  const bump = (x, w, s) => `M${x - w} ${BASE}C${x - w / 2} ${BASE} ${x - w / 2} ${Y(s)} ${x} ${Y(s)}S${x + w / 2} ${BASE} ${x + w} ${BASE}`;
  const places = () => [[], [HX], [HX, 306], [HX, 253, 306], [147, HX, 253, 306]][many];
  function draw() {
    let d = '';
    // The light ones fill the hour, and make room for the heavy ones.
    const free = Array.from({ length: 24 }, (_, k) => 47 + k * 12.9).filter((x) => places().every((p) => Math.abs(p - x) > 14 - many));
    const list = Array.from({ length: LIGHT }, (_, k) => free[Math.round(k * (free.length - 1) / (LIGHT - 1))]);
    for (const x of list) d += bump(x, 6, light);
    svg.set(smalls, { d });
    svg.set(larges, { d: places().map((x) => bump(x, 9, heavy)).join('') });
    grips[0].forEach((e) => svg.set(e, { cx: LX, cy: Y(light) }));
    grips[1].forEach((e) => { svg.set(e, { cx: HX, cy: Y(heavy) }); svg.show(e, many > 0); });
    const t = years(), to = Math.min(t, 100), a = byLight() * to, all = to / t;
    svg.set(low, { d: `M40 288L${plot.X(to)} ${plot.Y(a)}V288Z` });
    svg.set(high, { d: `M40 288L${plot.X(to)} ${plot.Y(a)}V${plot.Y(all)}Z` });
    svg.set(sum, { d: `M40 288L${plot.X(to)} ${plot.Y(all)}` });
    svg.show(end, t <= 100);
    svg.set(end, { cx: plot.X(to), cy: plot.Y(1) });
    svg.set(endText, { x: t < 50 ? plot.X(to) + 12 : plot.X(to) - 12, y: plot.Y(1) + (t < 50 ? 18 : -9), class: t < 50 ? 'strong' : 'strong end' }, t > 100 ? '' : `cracked at ${say(t, t < 10 ? 1 : 0)}`);
  }
  stage.drawn(draw);
  const part = () => byHeavy() / (byLight() + byHeavy()) * 100;
  stage.numbers(() => `[a:Light] ${say(100 - part(), 0)}% of the damage | [c:heavy] ${say(part(), 0)}%`);
  const range = (v, low) => limit(snap(v, 5), low, 160);
  stage.handle({ at: () => [LX, Y(light)], way: 'upright', to: (x, y) => { light = Math.min(100, range((BASE - y) / 0.6, 20)); }, axes: [{ label: 'Stress range of a light truck', min: 20, max: 100, step: 5, get: () => light, set: (v) => { light = v; }, say: (v) => `${v} MPa` }] });
  const second = stage.handle({ at: () => [HX, Y(heavy)], way: 'upright', to: (x, y) => { heavy = range((BASE - y) / 0.6, 40); }, axes: [{ label: 'Stress range of a heavy truck', min: 40, max: 160, step: 5, get: () => heavy, set: (v) => { heavy = v; }, say: (v) => `${v} MPa` }] });
  stage.stepper({ label: 'Heavy trucks', color: 'c', min: 0, max: 4, get: () => many, set: (v) => { many = v; second.show(v > 0); } });
  const set = (l, h, m) => () => { [light, heavy, many] = [l, h, m]; second.show(m > 0); stage.update(); };
  return {
    checks: { double: () => !stage.held && light === 40 && heavy === 160 && many === 1, none: () => !stage.held && many === 0 && light === 40, rest: () => !stage.held && light === 20 && heavy === 160 && many === 1 },
    solve: { double: set(40, 160, 1), none: set(40, 160, 0), rest: set(20, 160, 1) },
  };
});
