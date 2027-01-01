// Which decimal is more? Two squares that are each one whole: a tenth is a column, and a hundredth is a small square.
visual('primary-decimal-two-squares', (stage) => {
  const CELL = 15, S = 150, TOP = 48, FOOT = TOP + S, LEFT = [14, 196], FIXED = 50;
  let v = 12, column = 1; // hundredths that are painted in the right square, and the column that the finger is in
  const setV = (n) => { v = limit(Math.round(n), 0, 100); column = Math.max(0, Math.ceil(v / 10) - 1); };
  const grip = () => [LEFT[1] + (column + 0.5) * CELL, FOOT - (v - column * 10) * CELL];

  const svg = stage.svg(360, 232, 'Two squares of 100 small squares each. Half of the left one is painted');
  const g = svg.group(), names = [0, 1].map((i) => svg.add('text', { x: LEFT[i] + S / 2, y: 30, class: `${'ab'[i]} strong middle`, style: 'font-size:26px' })), sign = svg.add('text', { x: 180, y: 31, class: 'strong middle', style: 'font-size:28px' });
  const words = [0, 1].map((i) => svg.add('text', { x: LEFT[i] + S / 2, y: FOOT + 24, class: `${'ab'[i]} middle` })), mark = svg.group({ class: 'b' });
  mark.add('circle', { r: 14, class: 'halo' });
  mark.add('circle', { r: 8, class: 'grip' });
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  stage.drawn(() => {
    g.clear();
    [FIXED, v].forEach((n, i) => {
      const x = LEFT[i], c = 'ab'[i], full = Math.floor(n / 10), rest = n % 10;
      for (let k = 1; k < 10; k++) { g.add('line', { x1: x + k * CELL, x2: x + k * CELL, y1: TOP, y2: FOOT, class: 'grid' }); g.add('line', { x1: x, x2: x + S, y1: TOP + k * CELL, y2: TOP + k * CELL, class: 'grid' }); }
      // A full column is one tenth, in one piece. The others are single hundredths.
      for (let k = 0; k < full; k++) g.add('rect', { x: x + k * CELL + 1, y: TOP + 1, width: CELL - 2, height: S - 2, rx: 3, class: `${c} area`, style: 'fill-opacity:.5' });
      for (let k = 0; k < rest; k++) g.add('rect', { x: x + full * CELL + 1, y: FOOT - (k + 1) * CELL + 1, width: CELL - 2, height: CELL - 2, rx: 2, class: `${c} area`, style: 'fill-opacity:.5' });
      g.add('rect', { x, y: TOP, width: S, height: S, class: 'bold', style: 'stroke:var(--text)' });
    });
    svg.set(names[0], {}, '0.5');
    svg.set(names[1], {}, (v / 100).toFixed(2));
    svg.set(words[0], {}, '5 tenths');
    svg.set(words[1], {}, `${count(Math.floor(v / 10), 'tenth')}, ${count(v % 10, 'hundredth')}`);
    svg.set(sign, {}, v < FIXED ? '>' : v > FIXED ? '<' : '=');
    mark.root.setAttribute('transform', `translate(${grip().join(' ')})`);
  });
  stage.handle({
    at: grip,
    to: (x, y) => { column = limit(Math.floor((x - LEFT[1]) / CELL), 0, 9); v = column * 10 + limit(Math.round((FOOT - y) / CELL), 0, 10); },
    axes: [{ label: 'Painted part of the right square, in hundredths', min: 0, max: 100, step: 1, get: () => v, set: setV, say: () => (v / 100).toFixed(2) }],
  });
  const set = (n) => () => { setV(n); stage.update(); };
  return { checks: { less: () => v === 35, zero: () => v === 5, equal: () => v === 50 }, solve: { less: set(35), zero: set(5), equal: set(50) } };
});
