// Water into a bath and out of it, two minutes at a time, and how much is in it: the area of the one graph is the height of the other, and its height is the slope.
visual('math-graph-bath', (stage) => {
  const N = 4, EACH = 2, MOST = 20;
  let flow = [15, 5, 0, -10];
  /** [minutes, liters] at each bend. Nothing runs out of an empty bath, so such a piece ends early. */
  function amounts(list = flow) {
    const out = [[0, 0]];
    list.forEach((f, i) => {
      const now = out.at(-1)[1], next = now + f * EACH;
      if (next < 0 && now > 0) out.push([i * EACH + now / -f, 0]);
      out.push([(i + 1) * EACH, Math.max(0, next)]);
    });
    return out;
  }
  const end = () => amounts().at(-1)[1], at = (min) => amounts().find(([t]) => t === min)[1];
  const svg = stage.svg(360, 328, 'The flow of water in liters per minute over time, below it the water in the bath, and the bath');
  const say2 = (v) => (v > 0 ? `+${v}` : say(v));
  const rate = stage.plot({ svg, x: [0, 8], y: [-22, 22], box: [38, 22, 290, 150], xStep: 1, yStep: 10, numbers: false });
  const amount = stage.plot({ svg, x: [0, 8], y: [0, 160], box: [38, 196, 290, 302], xStep: 1, yStep: 40, numbers: false });
  for (const v of [-20, -10, 0, 10, 20]) svg.add('text', { x: 32, y: rate.Y(v) + 4, class: 'end' }, say2(v));
  for (const v of [0, 40, 80, 120, 160]) svg.add('text', { x: 32, y: amount.Y(v) + 4, class: 'end' }, v);
  for (const v of [2, 4, 6, 8]) svg.add('text', { x: amount.X(v), y: 320, class: 'middle' }, v === 8 ? '8 min' : v);
  svg.add('text', { x: 8, y: 11, class: 'a strong' }, 'Flow in L/min');
  svg.add('text', { x: 8, y: 182, class: 'd strong' }, 'Water in the bath in L');
  const bars = flow.map(() => [svg.add('path', { class: 'a area plain' }), svg.add('path', { class: 'a bold' })]);
  // One square of the grid, to say what it is worth.
  svg.add('rect', { x: 306, y: 30, width: rate.X(1) - rate.X(0), height: rate.Y(0) - rate.Y(10), class: 'a area' });
  ['one box', '= 10 L'].forEach((w, i) => svg.add('text', { x: 325, y: 76 + i * 16, class: 'a middle' }, w));
  const line = amount.points(amounts(), 'd heavy');
  // The bath from its end: as high as the lower graph.
  const [TOP, LOW] = [amount.Y(160), amount.Y(0)], water = svg.add('path', { class: 'd area plain', style: 'fill-opacity:.5' });
  svg.add('path', { d: `M304 ${TOP}V${LOW}H350V${TOP}`, class: 'f heavy' });
  const link = svg.add('path', { class: 'd dashed' }), have = svg.add('text', { x: 327, class: 'd strong middle' });
  const grips = flow.map(() => { const g = svg.group({ class: 'a' }); g.add('circle', { r: 14, class: 'halo' }); g.add('circle', { r: 8, class: 'grip' }); return g; });

  function draw() {
    const list = amounts();
    flow.forEach((f, i) => {
      const from = i * EACH, now = list.find(([t]) => t === from)[1], lasts = f < 0 ? Math.min(EACH, now / -f) : EACH;
      svg.set(bars[i][0], { d: `M${rate.X(from)} ${rate.Y(0)}V${rate.Y(f)}H${rate.X(from + lasts)}V${rate.Y(0)}Z` });
      svg.set(bars[i][1], { d: `M${rate.X(from)} ${rate.Y(f)}H${rate.X(from + EACH)}`, class: `a bold${lasts < EACH ? ' dashed' : ''}` });
      svg.set(grips[i].root, { transform: `translate(${rate.X(from + 1)} ${rate.Y(f)})` });
    });
    line.redo(list);
    const y = amount.Y(end());
    svg.set(water, { d: `M306 ${y}H348V${LOW - 2}H306Z` });
    svg.set(link, { d: `M${amount.X(8)} ${y}H304` });
    svg.set(have, { y: limit(y - 8, TOP - 8, LOW - 8) }, `${say(end())} L`);
  }
  stage.drawn(draw);
  const set = (i, v) => { flow[i] = limit(snap(v, 5), -MOST, MOST); };
  flow.forEach((_, i) => stage.handle({
    at: () => [rate.X(i * EACH + 1), rate.Y(flow[i])], way: 'upright', to: (x, y) => set(i, rate.yAt(y)),
    axes: [{ label: `Flow from ${i * EACH} to ${i * EACH + EACH} minutes`, min: -MOST, max: MOST, step: 5, get: () => flow[i], set: (v) => set(i, v), say: (v) => `${say2(v)} liters per minute` }],
  }));
  const to = (...list) => () => { flow = list; stage.update(); };
  return {
    checks: {
      eighty: () => !stage.held && end() === 80,
      story: () => !stage.held && at(4) === 40 && at(6) === 40 && end() === 0,
    },
    solve: { eighty: to(15, 15, 10, 0), story: to(15, 5, 0, -20) },
  };
});
