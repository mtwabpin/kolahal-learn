// What animals use at rest against how heavy they are, both by powers of ten. A finger tilts a line until it lies along the measured points, and so finds the rule.
// A second one goes from animal to animal and shows how much of its own weight each has to eat in a day.
visual('biology-size-mouse', (stage) => {
  // Mass in kg and power at rest in W, as the database AnAge has them.
  const ANIMALS = [['Mouse', 0.018, 0.271], ['Hamster', 0.1082, 0.69], ['Rat', 0.2069, 1.404], ['Guinea pig', 0.6391, 2.13], ['Rabbit', 2.1679, 7.395], ['Person', 70, 82.78], ['Cow', 347, 306.77], ['Elephant', 3672, 2336.5]];
  const FOOD = 17, log = Math.log10, ME = ANIMALS[5]; // FOOD: kJ in a gram of starch
  let slope = 1, who = 5;
  const line = (x) => log(ME[2]) + slope * (x - log(ME[1]));
  /** What an animal eats in a day at rest, as a part of its own mass, if it ate starch. */
  const eats = ([, kg, watt]) => watt * 86.4 / FOOD / (kg * 1000);

  const W = 360, H = 318, RAIL = 20;
  const svg = stage.svg(W, H, 'What animals use at rest against their mass, with a line to tilt');
  const ten = (v) => (v < 0 ? String(10 ** v) : v >= 4 ? '10\u00a0000' : String(10 ** v));
  const plot = stage.plot({ svg, x: [-2.4, 4], y: [-2.4, 4], box: [48, 44, 346, 286], xStep: 2, yStep: 2, xSay: () => '', ySay: () => '' });
  const { X, Y } = plot;
  for (const v of [-2, 0, 2, 4]) {
    svg.add('text', { x: X(v), y: 304, class: v === 4 ? 'end' : 'middle' }, v === 4 ? `${ten(v)} kg` : ten(v));
    svg.add('text', { x: 42, y: Y(v) + 4, class: 'end' }, v === 4 ? '10\u00a0000' : ten(v));
  }
  svg.add('text', { x: 42, y: Y(4) + 20, class: 'end' }, 'W');
  svg.add('path', { d: `M${X(-2.4)} ${RAIL}H${X(4)}`, class: 'axis' });
  const tie = svg.add('path', { class: 'b dashed' }), rule = plot.curve(line, 'e bold');
  const dots = ANIMALS.map(([, m, p]) => svg.add('circle', { cx: X(log(m)), cy: Y(log(p)), r: 5, class: 'd dot' }));
  const name = svg.add('text', { class: 'b strong' });
  const PIE = [292, 226, 32];
  svg.add('circle', { cx: PIE[0], cy: PIE[1], r: PIE[2], class: 'f area' });
  const slice = svg.add('path', { class: 'b solid plain' });
  svg.add('text', { x: PIE[0], y: PIE[1] - PIE[2] - 9, class: 'middle' }, 'food for a day');
  const share = svg.add('text', { x: PIE[0], y: PIE[1] + 6, class: 'strong middle' });
  const grips = ['e', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  const END = -2, hold = () => [X(END), Y(line(END))], rail = () => [X(log(ANIMALS[who][1])), RAIL];
  function draw() {
    const a = ANIMALS[who], [x, y] = [X(log(a[1])), Y(log(a[2]))], e = eats(a);
    rule.redo(line);
    dots.forEach((d, i) => svg.set(d, { class: i === who ? 'b dot' : 'd dot', r: i === who ? 6.5 : 5 }));
    svg.set(tie, { d: `M${x} ${RAIL}V${y}` });
    svg.set(name, { x: who > 5 ? x - 20 : x + 20, y: RAIL + 5, class: `b strong${who > 5 ? ' end' : ''}` }, a[0]);
    const turn = e * TAU;
    svg.set(slice, { d: `M${PIE[0]} ${PIE[1]}V${PIE[1] - PIE[2]}A${PIE[2]} ${PIE[2]} 0 0 1 ${round(PIE[0] + PIE[2] * Math.sin(turn), 2)} ${round(PIE[1] - PIE[2] * Math.cos(turn), 2)}Z` });
    svg.set(share, { y: PIE[1] + PIE[2] + 17 }, `${say(e * 100, 1)}% of it`);
    [hold(), rail()].forEach(([gx, gy], i) => grips[i].forEach((g) => svg.set(g, { cx: gx, cy: gy })));
  }
  stage.drawn(draw);
  stage.numbers(() => { const [n, kg, w] = ANIMALS[who]; return `[e:The line]: 10 times as heavy, **${say(10 ** slope, 1)} times** the energy | [b:${n}]: **${say(w / kg, 1)} W** for each kilogram`; });
  const tilt = (v) => { slope = limit(snap(v, 0.01), 0.5, 1); };
  const nearest = (x) => { who = ANIMALS.reduce((best, a, i) => (Math.abs(X(log(a[1])) - x) < Math.abs(X(log(ANIMALS[best][1])) - x) ? i : best), 0); };
  stage.handle({ at: hold, way: 'upright', to: (x, y) => tilt((log(ME[2]) - plot.yAt(y)) / (log(ME[1]) - END)), axes: [{ label: 'The tilt of the line', min: 0.5, max: 1, step: 0.01, get: () => slope, set: tilt, say: () => `${say(10 ** slope, 1)} times the energy for 10 times the mass` }] });
  stage.handle({ at: rail, way: 'sideways', to: nearest, axes: [{ label: 'The animal', min: 0, max: 7, step: 1, get: () => who, set: (v) => { who = v; }, say: (v) => ANIMALS[v][0] }] });
  const go = (s, w) => () => { slope = s; who = w; stage.update(); };
  return {
    checks: { fit: () => !stage.held && slope >= 0.69 && slope <= 0.78, mouse: () => !stage.held && who === 0, elephant: () => !stage.held && who === 7 },
    solve: { fit: go(0.74, 5), mouse: go(0.74, 0), elephant: go(0.74, 7) },
  };
});
