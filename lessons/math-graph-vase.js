// A vase that a finger shapes, and the height of the water in it while a tap runs evenly. The wider it is, the slower the water rises.
visual('math-graph-vase', (stage) => {
  const TALL = 20, FLOW = 100, END = 40, U = 9, CX = 76, FLOOR = 204, GOAL = [7.5, 3, 7.5];
  let r = [4, 7, 3.5], t = 8, copy = 0;
  /** The radius at a height: straight walls between the three points. */
  const at = (h, a = r) => (h < 10 ? a[0] + (a[1] - a[0]) * h / 10 : a[1] + (a[2] - a[1]) * (h - 10) / 10);
  /** The volume up to a height in cm³: pieces of a cone. */
  const piece = (h, p, q) => Math.PI * h / 3 * (p * p + p * q + q * q);
  const volume = (h, a = r) => (h <= 10 ? piece(h, a[0], at(h, a)) : piece(10, a[0], a[1]) + piece(h - 10, a[1], at(h, a)));
  const full = (a = r) => volume(TALL, a) / FLOW;
  /** The height of the water after some seconds, found by halving. */
  function level(time, a = r) {
    if (time >= full(a)) return TALL;
    let [low, high] = [0, TALL];
    for (let i = 0; i < 24; i++) { const h = (low + high) / 2; if (volume(h, a) < time * FLOW) low = h; else high = h; }
    return (low + high) / 2;
  }
  const points = (a = r) => [...Array.from({ length: 31 }, (_, i) => [volume(i / 30 * TALL, a) / FLOW, i / 30 * TALL])];

  const svg = stage.svg(360, 246, 'A vase with water from a tap, and a graph of the height of the water over time');
  const plot = stage.plot({ svg, x: [0, END], y: [0, 22], box: [194, 6, 350, FLOOR], xStep: 10, yStep: 10, yName: 'height in cm' });
  svg.add('text', { x: 350, y: FLOOR + 34, class: 'end' }, 'time in s');
  const Y = plot.Y, wish = plot.points(points(GOAL), 'b heavy dashed'), line = plot.points(points(), 'a heavy'), over = plot.points([[0, 0]], 'a dashed');
  const water = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' }), wall = svg.add('path', { class: 'f heavy' });
  const link = svg.add('path', { class: 'a dashed' }), dot = svg.add('circle', { r: 6, class: 'a dot' });
  const jet = svg.add('path', { class: 'a bold' });
  const grips = r.map(() => { const g = svg.group({ class: 'e' }); g.add('circle', { r: 14, class: 'halo' }); g.add('circle', { r: 8, class: 'grip' }); return g; });
  const outline = (to) => {
    const hs = [0, 10, 20].filter((h) => h < to).concat(to);
    const side = (s) => hs.map((h) => `${round(CX + s * at(h) * U, 1)} ${round(Y(h), 1)}`);
    return `M${side(-1).reverse().join('L')}L${side(1).join('L')}`;
  };
  function draw() {
    const h = level(t), run = t > full();
    svg.show(wish.e, copy === 1);
    line.redo(points());
    over.redo([[full(), TALL], [END, TALL]]);
    svg.set(wall, { d: outline(TALL) });
    svg.set(water, { d: `${outline(Math.max(h, 0.01))}Z` });
    // Not over the numbers of the axis.
    svg.set(link, { d: `M${CX + at(h) * U} ${Y(h)}H170M192 ${Y(h)}H${plot.X(t)}` });
    svg.set(dot, { cx: plot.X(t), cy: Y(h) });
    svg.set(jet, { d: `M${CX} 0V${Y(h)}` });
    svg.set(wall, { class: `${run ? 'a' : 'f'} heavy` });
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${CX + r[i] * U} ${Y(i * 10)})` }));
  }
  stage.drawn(draw);
  const setR = (i, v) => { r[i] = limit(snap(v, 0.5), 3, 7.5); };
  ['bottom', 'middle', 'top'].forEach((name, i) => stage.handle({
    at: () => [CX + r[i] * U, Y(i * 10)], way: 'sideways', to: (x) => setR(i, (x - CX) / U),
    axes: [{ label: `Radius at the ${name}`, min: 3, max: 7.5, step: 0.5, get: () => r[i], set: (v) => setR(i, v), say: (v) => `${say(v)} cm` }],
  }));
  stage.slider({ label: 'Time the tap runs', color: 'a', min: 0, max: END, step: 0.5, get: () => t, set: (v) => { t = v; }, say: (v) => `${say(v)} s, water ${say(level(v), 1)} cm high${v > full() ? ', runs over' : ''}` });
  stage.choice({ label: 'What to do', options: ['Shape it freely', 'Copy the dashed curve'], get: () => copy, set: (i) => { copy = i; } });
  const set = (list, c = 0) => () => { [r, copy] = [[...list], c]; stage.update(); };
  return {
    checks: {
      straight: () => !stage.held && r[0] === r[1] && r[1] === r[2],
      flatter: () => !stage.held && r[0] < r[1] && r[1] < r[2],
      copy: () => !stage.held && copy === 1 && r.every((v, i) => Math.abs(v - GOAL[i]) <= 0.5),
    },
    solve: { straight: set([5, 5, 5]), flatter: set([3, 5, 7.5]), copy: set(GOAL, 1) },
  };
});
