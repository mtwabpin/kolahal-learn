// A row of numbers with one rule, on a board from 1 to 100: pull the second number, and all that follow with the same step light up.
// Each step draws a picture of its own: columns, slants, a knight's jump.
visual('primary-patterns-hundred', (stage) => {
  const CELL = 30, X = 30, Y = 6, FAR = 30, INK = 'stroke:none;fill:var(--text)';
  let start = 3, step = 2;
  const place = (n) => [X + ((n - 1) % 10 + 0.5) * CELL, Y + (Math.floor((n - 1) / 10) + 0.5) * CELL];
  const row = () => { const out = []; for (let n = start; n <= 100; n += step) out.push(n); return out; };

  const svg = stage.svg(360, 312, 'The numbers from 1 to 100 in rows of ten, with every number of the pattern colored');
  const marks = svg.group(), texts = svg.group(), grip = svg.group();
  for (let i = 0; i <= 10; i++) {
    marks.add('line', { x1: X, x2: X + 10 * CELL, y1: Y + i * CELL, y2: Y + i * CELL, class: 'grid' });
    marks.add('line', { y1: Y, y2: Y + 10 * CELL, x1: X + i * CELL, x2: X + i * CELL, class: 'grid' });
  }
  const lit = marks.group(), numbers = Array.from({ length: 100 }, (_, i) => { const [x, y] = place(i + 1); return texts.add('text', { x, y: y + 5, class: 'middle' }, i + 1); });
  function draw() {
    lit.clear();
    grip.clear();
    const list = row(), on = new Set(list);
    for (const n of list) {
      const [x, y] = place(n);
      lit.add('rect', { x: x - CELL / 2 + 2, y: y - CELL / 2 + 2, width: CELL - 4, height: CELL - 4, rx: 7, class: n === start ? 'b area bold' : 'a area' });
    }
    numbers.forEach((t, i) => svg.set(t, { style: on.has(i + 1) ? `${INK};font-weight:700` : 'stroke:none' }));
    const [x, y] = place(start + step);
    grip.add('circle', { cx: x, cy: y, r: 15, class: 'a heavy' });
    grip.add('circle', { cx: x, cy: y, r: 20, class: 'a halo' });
  }
  stage.drawn(draw);
  const second = (n) => { step = limit(Math.round(n) - start, 1, FAR); };
  stage.handle({
    at: () => place(start + step),
    to: (x, y) => second(limit(Math.floor((y - Y) / CELL), 0, 9) * 10 + limit(Math.floor((x - X) / CELL), 0, 9) + 1),
    axes: [{ label: 'The second number', min: 2, max: 10 + FAR, step: 1, get: () => start + step, set: second }],
  });
  stage.numbers(() => `${row().slice(0, 5).map((n, i) => (i === 0 ? `[b:${n}]` : i === 1 ? `[a:${n}]` : n)).join(', ')}, … | rule: **+ ${step}**`);
  stage.stepper({ label: 'Start at', color: 'b', min: 1, max: 10, get: () => start, set: (v) => { start = v; } });
  const set = (n) => () => { [start, step] = [3, n]; stage.update(); };
  return {
    checks: { five: () => start === 3 && step === 5 && !stage.held, ten: () => step === 10 && !stage.held, slant: () => step === 9 && !stage.held },
    solve: { five: set(5), ten: set(10), slant: set(9) },
  };
});
