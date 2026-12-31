// An arithmetic sequence as a staircase: each bar is the first term and one more block of the difference than the bar before.
visual('math-seq-equal-steps', (stage) => {
  const W = 360, H = 290, COUNT = 7, GROUND = 250, UNIT = 9.4, LEFT = 22, PITCH = 46, WIDE = 34, MOST = 12, HIGH = 22;
  let first = 4, step = 1;
  const term = (n) => first + (n - 1) * step;
  /** No term goes below 0, which a bar can't show, or above HIGH. */
  const lift = (v) => { first = limit(Math.round(v), Math.max(0, -(COUNT - 1) * step), Math.min(MOST, HIGH - (COUNT - 1) * step)); };
  const tilt = (v) => { step = limit(Math.round((v - first) / (COUNT - 1)), Math.max(-2, Math.ceil(-first / (COUNT - 1))), Math.min(3, Math.floor((HIGH - first) / (COUNT - 1)))); };

  const Y = (v) => GROUND - v * UNIT, X = (n) => LEFT + (n - 1) * PITCH;
  const svg = stage.svg(W, H, 'Seven bars side by side, each higher than the one before by the same step');
  const bars = svg.group();
  svg.add('line', { x1: LEFT - 10, x2: W - 14, y1: GROUND, y2: GROUND, class: 'axis' });
  const values = [], grips = [1, COUNT].map((n) => [14, 8].map((r) => svg.add('circle', { cx: X(n) + WIDE / 2, r, class: `${n === 1 ? 'a' : 'b'} ${r > 8 ? 'halo' : 'grip'}` })));
  for (let n = 1; n <= COUNT; n++) {
    svg.add('text', { x: X(n) + WIDE / 2, y: GROUND + 31, class: 'middle' }, n);
    values.push(svg.add('text', { x: X(n) + WIDE / 2, class: 'strong middle' }));
  }

  function draw() {
    bars.clear();
    for (let n = 1; n <= COUNT; n++) {
      const low = Math.min(first, term(n)), top = Math.max(first, term(n));
      if (low > 0) bars.add('rect', { x: X(n), y: Y(low), width: WIDE, height: low * UNIT, rx: 2, class: 'a area' });
      // What was added is a filled block for each step, and what was taken away an empty one.
      for (let k = 1; k < n && step; k++) {
        const y = Math.max(first + k * step, first + (k - 1) * step);
        bars.add('rect', { x: X(n) + 1, y: Y(y) + 1, width: WIDE - 2, height: Math.abs(step) * UNIT - 2, rx: 2, class: step > 0 ? 'b area' : 'b dashed' });
      }
      // Over the bar and its empty blocks, and over the grip where there is one.
      const grip = n === 1 || (n === COUNT && step >= 0);
      svg.set(values[n - 1], { y: Y(top) - (grip ? 20 : 8) }, say(term(n)));
    }
    grips[0].forEach((c) => svg.set(c, { cy: Y(first) }));
    grips[1].forEach((c) => svg.set(c, { cy: Y(term(COUNT)) }));
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:first term ${first}] | [b:difference ${say(step)}] | 7th term: ${first} + 6 · ${step < 0 ? `(${say(step)})` : step} = **${term(COUNT)}**`);
  const pull = (n, set, label, get, min, max, by) => stage.handle({
    at: () => [X(n) + WIDE / 2, Y(term(n))], way: 'upright', to: (x, y) => set((GROUND - y) / UNIT), axes: [{ label, min, max, step: by, get, set }],
  });
  pull(1, lift, 'The first term', () => first, 0, MOST, 1);
  pull(COUNT, tilt, 'The seventh term', () => term(COUNT), 0, HIGH, 'any');
  const is7 = (a, d) => () => first === a && step === d, set = (a, d) => () => { first = a; step = d; stage.update(); };
  return {
    checks: { odd: is7(3, 2), twenty: is7(2, 3), down: is7(12, -2) },
    solve: { odd: set(3, 2), twenty: set(2, 3), down: set(12, -2) },
  };
});
