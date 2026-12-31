// Two ways in which a picture of numbers misleads. Bars: the start of the axis is pulled up, and a small difference looks large.
// A histogram: the first class is pulled wider, and what the data have in them comes and goes.
visual('math-stats-cut-axis', (stage) => {
  const VALUES = [80, 82, 86, 90], YEARS = ['2023', '2024', '2025', '2026'], MOST = 78, TOP = 20, FLOOR = 212, AXIS = 60;
  // Minutes on the way to school: 14 who walk and 18 who take the bus.
  const TIMES = [4, 5, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 12, 13, 21, 23, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30, 30, 31, 32, 33, 35, 37], END = 40, WIDTHS = [1, 2, 4, 5, 8, 10, 20, 40];
  let view = 0, start = 0, width = 20;
  const ratio = () => (VALUES[3] - start) / (VALUES[0] - start);
  const counts = () => Array.from({ length: Math.ceil(END / width) }, (_, k) => TIMES.filter((t) => t >= k * width && t < (k + 1) * width).length);
  const Y = (v) => FLOOR - (v - start) / (92 - start) * (FLOOR - TOP);
  /** Where the grip is: on the axis, as high as the start of the axis would be on one from 0. */
  const gripY = () => FLOOR - start / 92 * (FLOOR - TOP);
  const X = (t) => 26 + t * 7.8;

  const svg = stage.svg(360, 256, 'A picture of numbers that can be pulled until it misleads');
  const bars = svg.group(), classes = svg.group();
  function drawBars() {
    bars.clear();
    bars.add('line', { x1: AXIS, x2: 340, y1: FLOOR, y2: FLOOR, class: 'axis' });
    bars.add('line', { x1: 26, x2: 26, y1: TOP, y2: FLOOR, class: 'grid', style: 'stroke-width:6' });
    bars.add('line', { x1: 26, x2: 26, y1: TOP, y2: gripY(), class: 'c', style: 'stroke-width:6' });
    VALUES.forEach((v, i) => {
      const x = AXIS + 18 + i * 68;
      bars.add('rect', { x, y: Y(v), width: 44, height: FLOOR - Y(v), rx: 4, class: 'a area', style: 'fill-opacity:.55' });
      bars.add('text', { x: x + 22, y: Y(v) - 7, class: 'strong middle' }, v);
      bars.add('text', { x: x + 22, y: FLOOR + 19, class: 'middle' }, YEARS[i]);
    });
    bars.add('text', { x: 26, y: FLOOR + 36, class: 'c strong middle' }, start);
    bars.add('line', { x1: 34, x2: AXIS, y1: gripY(), y2: FLOOR, class: 'c dashed' });
    bars.add('circle', { cx: 26, cy: gripY(), r: 14, class: 'c halo' });
    bars.add('circle', { cx: 26, cy: gripY(), r: 8, class: 'c grip' });
  }
  function drawClasses() {
    classes.clear();
    const list = counts(), most = Math.max(...list), low = 176, unit = (low - TOP) / most;
    list.forEach((n, k) => {
      const x = X(k * width), w = Math.min(width, END - k * width) * 7.8, h = n * unit;
      classes.add('rect', { x, y: low - h, width: w, height: h, class: 'a area' });
      if (width >= 4 && n) classes.add('text', { x: x + w / 2, y: low - h + (h > 24 ? 17 : -6), class: 'strong middle', style: h > 24 ? 'stroke:none' : '' }, n);
    });
    classes.add('line', { x1: X(0), x2: X(END), y1: low, y2: low, class: 'axis' });
    // Each time as a dot under the axis: these don't change.
    const seen = {};
    for (const t of TIMES) { const k = seen[t] = (seen[t] ?? 0) + 1; classes.add('circle', { cx: X(t + 0.5), cy: low + 2 + k * 8, r: 3.2, class: 'f solid plain' }); }
    for (let t = 0; t <= END; t += 10) classes.add('text', { x: X(t), y: low + 46, class: 'middle' }, t);
    classes.add('text', { x: X(END), y: low + 66, class: 'end' }, 'minutes to school');
    const x = X(width);
    classes.add('line', { x1: x, x2: x, y1: TOP + 40, y2: low, class: 'c bold' });
    classes.add('circle', { cx: x, cy: TOP + 40, r: 14, class: 'c halo' });
    classes.add('circle', { cx: x, cy: TOP + 40, r: 8, class: 'c grip' });
  }
  function draw() {
    svg.show(bars, view === 0);
    svg.show(classes, view === 1);
    (view ? drawClasses : drawBars)();
  }
  stage.drawn(draw);
  stage.numbers(() => (view ? `[c:Width of a class] = ${width} min | ${counts().length} ${counts().length === 1 ? 'class' : 'classes'}, 32 pupils`
    : `Last bar: ${ratio() < 9.95 ? is(ratio(), ratio() < 2 ? 3 : 1).replace(/^= /, '').replace('≈', 'about') : `about ${Math.round(ratio())}`} times the first | in truth 90 is 1.125 times 80`));
  const setStart = (v) => { start = limit(Math.round(v), 0, MOST); };
  const nearest = (v) => WIDTHS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  const first = stage.handle({ at: () => [26, gripY()], way: 'upright', to: (_x, y) => setStart((FLOOR - y) / (FLOOR - TOP) * 92), axes: [{ label: 'Where the axis starts', min: 0, max: MOST, step: 1, get: () => start, set: setStart }] });
  const second = stage.handle({ at: () => [X(width), TOP + 40], way: 'sideways', to: (x) => { width = nearest((x - 26) / 7.8); }, axes: [{ label: 'Width of a class', min: 0, max: WIDTHS.length - 1, step: 1, get: () => WIDTHS.indexOf(width), set: (v) => { width = WIDTHS[Math.round(v)]; }, say: (v) => `${WIDTHS[v]} minutes` }] });
  const see = (v) => { view = v; first.show(v === 0); second.show(v === 1); };
  see(0);
  stage.choice({ label: 'Picture', options: ['Bars', 'Histogram'], get: () => view, set: see });
  /** Whether there is an empty class between full ones, or a clear dip: two groups can be told. */
  const two = () => { const n = counts(); return n.some((v, i) => v <= 1 && Math.max(...n.slice(0, i)) > 1 && Math.max(...n.slice(i + 1)) > 1 && width < 10); };
  const go = (v, a, b) => () => { see(v); [start, width] = [a, b]; stage.update(); };
  return {
    checks: { twice: () => view === 0 && ratio() >= 2, honest: () => view === 0 && start === 0, groups: () => view === 1 && two(), comb: () => view === 1 && width === 1 },
    solve: { twice: go(0, 70, 20), honest: go(0, 0, 20), groups: go(1, 0, 5), comb: go(1, 0, 1) },
  };
});
