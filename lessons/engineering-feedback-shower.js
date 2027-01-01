// A shower with 2 s of pipe between the tap and the head. The finger turns the lever, or the shower does it by itself. Somebody opens the hot tap in the kitchen.
visual('engineering-feedback-shower', (stage) => {
  // °C, s. The lever goes from 0 (cold) to 1 (hot). An open kitchen tap leaves 60% of the hot water.
  const HOT = 60, COLD = 10, WANTED = 38, LATE = 2, STEP = 0.05, SPAN = 20, SLOW = 0.0036, CELLS = LATE / STEP;
  let lever = 0.2, kitchen = 0, self = 0, t = 0, changed = false, sure = 0;
  /** What the tap mixes: the heat of both streams, divided by the water of both. */
  const mixed = () => { const hot = lever * (kitchen ? 0.6 : 1), cold = 1 - lever; return (hot * HOT + cold * COLD) / (hot + cold); };
  let pipe = Array(CELLS).fill(mixed()), past = [[0, mixed()]]; // pipe[0] is at the tap, the last at the head
  const felt = () => pipe.at(-1);
  /** One step of time: the water moves on by a cell, and the automatic shower turns the lever by a little for each degree that is missing. */
  function step() {
    if (self) lever = limit(lever + SLOW * (WANTED - felt()) * STEP, 0, 1);
    pipe.pop();
    pipe.unshift(mixed());
    t += STEP;
    past.push([t, felt()]);
    while (past.length > 2 && past[1][0] < t - SPAN) past.shift();
  }
  const even = () => pipe.every((v) => Math.abs(v - mixed()) < 0.15) && (!self || Math.abs(felt() - WANTED) < 0.2);
  const good = () => !stage.held && even() && pipe.every((v) => Math.abs(v - WANTED) < 1.5);
  const settle = () => { for (let k = 0; k < 1600 && (k < CELLS + 2 || !even()); k++) step(); };

  const W = 360, H = 326, PX = 58, PY = 142, ARM = 52, TOP = 24, HX = 262, svg = stage.svg(W, H, 'A tap with a lever, a pipe to a shower head, a person under it, and below it the temperature over time');
  const color = (v) => `color-mix(in srgb, var(--bad) ${Math.round(limit((v - COLD) / (HOT - COLD), 0, 1) * 100)}%, var(--info))`;
  // The pipe: up, across, and down to the head. Its water is drawn in 20 pieces.
  const LONG = [PY - TOP, HX - PX, 20], all = LONG[0] + LONG[1] + LONG[2];
  const on = (s) => (s < LONG[0] ? [PX, PY - s] : s < LONG[0] + LONG[1] ? [PX + s - LONG[0], TOP] : [HX, TOP + s - LONG[0] - LONG[1]]);
  const corner = [LONG[0], LONG[0] + LONG[1]];
  const pieces = Array.from({ length: 20 }, (_, k) => {
    const a = k * all / 20, b = Math.min(all, (k + 1) * all / 20 + 0.7), way = [a, ...corner.filter((c) => c > a && c < b), b].map(on);
    return svg.add('path', { d: `M${way.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`, class: 'f', style: 'stroke-width:11' });
  });
  const drops = [-12, -4, 4, 12].map((x) => svg.add('path', { d: `M${HX + x} ${TOP + 34}L${HX + x * 1.6} ${TOP + 62}`, class: 'f bold', 'stroke-dasharray': '7 6' }));
  svg.add('path', { d: `M${HX - 20} ${TOP + 30}q20 -20 40 0Z`, class: 'f solid' });
  svg.add('circle', { cx: HX, cy: 108, r: 17, class: 'f area' });
  svg.add('path', { d: `M${HX - 30} 178V156q0 -22 30 -22t30 22V178`, class: 'f area' });
  const temp = svg.add('text', { x: HX + 26, y: 106, class: 'c strong' });
  const arrow = svg.arrow('e bold'), off = svg.add('text', { x: 178, y: 92, class: 'e middle strong' });
  svg.add('text', { x: 178, y: 74, class: 'middle' }, `wanted ${WANTED} °C`);
  svg.add('circle', { cx: PX, cy: PY, r: 17, class: 'f area' });
  const stick = svg.add('path', { class: 'a heavy' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  svg.add('text', { x: 102, y: 84, class: 'c' }, 'hot');
  svg.add('text', { x: 103, y: 206, class: 'a' }, 'cold');
  const plot = stage.plot({ svg, x: [0, SPAN], y: [10, 60], box: [34, 222, 350, 314], xStep: 5, yStep: 10, numbers: false });
  for (const v of [20, 40, 60]) svg.add('text', { x: 29, y: plot.Y(v) + 4, class: 'end' }, v);
  plot.inside.add('path', { d: `M34 ${plot.Y(WANTED)}H350`, class: 'd dashed' });
  const curve = plot.points(past, 'c bold'), dot = plot.inside.add('circle', { r: 5, class: 'c dot' });
  svg.add('text', { x: 350, y: 216, class: 'end' }, '°C on the head, last 20 s');

  const angle = () => (lever - 0.5) * 2 * Math.PI / 3, tip = () => [PX + ARM * Math.cos(angle()), PY - ARM * Math.sin(angle())];
  function draw() {
    const [x, y] = tip(), gap = WANTED - felt();
    pieces.forEach((p, k) => svg.set(p, { style: `stroke-width:11;stroke-linecap:butt;stroke:${color(pipe[Math.min(CELLS - 1, Math.floor((k + 0.5) * CELLS / 20))])}` }));
    for (const d of drops) svg.set(d, { style: `stroke:${color(felt())}`, 'stroke-dashoffset': round(-t * 60 % 13, 1) });
    svg.set(stick, { d: `M${PX} ${PY}L${round(x, 1)} ${round(y, 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(temp, {}, `${Math.round(felt())} °C`);
    svg.set(off, {}, Math.abs(gap) < 0.5 ? 'just right' : `${Math.round(Math.abs(gap))}° too ${gap > 0 ? 'cold' : 'hot'}`);
    arrow.to(HX - 36, 152, 136, 152);
    svg.set(arrow.line, { style: 'stroke-dasharray:5 4' });
    const from = Math.max(0, t - SPAN);
    curve.redo(past.map(([a, b]) => [a - from, b]));
    svg.set(dot, { cx: plot.X(t - from), cy: plot.Y(felt()) });
  }
  let rest = 0;
  const time = stage.motion((s) => {
    rest += s;
    while (rest >= STEP) { step(); rest -= STEP; }
    sure = even() && !stage.held ? sure + s : 0;
    if (sure > 0.5) time.rest();
    stage.update();
  }, { go: false, held: false });
  /** After a change the water goes on by itself. Where nothing moves, it is there at once. */
  const change = () => { sure = 0; if (stage.calm) settle(); else time.go(); };
  stage.drawn(draw);
  const turn = (v) => { lever = limit(snap(v, 0.01), 0, 1); self = 0; change(); };
  stage.handle({
    at: tip, to: (x, y) => turn(Math.atan2(PY - y, Math.max(4, x - PX)) / (2 * Math.PI / 3) + 0.5),
    axes: [{ label: 'The lever, from cold to hot', min: 0, max: 1, step: 0.01, get: () => lever, set: turn, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.choice({ label: 'The hot tap in the kitchen', options: ['Kitchen closed', 'Kitchen open'], get: () => kitchen, set: (i) => { if (i !== kitchen && self) changed = true; kitchen = i; change(); } });
  stage.choice({ label: 'Who turns the lever', options: ['By hand', 'By itself'], get: () => self, set: (i) => { if (i !== self) changed = false; self = i; change(); } });
  const solve = (l, k, s) => () => { time.rest(); [lever, kitchen, self, changed] = [l, k, s, true]; settle(); stage.update(); };
  return {
    checks: { warm: () => !self && !kitchen && good(), back: () => !self && kitchen === 1 && good(), self: () => self === 1 && changed && good() },
    solve: { warm: solve(0.56, 0, 0), back: solve(0.68, 1, 0), self: solve(0.56, 0, 1) },
    // In the film the lever gets half of the way by itself, and the rest at once: it would take too long.
    film: { self: async (film) => { await film.set(2, 1); await film.set(1, kitchen ? 0 : 1); await film.wait(3); time.rest(); settle(); stage.update(); await film.wait(0.5); } },
  };
});
