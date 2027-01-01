// Half of what? Two glasses filled to the same part, and one of them is pulled wider. Each small square is one sip.
visual('primary-fractions-half-of-what', (stage) => {
  const U = 20, ROWS = 8, TOP = 20, FOOT = TOP + ROWS * U, LEFT = 20, RIGHT = 132, FIXED = 4, GRIP = 64;
  let wide = 4, quarter = false; // the right glass: how many squares wide, and how full
  const rows = () => (quarter ? 2 : 4), set = (v) => { wide = limit(Math.round(v), 2, 10); };
  const mine = () => wide * rows(), fixed = FIXED * 4;

  const svg = stage.svg(360, 222, 'Two glasses of the same height with juice in them. The right one can be made wider');
  const glasses = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.7' });
  grip.add('circle', { r: 8, class: 'e grip' });
  function glass(x, w, full, color, words) {
    glasses.add('rect', { x, y: FOOT - full * U, width: w * U, height: full * U, class: `${color} area plain`, style: 'fill-opacity:.45' });
    for (let i = 1; i < w; i++) glasses.add('line', { x1: x + i * U, x2: x + i * U, y1: FOOT - full * U, y2: FOOT, class: color, style: 'stroke-width:1' });
    for (let j = 1; j <= full; j++) glasses.add('line', { x1: x, x2: x + w * U, y1: FOOT - j * U, y2: FOOT - j * U, class: color, style: `stroke-width:${j === full ? 2.5 : 1}` });
    glasses.add('path', { d: `M${x} ${TOP}V${FOOT}H${x + w * U}V${TOP}`, class: 'heavy', style: '--c:var(--text)' });
    glasses.add('text', { x: x + w * U / 2, y: FOOT + 25, class: `${color} strong middle` }, words);
  }
  stage.drawn(() => {
    glasses.clear();
    glass(LEFT, FIXED, 4, 'a', `${fixed} sips`);
    glass(RIGHT, wide, rows(), 'b', `${mine()} sips`);
    svg.set(grip.root, { transform: `translate(${RIGHT + wide * U} ${GRIP})` });
  });
  stage.numbers(() => `$\\a{\\frac{1}{2}}$ of ${FIXED * ROWS} is [a:${fixed}] | $\\b{\\frac{1}{${quarter ? 4 : 2}}}$ of ${wide * ROWS} is [b:${mine()}]`);
  stage.handle({
    at: () => [RIGHT + wide * U, GRIP], way: 'sideways', to: (x) => set((x - RIGHT) / U),
    axes: [{ label: 'Width of the right glass', min: 2, max: 10, step: 1, get: () => wide, set }],
  });
  stage.choice({ label: 'The right glass', options: ['Half full', 'A quarter full'], get: () => Number(quarter), set: (i) => { quarter = i === 1; } });
  const to = (w, q) => () => { [wide, quarter] = [w, q]; stage.update(); };
  return {
    checks: { twice: () => !quarter && wide === 8, less: () => !quarter && wide < FIXED, quarter: () => quarter && mine() === fixed },
    solve: { twice: to(8, false), less: to(2, false), quarter: to(8, true) },
  };
});
