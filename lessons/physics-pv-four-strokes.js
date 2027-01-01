// A gasoline engine as its p-V diagram shows it. A finger moves the piston out and in: intake, compression, spark, power, exhaust. The harder the mixture is
// squeezed, the more of the same heat becomes work (Otto's loop).
visual('physics-pv-four-strokes', (stage) => {
  const STROKE = 500, AIR = 0.1, FUEL = 500, NAMES = ['1 · Intake', '2 · Compression', '3 · Power', '4 · Exhaust']; // cm³, MPa, J. MPa · cm³ = J
  let ratio = 8, k = 0, v = STROKE / 7, done = 0;
  const rounds = new Map(); // what came of each ratio

  // ---- The numbers ----
  const large = (r = ratio) => STROKE * r / (r - 1), small = (r = ratio) => STROKE / (r - 1);
  /** Pressure while no heat flows: p · V^1.4 stays the same. The burning adds 500 J at once: 5/2 · V · Δp = Q. */
  const squeezed = (x) => AIR * (large() / x) ** 1.4, peak = () => squeezed(small()) + FUEL / 2.5 / small();
  const pressure = (x = v, stroke = k) => [AIR, squeezed(x), peak() * (small() / x) ** 1.4, AIR][stroke];
  /** Work by the gas in one stroke, from its start to the volume x. */
  const workOf = (stroke, x) => [
    AIR * (x - small()), (AIR * large() - squeezed(x) * x) / 0.4, (peak() * small() - pressure(x, 2) * x) / 0.4, AIR * (x - large())][stroke];
  const work = () => { let w = workOf(k, v); for (let i = 0; i < k; i++) w += workOf(i, i % 2 ? small() : large()); return w; };
  const reset = () => { k = 0; v = small(); };
  /** The piston goes to x. At each end of its way the next stroke begins. */
  function move(x) {
    x = limit(x, small(), large());
    const end = k % 2 ? small() : large();
    v = Math.abs(x - end) < 4 ? end : x;
    if (v !== end) return;
    if (k === 3) { rounds.set(ratio, work()); done++; }
    k = (k + 1) % 4;
  }

  // ---- The drawing ----
  const W = 360, H = 318, TOP = 14, LOW = 64, MID = 39;
  const svg = stage.svg(W, H, 'A cylinder with two valves and a piston, and under it the diagram of pressure and volume of its four strokes');
  const fill = svg.add('path', { class: 'd area plain' });
  const plot = stage.plot({ svg, x: [0, 700], y: [0, 9], box: [44, 94, 350, 276], xStep: 200, yStep: 2, yName: 'pressure in MPa' });
  svg.add('text', { x: 350, y: 310, class: 'end' }, 'volume in cm³');
  const { X, Y } = plot, HEAD = X(0), old = svg.add('path', { class: 'f dashed' }), line = svg.add('path', { class: 'e bold' }), jump = svg.add('path', { class: 'c heavy' });
  const gas = svg.add('rect', { x: HEAD, y: TOP, height: LOW - TOP });
  svg.add('path', { d: `M${W - 6} ${TOP - 3}H${HEAD - 2}M${HEAD - 2} ${LOW + 3}H${W - 6}M${HEAD - 2} 33V45`, class: 'f heavy' });
  svg.add('path', { d: `M4 ${TOP - 3}H${HEAD - 4}M4 33H${HEAD - 4}M4 45H${HEAD - 4}M4 ${LOW + 3}H${HEAD - 4}`, class: 'f' });
  const valves = [[TOP - 1, 31], [47, LOW + 1]].map(([a, b]) => svg.add('path', { d: `M0 ${a}V${b}`, class: 'f heavy' })), flow = [svg.arrow('a bold'), svg.arrow('f bold')];
  const spark = svg.add('path', { d: 'M0 -9L3 -3L9 -4L4 1L7 7L1 4L-4 8L-3 2L-9 0L-3 -3Z', class: 'b solid plain' });
  const piston = svg.add('rect', { y: TOP, width: 14, height: LOW - TOP, rx: 2, class: 'f solid plain' }), rod = svg.add('path', { class: 'f', style: 'stroke-width:8;stroke-linecap:butt' });
  const grip = [svg.add('circle', { cy: MID, r: 8, class: 'e grip' }), svg.add('circle', { cy: MID, r: 14, class: 'e halo' })];
  const point = svg.add('circle', { r: 6, class: 'e dot' }), name = svg.add('text', { x: 350, y: 112, class: 'strong end' });
  const list = [6, 8, 10, 12].map((r, i) => [r, svg.add('text', { x: 350, y: 138 + i * 20, class: 'end' })]);
  const way = (stroke, from, to) => { const n = 24; return Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * (i / n) ** (from < to ? 2 : 0.5); return `${round(X(x), 1)} ${round(Y(pressure(x, stroke)), 1)}`; }).join('L'); };
  let before = null; // the loop of the last whole round

  function draw() {
    const x = X(v), ends = [small(), large()], full = [[0, ...ends], [1, ends[1], ends[0]], [2, ...ends], [3, ends[1], ends[0]]];
    let d = '';
    for (let i = 0; i <= k; i++) d += `${i ? 'L' : 'M'}${way(i, full[i][1], i < k ? full[i][2] : v)}`;
    const fresh = k === 0 && v === ends[0] && rounds.has(ratio);
    if (fresh) for (const [i, a, b] of full) d += `${i ? 'L' : 'M'}${way(i, a, b)}`; // the whole loop stays until the next round begins
    svg.set(line, { d });
    svg.set(jump, { d: k >= 2 || fresh ? `M${X(ends[0])} ${Y(squeezed(ends[0]))}V${Y(peak())}` : '' });
    svg.show(old, !!before && before.ratio !== ratio);
    svg.set(old, { d: before?.d ?? '' });
    svg.set(fill, { d: k === 3 || fresh ? `M${way(1, ends[1], ends[0])}L${way(2, ...ends)}Z` : '' });
    const heat = [0.12, 0.15 + 0.3 * (1 - (v - ends[0]) / STROKE), 0.85 - 0.4 * (v - ends[0]) / STROKE, 0.35][k];
    svg.set(gas, { width: x - HEAD, class: `${k === 0 ? 'a' : k === 1 ? 'b' : 'c'} plain`, style: `fill:var(--c);fill-opacity:${round(heat)}` });
    svg.set(piston, { x });
    svg.set(rod, { d: `M${x + 14} ${MID}H${W}` });
    for (const g of grip) svg.set(g, { cx: x + 30 });
    svg.set(point, { cx: x, cy: Y(pressure()) });
    const open = [k === 0, k === 3];
    valves.forEach((e, i) => svg.set(e, { transform: `translate(${HEAD - 2 + (open[i] ? (i ? -9 : 9) : 0)} 0)` }));
    if (open[0]) flow[0].to(6, 23, 34, 23, 9); else flow[0].show(false);
    if (open[1]) flow[1].to(34, 57, 6, 57, 9); else flow[1].show(false);
    svg.set(spark, { transform: `translate(${HEAD + 11} ${MID})` });
    svg.show(spark, k === 2 && v < ends[0] + 12);
    svg.set(name, {}, NAMES[k]);
    for (const [r, t] of list) { svg.show(t, rounds.has(r)); if (rounds.has(r)) svg.set(t, { class: `${r === ratio ? 'd' : 'f'} end` }, `squeezed to 1/${r}: ${Math.round(rounds.get(r))} J`); }
  }
  stage.drawn(draw);
  const loop = () => `M${way(1, large(), small())}L${way(2, small(), large())}Z`;
  stage.numbers(() => { const w = Math.round(work()), whole = k === 0 && v === small() && rounds.has(ratio); return whole ? `A whole round: **+${Math.round(rounds.get(ratio))} J** from ${FUEL} J of heat` : `Work by the gas in this round: **${w > 0 ? '+' : ''}${say(w)} J**`; });
  stage.handle({
    at: () => [X(v) + 30, MID], to: (x) => { move(plot.xAt(x - 30)); if (k === 0 && v === small()) before = { ratio, d: loop() }; }, way: 'sideways',
    axes: [{ label: 'The piston, out and in', min: 0, max: 100, step: 5, get: () => round((v - small()) / STROKE * 100, 1), set: (p) => { move(small() + p / 100 * STROKE); if (k === 0 && v === small()) before = { ratio, d: loop() }; }, say: (p) => `${say(p, 0)} percent out, ${NAMES[k]}` }],
  });
  stage.stepper({ label: 'Squeeze to', color: 'b', min: 6, max: 12, step: 2, get: () => ratio, set: (r) => { if (r !== ratio) { ratio = r; reset(); } }, say: (r) => `1/${r}` });
  const to = (stroke, r = ratio) => { ratio = r; reset(); for (let i = 0; i < stroke; i++) move(i % 2 ? small() : large()); if (stroke === 4) before = { ratio, d: loop() }; stage.update(); };
  const out = async (film) => { await film.set(0, 100); }, back = async (film) => { await film.set(0, 0); };
  return {
    checks: { spark: () => !stage.held && (k >= 2 || done > 0), round: () => !stage.held && done > 0, harder: () => !stage.held && rounds.has(12) },
    solve: { spark: () => to(2), round: () => to(4), harder: () => to(4, 12) },
    film: {
      spark: async (film) => { await out(film); await back(film); },
      round: async (film) => { await out(film); await back(film); await film.wait(0.5); },
      harder: async (film) => { await film.set(1, 12); for (let i = 0; i < 2; i++) { await out(film); await back(film); } await film.wait(0.6); },
    },
  };
});
