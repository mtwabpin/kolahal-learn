// From the source to the light of a lamp: a load of 100 squares of energy is pulled along, and at each station some fall off as heat.
visual('physics-hundred-squares', (stage) => {
  // What part goes on at each station. Typical values, see the lesson's small print.
  const SOURCES = [['Coal', 0.4], ['Gas', 0.6], ['Water', 0.9], ['Sunlight', 0.2]], WIRES = 0.93, LAMPS = [['Old bulb', 0.05], ['LED lamp', 0.4]];
  let source = 0, lamp = 0, at = 34;
  const left = () => { const a = 100 * SOURCES[source][1], b = a * WIRES, c = b * LAMPS[lamp][1]; return [100, a, b, c].map(Math.round); };

  const GATES = [118, 207, 292], FROM = 34, TO = 326, TOP = 44, PITCH = 6, SIDE = 30, GRIP = 128, PILE = 262;
  const svg = stage.svg(360, 292, 'A load of 100 squares between a source and a lamp, with three stations. Under each is a heap of the squares that were lost there');
  const gone = () => GATES.filter((x) => at > x).length;
  svg.add('line', { x1: 4, x2: 356, y1: GRIP, y2: GRIP, class: 'axis' });
  const names = GATES.map((x, i) => {
    svg.add('line', { x1: x, x2: x, y1: 24, y2: PILE, class: 'f dashed' });
    svg.add('line', { x1: x - 34, x2: x + 34, y1: PILE + 1, y2: PILE + 1, class: 'axis' });
    return svg.add('text', { x, y: 16, class: 'strong middle' }, ['', 'wires', ''][i]);
  });
  const lost = GATES.map((x) => svg.add('text', { x, y: PILE + 20, class: 'c strong middle' }));
  const grip = [svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' })];
  const squares = Array.from({ length: 100 }, () => svg.add('rect', { width: PITCH - 1, height: PITCH - 1, rx: 1 }));
  const count = svg.add('text', { y: TOP - 6, class: 'strong middle' });

  function draw() {
    const parts = left(), k = gone(), now = parts[k], color = ['b', 'a', 'a', 'd'][k];
    // The last squares fall first: number i is lost at the first station that lets no more than i pass.
    const heap = [0, 0, 0];
    squares.forEach((s, i) => {
      if (i < now) { svg.set(s, { x: at - SIDE + i % 10 * PITCH, y: TOP + Math.floor(i / 10) * PITCH, class: `${color} solid plain` }); return; }
      let g = 0;
      while (i < parts[g + 1]) g++;
      const n = heap[g]++;
      svg.set(s, { x: GATES[g] - SIDE + n % 10 * PITCH, y: PILE - PITCH - Math.floor(n / 10) * PITCH, class: 'c solid plain' });
    });
    svg.set(count, { x: limit(at, 20, 340) }, now);
    // A name or a number that the load's own number would cover gives way.
    svg.set(names[0], {}, 'power station');
    svg.set(names[2], {}, LAMPS[lamp][0]);
    lost.forEach((t, i) => svg.set(t, {}, i < k ? `−${parts[i] - parts[i + 1]}` : ''));
    for (const g of grip) svg.set(g, { cx: at });
  }
  stage.drawn(draw);
  const what = () => ['in the source', 'electric energy', 'electric energy at home', 'light'][gone()];
  stage.numbers(() => `**${left()[gone()]} of 100** ${what()}`);
  const put = (x) => { at = Math.round(limit(x, FROM, TO)); };
  stage.handle({
    at: () => [at, GRIP], way: 'sideways', to: put,
    axes: [{ label: 'The load, from the source to the lamp', min: FROM, max: TO, step: 1, get: () => at, set: put, say: () => `${left()[gone()]} of 100, ${what()}` }],
  });
  stage.choice({ label: 'Source', options: SOURCES.map((s) => s[0]), get: () => source, set: (i) => { source = i; } });
  stage.choice({ label: 'Lamp', options: LAMPS.map((l) => l[0]), get: () => lamp, set: (i) => { lamp = i; } });
  const there = () => at > GATES[2] + 15, solve = (s, l) => () => { source = s; lamp = l; put(TO); stage.update(); };
  return {
    checks: { arrive: there, ten: () => there() && left()[3] >= 10, best: () => there() && source === 2 && lamp === 0 },
    solve: { arrive: solve(0, 0), ten: solve(0, 1), best: solve(2, 0) },
  };
});
