// Times as many: one bar is laid again and again to make the other. Pull the short one, and every piece of the long one goes with it.
visual('primary-bars-times-as-many', (stage) => {
  const X = 24, LONG = 300, MOST = 8, ROWS = [30, 106], HIGH = 44, INK = 'stroke:none;fill:var(--text)';
  let one = 3, times = 3;
  const U = () => LONG / (MOST * times), all = () => one * times;

  const svg = stage.svg(360, 196, 'A short bar, and a long one made of pieces as long as the short one');
  const shapes = svg.group(), grips = svg.group();
  /** A piece with its marbles in it. */
  function piece(x, y, color) {
    const u = U(), wide = one * u;
    shapes.add('rect', { x: x + 1, y, width: wide - 2, height: HIGH, rx: 6, class: `${color} area bold` });
    for (let i = 0; i < one; i++) shapes.add('circle', { cx: x + (i + 0.5) * u, cy: y + 31, r: Math.min(u * 0.36, 7), class: `${color} solid plain` });
    if (wide > 16) shapes.add('text', { x: x + wide / 2, y: y + 18, class: 'middle', style: `${INK};font-size:15px;font-weight:700` }, one);
  }
  function draw() {
    shapes.clear();
    grips.clear();
    const u = U(), wide = one * u, ends = [[X + wide, ROWS[0] + HIGH / 2], [X + wide * times, ROWS[1] + HIGH / 2]];
    shapes.add('text', { x: X, y: ROWS[0] - 9, class: 'a strong' }, `Noor: ${one}`);
    shapes.add('text', { x: X, y: ROWS[1] - 9, class: 'b strong' }, `Leo: ${all()}`);
    piece(X, ROWS[0], 'a');
    for (let k = 0; k < times; k++) piece(X + k * wide, ROWS[1], k ? 'b' : 'a');
    // How many more Leo has: every piece but the first.
    const y = ROWS[1] + HIGH + 8;
    shapes.add('path', { d: `M${X + wide + 2} ${y}v6H${X + wide * times - 2}v-6`, class: 'c bold' });
    const mid = X + wide * (times + 1) / 2;
    shapes.add('text', { x: Math.max(mid, X + wide + 30), y: y + 24, class: 'c strong middle' }, `${all() - one} more`);
    ends.forEach(([x, cy], i) => {
      grips.add('circle', { cx: x, cy, r: 14, class: `${i ? 'b' : 'a'} halo` });
      grips.add('circle', { cx: x, cy, r: 8, class: `${i ? 'b' : 'a'} grip` });
    });
  }
  stage.drawn(draw);
  const pull = (n) => { one = limit(Math.round(n), 1, MOST); };
  stage.handle({ at: () => [X + one * U(), ROWS[0] + HIGH / 2], to: (x) => pull((x - X) / U()), way: 'sideways', axes: [{ label: 'Marbles of Noor', min: 1, max: MOST, step: 1, get: () => one, set: pull }] });
  stage.handle({ at: () => [X + all() * U(), ROWS[1] + HIGH / 2], to: (x) => pull((x - X) / U() / times), way: 'sideways', axes: [{ label: 'Marbles in each piece of Leo', min: 1, max: MOST, step: 1, get: () => one, set: pull }] });
  stage.numbers(() => `$${times} \\times \\a{${one}} = ${all()}$ | together **${one + all()}**`);
  stage.stepper({ label: 'Times as many', color: 'b', min: 2, max: 5, get: () => times, set: (v) => { times = v; } });
  const set = (n) => () => { [one, times] = [n, 3]; stage.update(); };
  return {
    checks: { five: () => one === 5 && times === 3 && !stage.held, together: () => one === 7 && times === 3 && !stage.held, more: () => one === 4 && times === 3 && !stage.held },
    solve: { five: set(5), together: set(7), more: set(4) },
  };
});
