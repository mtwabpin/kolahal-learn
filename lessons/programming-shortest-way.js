// The shortest way: a wave runs from the start along all roads at once. Who is reached first by it is reached the shortest way.
visual('programming-shortest-way', (stage) => {
  const W = 360, H = 262, GOAL = 'Z';
  const PLACES = { A: [32, 132], B: [104, 44], C: [112, 216], D: [182, 128], E: [250, 42], F: [214, 222], H: [312, 214], Z: [326, 112] };
  const ROADS = [['A', 'B', 2], ['A', 'C', 4], ['B', 'D', 3], ['B', 'E', 9], ['C', 'D', 3], ['C', 'F', 3], ['D', 'E', 2], ['D', 'F', 6], ['E', 'Z', 3], ['F', 'H', 2], ['H', 'Z', 5]];
  let mode = 0, from = 'A', wave = 0; // mode 0: each road counts as 1. mode 1: its minutes count
  const long = (road) => (mode ? road[2] : 1);
  /** How far each place is from the start, and from where it is reached: always go on from the nearest place that isn't done. */
  function ways() {
    const far = { [from]: 0 }, by = {}, done = new Set();
    for (;;) {
      const next = Object.keys(far).filter((p) => !done.has(p)).sort((p, q) => far[p] - far[q])[0];
      if (!next) return { far, by };
      done.add(next);
      for (const road of ROADS.filter((r) => r[0] === next || r[1] === next)) {
        const other = road[0] === next ? road[1] : road[0], there = far[next] + long(road);
        if (!(other in far) || there < far[other]) { far[other] = there; by[other] = next; }
      }
    }
  }
  const svg = stage.svg(W, H, 'A map of eight places and the roads between them, with a wave that spreads from the start');
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    const { far, by } = ways(), there = far[GOAL] <= wave + 1e-9, route = new Set();
    if (there) for (let p = GOAL; by[p]; p = by[p]) route.add([p, by[p]].sort().join(''));
    for (const road of ROADS) {
      const [a, b] = road, [x1, y1] = PLACES[a], [x2, y2] = PLACES[b], l = long(road);
      shapes.add('line', { x1, y1, x2, y2, class: 'grid', style: 'stroke-width:6' });
      // The wave comes into a road from both of its ends, each from when it was there.
      for (const [p, xa, ya, xb, yb] of [[a, x1, y1, x2, y2], [b, x2, y2, x1, y1]]) {
        const part = limit((wave - far[p]) / l, 0, 1);
        if (part > 0) shapes.add('line', { x1: xa, y1: ya, x2: xa + (xb - xa) * part, y2: ya + (yb - ya) * part, class: 'a', style: 'stroke-width:6;stroke-opacity:.5' });
      }
      if (route.has([a, b].sort().join(''))) shapes.add('line', { x1, y1, x2, y2, class: 'd', style: 'stroke-width:6' });
      if (mode) shapes.add('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + 5, class: 'middle', style: 'fill:var(--text);stroke-width:7px;font-weight:600' }, road[2]);
    }
    for (const [name, [x, y]] of Object.entries(PLACES)) {
      const on = far[name] <= wave + 1e-9, c = name === from ? 'e' : on ? (name === GOAL ? 'd' : 'a') : 'f';
      shapes.add('circle', { cx: x, cy: y, r: 17, class: 'plain', style: 'fill:var(--card)' });
      shapes.add('circle', { cx: x, cy: y, r: 17, class: `${c} ${on ? 'area bold' : ''}` });
      if (name === from) shapes.add('circle', { cx: x, cy: y, r: 22, class: 'e halo' });
      shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:15px;font-weight:600' }, name);
      if (on && name !== from) shapes.add('text', { x, y: y > 130 ? y + 36 : y - 24, class: `${c} strong middle` }, say(far[name]));
    }
    shapes.add('text', { x: PLACES[from][0], y: PLACES[from][1] + (PLACES[from][1] > 130 ? 38 : -28), class: 'e middle' }, 'start');
    if (!there) shapes.add('text', { x: PLACES[GOAL][0], y: PLACES[GOAL][1] - 24, class: 'middle' }, 'goal');
  }
  stage.drawn(draw);
  const all = Object.keys(PLACES).filter((p) => p !== GOAL);
  stage.handle({
    at: () => PLACES[from],
    to: (x, y) => { from = [...all].sort((p, q) => Math.hypot(PLACES[p][0] - x, PLACES[p][1] - y) - Math.hypot(PLACES[q][0] - x, PLACES[q][1] - y))[0]; },
    axes: [{ label: 'Where to start', min: 0, max: all.length - 1, step: 1, get: () => all.indexOf(from), set: (v) => { from = all[v]; }, say: (v) => all[v] }],
  });
  const unit = (v) => (mode ? `${say(v)} min` : `${say(v)} ${v === 1 ? 'road' : 'roads'}`);
  stage.numbers(() => {
    const { far, by } = ways();
    if (far[GOAL] > wave + 1e-9) return 'Z is not reached yet';
    const way = [GOAL];
    while (by[way[0]]) way.unshift(by[way[0]]);
    return `[d:${way.join(' ')}] | ${unit(far[GOAL])}${mode ? `, ${way.length - 1} ${way.length === 2 ? 'road' : 'roads'}` : ''}`;
  });
  // One slider for both ways to count: a fifteenth of it is a minute, or a third of a road.
  stage.slider({ label: 'How far the wave has come', color: 'a', min: 0, max: 15, step: 0.5, get: () => (mode ? wave : wave * 3), set: (v) => { wave = mode ? v : v / 3; }, say: () => (mode ? `${say(wave, 1)} min` : `${say(wave, 1)} ${wave === 1 ? 'road' : 'roads'}`) });
  stage.choice({ label: 'What counts', options: ['Count roads', 'Count minutes'], get: () => mode, set: (i) => { if (i !== mode) wave = 0; mode = i; } });
  const reached = () => ways().far[GOAL] <= wave + 1e-9;
  const set = (m, p, w) => () => { [mode, from, wave] = [m, p, w]; stage.update(); };
  return {
    checks: { roads: () => mode === 0 && from === 'A' && reached(), minutes: () => mode === 1 && from === 'A' && reached(), seven: () => !stage.held && mode === 1 && from === 'F' && reached() },
    solve: { roads: set(0, 'A', 3), minutes: set(1, 'A', 10), seven: set(1, 'F', 7) },
  };
});
