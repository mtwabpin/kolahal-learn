// Two rules in a row, as two boxes that change places. Under them the number is laid in dots: added first, the 2 is tripled too.
visual('primary-patterns-two-rules', (stage) => {
  const SLOTS = [124, 228], MID = 40, ADD = 2, TIMES = 3, MOST = 8, GAP = 30, X = 34, Y = 112, INK = 'stroke:none;fill:var(--text)';
  let start = 4, first = true; // whether adding comes first
  const between = () => (first ? start + ADD : start * TIMES), end = () => (first ? between() * TIMES : between() + ADD);

  const svg = stage.svg(360, 262, 'Two rules in a row, and the result laid in dots');
  const shapes = svg.group();
  function box(x, text, color, grip) {
    shapes.add('rect', { x: x - 30, y: MID - 22, width: 60, height: 44, rx: 12, class: `${color} area bold` });
    shapes.add('text', { x, y: MID + 7, class: 'middle', style: `${INK};font-size:20px;font-weight:700` }, text);
    if (grip) shapes.add('path', { d: `M${x - 20} ${MID + 27}l-5 4l5 4M${x + 20} ${MID + 27}l5 4l-5 4M${x - 24} ${MID + 31}h48`, class: `${color} bold` });
  }
  function draw() {
    shapes.clear();
    const num = (x, n, size, className = '') => shapes.add('text', { x, y: MID + 7, class: `middle ${className}`, style: `${className ? '' : 'fill:var(--text);'}font-size:${size}px;font-weight:700` }, n);
    shapes.add('path', { d: `M46 ${MID}H${SLOTS[0] - 36}M${SLOTS[0] + 32} ${MID}H${SLOTS[1] - 32}M${SLOTS[1] + 34} ${MID}H300`, class: 'f' });
    shapes.add('path', { d: `M${SLOTS[0] - 42} ${MID - 5}l7 5l-7 5M296 ${MID - 5}l7 5l-7 5`, class: 'f' });
    num(28, start, 22, 'a');
    num((SLOTS[0] + SLOTS[1]) / 2, between(), 17);
    num(328, end(), 24);
    box(SLOTS[first ? 0 : 1], `+ ${ADD}`, 'b', true);
    box(SLOTS[first ? 1 : 0], `× ${TIMES}`, 'e', false);
    const dot = (c, r, color) => shapes.add('circle', { cx: X + c * GAP, cy: Y + r * GAP, r: 10, class: `${color} solid plain` });
    for (let r = 0; r < TIMES; r++) {
      for (let c = 0; c < start; c++) dot(c, r, 'a');
      if (first) for (let k = 0; k < ADD; k++) dot(start + k, r, 'b');
    }
    if (!first) for (let k = 0; k < ADD; k++) dot(k, TIMES + 0.3, 'b');
    // What is taken three times.
    const wide = (first ? start + ADD : start) * GAP;
    shapes.add('rect', { x: X - 16, y: Y - 16, width: wide + 2, height: TIMES * GAP + 2, rx: 12, class: 'e dashed bold' });
    shapes.add('text', { x: X - 14, y: first ? Y + TIMES * GAP + 10 : Y + (TIMES + 1.3) * GAP + 4, class: 'b strong' }, first ? `The ${ADD} comes ${TIMES} times: ${ADD * TIMES} yellow dots` : `The ${ADD} comes once: ${ADD} yellow dots`);
  }
  stage.drawn(draw);
  const spot = () => SLOTS[first ? 0 : 1], half = (SLOTS[0] + SLOTS[1]) / 2;
  stage.handle({ at: () => [spot(), MID], to: (x) => { first = x < half; }, way: 'sideways', axes: [{ label: 'Place of the rule plus 2', min: 1, max: 2, step: 1, get: () => (first ? 1 : 2), set: (v) => { first = v < 1.5; }, say: (v) => (v < 1.5 ? 'first' : 'second') }] });
  stage.numbers(() => (first ? `$(\\a{${start}} + \\b{2}) \\times 3 = ${end()}$` : `$\\a{${start}} \\times 3 + \\b{2} = ${end()}$`));
  stage.stepper({ label: 'Start with', color: 'a', min: 1, max: MOST, get: () => start, set: (v) => { start = v; } });
  const set = (n, f) => () => { [start, first] = [n, f]; stage.update(); };
  return {
    checks: { swap: () => start === 4 && !first && !stage.held, make: () => end() === 24 && !stage.held, back: () => end() === 20 && !stage.held },
    solve: { swap: set(4, false), make: set(6, true), back: set(6, false) },
  };
});
