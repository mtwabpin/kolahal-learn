// How much longer? The upper curve says which share still waits after a time. A finger pulls the present along it: what is over falls away, and the
// rest is stretched back to 100% and laid over the curve of a new beginning. Only for one kind of waiting do the two lie on each other.
visual('statistics-distribution-longer', (stage) => {
  // Each with an average of 10. The share that still waits after t, for waiting without a memory, for what wears out (Weibull, k = 3) and for what drags on (Lomax, α = 3).
  const WEAR = 10 / 0.8929795, KINDS = [
    ['A call', 'min', 'minutes', (t) => Math.exp(-t / 10), () => 10],
    ['A light bulb', 'months', 'months', (t) => Math.exp(-((t / WEAR) ** 3)), null],
    ['A repair', 'days', 'days', (t) => (1 + t / 20) ** -3, (s) => 10 + s / 2],
  ];
  const END = 40, MOST = 24;
  let kind = 0, now = 4;
  const share = (t) => KINDS[kind][3](t);
  /** How long it takes from now on, on average: the area under the rest of the curve, divided by the share that still waits. */
  function rest(s = now) {
    if (KINDS[kind][4]) return KINDS[kind][4](s);
    let sum = 0;
    for (let k = 0; k < 2000; k++) sum += share(s + (k + 0.5) * 0.02) * 0.02;
    return sum / share(s);
  }

  const svg = stage.svg(360, 330, 'The share that still waits after a time, and below it the same for those who have waited until now');
  const percent = (v) => `${say(v * 100)}%`, common = { svg, x: [0, END], y: [0, 1], xStep: 10, yStep: 0.5, ySay: percent };
  const top = stage.plot({ ...common, box: [44, 20, 346, 132] }), low = stage.plot({ ...common, box: [44, 200, 346, 312] });
  svg.add('text', { x: 346, y: 32, class: 'end' }, 'all: how many still wait');
  const title = svg.add('text', { x: 346, y: 212, class: 'a end' }, 'those left, counted from now');
  const gone = top.area(share, 0, now, 'f area plain'), left = top.area(share, now, END, 'a area plain'), whole = top.curve(share, 'f bold');
  const part = low.area(share, 0, END, 'a area plain'), moved = low.curve(share, 'a heavy'), before = low.curve(share, 'b bold dashed');
  const line = svg.add('line', { y1: 24, y2: 160, class: 'e bold' }), halo = svg.add('circle', { cy: 166, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 166, r: 8, class: 'e grip' });
  const word = svg.add('text', { y: 171, class: 'e strong' }), mean = svg.add('path', { class: 'd solid' }), meanName = svg.add('text', { y: 300, class: 'd strong' });

  function draw() {
    const x = top.X(now), from = (t) => share(now + t) / share(now), m = low.X(rest());
    gone.redo(share, 0, now);
    left.redo(share, now, END);
    whole.redo(share);
    part.redo(from, 0, END);
    moved.redo(from);
    before.redo(share);
    svg.set(line, { x1: x, x2: x });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(word, { x: x + 22 }, `now: ${say(now)} ${KINDS[kind][1]}`);
    svg.set(mean, { d: `M${m} ${low.bottom - 1}l-7 -11h14Z` });
    svg.set(meanName, { x: m + 12 }, `${say(rest(), 1)}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Still waiting: [a:${say(share(now) * 100, 0)}%] | still to come, on average: [d:${say(rest(), 1)} ${KINDS[kind][2]}]`);
  const set = (v) => { now = limit(snap(v, 0.5), 0, MOST); };
  stage.handle({ at: () => [top.X(now), 166], way: 'sideways', to: (x) => set(top.xAt(x)), axes: [{ label: 'Time waited so far', min: 0, max: MOST, step: 0.5, get: () => now, set }] });
  stage.choice({ label: 'What is waited for', options: KINDS.map(([name]) => name), get: () => kind, set: (v) => { kind = v; } });
  return {
    checks: { same: () => kind === 0 && now >= 15, less: () => kind === 1 && rest() <= 5, more: () => kind === 2 && rest() >= 20 },
    solve: {
      same: () => { kind = 0; set(15); stage.update(); },
      less: () => { kind = 1; for (let t = 0; t <= MOST; t += 0.5) { set(t); if (rest() <= 5) break; } stage.update(); },
      more: () => { kind = 2; set(20); stage.update(); },
    },
  };
});
