// Two independent chances as strips that cross in a square of area 1: one as wide as the first chance, one as high as the second.
visual('math-crossing-strips', (stage) => {
  const LEFT = 16, TOP = 52, SIDE = 240, RIGHT = LEFT + SIDE, BOTTOM = TOP + SIDE;
  let a = 0.3, b = 0.6, which = 0;
  // Each choice has its button, its name, and says which of the four parts belong to it: [A happens, B happens].
  const CHOICES = [
    ['And', 'A and B', (x, y) => x && y], ['Or', 'A or B', (x, y) => x || y], ['Not A', 'not A', (x) => !x], ['Neither', 'neither', (x, y) => !x && !y],
  ];
  const parts = () => [[true, true], [true, false], [false, true], [false, false]].map(([x, y]) => ({ x, y, area: (x ? a : 1 - a) * (y ? b : 1 - b) }));
  const chance = () => parts().filter((p) => CHOICES[which][2](p.x, p.y)).reduce((s, p) => s + p.area, 0);

  const svg = stage.svg(360, 306, 'A square of 100 small squares. A strip from the left stands for A, a strip from below for B');
  const shapes = svg.group(), grid = svg.group(), over = svg.group();
  for (let k = 0; k <= 10; k++) {
    const p = k * SIDE / 10;
    grid.add('line', { x1: LEFT + p, x2: LEFT + p, y1: TOP, y2: BOTTOM, style: 'stroke:var(--card);stroke-width:1' });
    grid.add('line', { x1: LEFT, x2: RIGHT, y1: TOP + p, y2: TOP + p, style: 'stroke:var(--card);stroke-width:1' });
  }
  const gripA = () => [LEFT + a * SIDE, TOP - 18], gripB = () => [RIGHT + 18, BOTTOM - b * SIDE];

  function draw() {
    shapes.clear();
    over.clear();
    const x = LEFT + a * SIDE, y = BOTTOM - b * SIDE;
    shapes.add('rect', { x: LEFT, y: TOP, width: SIDE, height: SIDE, class: 'f area plain', style: 'fill-opacity:.12' });
    for (const p of parts()) {
      const box = { x: p.x ? LEFT : x, y: p.y ? y : TOP, width: p.x ? a * SIDE : (1 - a) * SIDE, height: p.y ? b * SIDE : (1 - b) * SIDE };
      if (CHOICES[which][2](p.x, p.y)) shapes.add('rect', { ...box, class: 'd area plain', style: 'fill-opacity:.6' });
      const words = p.x && p.y ? 'both' : p.x ? 'only A' : p.y ? 'only B' : 'neither';
      if (box.width > 60 && box.height > 22) over.add('text', { x: box.x + box.width / 2, y: box.y + box.height / 2 + 5, class: 'on middle', style: CHOICES[which][2](p.x, p.y) ? 'stroke:color-mix(in srgb, var(--good) 65%, var(--card));stroke-width:6' : 'fill:var(--text)' }, words);
    }
    // The strips themselves, by their outlines, so that they show over any color.
    shapes.add('rect', { x: LEFT, y: TOP, width: a * SIDE, height: SIDE, class: 'a area bold', style: 'fill-opacity:.16' });
    shapes.add('rect', { x: LEFT, y, width: SIDE, height: b * SIDE, class: 'b area bold', style: 'fill-opacity:.16' });
    const [ax, ay] = gripA(), [bx, by] = gripB();
    over.add('line', { x1: ax, x2: ax, y1: ay, y2: TOP, class: 'a bold' });
    over.add('line', { x1: RIGHT, x2: bx, y1: by, y2: by, class: 'b bold' });
    for (const [cx, cy, c] of [[ax, ay, 'a'], [bx, by, 'b']]) {
      over.add('circle', { cx, cy, r: 14, class: `${c} halo` });
      over.add('circle', { cx, cy, r: 8, class: `${c} grip` });
    }
    over.add('text', { x: ax + 20, y: ay + 2, class: 'a strong' }, `A ${say(a)}`);
    over.add('text', { x: bx + 20, y: by + 5, class: 'b strong' }, `B ${say(b)}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Chance of [d:${CHOICES[which][1]}] ${is(chance())}`);
  const to = (v) => limit(snap(v, 0.1), 0.1, 0.9);
  stage.handle({ at: gripA, way: 'sideways', to: (x) => { a = to((x - LEFT) / SIDE); }, axes: [{ label: 'Chance of A', min: 0.1, max: 0.9, step: 0.1, get: () => a, set: (v) => { a = to(v); } }] });
  stage.handle({ at: gripB, way: 'upright', to: (x, y) => { b = to((BOTTOM - y) / SIDE); }, axes: [{ label: 'Chance of B', min: 0.1, max: 0.9, step: 0.1, get: () => b, set: (v) => { b = to(v); } }] });
  stage.choice({ label: 'What is colored', options: CHOICES.map(([name]) => name), get: () => which, set: (i) => { which = i; } });
  const go = (i, x, y) => () => { [which, a, b] = [i, x, y]; stage.update(); }, near = (v, w) => Math.abs(v - w) < 0.001;
  return {
    checks: { both: () => which === 0 && near(chance(), 0.4), or: () => which === 1 && near(a, 0.5) && near(chance(), 0.7), neither: () => which === 3 && near(chance(), 0.01) },
    solve: { both: go(0, 0.5, 0.8), or: go(1, 0.5, 0.4), neither: go(3, 0.9, 0.9) },
  };
});
