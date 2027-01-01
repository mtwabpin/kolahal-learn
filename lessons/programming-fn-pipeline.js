// Map, filter and fold, one after another: each number is a bar. A finger pulls the line of the filter, and the fold piles up what comes out at the end.
visual('programming-fn-pipeline', (stage) => {
  const W = 360, H = 284, NUMS = [3, 1, 4, 2, 5], U = 7.5, BASE = [56, 152, 250], BX = (i) => 142 + i * 32, LINE = 114, PILE = 322;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  let limitAt = 0, times = 1, first = 0; // first: 0 for the filter first, 1 for the map
  /** The three rows: a number for each bar, or null for one that was left out before. */
  function rows() {
    const map = (r) => r.map((v) => (v === null ? null : v * times)), filter = (r) => r.map((v) => (v !== null && v > limitAt ? v : null));
    const a = first ? map(NUMS) : filter(NUMS);
    return [NUMS, a, first ? filter(a) : map(a)];
  }
  const sieve = () => BASE[first ? 2 : 1], left = () => rows()[2].filter((v) => v !== null), total = () => left().reduce((t, v) => t + v, 0);
  const svg = stage.svg(W, H, 'Three rows of bars: the numbers, and what filter and map make of them. On the right their pile'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const all = rows();
    const bar = (i, r, v, c) => {
      shapes.add('rect', { x: BX(i) - 11, y: BASE[r] - v * U, width: 22, height: v * U, rx: 3, class: c });
      if (!c.includes('dashed')) shapes.add('text', { x: BX(i), y: BASE[r] + 15, class: 'middle' }, v);
    };
    const f = first ? 2 : 1, m = first ? 1 : 2;
    shapes.add('text', { x: 4, y: BASE[0] - 8, style: `${MONO};font-weight:700` }, 'nums');
    for (const [r, name, rule, c] of [[f, 'filter', `n > ${limitAt}`, 'e'], [m, 'map', `n * ${times}`, 'a']]) {
      shapes.add('text', { x: 4, y: BASE[r] - 26, class: c, style: `${MONO};fill:var(--c);font-weight:700;font-size:15px` }, name);
      shapes.add('text', { x: 4, y: BASE[r] - 7, style: MONO }, rule);
    }
    for (const r of [0, 1, 2]) shapes.add('path', { d: `M126 ${BASE[r]}H286`, class: 'axis' });
    NUMS.forEach((v, i) => bar(i, 0, v, 'f area'));
    all[f].forEach((v, i) => { const was = all[f - 1][i]; if (v === null) { if (was !== null) bar(i, f, was, 'f dashed'); } else bar(i, f, v, 'e area'); });
    all[m].forEach((v, i) => { if (v !== null) bar(i, m, v, 'a area'); });
    const y = sieve() - limitAt * U;
    shapes.add('path', { d: `M${LINE} ${y}H286`, class: 'e bold' });
    shapes.add('circle', { cx: LINE, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: LINE, cy: y, r: 8, class: 'e grip' });
    let top = BASE[2];
    for (const v of left()) { top -= v * U; shapes.add('rect', { x: PILE - 15, y: top, width: 30, height: v * U, rx: 3, class: 'd area' }); }
    shapes.add('path', { d: `M${PILE - 24} ${BASE[2]}H${PILE + 24}`, class: 'axis' });
    shapes.add('text', { x: PILE, y: BASE[2] + 16, class: 'd middle strong' }, total());
    shapes.add('text', { x: PILE, y: BASE[2] + 31, class: 'middle', style: `${MONO};font-weight:700` }, 'fold');
  });
  stage.handle({
    at: () => [LINE, sieve() - limitAt * U], way: 'upright', to: (x, y) => { limitAt = limit(Math.round((sieve() - y) / U), 0, 10); },
    axes: [{ label: 'The line of the filter', min: 0, max: 10, step: 1, get: () => limitAt, set: (v) => { limitAt = Math.round(v); } }],
  });
  stage.choice({ label: 'The order', options: ['filter first', 'map first'], get: () => first, set: (v) => { first = v; } });
  stage.stepper({ label: 'map: times', color: 'a', min: 1, max: 2, get: () => times, set: (v) => { times = v; } });
  const same = () => { const r = rows()[2]; return left().length === 3 && r[1] === null && r[3] === null; };
  const set = (o, t, l) => () => { [first, times, limitAt] = [o, t, l]; stage.update(); };
  return {
    checks: { three: () => !stage.held && same(), twice: () => !stage.held && times === 2, order: () => !stage.held && first === 1 && times === 2 && same() },
    solve: { three: set(0, 1, 2), twice: set(0, 2, 2), order: set(1, 2, 5) },
  };
});
