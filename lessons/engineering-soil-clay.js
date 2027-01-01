// A tower on a layer of clay. The water in the clay carries it at first, and creeps out for years. A finger moves the time, and the bottom of the layer.
visual('engineering-soil-clay', (stage) => {
  // The tower presses with 100 kPa. The clay gives 5 cm for each meter of it in the end, and has a coefficient of consolidation of 1 m² a year.
  const LOAD = 100, GIVE = 5, CV = 1, END = 60;
  let time = 5, thick = 8, sandy = 0;
  /** The longest way of the water to a layer that lets it out. */
  const way = () => (sandy ? thick / 2 : thick);
  /** Terzaghi's equation, which is that of heat: the part of the pressure left at [z] meters, and the part of the settling that is done. */
  function left(z, t) { let sum = 0; const d = way(); if (!t) return 1; for (let m = 0; m < 40; m++) { const q = Math.PI * (m + 0.5); sum += 2 / q * Math.sin(q * z / d) * Math.exp(-q * q * CV * t / d / d); } return limit(sum, 0, 1); }
  function done(t) { let sum = 0; const d = way(); if (!t) return 0; for (let m = 0; m < 40; m++) { const q = Math.PI * (m + 0.5); sum += 2 / q / q * Math.exp(-q * q * CV * t / d / d); } return limit(1 - sum, 0, 1); }
  const sunk = (t) => done(t) * GIVE * thick;

  const svg = stage.svg(360, 262, 'A tower on a layer of clay with the pressure of the water in it, and beside it how far the tower has sunk over the years');
  const L = 8, R = 152, TOP = 92, M = 15, FLOOR = 240, MID = 80, PRESS = 126;
  const ground = svg.add('rect', { x: L, y: TOP - 14, width: R - L, height: 14, class: 'b area plain' });
  const clay = svg.add('rect', { x: L, y: TOP, width: R - L, class: 'f area plain' }), under = svg.add('rect', { x: L, width: R - L }), rock = svg.add('path', { class: 'f' });
  const wet = svg.add('path', { class: 'a area' }), lines = svg.add('path', { class: 'f' }), outs = [0, 1, 2, 3].map(() => svg.arrow('a bold'));
  const tower = svg.add('path', { class: 'f bold', style: 'fill:var(--card)' }), level = svg.add('path', { d: `M${L} ${TOP - 14}H${R}`, class: 'f dashed' });
  const says = [svg.add('text', { x: MID, class: 'strong middle' }, 'clay'), svg.add('text', { x: MID, class: 'middle' })];
  const plot = stage.plot({ svg, x: [0, END], y: [-40, 0], box: [206, 34, 350, 214], xStep: 20, yStep: 10, numbers: false });
  for (const v of [0, 20, 40, 60]) svg.add('text', { x: plot.X(v), y: 232, class: 'middle' }, String(v));
  svg.add('text', { x: 278, y: 250, class: 'middle' }, 'years');
  for (const v of [10, 20, 30, 40]) svg.add('text', { x: 200, y: plot.Y(-v) + 5, class: 'end' }, v === 40 ? '40 cm' : String(v));
  svg.add('text', { x: 206, y: 22 }, 'sunk');
  const goal = svg.add('path', { class: 'd dashed' });
  svg.add('path', { d: 'M276 17H310', class: 'd dashed' });
  svg.add('text', { x: 350, y: 22, class: 'd strong end' }, '90%');
  const curve = plot.curve((t) => -sunk(Math.max(0, t)), 'e bold');
  const dot = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })], pull = [svg.add('circle', { r: 14, class: 'f halo' }), svg.add('circle', { r: 8, class: 'f grip' })];
  const bottom = () => TOP + thick * M;
  function draw() {
    const b = bottom(), down = sunk(time) * 0.34, y = TOP - 14 + down;
    svg.set(clay, { height: b - TOP });
    svg.set(under, { y: b, height: FLOOR - b, class: sandy ? 'b area plain' : 'f solid plain', style: sandy ? '' : 'fill-opacity:.55' });
    svg.set(says[1], { y: Math.min(b + 31, FLOOR - 4), class: sandy ? 'middle' : 'middle on' }, sandy ? 'sand' : 'rock');
    svg.set(says[0], { y: b - 27 });
    svg.set(tower, { d: `M58 ${y}V18H102V${y}Z` });
    let d = '';
    for (let v = 30; v < 70; v += 11) d += `M66 ${v}h8M76 ${v}h8M86 ${v}h8`;
    svg.set(lines, { d });
    let p = `M${L} ${TOP}`;
    for (let k = 0; k <= 30; k++) { const z = thick * k / 30; p += `L${round(L + left(z, time) * PRESS, 1)} ${round(TOP + z * M, 1)}`; }
    svg.set(wet, { d: `${p}L${L} ${b}Z` });
    const flow = 5 + 15 * (1 - done(time));
    outs.forEach((e, i) => { const x = i % 2 ? 136 : 24, low = i > 1; e.show(false); if (!low || sandy) e.to(x, low ? b - 4 : TOP + 4, x, low ? b - 4 + flow : TOP + 4 - flow, 8); });
    curve.redo((t) => -sunk(Math.max(0, t)));
    const g = plot.Y(-0.9 * GIVE * thick);
    svg.set(goal, { d: `M206 ${g}H350` });
    for (const e of dot) svg.set(e, { cx: plot.X(time), cy: plot.Y(-sunk(time)) });
    for (const e of pull) svg.set(e, { cx: MID, cy: b });
  }
  stage.drawn(draw);
  stage.numbers(() => `After [e:${say(time, 1)} years] | ${say(thick, 1)} m of clay | ${say(sunk(time), 0)} cm sunk, ${say(done(time) * 100, 0)}% of the end`);
  const wait = (v) => { time = limit(snap(v, 0.5), 0, END); }, dig = (v) => { thick = limit(snap(v, 0.5), 3, 8); };
  stage.handle({ at: () => [plot.X(time), plot.Y(-sunk(time))], to: (x) => wait(plot.xAt(x)), axes: [{ label: 'Years after the tower was built', min: 0, max: END, step: 0.5, get: () => time, set: wait, say: (v) => `${say(v, 1)} years` }] });
  stage.handle({ at: () => [MID, bottom()], way: 'upright', to: (x, y) => dig((y - TOP) / M), axes: [{ label: 'Thickness of the clay', min: 3, max: 8, step: 0.5, get: () => thick, set: dig, say: (v) => `${say(v, 1)} m` }] });
  stage.choice({ label: 'Under the clay', options: ['Rock below', 'Sand below'], get: () => sandy, set: (i) => { sandy = i; } });
  const near = () => !stage.held && done(time) >= 0.865 && done(time) <= 0.935, put = (t, h, s) => () => { [time, thick, sandy] = [t, h, s]; stage.update(); };
  return {
    checks: { rock: () => near() && !sandy && thick === 8, sand: () => near() && !!sandy && thick === 8, thin: () => near() && !!sandy && thick === 4 },
    solve: { rock: put(54.5, 8, 0), sand: put(13.5, 8, 1), thin: put(3.5, 4, 1) },
  };
});
