// A function with four ways through it, one of which gives a text. A finger pulls the age: each run goes one way. The checker reads all ways, and runs none.
visual('programming-type-all-ways', (stage) => {
  const W = 360, H = 262, LEFT = 20, UNIT = 4, AXIS = 212, ENDS = [0, 6, 18, 26, 80], PRICE = [0, 6, 9, 12];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13.5px;white-space:pre';
  let age = 40, runs = [], quotes = true, checked = false, was = false;
  const X = (a) => LEFT + a * UNIT, way = (a) => (a < 6 ? 0 : a < 18 ? 1 : a < 26 ? 2 : 3), stops = (a) => quotes && way(a) === 2;
  const run = () => { if (runs.at(-1) !== age) runs.push(age); };
  const line = (k) => 43 + k * 21;
  const svg = stage.svg(W, H, 'A function with four lines that give a price, and below it an axis with the age'), shapes = svg.group();
  stage.drawn(() => {
    if (was && !stage.held) run();
    was = stage.held;
    shapes.clear();
    const w = way(age), bad = stops(age);
    shapes.add('rect', { x: 2, y: line(w) - 15, width: 356, height: 21, rx: 6, class: `${bad ? 'c' : 'd'} area plain` });
    shapes.add('text', { x: 8, y: 22, style: MONO }, 'def ticket(age: int) -> int:');
    ['    if age < 6: return 0', '    if age < 18: return 6', `    if age < 26: return ${quotes ? '"9"' : '9'}`, '    return 12'].forEach((t, k) => shapes.add('text', { x: 8, y: line(k), style: MONO }, t));
    shapes.add('text', { x: 8, y: 146, style: MONO }, 'print(2 + ticket(age))');
    shapes.add('text', { x: 352, y: 146, class: `${bad ? 'c' : 'd'} end strong`, style: 'stroke:none' }, bad ? 'TypeError' : 2 + PRICE[w]);
    if (checked && quotes) {
      shapes.add('text', { x: 352, y: line(2), class: 'c end strong', style: 'stroke:none' }, 'str, not int');
    }
    for (let k = 0; k < 4; k++) {
      const c = checked ? (quotes && k === 2 ? 'c' : 'd') : 'f';
      shapes.add('rect', { x: X(ENDS[k]) + 1, y: AXIS - 11, width: (ENDS[k + 1] - ENDS[k]) * UNIT - 2, height: 22, rx: 5, class: `${c} ${checked ? 'area' : ''}` });
    }
    for (const a of runs) shapes.add('circle', { cx: X(a), cy: AXIS - 24, r: 4, class: `${stops(a) ? 'c' : 'd'} solid plain` });
    for (const e of ENDS) shapes.add('text', { x: X(e), y: AXIS + 42, class: 'middle' }, e);
    shapes.add('circle', { cx: X(age), cy: AXIS, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: X(age), cy: AXIS, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [X(age), AXIS], way: 'sideways', to: (x) => { age = limit(Math.round((x - LEFT) / UNIT), 0, 80); },
    axes: [{ label: 'Age', min: 0, max: 80, step: 1, get: () => age, set: (v) => { age = Math.round(v); run(); } }],
  });
  stage.numbers(() => `[e:age ${age}] | runs: ${runs.length} | stopped: ${runs.filter(stops).length}`);
  stage.buttons([['Check the types', () => { checked = true; }], [() => (quotes ? 'Take the quotes away' : 'Put the quotes back'), () => { quotes = !quotes; checked = false; runs = []; }]]);
  return {
    checks: { stops: () => !stage.held && runs.length > 0 && stops(runs.at(-1)), check: () => checked && quotes, fixed: () => checked && !quotes },
    solve: {
      stops: () => { quotes = true; age = 21; run(); stage.update(); },
      check: () => { quotes = true; checked = true; stage.update(); },
      fixed: () => { quotes = false; checked = true; runs = []; stage.update(); },
    },
    film: {
      stops: async (film) => { await film.move([X(age), AXIS], [X(10), AXIS], 1); await film.wait(0.3); await film.move([X(10), AXIS], [X(21), AXIS], 0.7); await film.wait(0.4); },
      check: (film) => film.press('Check the types', 0.8),
      fixed: async (film) => { if (!checked) await film.press('Check the types', 0.9); await film.press('Take the quotes away', 0.5); await film.press('Check the types', 0.8); },
    },
  };
});
