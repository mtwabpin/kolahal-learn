// Two dishes with room for 1024 cells: in one they double each hour, in the other the same number is added. Bars below keep what was.
visual('math-doubling-dish', (stage) => {
  const N = 32, CELL = 4.7, TOP = 26, LEFTS = [22, 188], BASE = 288, TALL = 88, FROM = 42, HOUR = 27.6, GRIP = 317, LAST = 10;
  let hour = 5, plus = 50;
  const doubled = (t) => 2 ** t, added = (t) => 1 + plus * t;
  /** Cell i of the doubling dish: the bits of i in turn go to x and y, so that 2, 4, 8 … cells always fill a rectangle. */
  const folded = (i) => { let x = 0, y = 0; for (let k = 0; k < 5; k++) { x |= (i >> (2 * k) & 1) << k; y |= (i >> (2 * k + 1) & 1) << k; } return [x, N - 1 - y]; };
  const rows = (i) => [i % N, N - 1 - Math.floor(i / N)];

  const svg = stage.svg(360, 330, 'Two dishes of cells, one that doubles and one that grows by the same number, and bars for each hour');
  const dishes = [['c', folded, 'doubles'], ['a', rows, 'adds']].map(([color, place, name], k) => {
    const x = LEFTS[k], size = N * CELL;
    svg.add('rect', { x: x - 3, y: TOP - 3, width: size + 6, height: size + 6, rx: 8, class: 'f' });
    const word = svg.add('text', { x: x - 2, y: 15, class: `${color}` }, name), count = svg.add('text', { x: x + size + 2, y: 15, class: `${color} strong end` });
    const old = svg.add('path', { class: `${color} solid plain` }), young = svg.add('path', { class: `${color} plain`, style: 'fill:var(--c);fill-opacity:.5' });
    const cells = (from, to) => { let d = ''; for (let i = from; i < to; i++) { const [cx, cy] = place(i); d += `M${(x + cx * CELL).toFixed(1)} ${(TOP + cy * CELL).toFixed(1)}h3.9v3.9h-3.9z`; } return d; };
    return { word, show: (before, now) => { svg.set(old, { d: cells(0, before) }); svg.set(young, { d: cells(before, now) }); svg.set(count, {}, now); } };
  });
  svg.add('line', { x1: FROM - 16, x2: FROM + LAST * HOUR + 16, y1: BASE, y2: BASE, class: 'axis' });
  const bars = svg.group();
  const labels = Array.from({ length: LAST + 1 }, (_, t) => svg.add('text', { x: FROM + t * HOUR, y: BASE - 4, class: 'middle' }));
  const knob = [svg.add('circle', { cy: GRIP - 8, r: 14, class: 'e halo' }), svg.add('circle', { cy: GRIP - 8, r: 8, class: 'e grip' })];
  stage.drawn(() => {
    const two = [doubled, added];
    two.forEach((n, k) => dishes[k].show(hour ? n(hour - 1) : 0, n(hour)));
    svg.set(dishes[1].word, {}, `adds ${plus}`);
    bars.clear();
    for (let t = 0; t <= hour; t++) {
      two.forEach((n, k) => {
        const h = Math.max(1, n(t) / 1024 * TALL);
        bars.add('rect', { x: FROM + t * HOUR + (k ? 1 : -10), y: BASE - h, width: 9, height: h, class: `${k ? 'a' : 'c'} solid plain` });
      });
    }
    // The hours that are still to come have their number where their bars will be.
    labels.forEach((e, t) => svg.set(e, {}, t > hour ? t : ''));
    for (const c of knob) svg.set(c, { cx: FROM + hour * HOUR });
  });
  stage.numbers(() => `hour ${hour} | $\\c{2^{${hour}} = ${doubled(hour)}}$ | $\\a{1 + ${plus} \\cdot ${hour} = ${added(hour)}}$`);
  const go = (v) => { hour = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [FROM + hour * HOUR, GRIP - 8], to: (x) => go((x - FROM) / HOUR), way: 'sideways', axes: [{ label: 'Hour', min: 0, max: LAST, step: 1, get: () => hour, set: go }] });
  stage.stepper({ label: 'Added each hour', color: 'a', min: 10, max: 100, step: 10, get: () => plus, set: (v) => { plus = v; } });
  const set = (t, n) => () => { [hour, plus] = [t, n]; stage.update(); };
  return {
    checks: { ahead: () => plus === 50 && hour === 9, full: () => hour === 10, more: () => plus === 100 && hour === 10 },
    solve: { ahead: set(9, 50), full: set(10, 50), more: set(10, 100) },
  };
});
