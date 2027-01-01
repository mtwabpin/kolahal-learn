// A crack in a wide plate under load, and the energy it costs and lets go: beyond the top of the curve it runs by itself.
visual('engineering-cracks-run', (stage) => {
  // An aluminum alloy: stiffness in Pa, and the energy for each square meter of crack in J/m².
  const E = 69e9, GC = 20000, KC = Math.sqrt(E * GC) / 1e6; // 37 MPa√m
  let a = 4, load = 200, broken = false, ran = 0, from = 4; // a is half the crack in mm, and load is in MPa
  const K = (v = a) => load * Math.sqrt(Math.PI * v / 1000);
  const longest = () => (KC / load) ** 2 / Math.PI * 1000;
  /** Energy for each mm of thickness, in J: the two ends cost 2a·Gc, and the plate lets go πσ²a²/E. */
  const energy = (v) => (2 * v / 1000 * GC - Math.PI * (load * 1e6) ** 2 * (v / 1000) ** 2 / E) / 1000;
  const W = 360, MX = 180, MY = 82, S = 3.5, END = 46, svg = stage.svg(W, 322, 'A plate with a crack in its middle, pulled up and down. Below, the energy of the crack against its length');
  const halves = [-1, 1].map(() => svg.add('path', { class: 'f area' })), pulls = [-1, 1].map(() => [60, 140, 220, 300].map((x) => ({ x, arrow: svg.arrow('b bold') })));
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const plot = stage.plot({ svg, x: [0, 46], y: [-0.5, 1], box: [44, 178, 344, 300], xStep: 10, yStep: 0.5, numbers: false });
  for (const v of [-0.5, 0, 0.5, 1]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, say(v));
  for (const v of [10, 20, 30, 40]) svg.add('text', { x: plot.X(v), y: 317, class: 'middle' }, v === 40 ? '40 mm' : v);
  svg.add('text', { x: 14, y: 168 }, 'energy in J for each mm of thickness');
  const rise = plot.curve(energy, 'd heavy', 0, 10), fall = plot.curve(energy, 'c heavy', 10, 46), top = plot.inside.add('path', { class: 'f dashed' }), ball = svg.add('circle', { r: 7, class: 'a dot' });
  function draw() {
    const gone = broken && !run.on, half = gone ? END : a, gap = gone ? 9 : (5 + load / 40) * Math.sqrt(a / 20);
    const edge = (s) => (gone ? `M19 ${MY + s * gap}L${Array.from({ length: 22 }, (_, k) => `${19 + 14 * (k + 1)} ${MY + s * gap + (k % 2 ? -2 : 2)}`).join('L')}L341 ${MY + s * gap}`
      : `M19 ${MY}H${MX - half * S}${Array.from({ length: 21 }, (_, k) => { const u = -1 + k / 10; return `L${round(MX + u * half * S, 1)} ${round(MY + s * gap * Math.sqrt(1 - u * u), 1)}`; }).join('')}H341`);
    [-1, 1].forEach((s, i) => {
      svg.set(halves[i], { d: `${edge(s)}V${MY + s * 50}H19Z`, style: 'stroke-width:0' });
      for (const { x, arrow } of pulls[i]) arrow.to(x, MY + s * 50, x, MY + s * (gone ? 50 : 54 + load / 320 * 20), 9);
    });
    for (const e of [halo, grip]) { svg.show(e, !broken); svg.set(e, { cx: MX + Math.min(a, 45) * S, cy: MY }); }
    const l = Math.min(longest(), 46);
    rise.redo(energy, 0, l);
    fall.redo(energy, l, 46);
    svg.set(top, { d: `M${plot.X(l)} ${plot.Y(energy(l))}V300` });
    const at = limit(energy(a), -0.5, 1.05);
    svg.set(ball, { cx: plot.X(Math.min(a, 46)), cy: plot.Y(at) });
    svg.show(ball, !gone);
    if (!broken && !stage.held && a > longest()) start();
  }
  const run = stage.motion((s) => { ran += s; a += (20 + 160 * ran) * s; if (a >= END) { a = END; run.rest(); } stage.update(); }, { go: false });
  function start() { broken = true; from = a; ran = 0; if (stage.calm) { a = END; queueMicrotask(() => stage.update()); } else run.go(); }
  function fresh() { run.rest(); broken = false; a = 4; }
  stage.drawn(draw);
  stage.numbers(() => (broken ? `[c:It ran] from ${say(from, 1)} mm on each side` : `[a:Half the crack] ${say(a, 1)} mm | $K$ ${is(K(), 1)} of 37 MPa√m`));
  const put = (v) => { if (!broken) a = limit(snap(v, 0.5), 2, 42); };
  stage.handle({ at: () => [MX + Math.min(a, 42) * S, MY], way: 'sideways', to: (x) => put((x - MX) / S), axes: [{ label: 'Half the length of the crack', min: 2, max: 42, step: 0.5, get: () => limit(a, 2, 42), set: put, say: (v) => `${say(v, 1)} mm` }] });
  stage.slider({ label: 'Pull at the plate', color: 'b', min: 100, max: 320, step: 5, get: () => load, set: (v) => { if (!broken) load = v; }, say: (v) => `${v} MPa` });
  stage.buttons([['New plate', fresh]]);
  const go = (v, s) => () => { fresh(); a = v; load = s; stage.update(); };
  return {
    checks: { runs: () => broken && !run.on, long: () => !broken && !stage.held && a >= 20 && a < longest(), short: () => broken && !run.on && from <= 6 },
    solve: { runs: go(12, 200), long: go(20, 130), short: go(5, 300) },
    film: {
      runs: async (film) => { await film.set(0, 12); await film.wait(1.2); },
      long: async (film) => { await film.press('New plate', 0.4); await film.set(1, 130); await film.set(0, 20); },
      short: async (film) => { await film.set(0, 5); await film.set(1, 300); await film.wait(1.2); },
    },
  };
});
