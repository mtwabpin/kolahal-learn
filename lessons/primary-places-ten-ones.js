// Ten ones become one ten: a row of cubes is pulled longer, over a field of ten by ten. Each full row is one rod, and ten rods are the hundred.
visual('primary-places-ten-ones', (stage) => {
  const CELL = 24, LEFT = 12, TOP = 10;
  let n = 6;
  const digits = () => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  /** The end of the last cube. */
  const end = () => (n ? [LEFT + ((n - 1) % 10 + 1) * CELL, TOP + (Math.floor((n - 1) / 10) + 0.5) * CELL] : [LEFT, TOP + CELL / 2]);

  const svg = stage.svg(360, 262, 'A field of ten rows with ten places each, filled with cubes one by one');
  for (let i = 0; i < 100; i++) svg.add('rect', { x: LEFT + (i % 10) * CELL + 2, y: TOP + Math.floor(i / 10) * CELL + 2, width: CELL - 4, height: CELL - 4, rx: 4, class: 'grid' });
  const cubes = svg.group();
  const PLACES = [['hundred', 'hundreds', 'd', 66], ['ten', 'tens', 'a', 134], ['one', 'ones', 'b', 202]];
  const names = PLACES.map(([, , color, y]) => [
    svg.add('text', { x: 308, y, class: `${color} middle`, style: 'font-size:38px;font-weight:600' }),
    svg.add('text', { x: 308, y: y + 20, class: `${color} middle` }),
  ]);
  const grip = svg.add('circle', { r: 9, class: 'e grip' }), halo = svg.add('circle', { r: 15, class: 'e halo' });
  stage.drawn(() => {
    cubes.clear();
    const all = digits(), full = Math.floor(n / 10), color = all[0] ? 'd' : 'a';
    for (let row = 0; row < full; row++) {
      const y = TOP + row * CELL;
      cubes.add('rect', { x: LEFT + 2, y: y + 2, width: 10 * CELL - 4, height: CELL - 4, rx: 5, class: `${color} area bold` });
      let lines = '';
      for (let k = 1; k < 10; k++) lines += `M${LEFT + k * CELL} ${y + 3}v${CELL - 6}`;
      cubes.add('path', { d: lines, class: color, style: 'stroke-opacity:.5' });
    }
    for (let i = full * 10; i < n; i++) cubes.add('rect', { x: LEFT + (i % 10) * CELL + 2, y: TOP + full * CELL + 2, width: CELL - 4, height: CELL - 4, rx: 4, class: 'b area bold' });
    if (all[0]) cubes.add('rect', { x: LEFT - 2, y: TOP - 2, width: 10 * CELL + 4, height: 10 * CELL + 4, rx: 8, class: 'd heavy' });
    names.forEach(([digit, word], i) => {
      // A place in front that isn't needed stays empty.
      const on = i === 2 || n >= 10 ** (2 - i);
      svg.show(digit, on);
      svg.show(word, on);
      svg.set(digit, {}, String(all[i]));
      svg.set(word, {}, PLACES[i][all[i] === 1 ? 0 : 1]);
    });
    const [x, y] = end();
    svg.set(grip, { cx: x, cy: y });
    svg.set(halo, { cx: x, cy: y });
  });
  stage.numbers(() => `cubes: **${n}**`);
  stage.handle({
    at: end,
    to: (x, y) => { n = limit(Math.floor((y - TOP) / CELL), 0, 9) * 10 + limit(Math.round((x - LEFT) / CELL), 0, 10); },
    axes: [{ label: 'Number of cubes', min: 0, max: 100, step: 1, get: () => n, set: (v) => { n = Math.round(v); } }],
  });
  const is_ = (v) => () => n === v, set = (v) => () => { n = v; stage.update(); };
  return {
    checks: { row: is_(10), first: is_(34), turned: is_(43), all: is_(100) },
    solve: { row: set(10), first: set(34), turned: set(43), all: set(100) },
  };
});
