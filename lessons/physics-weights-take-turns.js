// A weight sinks and lifts another by a machine. Some of the work becomes heat in the bearing, so the other gets less, and the way back less again.
visual('physics-weights-take-turns', (stage) => {
  const A = 100, TOP = 2, LOST = [0.5, 0.2, 0.05], HEAVY = [50, 100], SPEED = 1.3; // newtons, meters, parts, newtons, m/s
  let bearing = 1, kind = 1, a = 0, b = 0, heat = 0, trips = 0, falls = '', peak = { a: 0, b: 0 }, first = 0;
  const B = () => HEAVY[kind];
  const fresh = (to = 0) => { [a, b, heat, trips, falls, first] = [to, 0, 0, 0, '', to]; peak = { a: to, b: 0 }; };
  /** Lets the weight that is up sink by [down] meters. What the bearing doesn't take lifts the other one. */
  function sink(down) {
    const from = falls === 'a', work = Math.min(down, from ? a : b) * (from ? A : B()), part = work * (1 - LOST[bearing]);
    if (from) { a -= work / A; b += part / B(); } else { b -= work / B(); a += part / A; }
    heat += work - part;
    if ((from ? a : b) < 1e-9) { if (from) a = 0; else b = 0; falls = ''; trips++; }
    peak = { a: Math.max(peak.a, a), b: Math.max(peak.b, b) };
  }

  const W = 360, H = 306, M = 44, FLOOR = 234, AX = 92, BX = 268, J = 1.6, X0 = 20, BAR = 262;
  const svg = stage.svg(W, H, 'Two weights that hang on one machine. Below, where the energy is');
  svg.add('path', { d: `M8 ${FLOOR}H${W - 8}`, class: 'axis' });
  for (const [x, c, most, side] of [[36, 'a', 2, -1], [324, 'd', 4, 1]]) {
    svg.add('path', { d: `M${x} ${FLOOR}V${FLOOR - most * M}${Array.from({ length: most + 1 }, (_, m) => `M${x - 4} ${FLOOR - m * M}h8`).join('')}`, class: c });
    for (let m = 1; m <= most; m++) svg.add('text', { x: x + side * 9, y: FLOOR - m * M + 5, class: `${c} ${side < 0 ? 'end' : ''}` }, m === most ? `${m} m` : m);
  }
  const marks = { a: svg.add('path', { class: 'a dashed' }), b: svg.add('path', { class: 'd dashed' }) };
  const ropes = svg.add('path', { class: 'f bold' });
  for (const x of [AX + 12, BX - 12]) svg.add('circle', { cx: x, cy: 24, r: 12, class: 'f area' });
  svg.add('rect', { x: 140, y: 6, width: 80, height: 44, rx: 6, class: 'f area' });
  const wheel = svg.group({ transform: 'translate(180 28)' }), spin = wheel.group();
  spin.add('circle', { r: 15, class: 'f bold' });
  spin.add('path', { d: 'M-15 0H15M0 -15V15', class: 'f bold' });
  const warm = wheel.add('circle', { r: 6, class: 'c solid plain' });
  const box = ['a', 'd'].map((c) => ({ rect: svg.add('rect', { rx: 4, class: `${c} area` }), name: svg.add('text', { class: `${c} strong middle` }) }));
  const halo = svg.add('circle', { cx: AX, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: AX, r: 8, class: 'a grip' });
  const empty = svg.add('rect', { x: X0, y: BAR, width: 200 * J, height: 24, rx: 4, class: 'f dashed', style: 'fill:none' });
  const parts = ['a', 'd', 'c'].map((c) => ({ rect: svg.add('rect', { y: BAR, height: 24, class: `${c} area` }), text: svg.add('text', { y: BAR + 17, class: `${c} strong middle` }) }));
  svg.add('text', { x: X0, y: BAR - 8 }, 'Energy');
  const size = (n) => (n === 100 ? 46 : 34), at = (h, n) => FLOOR - h * M - size(n) / 2;

  function draw() {
    [[AX, a, A, 'A'], [BX, b, B(), 'B']].forEach(([x, h, n, name], i) => {
      const s = size(n), y = FLOOR - h * M;
      svg.set(box[i].rect, { x: x - s / 2, y: y - s, width: s, height: s });
      svg.set(box[i].name, { x: i ? x : x + 36, y: y - s / 2 + 5 }, name);
    });
    svg.set(ropes, { d: `M${AX} ${at(a, A) - size(A) / 2}V24A12 12 0 0 1 ${AX + 12} 12H140M220 12H${BX - 12}A12 12 0 0 1 ${BX} 24V${at(b, B()) - size(B()) / 2}` });
    for (const e of [halo, grip]) svg.set(e, { cy: at(a, A) });
    for (const [k, x, h] of [['a', AX, a], ['b', BX, b]]) {
      const y = FLOOR - peak[k] * M;
      svg.show(marks[k], peak[k] > h + 0.02);
      svg.set(marks[k], { d: `M${x - 48} ${y}H${x + 48}` });
    }
    svg.set(spin.root, { transform: `rotate(${round((b - a) * 90)})` });
    svg.set(warm, { style: `fill-opacity:${round(Math.min(1, heat / 90))}` });
    svg.show(empty, a + b + heat === 0);
    let x = X0;
    [a * A, b * B(), heat].forEach((joules, i) => {
      const w = joules * J;
      svg.show(parts[i].rect, w > 0.5);
      svg.set(parts[i].rect, { x, width: w });
      svg.show(parts[i].text, w > 34);
      svg.set(parts[i].text, { x: x + w / 2 }, w > 76 ? `${['A', 'B', 'heat'][i]} ${say(joules, 0)} J` : ['A', 'B', 'heat'][i]);
      x += w;
    });
  }
  const motion = stage.motion((s) => { if (falls) sink(SPEED * s * (falls === 'b' && kind === 0 ? 1.5 : 1)); if (!falls) motion.rest(); stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `[a:A] ${A} N, ${say(a)} m up | [d:B] ${B()} N, ${say(b)} m up | [c:Heat] ${say(heat, 0)} J`);
  stage.handle({
    at: () => [AX, at(a, A)], way: 'upright', to: (x, y) => fresh(limit(snap((FLOOR - size(A) / 2 - y) / M, 0.1), 0, TOP)),
    axes: [{ label: 'Lift weight A', min: 0, max: TOP, step: 0.1, get: () => a, set: (v) => { if (Math.abs(v - a) > 1e-6) fresh(snap(v, 0.1)); }, say: (v) => `${say(v, 1)} m` }],
  });
  stage.buttons([[() => (b > 0 && falls !== 'a' ? 'Let B sink' : 'Let A sink'), () => {
    if (falls || a + b === 0) return;
    falls = b > 0 ? 'b' : 'a';
    if (stage.calm) sink(99); else motion.go();
  }]]);
  stage.stepper({ label: 'Weight of B', color: 'd', min: 0, max: 1, get: () => kind, set: (i) => { kind = i; fresh(); }, say: (i) => `${HEAVY[i]} N` });
  stage.stepper({ label: 'Lost in the bearing', color: 'c', min: 0, max: 2, get: () => 2 - bearing, set: (i) => { bearing = 2 - i; fresh(); }, say: (i) => `${round(LOST[2 - i] * 100)}%` });
  const done = (k, n) => () => kind === k && bearing === 1 && trips === n && !falls && first === TOP;
  const solve = (k, n) => () => { kind = k; bearing = 1; fresh(TOP); for (let i = 0; i < n; i++) { falls = i % 2 ? 'b' : 'a'; sink(99); } stage.update(); };
  const start = async (f, k) => { if (bearing !== 1) await f.set(3, 1); if (kind !== k) await f.set(2, k); await f.set(0, TOP); await f.press('Let A sink', 2); };
  return {
    checks: { there: done(1, 1), back: done(1, 2), light: done(0, 1) },
    solve: { there: solve(1, 1), back: solve(1, 2), light: solve(0, 1) },
    film: {
      there: (f) => start(f, 1),
      back: async (f) => { if (!done(1, 1)()) await start(f, 1); await f.press('Let B sink', 1.8); },
      light: (f) => start(f, 0),
    },
  };
});
