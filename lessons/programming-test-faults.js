// Testing the tests: five faults are built into a function, one at a time. A finger pulls the inputs of two tests, and a table says which test catches which fault.
visual('programming-test-faults', (stage) => {
  const W = 360, H = 312, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const price = (n, f = -1) => { let p = n * (f === 0 ? 2 : 3); if (f === 1 ? n > 10 : n >= (f === 2 ? 9 : 10)) p += f === 3 ? 5 : -5; return f === 4 ? 0 : p; };
  const ROWS = [['def price(n):', null], ['    p = n * 3', '3 → 2', 0], ['    if n >= 10:', '>= → >', 1], ['', '10 → 9', 2], ['        p = p - 5', '- → +', 3], ['    return p', 'p → 0', 4]];
  const COLS = [268, 326], LINES = [226, 290], LAST = 20, X = (n) => 24 + (n - 1) * 16.4, NAMES = ['test 1', 'test 2'];
  let inputs = [4, 12], compare = 0; // compare: whether the tests look at the result
  const caught = (t, f) => compare && price(inputs[t], f) !== price(inputs[t]), all = () => [0, 1, 2, 3, 4].filter((f) => caught(0, f) || caught(1, f));
  const svg = stage.svg(W, H, 'A function of five lines, five faults that are built into it one at a time, and for each of two tests whether it catches them'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    shapes.add('text', { x: 178, y: 16, class: 'middle' }, 'fault');
    COLS.forEach((x, t) => shapes.add('text', { x, y: 16, class: `${t ? 'b' : 'a'} middle strong`, style: 'font-size:14px' }, NAMES[t]));
    ROWS.forEach(([code, fault, f], i) => {
      const y = 36 + i * 25;
      if (code) shapes.add('text', { x: 4, y: y + 5, style: MONO }, code);
      if (!fault) return;
      shapes.add('text', { x: 178, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` }, fault);
      COLS.forEach((x, t) => {
        const hit = caught(t, f);
        shapes.add('rect', { x: x - 27, y: y - 11, width: 54, height: 22, rx: 6, class: hit ? 'd solid plain' : 'f dashed', style: hit ? '' : 'stroke-opacity:.6' });
        shapes.add('text', { x, y: y + 5, class: `middle ${hit ? 'on' : ''}` }, hit ? 'caught' : 'passes');
      });
    });
    inputs.forEach((n, t) => {
      const y = LINES[t], c = t ? 'b' : 'a';
      shapes.add('text', { x: 4, y: y - 21, style: `${MONO};font-size:15px` }, compare ? `assert price(${n}) == ${price(n)}` : `price(${n})`);
      shapes.add('path', { d: `M${X(1)} ${y}H${X(LAST)}`, class: 'axis' });
      for (let k = 1; k <= LAST; k++) shapes.add('path', { d: `M${X(k)} ${y - 3}v6`, class: 'axis', style: 'stroke-width:1' });
      for (const k of [1, 5, 10, 15, 20]) shapes.add('text', { x: X(k), y: y + 20, class: 'middle', style: Math.abs(k - n) < 1 ? 'visibility:hidden' : '' }, k);
      shapes.add('circle', { cx: X(n), cy: y, r: 14, class: `${c} halo` });
      shapes.add('circle', { cx: X(n), cy: y, r: 8, class: `${c} grip` });
    });
  });
  stage.numbers(() => `lines run: **${Math.max(...inputs) >= 10 ? '4 of 4' : '3 of 4'}** | faults caught: [${all().length === 5 ? 'd' : 'c'}:${all().length} of 5]`);
  inputs.forEach((_, t) => stage.handle({
    at: () => [X(inputs[t]), LINES[t]], way: 'sideways', to: (x) => { inputs[t] = limit(Math.round((x - 24) / 16.4) + 1, 1, LAST); },
    axes: [{ label: `The input of ${NAMES[t]}`, min: 1, max: LAST, step: 1, get: () => inputs[t], set: (v) => { inputs[t] = Math.round(v); } }],
  }));
  stage.choice({ label: 'What the tests do', options: ['Only run it', 'Compare the result'], get: () => compare, set: (i) => { compare = i; } });
  return {
    checks: { compare: () => compare === 1, edge: () => !stage.held && all().includes(1), all: () => !stage.held && all().length === 5 },
    solve: { compare: () => { compare = 1; stage.update(); }, edge: () => { compare = 1; inputs[1] = 10; stage.update(); }, all: () => { compare = 1; inputs = [9, 10]; stage.update(); } },
  };
});
