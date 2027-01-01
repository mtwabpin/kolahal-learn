// Taking away as a way on the line: stones are pulled to round numbers, and the jumps between them change. Together they stay as long as before.
visual('primary-sums-jumps', (stage) => {
  const LINE = 148, NEAR = 7;
  const SUMS = [{ from: 47, to: 85, low: 44, high: 88, tens: 10, stones: [58, 73] }, { from: 296, to: 304, low: 292, high: 308, tens: 100, stones: [298] }];
  let which = 0, stones = [...SUMS[0].stones];
  const sum = () => SUMS[which], X = (v) => 16 + (v - sum().low) / (sum().high - sum().low) * 328;
  const points = () => [sum().from, ...stones, sum().to], jumps = () => points().slice(1).map((p, i) => p - points()[i]);
  /** Stone i goes no nearer to the next one than a finger needs. */
  const put = (i, v) => { stones[i] = limit(Math.round(v), i ? stones[0] + NEAR : sum().from + 1, i || stones.length < 2 ? sum().to - 1 : stones[1] - NEAR); };

  const svg = stage.svg(360, 216, 'A number line with a start, an end, and stones between them. Arcs show the jumps from one to the next');
  const line = svg.group(), arcs = svg.group(), marks = svg.group();
  stage.drawn(() => {
    for (const g of [line, arcs, marks]) g.clear();
    const { from, to, low, high, tens } = sum();
    line.add('line', { x1: X(low) - 8, x2: X(high) + 8, y1: LINE, y2: LINE, class: 'axis bold' });
    for (let v = low; v <= high; v++) {
      const round_ = v % tens === 0, h = round_ ? 11 : v % 5 ? 4 : 7;
      line.add('line', { x1: X(v), x2: X(v), y1: LINE - h, y2: LINE + h, class: round_ ? 'd bold' : 'axis' });
      // No name where the number of a stone stands close by.
      if (round_ && !stones.some((s) => s !== v && Math.abs(X(s) - X(v)) < 26)) line.add('text', { x: X(v), y: LINE + 30, class: 'd strong middle' }, String(v));
    }
    points().slice(1).forEach((b, i) => {
      const a = points()[i], [p, q] = [X(a), X(b)], high_ = limit(16 + (q - p) * 0.42, 22, 92), y = LINE - 13;
      arcs.add('path', { d: `M${round(p, 1)} ${y}C${round(p + (q - p) * 0.15, 1)} ${round(y - high_ * 1.33, 1)} ${round(q - (q - p) * 0.15, 1)} ${round(y - high_ * 1.33, 1)} ${round(q, 1)} ${y}`, class: 'b bold' });
      arcs.add('path', { d: `M${round(q - 6, 1)} ${y - 7}L${round(q, 1)} ${y}L${round(q + 3, 1)} ${y - 9}`, class: 'b bold' });
      arcs.add('text', { x: (p + q) / 2, y: y - high_ - 8, class: 'b strong middle', style: 'font-size:18px' }, `+${b - a}`);
    });
    for (const v of [from, to]) {
      marks.add('circle', { cx: X(v), cy: LINE, r: 6, class: 'a dot' });
      marks.add('text', { x: X(v), y: LINE + 56, class: 'a strong middle', style: 'font-size:18px' }, String(v));
      marks.add('line', { x1: X(v), x2: X(v), y1: LINE + 8, y2: LINE + 40, class: 'a' });
    }
    for (const v of stones) {
      marks.add('circle', { cx: X(v), cy: LINE, r: 15, class: 'e halo' });
      marks.add('circle', { cx: X(v), cy: LINE, r: 9, class: 'e grip' });
      // Beside the line down to the start or the end, not on it.
      if (v % tens) marks.add('text', { x: limit(X(v), X(from) + 13, X(to) - 13), y: LINE + 30, class: 'e middle' }, String(v));
    }
  });
  stage.numbers(() => `[b:${jumps().join(' + ')}] = **${sum().to - sum().from}**`);
  const hands = [0, 1].map((i) => stage.handle({
    at: () => [X(stones[i] ?? sum().to), LINE], way: 'sideways', to: (x) => put(i, sum().low + (x - 16) / 328 * (sum().high - sum().low)),
    axes: [{ label: i ? 'The second stone' : 'The first stone', min: 45, max: 303, step: 1, get: () => stones[i] ?? 0, set: (v) => { if (i < stones.length) put(i, v); } }],
  }));
  const shown = () => hands[1].show(stones.length > 1);
  stage.again.push(shown);
  const choose = (i) => { which = i; stones = [...SUMS[i].stones]; };
  stage.choice({ label: 'What is worked out', options: SUMS.map(({ from, to }) => `${to} − ${from}`), get: () => which, set: (i) => { if (i !== which) choose(i); } });
  return {
    checks: { first: () => !which && stones[0] === 50, second: () => !which && stones[0] === 50 && stones[1] === 80, near: () => which === 1 && stones[0] === 300 },
    solve: {
      first: () => { choose(0); stones[0] = 50; stage.update(); },
      second: () => { which = 0; stones = [50, 80]; stage.update(); },
      near: () => { choose(1); stones = [300]; stage.update(); },
    },
  };
});
