// A geometric sequence as the heights of a bouncing ball: the first two are pulled, and every later one follows.
visual('math-seq-bouncing-ball', (stage) => {
  const W = 360, H = 280, COUNT = 6, GROUND = 232, UNIT = 0.94, LEFT = 36, PITCH = 58;
  let first = 200, factor = 0.65; // the first height in cm
  const term = (n) => first * factor ** (n - 1);
  const drop = (v) => { first = limit(snap(v, 10), 100, 200); }, bounce = (v) => { factor = limit(snap(v / first, 0.05), 0.3, 0.9); };

  const X = (n) => LEFT + (n - 1) * PITCH, Y = (cm) => GROUND - cm * UNIT;
  const svg = stage.svg(W, H, 'The path of a bouncing ball, with the height of each bounce');
  const path = svg.add('path', { class: 'f dashed' }), stems = [], values = [];
  svg.add('line', { x1: 12, x2: W - 8, y1: GROUND, y2: GROUND, class: 'axis' });
  for (let n = 1; n <= COUNT; n++) {
    stems.push(svg.add('line', { x1: X(n), x2: X(n), y1: GROUND, class: `${n === 1 ? 'a' : 'b'} heavy` }));
    values.push(svg.add('text', { x: X(n), class: `${n === 1 ? 'a' : 'b'} strong middle` }));
    svg.add('text', { x: X(n), y: GROUND + 19, class: 'middle' }, n);
  }
  const times = Array.from({ length: COUNT - 1 }, (_, i) => svg.add('text', { x: X(i + 1.5), y: GROUND + 38, class: 'b middle' }));
  const grips = [1, 2].map((n) => [14, 8].map((r) => svg.add('circle', { cx: X(n), r, class: `${n === 1 ? 'a' : 'b'} ${r > 8 ? 'halo' : 'grip'}` })));
  const ball = svg.add('circle', { r: 9, class: 'e dot' });

  /** The height at place n, counted in peaks: 1 is the first, 1.5 the ground after it. */
  const height = (n) => { const k = Math.round(n), off = (n - k) * 2; return Math.max(0, term(k) * (1 - off * off)); };
  let at = null; // where the ball is, in peaks, while it bounces
  function draw() {
    let d = '';
    for (let n = 1; n <= COUNT + 0.5001; n += 0.05) d += `${d ? 'L' : 'M'}${X(n).toFixed(1)} ${Y(height(Math.min(n, COUNT + 0.499))).toFixed(1)}`;
    svg.set(path, { d });
    for (let n = 1; n <= COUNT; n++) {
      svg.set(stems[n - 1], { y2: Y(term(n)) });
      svg.set(values[n - 1], { y: Y(term(n)) - (n < 3 ? 20 : 10) }, say(term(n), 1));
    }
    for (const t of times) svg.set(t, {}, `· ${say(factor)}`);
    grips.forEach((pair, i) => pair.forEach((c) => svg.set(c, { cy: Y(term(i + 1)) })));
    svg.show(ball, at !== null);
    if (at !== null) svg.set(ball, { cx: X(at), cy: Y(height(at)) - 9 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:first height ${first} cm] | [b:factor ${say(factor)}] | 3rd height: ${first} · ${say(factor)} · ${say(factor)} ${is(term(3), 1)} cm`);
  [[1, drop, 'The first height, in cm', () => first, 100, 200, 10], [2, bounce, 'The second height, in cm', () => term(2), 30, 180, 'any']].forEach(([n, set, label, get, min, max, by]) => stage.handle({
    at: () => [X(n), Y(term(n))], way: 'upright', to: (x, y) => set((GROUND - y) / UNIT), axes: [{ label, min, max, step: by, get, set }],
  }));
  // A bounce to a quarter of the height takes half the time: the time goes with the root of the height.
  const run = stage.motion((s) => {
    at += s / (0.9 * Math.sqrt(term(Math.round(at)) / 100));
    if (at >= COUNT + 0.49) { at = null; run.rest(); }
    draw();
  }, { go: false });
  if (!stage.calm) stage.buttons([['Drop the ball', () => { at = 1; run.go(); }]]);
  const isAt = (a, r) => () => first === a && Math.abs(factor - r) < 1e-9, set = (a, r) => () => { first = a; factor = r; stage.update(); };
  return {
    checks: { half: () => Math.abs(factor - 0.5) < 1e-9, third: isAt(200, 0.8), lower: isAt(100, 0.8) },
    solve: { half: set(200, 0.5), third: set(200, 0.8), lower: set(100, 0.8) },
  };
});
