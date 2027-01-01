// Growth with a limit: how fast news spreads among 100 people is an area, of those who know it by those who don't.
visual('math-growth-logistic', (stage) => {
  const K = 100, R = 0.8, SIDE = 172, LEFT = 12, TOP = 16, FOOT = TOP + SIDE, MID = 5; // R for each day. Half know it on day 5
  let know = 20;
  const speed = (n = know) => R * n * (1 - n / K), day = (n = know) => MID + Math.log(n / (K - n)) / R, number = (t) => K / (1 + Math.exp(-R * (t - MID)));
  const y = (n) => FOOT - n / K * SIDE, corner = () => [LEFT + (K - know) / K * SIDE, y(know)];

  const svg = stage.svg(360, 226, 'A rectangle with the number who know the news as its height and the number who do not as its width, beside the curve over time');
  svg.add('rect', { x: LEFT, y: TOP, width: SIDE, height: SIDE, class: 'grid' });
  svg.add('line', { x1: LEFT, y1: TOP, x2: LEFT + SIDE, y2: FOOT, class: 'f dashed' });
  const plot = stage.plot({ svg, x: [0, 10], y: [0, K], box: [210, TOP, 350, FOOT], xStep: 5, yStep: 50, ySay: () => '' });
  svg.add('line', { x1: plot.left, x2: plot.right, y1: TOP, y2: TOP, class: 'd dashed bold' });
  svg.add('text', { x: (plot.left + plot.right) / 2, y: FOOT + 33, class: 'middle' }, 'days');
  svg.add('text', { x: plot.left - 4, y: TOP + 5, class: 'd end' }, '100');
  plot.curve(number, 'e bold');
  const box = svg.add('rect', { x: LEFT, class: 'c area plain' }), high = svg.add('line', { x1: LEFT, x2: LEFT, y2: FOOT, class: 'a heavy' }), wide = svg.add('line', { x1: LEFT, y1: FOOT, y2: FOOT, class: 'b heavy' });
  const level = svg.add('line', { class: 'f dashed' }), slope = svg.add('line', { class: 'c heavy' }), dot = svg.add('circle', { r: 6, class: 'e dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const rest = svg.add('text', { y: FOOT + 19, class: 'b strong middle' }), count = svg.add('text', { x: LEFT + 9, class: 'a strong' });
  stage.drawn(() => {
    const [x, h] = corner(), t = day(), [px, py] = [plot.X(t), plot.Y(know)];
    svg.set(box, { y: h, width: x - LEFT, height: FOOT - h });
    svg.set(high, { y1: h });
    svg.set(wide, { x2: x });
    svg.set(level, { x1: x, x2: px, y1: h, y2: h });
    // The slope, as long on the curve at every place.
    const [ux, uy] = [plot.X(1) - plot.X(0), -(plot.Y(0) - plot.Y(speed()))], l = 30 / Math.hypot(ux, uy);
    svg.set(slope, { x1: px - ux * l, y1: py - uy * l, x2: px + ux * l, y2: py + uy * l });
    svg.set(dot, { cx: px, cy: py });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: h });
    svg.set(rest, { x: Math.max(LEFT + 12, (LEFT + x) / 2) }, K - know);
    // Beside its side, inside the rectangle where there is room, and above it where it is flat.
    const flat = FOOT - h < 34;
    svg.set(count, { y: flat ? h - 9 : (h + FOOT) / 2 + 5 }, know);
    svg.show(count, x - LEFT > 46);
  });
  stage.numbers(() => `[a:${know} know] | [b:${K - know} don't] | [c:speed ${say(speed(), 1)} a day]`);
  const set = (n) => { know = limit(Math.round(n), 2, 98); };
  stage.handle({
    at: corner, to: (x, py) => set(((FOOT - py) / SIDE + 1 - (x - LEFT) / SIDE) * K / 2),
    axes: [{ label: 'How many know the news', min: 2, max: 98, step: 1, get: () => know, set, say: () => `${know}, and the speed is ${say(speed(), 1)} a day` }],
  });
  const go = (n) => () => { set(n); stage.update(); };
  return { checks: { most: () => know === 50, twin: () => know === 90, early: () => know <= 4 }, solve: { most: go(50), twin: go(90), early: go(3) } };
});
