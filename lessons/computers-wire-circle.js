// Six switches in a row, each with a computer. A finger bends the row until its ends meet: then a question for all runs round and round. With the rule of the spanning tree one cable rests.
visual('computers-wire-circle', (stage) => {
  const N = 6, HOP = 0.45, MOST = 24, W = 360, H = 300, MID = [180, 146];
  const CABLES = Array.from({ length: N }, (_, i) => [i, (i + 1) % N]), RING = N - 1; // the last cable is the one that closes the circle
  let bend = 0, cut = CABLES.map(() => false), rule = 0, copies = [], heard = Array(N).fill(0), asked = 0, here = 0, gone = false, clean = true;
  // copies: { from, to, part, q }. heard: how many times each computer heard the last question. here: hops since it was asked. clean: nothing was changed since
  const closed = () => bend === 1, plugged = (i) => !cut[i] && (i !== RING || closed());
  /** Spanning tree with equal cables: switch 1 is the root, each other one keeps its shortest way there, and of two equal ways the one over the lower number. All other cables rest. */
  function working() {
    const all = CABLES.map((_, i) => i).filter(plugged);
    if (!rule) return new Set(all);
    const far = Array(N).fill(Infinity), near = (n) => all.filter((i) => CABLES[i].includes(n)).map((i) => [CABLES[i].find((m) => m !== n), i]), keep = new Set();
    far[0] = 0;
    const queue = [0];
    for (const at of queue) for (const [m] of near(at)) if (far[m] === Infinity) { far[m] = far[at] + 1; queue.push(m); }
    // A part that is cut off has a root of its own. In a row it has no circle, so all its cables work.
    for (let n = 0; n < N; n++) {
      if (far[n] === Infinity) near(n).forEach(([, i]) => keep.add(i));
      else if (n) keep.add(near(n).filter(([m]) => far[m] === far[n] - 1).sort((a, b) => a[0] - b[0])[0][1]);
    }
    return keep;
  }
  const out = (at, not, on) => [...on].filter((i) => CABLES[i].includes(at)).map((i) => CABLES[i].find((m) => m !== at)).filter((m) => m !== not);
  const between = (a, b) => CABLES.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a));
  function ask() {
    if (copies.length >= MOST) { gone = true; return; }
    asked++; here = 0; clean = true; heard = Array(N).fill(0);
    for (const to of out(0, null, working())) copies.push({ from: 0, to, part: 0, q: asked });
    if (stage.calm) pass(HOP * 2.5); else motion.go();
  }
  function pass(s) {
    const on = working();
    here += s / HOP;
    for (const c of [...copies]) {
      c.part += s / HOP;
      if (c.part < 1) continue;
      copies.splice(copies.indexOf(c), 1);
      if (c.q === asked) heard[c.to]++;
      for (const to of out(c.to, c.from, on)) copies.push({ from: c.to, to, part: c.part - 1, q: c.q });
    }
    if (!copies.length) gone = false;
  }
  /** What runs on a cable that is pulled out, or that rests now, is lost. */
  function changed() { const on = working(); clean = false; copies = copies.filter((c) => on.has(between(c.from, c.to))); if (!copies.length) gone = false; }

  /** Where the switches are, for a row that is bent by [b]: 0 is straight, and 1 a hexagon. */
  function places(b) {
    const step = TAU / N * b, long = 58 + 26 * b - 48 * b * (1 - b), at = [[0, 0]];
    for (let i = 0; i < N - 1; i++) { const a = (i - 2) * step, [x, y] = at[i]; at.push([x + long * Math.cos(a), y + long * Math.sin(a)]); }
    const out = at.map(([x, y], i) => { const a = (i - 2.5) * step - TAU / 4; return [x, y, Math.cos(a), Math.sin(a)]; });
    // In the middle of the drawing, with the computers.
    const mid = (k) => { const all = out.flatMap((p) => [p[k], p[k] + 44 * p[k + 2]]); return (Math.min(...all) + Math.max(...all)) / 2 - MID[k]; }, mx = mid(0), my = mid(1);
    return out.map(([x, y, a, c]) => [x - mx, y - my, a, c]);
  }
  const WAY = Array.from({ length: 61 }, (_, k) => places(k / 60)[N - 1]);
  const svg = stage.svg(W, H, 'A row of six switches, each with a computer, that can be bent to a circle'), shapes = svg.group();
  const halo = svg.add('circle', { r: 21, class: 'e halo bold' });
  function draw() {
    shapes.clear();
    const at = places(bend), on = working(), end = at[N - 1], start = at[0];
    CABLES.forEach(([a, b], i) => {
      if (i === RING && !closed()) return;
      const [p, q] = [at[a], at[b]], rests = plugged(i) && !on.has(i);
      const d = cut[i] ? `M${p[0]} ${p[1]}L${p[0] + (q[0] - p[0]) * 0.38} ${p[1] + (q[1] - p[1]) * 0.38}M${q[0]} ${q[1]}L${q[0] + (p[0] - q[0]) * 0.38} ${q[1] + (p[1] - q[1]) * 0.38}` : `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
      shapes.add('path', { d, class: cut[i] ? 'c bold' : rests ? 'f dashed bold' : 'f heavy', style: cut[i] || rests ? '' : 'stroke-opacity:.6' });
      if (rests) shapes.add('text', { x: (p[0] + q[0]) / 2 + (MID[0] - (p[0] + q[0]) / 2) * 0.32, y: (p[1] + q[1]) / 2 + (MID[1] - (p[1] + q[1]) / 2) * 0.32 + 4, class: 'middle' }, 'rests');
    });
    // The loose plug of the last switch, and the socket of the first that it goes to.
    if (!closed()) {
      const a = TAU / N * bend * 3, [x, y] = [end[0] + 30 * Math.cos(a), end[1] + 30 * Math.sin(a)];
      shapes.add('path', { d: `M${end[0]} ${end[1]}L${x} ${y}`, class: 'e heavy' });
      shapes.add('circle', { cx: x, cy: y, r: 5, class: 'e dot' });
    }
    for (const c of copies) {
      const [p, q] = [at[c.from], at[c.to]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = 0.1 + 0.8 * c.part, side = 7; // each direction on its own side of the cable
      shapes.add('circle', { cx: p[0] + (q[0] - p[0]) * k - (q[1] - p[1]) / l * side, cy: p[1] + (q[1] - p[1]) * k + (q[0] - p[0]) / l * side, r: 6, class: 'b dot' });
    }
    at.forEach(([x, y, nx, ny], i) => {
      const [hx, hy] = [x + nx * 44, y + ny * 44], times = heard[i], c = i === 0 ? 'a' : times > 1 ? 'c' : times ? 'd' : 'f';
      shapes.add('path', { d: `M${x} ${y}L${hx} ${hy}`, class: `${c} bold` });
      shapes.add('rect', { x: hx - 19, y: hy - 13, width: 38, height: 26, rx: 5, class: `${c} bold`, style: 'fill:var(--card)' });
      shapes.add('rect', { x: hx - 19, y: hy - 13, width: 38, height: 26, rx: 5, class: `${c} area plain` });
      shapes.add('text', { x: hx, y: hy + 5, class: `middle ${c === 'f' ? '' : `${c} strong`}`, style: 'stroke:none' }, i === 0 ? 'you' : times ? `${Math.min(99, times)}×` : '');
      shapes.add('rect', { x: x - 14, y: y - 14, width: 28, height: 28, rx: 7, class: i === N - 1 ? 'e bold' : 'f bold', style: 'fill:var(--card)' });
      shapes.add('text', { x, y: y + 5, class: `middle strong ${i === N - 1 ? 'e' : ''}`, style: 'stroke:none' }, i + 1);
    });
    svg.set(halo, { cx: end[0], cy: end[1] });
  }
  const motion = stage.motion((s) => { pass(s); if (!copies.length) motion.rest(); stage.update(); }, { go: false, held: false });
  stage.drawn(draw);
  const setBend = (b) => { const next = b > 0.93 ? 1 : limit(b, 0, 1), was = closed(); bend = next; if (was !== closed()) changed(); };
  stage.handle({
    at: () => places(bend)[N - 1].slice(0, 2),
    to: (x, y) => { let best = 0; WAY.forEach(([a, b], k) => { if (Math.hypot(a - x, b - y) < Math.hypot(WAY[best][0] - x, WAY[best][1] - y)) best = k; }); setBend(best / 60); },
    axes: [{ label: 'How far the row is bent to a circle, in percent', min: 0, max: 100, step: 5, get: () => Math.round(bend * 100), set: (v) => setBend(v / 100), say: (v) => (v >= 93 ? 'closed' : `${v}%`) }],
  });
  const middle = (i) => { const at = places(bend), [p, q] = CABLES[i].map((n) => at[n]); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
  const toggle = (i) => { cut[i] = !cut[i]; changed(); };
  stage.tap((x, y) => {
    const far = CABLES.map((_, i) => (i === RING && !closed() ? Infinity : Math.hypot(middle(i)[0] - x, middle(i)[1] - y))), i = far.indexOf(Math.min(...far));
    if (far[i] < 27) { toggle(i); stage.update(); }
  });
  stage.numbers(() => `[b:Copies] on the way: ${copies.length} | ${asked ? `heard by ${heard.slice(1).filter(Boolean).length} of 5 others` : 'nobody asked yet'}${gone ? ' | [c:the cables are full]' : ''}`);
  stage.buttons([['Ask all', ask], ...(stage.calm ? [['Go on', () => pass(HOP * 3)]] : [])]);
  stage.choice({ label: 'What the switches do with a circle', options: ['All cables work', 'One may rest'], get: () => rule, set: (v) => { if (v !== rule) { rule = v; changed(); } } });
  const once = () => asked > 0 && clean && !copies.length && heard.slice(1).every((n) => n === 1);
  const run = (b, r, broken, hops) => () => {
    motion.rest();
    bend = b; rule = r; cut = CABLES.map((_, i) => broken.includes(i)); copies = []; gone = false;
    ask(); motion.rest();
    for (let k = 0; k < hops * 10; k++) pass(HOP / 10);
    if (copies.length && !stage.calm) motion.go();
    stage.update();
  };
  /** For the film: the last switch is pulled to the first. */
  const join = (film) => film.move(places(bend)[N - 1], places(1)[N - 1], 1.3, (x, y) => { let best = 0; WAY.forEach(([a, b], k) => { if (Math.hypot(a - x, b - y) < Math.hypot(WAY[best][0] - x, WAY[best][1] - y)) best = k; }); setBend(best / 60); });
  return {
    checks: {
      ring: () => closed() && !rule && clean && copies.length > 0 && here > 8,
      rests: () => closed() && rule === 1 && once() && !cut.some(Boolean), cut: () => closed() && rule === 1 && cut.some(Boolean) && !cut[3] && once(),
    },
    solve: { ring: run(1, 0, [], 13), rests: run(1, 1, [], 7), cut: run(1, 1, [0], 7) },
    film: {
      ring: async (film) => { await film.press('Ask all', 2.7); await join(film); await film.press('Ask all', 4.5); },
      rests: async (film) => { await film.press('One may rest', 0.6); await film.press('Ask all', 2.4); },
      cut: async (film) => { if (!closed()) await join(film); if (!rule) await film.press('One may rest', 0.4); await film.tap(...middle(0)); await film.wait(0.3); await film.press('Ask all', 2.9); },
    },
  };
});
