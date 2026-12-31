// The chain rule: a small piece of the x scale is carried to the u scale, and from there to the y scale. Each step makes it
// longer or shorter by its own factor. All three scales have the same unit, so the eye can compare the pieces.
visual('math-linked-scales', (stage) => {
  const W = 360, H = 304, S = 39.5, LEFT = 32, ROWS = [66, 170, 274], HALF = 0.15, GRIP = 30; // half of the piece's length; the grip is above it, so that it can be seen
  const inner = (x) => x * x / 2, outer = (u) => (u - 4) ** 2 / 2;
  const first = (x) => x, second = (u) => u - 4; // their derivatives
  let x = 1;
  const X = (v) => LEFT + v * S, both = () => first(x) * second(inner(x));

  const svg = stage.svg(W, H, 'Three scales, x, u and y, and a small piece that is carried from one to the next');
  const beams = ['a', 'b'].map((c) => svg.add('polygon', { class: `${c} area plain` }));
  ROWS.forEach((y, k) => {
    const end = k ? 8 : 4;
    svg.add('line', { x1: X(0), x2: X(end), y1: y, y2: y, class: 'axis' });
    for (let v = 0; v <= end; v++) {
      svg.add('line', { x1: X(v), x2: X(v), y1: y - 4, y2: y + 4, class: 'axis' });
      svg.add('text', { x: X(v), y: y + 21, class: 'middle', style: 'stroke:none' }, v);
    }
    svg.add('text', { x: 6, y: y + 5, class: 'strong' }, 'xuy'[k]);
  });
  svg.add('text', { x: 352, y: 24, class: 'a strong end' }, 'u = ½ x²');
  svg.add('text', { x: 352, y: 48, class: 'b strong end' }, 'y = ½ (u − 4)²');
  const pieces = ROWS.map(() => svg.add('path', { class: 'e heavy' })), dots = ROWS.slice(1).map((y) => svg.add('circle', { cy: y, r: 5, class: 'e dot' }));
  const factors = ['a', 'b'].map((c) => svg.add('text', { class: `${c} strong` }));
  const stem = svg.add('line', { y1: GRIP, y2: ROWS[0] - 5, class: 'e' });
  const halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' });

  const times = (n) => `${exact(n) ? '' : '≈ '}× ${say(n)}`;
  function draw() {
    const u = inner(x), ends = [x - HALF, x + HALF], at = [ends, ends.map(inner), ends.map((v) => outer(inner(v)))].map((p) => p.map(X));
    at.forEach(([a, b], k) => {
      // An arrow, so that a piece that was turned round can be told. A very short one has no room for a head.
      const s = Math.sign(b - a), head = Math.min(7, Math.abs(b - a) * 0.6), y = ROWS[k];
      svg.set(pieces[k], { d: `M${a} ${y}H${b}M${b - s * head} ${y - head}L${b} ${y}L${b - s * head} ${y + head}` });
      if (k) svg.set(dots[k - 1], { cx: X(k > 1 ? outer(u) : u) });
    });
    beams.forEach((beam, k) => {
      const [[a, b], [c, d]] = [at[k], at[k + 1]], [from, to] = [ROWS[k], ROWS[k + 1]];
      svg.set(beam, { points: `${a},${from} ${b},${from} ${d},${to} ${c},${to}` });
      // Beside the beam. The more it leans, the more room a text needs.
      const lean = 10 + Math.abs(c + d - a - b) / 2 / (to - from) * 10, edge = Math.max((a + c) / 2, (b + d) / 2), left = edge + lean > 280;
      svg.set(factors[k], { x: left ? Math.min((a + c) / 2, (b + d) / 2) - lean : edge + lean, y: (from + to) / 2 + 9, class: `${'ab'[k]} strong ${left ? 'end' : ''}` }, times(k ? second(u) : first(x)));
    });
    svg.set(stem, { x1: X(x), x2: X(x) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(x) });
  }
  stage.drawn(draw);
  const bracket = (n) => (n < 0 ? `(${say(n)})` : say(n));
  stage.numbers(() => `x = ${say(x)} | u ${is(inner(x))} | y ${is(outer(inner(x)))} | [a:${say(first(x))}] · [b:${bracket(second(inner(x)))}] ${is(both())}`);
  const set = (v) => { x = limit(snap(v, 0.05), 0.2, 3.8); };
  stage.handle({ at: () => [X(x), GRIP], to: (px) => set((px - LEFT) / S), way: 'sideways', axes: [{ label: 'x', min: 0.2, max: 3.8, step: 0.05, get: () => x, set }] });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { double: () => Math.abs(first(x) - 2) < 0.06, stands: () => Math.abs(second(inner(x))) < 0.15, fast: () => both() > 6 },
    solve: { double: go(2), stands: go(2.85), fast: go(3.6) },
  };
});
