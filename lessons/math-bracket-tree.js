// A calculation as a tree: two brackets are pulled along it, and below is what is worked out first, second and last.
visual('math-bracket-tree', (stage) => {
  const NUMBERS = [24, 4, 3, 2], SIGNS = ['−', '·', '+'], ROW = 78, LEVELS = [140, 198, 256], HALF = 54;
  let from = 0, to = 3; // the first and the last number inside the brackets
  const X = (i) => 48 + i * 88, LEFT = (i) => X(i) - 27, RIGHT = (i) => X(i) + 27;
  const work = (a, sign, b) => (sign === '·' ? a * b : sign === '+' ? a + b : a - b);
  /** The three steps in their order: [{ a, sign, b, value, x, y }], where a and b are what is put together, with their values and places. */
  function steps(first = from, last = to) {
    const items = NUMBERS.map((value, i) => ({ value, x: X(i), y: ROW + 14 })), signs = [...SIGNS], done = [];
    const run = (low, high) => {
      // Inside a part: each · from the left, and then what is left, also from the left.
      for (; high > low; high--) {
        const times = signs.findIndex((s, k) => s === '·' && k >= low && k < high), k = times < 0 ? low : times, [a, b] = [items[k], items[k + 1]];
        const step = { a, b, sign: signs[k], value: work(a.value, signs[k], b.value), x: (a.x + b.x) / 2, y: LEVELS[done.length] + 15 };
        done.push(step);
        items.splice(k, 2, step);
        signs.splice(k, 1);
      }
    };
    run(first, last);
    run(0, items.length - 1);
    return done;
  }
  const result = () => steps().at(-1).value;

  const svg = stage.svg(360, 284, 'A calculation with two brackets, and below it the order in which it is worked out');
  const inside = svg.add('rect', { y: ROW - 26, height: 40, rx: 12, class: 'e area plain' }), lines = svg.add('path', { class: 'f bold' });
  NUMBERS.forEach((n, i) => svg.add('text', { x: X(i), y: ROW, class: 'strong middle', style: 'font-size:22px' }, n));
  SIGNS.forEach((s, i) => svg.add('text', { x: X(i) + 44, y: ROW, class: `${s === '·' ? 'a' : 'b'} strong middle`, style: 'font-size:22px' }, s));
  const boxes = LEVELS.map((y) => ({ box: svg.add('rect', { y: y - 15, width: HALF * 2, height: 30, rx: 10 }), text: svg.add('text', { y: y + 5, class: 'strong middle' }) }));
  const ends = [0, 1].map(() => {
    const g = svg.group();
    g.add('line', { y1: 30, y2: ROW - 30, class: 'e' });
    const curve = g.add('path', { class: 'e heavy' });
    g.add('circle', { cy: 26, r: 14, class: 'e halo' });
    g.add('circle', { cy: 26, r: 8, class: 'e grip' });
    return { g, curve };
  });
  svg.set(ends[0].curve, { d: `M5 ${ROW - 30}Q-7 ${ROW - 6} 5 ${ROW + 18}` });
  svg.set(ends[1].curve, { d: `M-5 ${ROW - 30}Q7 ${ROW - 6} -5 ${ROW + 18}` });
  stage.drawn(() => {
    const all = steps();
    svg.set(inside, { x: LEFT(from), width: RIGHT(to) - LEFT(from) });
    svg.set(ends[0].g.root, { transform: `translate(${LEFT(from)} 0)` });
    svg.set(ends[1].g.root, { transform: `translate(${RIGHT(to)} 0)` });
    svg.set(lines, { d: all.map((s, i) => [s.a, s.b].map((p) => `M${p.x} ${p.y}L${s.x} ${LEVELS[i] - 15}`).join('')).join('') });
    all.forEach((s, i) => {
      svg.set(boxes[i].box, { x: s.x - HALF, class: `${s.sign === '·' ? 'a' : 'b'} bold`, style: 'fill:var(--card)' });
      svg.set(boxes[i].text, { x: s.x }, `${say(s.a.value)} ${s.sign} ${say(s.b.value)} = ${say(s.value)}`);
    });
  });
  stage.numbers(() => `${NUMBERS.map((n, i) => `${i === from ? '(' : ''}${n}${i === to ? ')' : ''}${i < 3 ? ` ${SIGNS[i]} ` : ''}`).join('')} = **${say(result())}**`);
  const setFrom = (i) => { from = limit(Math.round(i), 0, to - 1); }, setTo = (i) => { to = limit(Math.round(i), from + 1, 3); };
  stage.handle({ at: () => [LEFT(from), 26], to: (x) => setFrom((x + 27 - 48) / 88), way: 'sideways',
    axes: [{ label: 'The opening bracket stands before number', min: 1, max: 3, step: 1, get: () => from + 1, set: (v) => setFrom(v - 1), say: () => `${NUMBERS[from]}, the result is ${result()}` }] });
  stage.handle({ at: () => [RIGHT(to), 26], to: (x) => setTo((x - 27 - 48) / 88), way: 'sideways',
    axes: [{ label: 'The closing bracket stands after number', min: 2, max: 4, step: 1, get: () => to + 1, set: (v) => setTo(v - 1), say: () => `${NUMBERS[to]}, the result is ${result()}` }] });
  const set = (a, b) => () => { [from, to] = [a, b]; stage.update(); };
  return {
    checks: { large: () => result() === 62, small: () => result() === 4, ten: () => result() === 10 },
    solve: { large: set(0, 1), small: set(2, 3), ten: set(1, 3) },
  };
});
