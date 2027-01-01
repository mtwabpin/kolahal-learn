// A plucked string, worked out as d'Alembert did: the shape is half a copy that runs to the right and half a copy that runs to the left. Beyond the ends each copy goes on
// turned over, and that is why the ends stay at rest. The finger pulls the string and the time.
visual('engineering-math-heat-strings', (stage) => {
  const W = 360, H = 312, L = 60, R = 300, ONE = 62, TWO = 212, HIGH = 46, LEN = 0.6, C = 120, PERIOD = 10; // a string of 60 cm, its waves at 120 m/s: there and back takes 10 ms
  let p = 0.3, h = 0.9, t = 0; // p and h: where and how high it is pulled. t in ms

  // ---- The numbers ----
  const pulled = (x) => h * (x < p ? x / p : (1 - x) / (1 - p));
  /** The shape goes on beyond both ends: turned over there, and again the same after two lengths. */
  const far = (x) => { const k = ((x % 2) + 2) % 2; return k <= 1 ? pulled(k) : -pulled(2 - k); };
  const gone = () => C * t / 1000 / LEN; // how far a copy has run, in lengths of the string
  const goesRight = (x) => far(x - gone()) / 2, goesLeft = (x) => far(x + gone()) / 2, string = (x) => goesRight(x) + goesLeft(x);
  const flat = () => p === 0.5 && Math.max(...Array.from({ length: 41 }, (_, i) => Math.abs(string(i / 40)))) < 0.03;

  // ---- The drawing ----
  const X = (x) => L + x * (R - L), svg = stage.svg(W, H, 'Above a plucked string between two fixed ends, below the two halves that run to the right and to the left');
  /** All corners are at known places, so the lines are exact: one corner and its mirror in each length. */
  function path(f, y, from, to) {
    const g = gone(), xs = [from, to];
    for (let k = -4; k <= 4; k++) for (const c of [p + 2 * k, -p + 2 * k]) for (const s of [-g, g]) if (c + s > from && c + s < to) xs.push(c + s);
    return xs.sort((a, b) => a - b).map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${(y - f(x) * HIGH).toFixed(1)}`).join('');
  }
  for (const y of [ONE, TWO]) svg.add('path', { d: `M${y === ONE ? L : 0} ${y}H${y === ONE ? R : W}`, class: 'axis' });
  for (const [x, w] of [[0, L], [R, W - R]]) svg.add('rect', { x, y: 156, width: w, height: 112, class: 'f area plain', style: 'fill-opacity:.16' });
  for (const x of [L, R]) { svg.add('path', { d: `M${x} 8V116M${x} 156V268`, class: 'f dashed' }); svg.add('circle', { cx: x, cy: ONE, r: 5, class: 'f dot' }); }
  for (const x of [30, 330]) svg.add('text', { x, y: 262, class: 'middle' }, 'beyond');
  const shape = svg.add('path', { class: 'f dashed bold' }), right = svg.add('path', { class: 'a bold' }), left = svg.add('path', { class: 'c bold', style: 'stroke-dasharray:8 5' }), line = svg.add('path', { class: 'e heavy', style: 'stroke-linejoin:round' });
  const go1 = svg.arrow('a bold'), go2 = svg.arrow('c bold');
  svg.add('text', { x: L + 8, y: 136, class: 'e strong' }, 'the string');
  const clock = svg.add('text', { x: R, y: 136, class: 'end strong' });
  go2.to(34, 288, 4, 288);
  svg.add('text', { x: 40, y: 293, class: 'c strong' }, 'runs left');
  svg.add('text', { x: 124, y: 293, class: 'a strong' }, 'runs right');
  go1.to(198, 288, 228, 288);
  svg.add('text', { x: W - 2, y: 293, class: 'end' }, 'half as high each');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const draw = () => {
    svg.set(line, { d: path(string, ONE, 0, 1) });
    svg.set(shape, { d: t ? `M${L} ${ONE}L${X(p)} ${ONE - h * HIGH}L${R} ${ONE}` : '' });
    svg.set(right, { d: path(goesRight, TWO, -0.25, 1.25) });
    svg.set(left, { d: path(goesLeft, TWO, -0.25, 1.25) });
    svg.set(clock, {}, `t = ${t.toFixed(1)} ms`);
    for (const e of [halo, grip]) svg.set(e, { cx: X(p), cy: ONE - h * HIGH });
  };
  // After a pull it swings once there and back, 400 times slower than in life, and rests where it began.
  let moved = false;
  const run = stage.motion((s) => { t += s * 2.5; if (t >= PERIOD) { t = 0; run.rest(); stage.update(); } else { draw(); for (const a of stage.again) a(); } }, { go: false });
  stage.drawn(() => { if (moved && !stage.held) { moved = false; if (!stage.calm) run?.go(); } draw(); });
  stage.numbers(() => (flat() ? '[e:the whole string is flat]' : `[b:pulled at ${say(p * 60, 0)} cm] of 60 | one swing takes 10 ms`));
  function put(x, y, finger) { run.rest(); t = 0; moved = true; p = round(limit(finger && Math.abs(x - 0.5) < 0.035 ? 0.5 : x, 0.2, 0.8), 3); h = round(limit(y, -0.95, 0.95), 2); if (Math.abs(h) < 0.35) h = h < 0 ? -0.35 : 0.35; }
  stage.handle({
    at: () => [X(p), ONE - h * HIGH], to: (x, y) => put((x - L) / (R - L), (ONE - y) / HIGH, true),
    axes: [
      { label: 'Where the string is pulled, in cm', min: 12, max: 48, step: 1, get: () => p * 60, set: (v) => put(v / 60, h) },
      { label: 'How far it is pulled', min: -0.95, max: 0.95, step: 0.05, get: () => h, set: (v) => put(p, Math.abs(v) < 0.35 ? (h > 0 ? -0.35 : 0.35) : v) },
    ],
  });
  stage.slider({ letter: 't', label: 'time', min: 0, max: PERIOD, step: 0.1, get: () => t, set: (v) => { run.rest(); moved = false; t = v; }, say: (v) => `${v.toFixed(1)} ms` });
  const at = (v) => () => { run.rest(); moved = false; t = v; stage.update(); }, still = () => !stage.held && !run.on;
  return {
    checks: { split: () => still() && t >= 0.8 && t <= 1.3 && gone() <= Math.min(p, 1 - p) + 0.011, over: () => still() && Math.abs(t - 5) <= 0.1 && p !== 0.5, flat: () => still() && flat() },
    solve: { split: at(1), over: at(5), flat: () => { p = 0.5; at(2.5)(); } },
  };
});
