// Six requests wait for the arm of a disk. They are pulled up and down into another order, and the way of the arm is drawn and measured.
visual('computers-disk-queue', (stage) => {
  const W = 360, H = 330, LEFT = 24, RIGHT = 318, TOP = 42, PITCH = 46, START = 39, ASKED = [57, 95, 30, 83, 71, 44], INK = 'stroke:none;fill:var(--text)';
  let order = [...ASKED], rule = 0; // rule: 0 by hand or as they came, 1 always the nearest, 2 to and fro

  // ---- The way of the arm ----

  const way = (list) => list.reduce(([at, sum], t) => [t, sum + Math.abs(t - at)], [START, 0])[1];
  const nearest = () => { const left = [...ASKED], out = []; let at = START; while (left.length) { left.sort((a, b) => Math.abs(a - at) - Math.abs(b - at)); out.push(at = left.shift()); } return out; };
  /** To and fro: first to the end that is nearer, then back to the other one. */
  const sweep = () => { const all = [...ASKED].sort((a, b) => a - b), low = all.filter((t) => t < START).reverse(), high = all.filter((t) => t >= START); return START - all[0] <= all.at(-1) - START ? [...low, ...high] : [...high, ...low.reverse()]; };
  const BEST = way(sweep());

  // ---- The picture ----

  const X = (t) => LEFT + t / 100 * (RIGHT - LEFT), Y = (k) => TOP + k * PITCH;
  const svg = stage.svg(W, H, 'The tracks of a disk from left to right, six requests one under another, and the path of the arm from each to the next'), g = svg.group();
  const spot = new Map(ASKED.map((t, i) => [t, Y(i + 1)])); // where each request is drawn: it glides to its place
  const glide = stage.motion((seconds) => {
    let on = false;
    for (const t of ASKED) { const goal = Y(order.indexOf(t) + 1), d = goal - spot.get(t); if (Math.abs(d) > 0.5) { spot.set(t, spot.get(t) + d * Math.min(1, seconds * 14)); on = true; } else spot.set(t, goal); }
    if (!on) glide.rest();
    stage.draw();
  }, { go: false, held: false });
  stage.drawn(() => {
    if (stage.calm) for (const t of ASKED) spot.set(t, Y(order.indexOf(t) + 1));
    g.clear();
    g.add('text', { x: LEFT - 10, y: 16 }, 'inner tracks');
    g.add('text', { x: W - 14, y: 16, class: 'end' }, 'outer tracks');
    for (let t = 0; t <= 100; t += 10) g.add('path', { d: `M${X(t)} 26V${H - 6}`, class: 'grid' });
    let d = `M${X(START)} ${TOP}`;
    for (const t of order) d += `L${X(t).toFixed(1)} ${spot.get(t).toFixed(1)}`;
    g.add('path', { d, class: 'a heavy', style: 'stroke-linejoin:round' });
    g.add('rect', { x: X(START) - 24, y: TOP - 13, width: 48, height: 26, rx: 7, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
    g.add('text', { x: X(START), y: TOP + 5, class: 'middle', style: INK }, 'arm');
    for (const t of ASKED) {
      const [x, y] = [X(t), spot.get(t)];
      g.add('circle', { cx: x, cy: y, r: 14, class: 'b halo' });
      g.add('circle', { cx: x, cy: y, r: 8, class: 'b grip' });
      // On the side where the line to the next one doesn't go.
      const k = order.indexOf(t), sides = [order[k - 1] ?? START, order[k + 1] ?? t].map((o) => Math.sign(o - t)), busy = (s) => sides.filter((o) => o === s).length, side = busy(1) <= busy(-1) ? 1 : -1;
      const box = { x: x + side * 32 - 11, y: y - 9, width: 22, height: 18, rx: 4, style: 'fill:var(--card);stroke:none' };
      g.add('rect', box);
      g.add('text', { x: x + side * 32, y: y + 5, class: 'b middle strong' }, t);
    }
  });

  // ---- What can be moved ----

  const show = () => { if (!stage.calm) glide.go(); };
  const put = (t, v) => {
    const k = limit(Math.round(v), 1, ASKED.length) - 1;
    if (order.indexOf(t) === k) return;
    order = order.filter((o) => o !== t);
    order.splice(k, 0, t);
    rule = 0;
    show();
  };
  for (const t of ASKED) {
    stage.handle({
      at: () => [X(t), Y(order.indexOf(t) + 1)], way: 'upright', to: (_, y) => put(t, (y - TOP) / PITCH),
      axes: [{ label: `Turn of the request for track ${t}`, min: 1, max: ASKED.length, step: 1, get: () => order.indexOf(t) + 1, set: (v) => put(t, v) }],
    });
  }
  stage.numbers(() => `[a:Arm travel] **${way(order)}** tracks`);
  const use = (list, n) => { order = [...list]; rule = n; show(); };
  stage.buttons([['As asked', () => use(ASKED, 0)], ['Nearest', () => use(nearest(), 1)], ['Back and forth', () => use(sweep(), 2)]]);
  const go = (list, n) => () => { use(list, n); stage.update(); }, less = [57, 95, 83, 71, 44, 30];
  /** For the film: one request after another is pulled to its turn. */
  const pulls = async (film, list) => { for (let k = 0; k < list.length; k++) if (order[k] !== list[k]) await film.set(ASKED.indexOf(list[k]), k + 1); await film.wait(0.5); };
  return {
    checks: { less: () => !stage.held && way(order) < 130, shortest: () => !stage.held && way(order) === BEST, nearest: () => rule === 1 },
    solve: { less: go(less, 0), shortest: go(sweep(), 0), nearest: go(nearest(), 1) },
    film: { less: (film) => pulls(film, less), shortest: (film) => pulls(film, sweep()), nearest: async (film) => { await film.press('Nearest', 1.2); } },
  };
});
