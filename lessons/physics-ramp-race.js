// Rolling down a ramp: a sliding box, a solid ball and a wheel race. A finger makes the wheel's hole larger, and more of its energy goes into turning.
visual('physics-ramp-race', (stage) => {
  const LONG = 2, PULL = 1; // a ramp of 2 m that falls by 20 cm, so that without turning the acceleration is 10 · 0.1 = 1 m/s²
  let hole = 0.5, large = false, t = 0, ran = false;
  /** The moment of inertia, as a part of mass times radius squared: 0 for what doesn't turn. */
  const wheel = () => (1 + hole * hole) / 2, shares = () => [0, 0.4, wheel()];
  const time = (c) => Math.sqrt(2 * LONG * (1 + c) / PULL), way = (c) => Math.min(LONG, PULL / (1 + c) * t * t / 2);
  const last = () => Math.max(...shares().map(time)), turning = () => wheel() / (1 + wheel());

  const W = 360, H = 316, X0 = 26, M = 145, TOPS = [36, 98, 160], SLOPE = Math.asin(0.1), BIG = 46, CX = 68, CY = 262;
  const svg = stage.svg(W, H, 'Three ramps, one above the other: a sliding box, a rolling ball and your wheel. Below, your wheel from the side');
  const on = (lane, s, up = 0) => [X0 + s * M * Math.cos(SLOPE) + up * Math.sin(SLOPE), TOPS[lane] + s * M * Math.sin(SLOPE) - up * Math.cos(SLOPE)];
  const times = TOPS.map((_, i) => {
    const [x1, y1] = on(i, -0.12), [x2, y2] = on(i, LONG + 0.16), [fx, fy] = on(i, LONG);
    svg.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: 'f bold' });
    svg.add('path', { d: `M${fx} ${fy}v7`, class: 'f bold' });
    svg.add('text', { x: 118, y: TOPS[i] + 35 }, ['a box that slides', 'a solid ball', 'your wheel'][i]);
    return svg.add('text', { x: 288, y: fy + 20, class: `${'fdb'[i]} strong end` });
  });
  const box = svg.add('rect', { x: -14, y: -20, width: 28, height: 20, rx: 3, class: 'f solid plain' });
  const ball = svg.group(), mine = svg.group();
  ball.add('circle', { r: 14, class: 'd solid plain' });
  ball.add('path', { d: 'M-9 0H9', style: 'stroke:var(--card);stroke-width:3' });
  const ringPath = (r, k) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z${k > 0.01 ? `M${-r * k} 0A${r * k} ${r * k} 0 1 0 ${r * k} 0A${r * k} ${r * k} 0 1 0 ${-r * k} 0Z` : ''}`;
  const tire = mine.add('path', { class: 'b solid', 'fill-rule': 'evenodd' }), mark = mine.add('path', { style: 'stroke:var(--text);stroke-width:3' });
  const seen = svg.add('path', { class: 'b area bold', transform: `translate(${CX} ${CY})`, 'fill-rule': 'evenodd' });
  const halo = svg.add('circle', { cy: CY, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'b grip' });
  const BAR = [148, 344], bars = ['a', 'c'].map((c) => svg.add('rect', { y: CY - 12, height: 24, class: `${c} area` }));
  const words = [svg.add('text', { x: BAR[0], y: CY - 22, class: 'a strong' }), svg.add('text', { x: BAR[1], y: CY + 32, class: 'c strong end' })];
  const size = () => (large ? 21 : 14);
  function draw() {
    const [bx, by] = on(0, way(0), 1), slope = SLOPE * 360 / TAU;
    svg.set(box, { transform: `translate(${round(bx)} ${round(by)}) rotate(${round(slope)})` });
    [[ball, 1, 14], [mine, 2, size()]].forEach(([g, lane, r]) => {
      const s = way(shares()[lane]), [x, y] = on(lane, s, r + 1);
      svg.set(g.root, { transform: `translate(${round(x)} ${round(y)}) rotate(${round(s * M / r * 360 / TAU)})` });
    });
    const r = size();
    // A ring without any width would not be seen, so it keeps a little here.
    svg.set(tire, { d: ringPath(r, Math.min(hole, 0.86)) });
    svg.set(mark, { d: `M0 ${-r + 1}V${-r * Math.min(hole, 0.7)}` });
    svg.set(seen, { d: ringPath(BIG, hole) });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + hole * BIG });
    shares().forEach((c, i) => svg.set(times[i], {}, t >= time(c) - 1e-9 ? `${is(time(c)).replace('= ', '')} s` : ''));
    const cut = BAR[0] + (BAR[1] - BAR[0]) * (1 - turning()), part = Math.round(turning() * 100);
    svg.set(bars[0], { x: BAR[0], width: cut - BAR[0] });
    svg.set(bars[1], { x: cut, width: BAR[1] - cut });
    svg.set(words[0], {}, `goes forward ${100 - part}%`);
    svg.set(words[1], {}, `turns ${part}%`);
  }
  const run = stage.motion((s) => { t = Math.min(last(), t + s); if (t >= last()) { ran = true; run.rest(); } stage.update(); }, { go: false });
  const top = () => { run.rest(); [t, ran] = [0, false]; };
  function start() { top(); if (stage.calm) { t = last(); ran = true; } else run.go(); }
  stage.drawn(draw);
  const cut = (k) => { top(); hole = limit(snap(k, 0.05), 0, 1); };
  stage.handle({
    at: () => [CX + hole * BIG, CY], way: 'sideways', to: (x) => cut((x - CX) / BIG),
    axes: [{ label: 'Size of the hole', min: 0, max: 1, step: 0.05, get: () => hole, set: cut, say: (k) => `${say(k * 100)} percent of the wheel` }],
  });
  stage.choice({ label: 'Your wheel', options: ['Small wheel', 'Large wheel'], get: () => Number(large), set: (i) => { top(); large = i === 1; } });
  stage.buttons([['Let them go', start]]);
  const set = (k, l) => () => { cut(k); large = l; t = last(); ran = true; stage.update(); };
  const film = (k, l) => async (f) => {
    if (hole !== k) await f.set(0, k);
    if (large !== l) await f.press(l ? 'Large wheel' : 'Small wheel');
    await f.press('Let them go', 3);
  };
  return {
    checks: {
      solid: () => ran && hole === 0,
      thin: () => ran && hole >= 0.95 && !large,
      large: () => ran && hole >= 0.95 && large,
    },
    solve: { solid: set(0, false), thin: set(1, false), large: set(1, true) },
    film: { solid: film(0, false), thin: film(1, false), large: film(1, true) },
  };
});
