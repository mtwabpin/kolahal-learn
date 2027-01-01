// One jump more: equal jumps on a line of numbers. A known stretch of 5 or 10 jumps lies there, and the rest is a jump or two from its end.
visual('primary-times-one-more', (stage) => {
  const LEFT = 18, S = 3.55, Y = 134, TALL = 26, X = (v) => LEFT + v * S;
  let size = 7, count = 2;
  const svg = stage.svg(360, 186, 'A line of numbers with equal jumps on it');
  const band = svg.add('rect', { x: LEFT, y: Y - TALL, height: TALL, rx: 6, class: 'd area' }), cuts = svg.add('path', { class: 'd' });
  svg.add('path', { d: `M${LEFT} ${Y}H${X(92)}`, class: 'axis bold' });
  const stones = Array.from({ length: 11 }, () => svg.add('circle', { cy: Y, r: 3.5, class: 'f solid plain' }));
  const known = svg.add('text', { y: Y + 34, class: 'd strong end', style: 'font-size:18px' });
  const zero = svg.add('text', { x: LEFT, y: Y + 34, class: 'strong middle', style: 'font-size:18px' }, 0);
  const hops = Array.from({ length: 3 }, () => svg.arrow('b bold')), words = hops.map(() => svg.add('text', { class: 'b strong middle' }));
  const arcs = hops.map(() => svg.add('path', { class: 'b bold' }));
  const stem = svg.add('line', { class: 'e dashed', y1: 42, y2: Y - 15 }), here = svg.add('text', { y: 34, class: 'e strong middle', style: 'font-size:28px' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  /** The known number of jumps to start from: 0, 5 or 10, whichever is near. */
  const base = (n) => (n < 4 ? 0 : n < 8 ? 5 : 10);
  stage.drawn(() => {
    const from = base(count), steps = count - from, back = steps < 0, floor = back ? Y - TALL - 4 : Y - 6;
    svg.show(band, from > 0);
    svg.show(cuts, from > 0);
    svg.show(known, from > 0);
    svg.show(zero, from === 0);
    svg.set(band, { width: from * size * S });
    svg.set(cuts, { d: Array.from({ length: Math.max(from - 1, 0) }, (_, i) => `M${round(X((i + 1) * size), 1)} ${Y - TALL + 5}v${TALL - 10}`).join('') });
    stones.forEach((s, i) => svg.set(s, { cx: X(i * size) }));
    svg.set(known, { x: X(from * size) + 11 }, `${from} × ${size} = ${from * size}`);
    hops.forEach((head, i) => {
      const on = i < Math.abs(steps), sign = back ? -1 : 1, a = X((from + sign * i) * size), b = X((from + sign * (i + 1)) * size), top = floor - 24;
      svg.show(arcs[i], on);
      svg.show(words[i], on);
      head.show(on);
      if (!on) return;
      svg.set(arcs[i], { d: `M${a} ${floor}C${a} ${top - 6} ${b} ${top - 6} ${b} ${floor - 7}` });
      head.to(b, floor - 7, b, floor, 8);
      svg.set(words[i], { x: (a + b) / 2 + (back ? 5 : 0), y: top - 6 }, `${back ? '−' : '+'}${size}`);
    });
    const x = X(count * size);
    svg.set(stem, { x1: x, x2: x });
    svg.set(here, { x }, count * size);
    svg.set(grip.root, { transform: `translate(${x} ${Y})` });
  });
  const setCount = (v) => { count = limit(Math.round(v), 0, 10); };
  stage.handle({
    at: () => [X(count * size), Y], to: (x) => setCount((x - LEFT) / S / size), way: 'sideways',
    axes: [{ label: 'Jumps', min: 0, max: 10, step: 1, get: () => count, set: setCount }],
  });
  stage.numbers(() => {
    const from = base(count), steps = count - from, sign = steps < 0 ? '-' : '+';
    const way = from && steps ? ` = \\d{${from * size}} ${Array(Math.abs(steps)).fill(`${sign} \\b{${size}}`).join(' ')}` : '';
    return `${count} ${count === 1 ? 'jump' : 'jumps'} of ${size} | $${count} \\times ${size}${way} = \\e{${count * size}}$`;
  });
  stage.stepper({ label: 'Size of a jump', color: 'b', min: 6, max: 9, get: () => size, set: (v) => { size = v; } });
  const set = (...to) => () => { [size, count] = to; stage.update(); };
  return {
    checks: { five: () => count === 5 && size === 7, six: () => count === 6 && size === 7, nine: () => count === 9 && size === 7, eights: () => count === 7 && size === 8 },
    solve: { five: set(7, 5), six: set(7, 6), nine: set(7, 9), eights: set(8, 7) },
  };
});
