// A turns into B and B into C. Three tanks, two taps: a finger opens the taps, and moves the time. The levels are the exact solution of the two rate laws.
visual('chemistry-mech-middle', (stage) => {
  // Rate constants in 1/min, from 0.1 to 10, and the time in min.
  const LOW = 0.1, HIGH = 10, TO = 5;
  let k1 = 1, k2 = 1, now = 0.8;
  const a = (t) => Math.exp(-k1 * t), b = (t) => (Math.abs(k1 - k2) < 1e-3 * k1 ? k1 * t * Math.exp(-k1 * t) : k1 / (k2 - k1) * (Math.exp(-k1 * t) - Math.exp(-k2 * t))), c = (t) => Math.max(0, 1 - a(t) - b(t));
  const most = () => b(Math.abs(k1 - k2) < 1e-3 * k1 ? 1 / k1 : Math.log(k1 / k2) / (k1 - k2));
  const half = () => { let [x, y] = [0, 400]; for (let i = 0; i < 50; i++) { const m = (x + y) / 2; if (c(m) < 0.5) x = m; else y = m; } return x; };
  const W = 360, H = 332, TANK = 84, WIDE = 70, FLOOR = 102;
  const svg = stage.svg(W, H, 'Three tanks one after another with two taps between them, and how full each is over time');
  const tanks = [[16, 'a', 'A'], [145, 'b', 'B'], [274, 'd', 'C']].map(([x, cl, name]) => {
    const fill = svg.add('rect', { x, width: WIDE, class: `${cl} area plain` }), top = svg.add('line', { x1: x, x2: x + WIDE, class: `${cl} bold` });
    svg.add('path', { d: `M${x} ${FLOOR - TANK}V${FLOOR}H${x + WIDE}V${FLOOR - TANK}`, class: 'f bold', style: 'fill:none' });
    svg.add('text', { x: x + WIDE / 2, y: FLOOR - TANK - 4, class: `${cl} middle strong` }, name);
    return { fill, top };
  });
  // Each tap: a pipe that is as wide as the tap is open, and a handle over it.
  const YT = (k) => 82 - Math.log10(k / LOW) / 2 * 60, kAt = (y) => limit(LOW * 10 ** ((82 - y) / 60 * 2), LOW, HIGH);
  const taps = [[115.5, 'a'], [244.5, 'b']].map(([x, cl]) => {
    const pipe = svg.add('rect', { x: x - 29.5, width: 59, class: `${cl} area plain` });
    svg.add('line', { x1: x, x2: x, y1: 18, y2: 86, class: 'f dashed' });
    return { x, pipe, halo: svg.add('circle', { cx: x, r: 15, class: `${cl} halo` }), grip: svg.add('circle', { cx: x, r: 8, class: `${cl} grip` }), name: svg.add('text', { x, y: 122, class: `${cl} middle` }) };
  });
  const plot = stage.plot({ svg, x: [0, TO], y: [0, 1], box: [40, 150, 346, 284], xStep: 1, yStep: 0.5, ySay: (v) => `${v * 100}%`, xSay: (v) => (v === TO ? '5 min' : v) });
  const curves = [['a', a, 'a bold'], ['b', b, 'b heavy'], ['c', c, 'd bold']].map(([, f, cl]) => plot.curve(f, cl));
  const line = svg.add('line', { y1: 150, y2: 284, class: 'e bold' }), dots = ['a', 'b', 'd'].map((cl) => svg.add('circle', { r: 4.5, class: `${cl} dot` }));
  const halo = svg.add('circle', { cy: 317, r: 12, class: 'e halo' }), grip = svg.add('circle', { cy: 317, r: 8, class: 'e grip' });
  function draw() {
    [a(now), b(now), c(now)].forEach((v, i) => {
      const h = limit(v, 0, 1) * (TANK - 4);
      svg.set(tanks[i].fill, { y: FLOOR - h, height: h }); svg.set(tanks[i].top, { y1: FLOOR - h, y2: FLOOR - h });
      svg.set(dots[i], { cx: plot.X(now), cy: plot.Y(v) });
    });
    [k1, k2].forEach((k, i) => {
      const t = taps[i], wide = 3 + Math.log10(k / LOW) * 7;
      svg.set(t.pipe, { y: FLOOR - wide, height: wide }); svg.set(t.halo, { cy: YT(k) }); svg.set(t.grip, { cy: YT(k) });
      svg.set(t.name, {}, `k${i ? '₂' : '₁'} = ${say(k, k < 1 ? 2 : 1)}`);
    });
    curves[0].redo(a); curves[1].redo(b); curves[2].redo(c);
    svg.set(line, { x1: plot.X(now), x2: plot.X(now) }); svg.set(halo, { cx: plot.X(now) }); svg.set(grip, { cx: plot.X(now) });
  }
  stage.drawn(draw);
  stage.numbers(() => `most [b:B]: **${say(most() * 100, 0)}%** | [d:C] half full after **${say(half(), half() < 1 ? 2 : 1)} min**`);
  const tidy = (k) => { const e = Math.round(Math.log10(k) * 20) / 20; return limit(10 ** e, LOW, HIGH); };
  const axis = (label, get, set) => [{ label, min: -1, max: 1, step: 0.05, get: () => Math.log10(get()), set: (v) => set(tidy(10 ** v)), say: (v) => `${say(10 ** v, 2)} per minute` }];
  const one = (k) => { k1 = k; }, two = (k) => { k2 = k; };
  stage.handle({ at: () => [taps[0].x, YT(k1)], way: 'upright', to: (x, y) => one(tidy(kAt(y))), axes: axis('First tap, from A to B', () => k1, one) });
  stage.handle({ at: () => [taps[1].x, YT(k2)], way: 'upright', to: (x, y) => two(tidy(kAt(y))), axes: axis('Second tap, from B to C', () => k2, two) });
  const pass = (t) => { now = limit(t, 0, TO); };
  stage.handle({ at: () => [plot.X(now), 317], way: 'sideways', to: (x) => pass(plot.xAt(x)), axes: [{ label: 'Time', min: 0, max: TO, step: 0.1, get: () => now, set: pass, say: (v) => `${say(v, 1)} minutes` }] });
  const go = (x, y, t) => () => { k1 = x; k2 = y; now = t; stage.update(); };
  return {
    checks: { piles: () => !stage.held && most() >= 0.8, never: () => !stage.held && most() <= 0.1, sooner: () => !stage.held && half() < 0.3 },
    solve: { piles: go(10, 0.1, 0.8), never: go(1, 10, 0.8), sooner: go(10, 10, 0.8) },
  };
});
