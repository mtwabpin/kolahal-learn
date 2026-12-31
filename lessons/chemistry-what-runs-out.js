// The limiting reactant: two rows of ingredients over each other. Each column is one portion of the recipe, and the
// shorter row says how many columns get full.
visual('chemistry-what-runs-out', (stage) => {
  const SCENES = [
    { a: ['Bread', 'b', 2], b: ['Cheese', 'e', 1], out: ['Sandwiches', 1], start: [10, 3] },
    { a: ['H₂', 'c', 2], b: ['O₂', 'a', 1], out: ['H₂O', 2], start: [6, 5] },
    { a: ['H₂', 'c', 3], b: ['N₂', 'd', 1], out: ['NH₃', 2], start: [6, 4] },
  ];
  const W = 360, H = 292, LEFT = 10, COLUMN = 43, COLUMNS = 7, ROWS = [58, 156, 252];
  let scene = 0, has = [...SCENES[0].start];
  const recipe = () => SCENES[scene], needs = (i) => (i ? recipe().b : recipe().a)[2];
  const portions = () => Math.min(...[0, 1].map((i) => Math.floor(has[i] / needs(i))));
  const over = (i) => has[i] - portions() * needs(i), made = () => portions() * recipe().out[1];

  const svg = stage.svg(W, H, 'Two rows of ingredients, and below them what is made of the full columns');
  const picture = svg.group();
  const wide = (i) => COLUMN / needs(i), end = (i) => [LEFT + has[i] * wide(i) + 16, ROWS[i]];
  const ball = (x, y, r, color, g = picture) => g.add('circle', { cx: x, cy: y, r, class: `${color} dot`, style: 'stroke-width:1.5' });
  function thing(i, x, y, g) {
    const color = (i ? recipe().b : recipe().a)[1], w = wide(i);
    if (scene === 0) g.add('rect', { x: x - w / 2 + 2.5, y: y - 21, width: w - 5, height: 42, rx: i ? 3 : 7, class: `${color} area` });
    else if (i) { ball(x, y - 9, 10, color, g); ball(x, y + 9, 10, color, g); } else { ball(x, y - 6, 6.5, color, g); ball(x, y + 6, 6.5, color, g); }
  }
  function product(x, y) {
    if (scene === 0) {
      for (const [dy, color, h] of [[-12, 'b', 9], [-2, 'e', 5], [4, 'b', 9]]) picture.add('rect', { x: x - 17, y: y + dy, width: 34, height: h, rx: 3, class: `${color} area` });
      return;
    }
    for (const dy of [-12, 13]) {
      const arms = scene === 1 ? [[-9, 5], [9, 5]] : [[-10, 5], [10, 5], [0, -9]];
      for (const [a, b] of arms) ball(x + a, y + dy + b, 5, 'c');
      ball(x, y + dy, 8, scene === 1 ? 'a' : 'd');
    }
  }
  function draw() {
    picture.clear();
    const full = portions(), { a, b, out } = recipe();
    // The full columns, as one field down to what they make.
    if (full) picture.add('rect', { x: LEFT, y: ROWS[0] - 27, width: full * COLUMN, height: ROWS[1] - ROWS[0] + 54, rx: 8, class: 'e area plain', style: 'fill-opacity:.14' });
    for (let k = 0; k <= COLUMNS; k++) picture.add('line', { x1: LEFT + k * COLUMN, x2: LEFT + k * COLUMN, y1: ROWS[0] - 27, y2: ROWS[1] + 27, class: 'grid' });
    [a, b].forEach(([name, color], i) => {
      picture.add('text', { x: LEFT, y: ROWS[i] - 34, class: `${color} strong` }, `${name}: ${has[i]}`);
      const used = picture.group(), rest = picture.group({ opacity: 0.45 });
      for (let k = 0; k < has[i]; k++) thing(i, LEFT + (k + 0.5) * wide(i), ROWS[i], k < full * needs(i) ? used : rest);
      const [cx, cy] = end(i);
      picture.add('circle', { cx, cy, r: 14, class: 'e halo' });
      picture.add('circle', { cx, cy, r: 8, class: 'e grip' });
    });
    picture.add('text', { x: LEFT, y: ROWS[2] - 34, class: 'strong' }, `${out[0]}: ${made()}`);
    for (let k = 0; k < full; k++) product(LEFT + (k + 0.5) * COLUMN, ROWS[2]);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const left = [recipe().a, recipe().b].map(([name, color], i) => (over(i) ? `[${color}:${name}] ${over(i)}` : null)).filter(Boolean);
    return left.length ? `Left over: ${left.join(', ')}` : '**Nothing is left over**';
  });
  for (const i of [0, 1]) {
    const most = () => COLUMNS * needs(i), set = (v) => { has[i] = limit(Math.round(v), 0, most()); };
    stage.handle({
      at: () => end(i), way: 'sideways', to: (x) => set((x - 16 - LEFT) / wide(i)),
      axes: [{ label: `How many in the ${i ? 'lower' : 'upper'} row`, min: 0, max: COLUMNS * (i ? 1 : 3), step: 1, get: () => has[i], set, say: (v) => `${v} ${(i ? recipe().b : recipe().a)[0]}` }],
    });
  }
  const choose = (k) => { scene = k; has = [...SCENES[k].start]; };
  stage.choice({ label: 'What is made', options: ['Sandwiches', 'Water', 'Ammonia'], get: () => scene, set: choose });
  const put = (k, a, b) => () => { if (scene !== k) choose(k); has = [a, b]; stage.update(); };
  return {
    checks: {
      bread: () => scene === 0 && has[0] === 10 && has[1] === 5,
      water: () => scene === 1 && made() === 8 && !over(0) && !over(1),
      ammonia: () => scene === 2 && made() === 6 && !over(0) && over(1) === 1,
    },
    solve: { bread: put(0, 10, 5), water: put(1, 8, 4), ammonia: put(2, 9, 4) },
  };
});
