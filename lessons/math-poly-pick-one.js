// Multiplying out three brackets: one thing is taken from each, and the three are multiplied. There are 8 ways to do that, and each
// has its own place in the columns below, sorted by the power of x. When a column is full, its sum is a number of the polynomial.
visual('math-poly-pick-one', (stage) => {
  const SETS = [[1, 2, 4], [1, 2, -3]], X = [68, 180, 292], ROW = [30, 80], WIDE = 92, TALL = 42, BOTTOM = 252, SLOT = 33;
  let set = 0, pick = [0, 0, 0]; // 0 takes the x of a bracket, and 1 its number
  let found = new Set(['000']);
  const numbers = () => SETS[set].map((z) => -z);
  const ALL = ['000', '100', '010', '001', '110', '101', '011', '111'], count = (way) => [...way].filter((c) => c === '1').length;
  const product = (way) => numbers().reduce((p, n, i) => (way[i] === '1' ? p * n : p), 1);
  const full = (power) => ALL.filter((w) => 3 - count(w) === power).every((w) => found.has(w));
  const sum = (power) => ALL.filter((w) => 3 - count(w) === power).reduce((s, w) => s + product(w), 0);
  const POWER = ['', 'x', 'x²', 'x³'], colX = (power) => 48 + (3 - power) * 88;

  const svg = stage.svg(360, 278, 'Three brackets with two tiles each, and four columns for the products');
  const line = svg.add('path', { class: 'e heavy', style: 'stroke-opacity:.55' });
  const tiles = X.map((x, i) => ROW.map((y, k) => {
    svg.add('rect', { x: x - WIDE / 2, y: y - TALL / 2, width: WIDE, height: TALL, rx: 12, class: 'plain', style: 'fill:var(--card)' });
    return [svg.add('rect', { x: x - WIDE / 2, y: y - TALL / 2, width: WIDE, height: TALL, rx: 12 }), svg.add('text', { x, y: y + 5, class: 'strong middle', style: 'stroke:none' })];
  }));
  const says = svg.add('text', { x: 180, y: 126, class: 'strong middle' });
  const slots = ALL.map((way) => {
    const power = 3 - count(way), place = ALL.filter((w) => count(w) === count(way)).indexOf(way), x = colX(power), y = BOTTOM - SLOT * place - SLOT;
    const box = svg.add('rect', { x: x - 38, y: y + 2, width: 76, height: SLOT - 4, rx: 6 });
    return [way, box, svg.add('text', { x, y: y + 22, class: 'middle', style: 'stroke:none' })];
  });
  const sums = [3, 2, 1, 0].map((power) => [power, svg.add('text', { x: colX(power), y: BOTTOM + 19, class: 'middle' })]);

  const part = (n, power) => (power && Math.abs(n) === 1 ? (n < 0 ? '−' : '') + POWER[power] : say(n) + POWER[power]);
  stage.drawn(() => {
    const now = pick.join('');
    svg.set(line, { d: `M${pick.map((k, i) => `${X[i]} ${ROW[k]}`).join('L')}` });
    tiles.forEach((two, i) => two.forEach(([box, label], k) => {
      const on = pick[i] === k;
      svg.set(box, { class: on ? 'e solid' : 'f' });
      svg.set(label, { class: `${on ? 'on ' : ''}middle strong`, style: `stroke:none;fill:var(--${on ? 'card' : 'text'})` }, k ? say(numbers()[i]) : 'x');
    }));
    const taken = pick.map((k, i) => (k ? (numbers()[i] < 0 ? `(${say(numbers()[i])})` : say(numbers()[i])) : 'x'));
    svg.set(says, {}, `${taken.join(' · ')} = ${part(product(now), 3 - count(now))}`);
    for (const [way, box, label] of slots) {
      const has = found.has(way);
      svg.set(box, { class: has ? (way === now ? 'e area bold' : 'e area plain') : 'f dashed' });
      svg.set(label, { style: 'stroke:none;fill:var(--text)' }, has ? part(product(way), 3 - count(way)) : '');
    }
    for (const [power, label] of sums) svg.set(label, { class: `${full(power) ? 'e strong' : ''} middle` }, full(power) ? (sum(power) || !power ? part(sum(power), power) : '0') : `? ${POWER[power]}`);
  });
  const keep = () => { found.add(pick.join('')); };
  const take = (i, k) => { pick[i] = k; keep(); };
  stage.tap((x, y) => {
    if (y > 108) return;
    take(x < 124 ? 0 : x < 236 ? 1 : 2, y < 55 ? 0 : 1);
    stage.update();
  });
  // For a keyboard and a screen reader. A finger goes through to the tap above.
  X.forEach((x, i) => {
    stage.handle({ at: () => [x, ROW[pick[i]]], to: () => {}, axes: [{ label: `Bracket ${i + 1}`, min: 0, max: 1, step: 1, get: () => pick[i], set: (v) => take(i, v ? 1 : 0), say: (v) => (v ? say(numbers()[i]) : 'x') }] });
    stage.box.lastElementChild.style.pointerEvents = 'none';
  });
  const tex = (n, power) => `${power && Math.abs(n) === 1 ? '' : Math.abs(n)}${power ? `x${power > 1 ? `^${power}` : ''}` : ''}`;
  stage.numbers(() => {
    const brackets = numbers().map((n) => `(x ${n < 0 ? '-' : '+'} ${Math.abs(n)})`).join('');
    const rest = [2, 1, 0].map((p) => (!full(p) ? `+ \\text{?}${p ? `\\, x${p > 1 ? '^2' : ''}` : ''}` : sum(p) ? `${sum(p) < 0 ? '-' : '+'} ${tex(sum(p), p)}` : '')).join(' ');
    return `$${brackets}$ | $= x^3 ${rest}$`;
  });
  const again = () => { pick = [0, 0, 0]; found = new Set(['000']); };
  stage.buttons([['Start again', again], ['Another one', () => { set = 1 - set; again(); }]]);
  const go = (...ways) => () => { for (const w of ways) { pick = [...w].map(Number); keep(); } stage.update(); };
  /** The same in the film: a finger taps the tiles. */
  const film = (...taps) => async (film) => { for (const [i, k] of taps) { await film.tap(X[i], ROW[k]); await film.wait(0.3); } };
  return {
    checks: { number: () => full(0), squares: () => full(2), all: () => found.size === 8 },
    solve: { number: go('100', '110', '111'), squares: go('011', '001', '010', '100'), all: go(...ALL, '101') },
    film: { number: film([0, 1], [1, 1], [2, 1]), squares: film([0, 0], [1, 0], [1, 1], [2, 0]), all: film([0, 1], [1, 0], [2, 1]) },
  };
});
