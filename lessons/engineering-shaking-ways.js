// A house with three equal floors. A finger pulls each floor aside. Beside it stand the three ways it can sway, each with its share of this pull.
visual('engineering-shaking-ways', (stage) => {
  // Equal floors on equal springs: way j has the shape sin(i (2j - 1) π / 7) and the beat 2 sin((2j - 1) π / 14), here with 0.6 s for the slowest. [pull] is in cm.
  const N = 3, WAYS = [1, 2, 3], shape = (j, i) => Math.sin(i * (2 * j - 1) * Math.PI / 7), ease = (j) => 2 * Math.sin((2 * j - 1) * Math.PI / 14), period = (j) => 0.6 * ease(1) / ease(j);
  const MOST = 10, SLOW = 6, LOSS = 0.02, END = 24;
  const pull = [0, 3, 8];
  let time = 0, freed = false;
  /** How much of way j is in the pull, and its share of the energy. The shapes are at right angles to each other, so each is found by itself. */
  const amount = (j) => WAYS.reduce((s, i) => s + shape(j, i) * pull[i - 1], 0) / (7 / 4), energy = (j) => (ease(j) * amount(j)) ** 2;
  const share = (j) => { const all = WAYS.reduce((s, k) => s + energy(k), 0); return all ? energy(j) / all : 0; };
  const beat = (j) => { const w = TAU / period(j), t = time / SLOW; return freed ? Math.exp(-LOSS * w * t) * Math.cos(w * t) : 1; };
  const at = (i) => WAYS.reduce((s, j) => s + amount(j) * beat(j) * shape(j, i), 0);

  const svg = stage.svg(360, 306, 'A house with three floors pulled aside, and beside it three small houses, each swaying in one way only');
  const GROUND = 282, X = 84, HALF = 36, U = 3.4, floorY = (i) => GROUND - i * 74, COLORS = ['a', 'b', 'c'];
  svg.add('path', { d: `M14 ${GROUND}H154M176 ${GROUND}H352`, class: 'f heavy' });
  const walls = svg.add('path', { class: 'f bold' }), floors = WAYS.map(() => svg.add('rect', { width: 2 * HALF, height: 12, rx: 3, class: 'f', style: 'fill:color-mix(in srgb, var(--muted) 35%, var(--card))' }));
  svg.add('path', { d: `M${X} ${GROUND}V34`, class: 'f dashed' });
  const grips = WAYS.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const small = WAYS.map((j, k) => {
    const x = 204 + k * 60, c = COLORS[k];
    svg.add('path', { d: `M${x} ${GROUND}V150`, class: 'f dashed' });
    svg.add('text', { x, y: 30, class: `${c} strong middle` }, `way ${j}`);
    svg.add('text', { x, y: 300, class: 'middle' }, `${period(j).toFixed(2)} s`);
    svg.add('rect', { x: x - 11, y: 62, width: 22, height: 66, class: 'f', rx: 2 });
    return { x, bar: svg.add('rect', { x: x - 11, width: 22, class: `${c} solid plain`, rx: 2, style: 'fill-opacity:.8' }), text: svg.add('text', { x, y: 52, class: 'middle' }), walls: svg.add('path', { class: c }), floors: WAYS.map(() => svg.add('rect', { width: 28, height: 7, rx: 2, class: `${c} solid plain` })) };
  });
  const line = (x, half, y, u) => [-1, 1].map((s) => `M${x + s * half} ${y(0)}${WAYS.map((i) => { const [a, b] = [i > 1 ? u(i - 1) : 0, u(i)], m = (y(i - 1) + y(i)) / 2; return `C${round(x + s * half + a, 1)} ${m} ${round(x + s * half + b, 1)} ${m} ${round(x + s * half + b, 1)} ${y(i)}`; }).join('')}`).join('');
  function draw() {
    svg.set(walls, { d: line(X, HALF - 5, floorY, (i) => at(i) * U) });
    WAYS.forEach((i) => {
      const x = X + at(i) * U;
      svg.set(floors[i - 1], { x: x - HALF, y: floorY(i) - 6 });
      for (const e of grips[i - 1]) svg.set(e, { cx: x, cy: floorY(i) });
    });
    small.forEach((g, k) => {
      const j = k + 1, y = (i) => GROUND - i * 42, u = (i) => limit(amount(j) * beat(j) * shape(j, i) * 1.5, -15, 15), s = share(j);
      svg.set(g.walls, { d: line(g.x, 11, y, u) });
      g.floors.forEach((f, n) => svg.set(f, { x: g.x - 14 + u(n + 1), y: y(n + 1) - 3.5 }));
      svg.set(g.bar, { y: 128 - 66 * s, height: 66 * s });
      svg.set(g.text, {}, `${Math.round(s * 100)}%`);
    });
  }
  const motion = stage.motion((s) => { time += s; if (time >= END) { time = END; motion.rest(); } stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `Floors 1, 2, 3 pulled ${pull.map((v) => say(v)).join(', ')} cm | slow motion`);
  const set = (i) => (v) => { motion.rest(); [time, freed] = [0, false]; pull[i - 1] = Math.round(limit(v, -MOST, MOST)); };
  for (const i of WAYS) stage.handle({ at: () => [X + at(i) * U, floorY(i)], way: 'sideways', to: (x) => set(i)((x - X) / U), axes: [{ label: `How far floor ${i} is pulled aside`, min: -MOST, max: MOST, step: 1, get: () => pull[i - 1], set: set(i), say: (v) => `${say(v)} cm` }] });
  const go = () => { time = stage.calm ? 1.3 : 0; freed = true; if (!stage.calm) motion.go(); };
  stage.buttons([['Let go', go]]);
  const put = (list) => () => { motion.rest(); [pull[0], pull[1], pull[2]] = list; [time, freed] = [0, false]; stage.update(); };
  const big = () => Math.max(...pull.map(Math.abs)) >= 4, only = (j) => () => !stage.held && big() && share(j) >= 0.9;
  return {
    checks: { free: () => freed && big(), first: only(1), second: only(2), third: only(3) },
    solve: { free: () => { go(); stage.update(); }, first: put([4, 8, 10]), second: put([10, 4, -8]), third: put([8, -10, 4]) },
    film: { free: async (film) => { await film.press('Let go', 4); } },
  };
});
