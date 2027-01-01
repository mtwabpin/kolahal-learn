// A server that is busy for more and more of its time: the edge between busy and free is pulled, and the hills below are the requests inside, from a real run of a queue.
visual('computers-queue-busy', (stage) => {
  const W = 360, H = 276, LEFT = 14, WIDE = 332, BASE = 250, HIGH = 158, MOST = 60, SPAN = 2000, BINS = 156, X0 = 34;
  // Chance that is the same each time (mulberry32). 156 is a start whose run comes near to the rule at all loads.
  const chance = ((s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(156);
  const gaps = [], works = []; // both in units of 10 ms, the average work of one request
  for (let k = 0; k < 3400; k++) { gaps.push(-Math.log(1 - chance())); works.push(-Math.log(1 - chance())); }
  let busy = 0.6, run;

  /** The same requests, closer together for a higher load, one after another. It begins 10 s before what is shown, and shows 20 s. */
  function queue(load) {
    const inside = new Array(BINS).fill(0), size = SPAN / BINS;
    let t = -1000, free = -1000, sum = 0, time = 0, count = 0;
    for (let k = 0; k < gaps.length; k++) {
      t += gaps[k] / load;
      if (t > SPAN) break;
      free = Math.max(t, free) + works[k];
      if (t >= 0) { time += free - t; count++; }
      const from = Math.max(0, t), to = Math.min(SPAN, free);
      sum += Math.max(0, to - from);
      for (let b = Math.floor(from / size); b * size < to; b++) inside[b] += (Math.min(to, (b + 1) * size) - Math.max(from, b * size)) / size;
    }
    return { inside, average: sum / SPAN, ms: 10 * time / count };
  }
  run = queue(busy);

  const Y = (n) => BASE - n / MOST * HIGH, edge = () => LEFT + busy * WIDE;
  const svg = stage.svg(W, H, 'A bar that shows how much of the time the server is busy, and hills that show how many requests are inside over 20 seconds');
  svg.add('rect', { x: LEFT, y: 38, width: WIDE, height: 30, rx: 5, class: 'd area' });
  const work = svg.add('rect', { x: LEFT, y: 38, height: 30, rx: 5, class: 'a area' }), line = svg.add('path', { class: 'e heavy' });
  const left = svg.add('text', { x: LEFT, y: 26, class: 'a strong' }), right = svg.add('text', { x: LEFT + WIDE, y: 26, class: 'd strong end' });
  for (const n of [20, 40, 60]) {
    svg.add('line', { x1: X0, x2: LEFT + WIDE, y1: Y(n), y2: Y(n), class: 'grid' });
    svg.add('text', { x: X0 - 6, y: Y(n) + 4, class: 'end' }, n);
  }
  const hills = svg.add('path', { class: 'b area' }), mean = svg.add('path', { class: 'e bold dashed' });
  svg.add('line', { x1: X0, x2: LEFT + WIDE, y1: BASE, y2: BASE, class: 'axis' });
  svg.add('text', { x: X0 + 5, y: Y(MOST) + 15 }, 'requests inside');
  svg.add('text', { x: X0, y: BASE + 17 }, '0');
  svg.add('text', { x: LEFT + WIDE, y: BASE + 17, class: 'end' }, '20 seconds');
  const halo = svg.add('circle', { cy: 53, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 53, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const x = edge(), step = (LEFT + WIDE - X0) / BINS;
    svg.set(work, { width: x - LEFT });
    svg.set(line, { d: `M${x} 34V72` });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(left, {}, `busy ${Math.round(busy * 100)}%`);
    svg.set(right, {}, `free ${Math.round((1 - busy) * 100)}%`);
    svg.set(hills, { d: `M${X0} ${BASE}${run.inside.map((n, k) => `L${round(X0 + (k + 0.5) * step, 1)} ${round(Y(Math.min(n, MOST)), 1)}`).join('')}L${LEFT + WIDE} ${BASE}Z` });
    svg.set(mean, { d: `M${X0} ${round(Y(run.average), 1)}H${LEFT + WIDE}` });
  });
  const set = (v) => { const b = limit(Math.round(v * 100), 50, 95) / 100; if (b !== busy) { busy = b; run = queue(b); } };
  stage.handle({
    at: () => [edge(), 53], way: 'sideways', to: (x) => set((x - LEFT) / WIDE),
    axes: [{ label: 'How much of the time the server is busy, in percent', min: 50, max: 95, step: 1, get: () => Math.round(busy * 100), set: (v) => set(v / 100) }],
  });
  stage.numbers(() => `Inside on average **${run.average.toFixed(1)}** | until the answer **${Math.round(run.ms)} ms** | by the rule **${Math.round(10 / (1 - busy))} ms**`);
  const at = (v) => () => !stage.held && Math.round(busy * 100) === v, go = (v) => () => { set(v / 100); stage.update(); };
  return { checks: { eighty: at(80), ninety: at(90), last: at(95) }, solve: { eighty: go(80), ninety: go(90), last: go(95) } };
});
