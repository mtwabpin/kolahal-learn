// Power and energy: how long a kettle, a lamp and a charger run in a day, pulled by the finger, and the energy of each as squares.
visual('physics-energy-squares', (stage) => {
  const LEFT = 20, RIGHT = 296, SQUARE = 10, ROW = 25, STEP = 13;
  // time and most are in hours. One square is 10 Wh, so each step of the time gives whole squares.
  const things = [
    { name: 'Kettle', watts: 2000, time: 0.05, most: 0.5, step: 0.05, y: 0, end: '30 min' },
    { name: 'LED lamp', watts: 10, time: 4, most: 24, step: 1, y: 128, end: '24 h' },
    { name: 'Phone charger', watts: 20, time: 1, most: 4, step: 0.5, y: 216, end: '4 h' },
  ];
  const energy = (t) => Math.round(t.watts * t.time), total = () => things.reduce((s, t) => s + energy(t), 0);
  const kwh = (wh) => `${say(wh / 1000)} kWh`;
  const long = (t) => (t.most < 1 ? `${say(t.time * 60, 0)} min` : `${say(t.time, 1)} h`);
  const X = (t) => LEFT + (RIGHT - LEFT) * t.time / t.most;

  const svg = stage.svg(360, 298, 'A kettle, a lamp and a charger, how long each runs in a day, and the energy it takes as squares');
  for (const t of things) {
    const name = svg.add('text', { x: 8, y: t.y + 16, class: 'strong' }, t.name);
    svg.add('text', { x: 8 + name.getComputedTextLength() + 10, y: t.y + 16, class: 'a strong' }, `${t.watts} W`);
    t.words = svg.add('text', { x: 352, y: t.y + 16, class: 'd strong end' });
    svg.add('line', { x1: LEFT, x2: RIGHT, y1: t.y + 42, y2: t.y + 42, class: 'axis' });
    for (let k = 0; k <= 6; k++) svg.add('line', { x1: LEFT + k / 6 * (RIGHT - LEFT), x2: LEFT + k / 6 * (RIGHT - LEFT), y1: t.y + 42, y2: t.y + 47, class: 'axis' });
    t.last = svg.add('text', { x: 352, y: t.y + 47, class: 'end' }, t.end);
    t.bar = svg.add('path', { class: 'b', style: 'stroke-width:8' });
    t.squares = svg.group();
    t.grip = [svg.add('circle', { cy: t.y + 42, r: 14, class: 'b halo' }), svg.add('circle', { cy: t.y + 42, r: 8, class: 'b grip' })];
    // It covers the line behind the label, which would look like a minus.
    t.cover = svg.add('rect', { y: t.y + 34, height: 15, style: 'fill:var(--card);stroke:none' });
    t.label = svg.add('text', { y: t.y + 47, class: 'b strong' });
  }
  function draw() {
    for (const t of things) {
      const x = X(t), count = energy(t) / SQUARE;
      svg.set(t.bar, { d: `M${LEFT} ${t.y + 42}H${x}` });
      for (const g of t.grip) svg.set(g, { cx: x });
      svg.set(t.label, { x: x + 18 }, long(t));
      const wide = t.label.getComputedTextLength() + 8;
      svg.set(t.cover, { x: x + 14, width: wide });
      svg.show(t.last, x + 14 + wide < 306);
      svg.set(t.words, {}, kwh(energy(t)));
      if (t.count === count) continue;
      t.count = count;
      t.squares.clear();
      for (let i = 0; i < count; i++) t.squares.add('rect', { x: LEFT + i % ROW * STEP - 2, y: t.y + 64 + Math.floor(i / ROW) * STEP, width: 10, height: 10, rx: 2, class: 'd area' });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `One [d:square] is 0.01 kWh | **Together ${kwh(total())}**`);
  for (const t of things) {
    const set = (v) => { t.time = limit(snap(v, t.step), 0, t.most); };
    stage.handle({
      at: () => [X(t), t.y + 42], way: 'sideways', to: (x) => set((x - LEFT) / (RIGHT - LEFT) * t.most),
      axes: [{ label: `Time a day: ${t.name}`, min: 0, max: t.most, step: t.step, get: () => t.time, set, say: () => long(t) }],
    });
  }
  const set = (...times) => () => { times.forEach((v, i) => { things[i].time = v; }); stage.update(); };
  return {
    checks: { same: () => energy(things[0]) === 100 && energy(things[1]) === 100, half: () => total() === 500 },
    solve: { same: set(0.05, 10, 1), half: set(0.2, 6, 2) },
  };
});
