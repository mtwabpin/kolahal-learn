// The pH scale: two pointers on it, and as many dots as the more acidic liquid has H₃O⁺ for each one of the other.
visual('chemistry-ten-times', (stage) => {
  const LIQUIDS = ['', 'stomach acid', 'lemon juice', 'vinegar', 'tomato juice', 'black coffee', 'rain', 'pure water', 'sea water', 'borax in water', 'soap in water', 'ammonia cleaner', 'limewater', 'bleach', 'drain cleaner'];
  const W = 360, H = 292, SCALE = 246, X = (ph) => 19 + ph * 23, FIELD = [10, 4], SIDE = 200;
  const ph = [3, 7], COLORS = ['b', 'e'], LETTERS = ['A', 'B'];
  /** How many times ten: the steps between the two. */
  const steps = () => Math.abs(ph[0] - ph[1]);
  // From a million on in words, for so many zeros don't fit.
  const words = (n) => (n < 6 ? (n < 4 ? String(10 ** n) : String(10 ** n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')) : `${10 ** (n % 3)} ${['million', 'billion', 'trillion'][Math.floor(n / 3) - 2]}`);

  const svg = stage.svg(W, H, 'A field of dots, and under it the pH scale from 0 to 14 with two pointers');
  const field = svg.group(), rest = svg.group();
  function draw() {
    field.clear();
    rest.clear();
    const n = Math.min(steps(), 4), [left, up] = FIELD;
    // One dot, a row of 10, a square of 100, ten squares, and a hundred of them: smaller the more there are, to fit the field.
    // Each row of up to ten is one dotted line, for ten thousand shapes would be slow.
    const across = [1, 1, 1, 5, 10][n], block = SIDE / across, cell = block * (n > 2 ? 0.94 : 1) / 10, wide = n > 0 ? 9 : 0, high = n > 1 ? 10 : 1;
    let d = '';
    for (let k = 0; k < (n > 2 ? 10 ** (n - 2) : 1); k++) {
      for (let r = 0; r < high; r++) d += `M${round(left + (k % across) * block + cell / 2)} ${round(up + Math.floor(k / across) * block + (r + 0.5) * cell)}h${round(wide * cell + 0.01, 3)}`;
    }
    field.add('path', { d, style: `stroke:var(--bad);stroke-width:${round(cell * 0.72)};stroke-dasharray:0 ${round(cell, 4)}` });
    const more = ph[0] <= ph[1] ? 0 : 1, x = 222, say = steps() ? [[`${LETTERS[more]} has`], [`${words(steps())} times`, 'c strong'], ['as many H₃O⁺'], [`as ${LETTERS[1 - more]}`]] : [['A and B have'], ['the same number', 'c strong'], ['of H₃O⁺']];
    say.forEach(([text, look = ''], i) => rest.add('text', { x, y: 74 + i * 23, class: look }, text));
    if (steps() > 4) rest.add('text', { x, y: 172 }, `= ${words(steps() - 4)} such fields`);
    // The scale.
    for (let v = 0; v <= 14; v++) rest.add('text', { x: X(v), y: SCALE + 5, class: `${v < 7 ? 'c' : v > 7 ? 'a' : ''} middle${ph.includes(v) ? ' strong' : ''}` }, v);
    ph.forEach((v, i) => {
      const cy = SCALE + (i ? 29 : -29), tip = SCALE + (i ? 10 : -12);
      rest.add('line', { x1: X(v), x2: X(v), y1: cy, y2: tip, class: `${COLORS[i]} heavy` });
      rest.add('circle', { cx: X(v), cy, r: 13, class: `${COLORS[i]} grip` });
      rest.add('text', { x: X(v), y: cy + 4.5, class: 'middle on' }, LETTERS[i]);
    });
  }
  stage.drawn(draw);
  const name = (v) => (LIQUIDS[v] ? `pH ${v}, ${LIQUIDS[v]}` : `pH ${v}`);
  stage.numbers(() => ph.map((v, i) => `[${COLORS[i]}:${LETTERS[i]}]: ${name(v)}`).join(' | '));
  for (const i of [0, 1]) {
    stage.handle({
      at: () => [X(ph[i]), SCALE + (i ? 29 : -29)], way: 'sideways', to: (x) => { ph[i] = limit(Math.round((x - X(0)) / 23), 0, 14); },
      axes: [{ label: `pH of ${LETTERS[i]}`, min: 0, max: 14, step: 1, get: () => ph[i], set: (v) => { ph[i] = v; }, say: name }],
    });
  }
  const pair = (a, b) => Math.min(...ph) === a && Math.max(...ph) === b;
  const put = (a, b) => () => { [ph[0], ph[1]] = [a, b]; stage.update(); };
  return {
    checks: { juices: () => pair(2, 4), coffee: () => pair(5, 8), basic: () => Math.min(...ph) > 7 && steps() === 1 },
    solve: { juices: put(2, 4), coffee: put(5, 8), basic: put(10, 11) },
  };
});
