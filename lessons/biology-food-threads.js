// Fiber in the large intestine: a finger lets three kinds of it down, and on each sit the bacteria that can cut it. What they leave, small
// acids, goes to the cells of the wall, which live on it.
visual('biology-food-threads', (stage) => {
  const W = 360, H = 318, TOP = 26, LONG = 156, MOST = 12, CELLS = 9, WALL = 242;
  const KINDS = [['bread', 'a', 66], ['beans', 'b', 180], ['apples', 'd', 294]];
  let down = [1, 1, 1]; // how much of each is there, 0 to MOST: the same as how many bacteria live on it

  const all = () => down.reduce((a, b) => a + b, 0), fed = () => Math.min(CELLS, Math.round(all() / (3 * MOST) * CELLS));
  const set = (i, v) => { down[i] = limit(Math.round(v), 0, MOST); };
  const Y = (v) => TOP + 14 + v / MOST * LONG;

  // ---- The picture ----

  const svg = stage.svg(W, H, 'Three kinds of fiber hang into the large intestine, with bacteria on them, over the cells of its wall');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 2, y: TOP - 4, width: W - 4, height: WALL - TOP + 2, rx: 14, class: 'f plain', style: mix(10) });
  svg.add('rect', { x: 2, y: WALL - 22, width: W - 4, height: 22, class: 'f plain', style: mix(30) });
  svg.add('text', { x: 354, y: WALL - 7, class: 'end', style: 'stroke:none;fill:var(--text)' }, 'mucus');
  const cells = Array.from({ length: CELLS }, (_, k) => [svg.add('rect', { x: 4 + k * 39.2, y: WALL + 2, width: 37, height: 34, rx: 6, class: 'e' }), svg.add('circle', { cx: 22.5 + k * 39.2, cy: WALL + 24, r: 5, class: 'e' })]);
  svg.add('rect', { x: 2, y: WALL + 40, width: W - 4, height: 32, rx: 10, class: 'c plain', style: mix(25) });
  svg.add('text', { x: 180, y: WALL + 61, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'blood');
  const life = svg.group(), acids = svg.group();
  for (const [name, c, x] of KINDS) svg.add('text', { x, y: 14, class: `${c} strong middle` }, `from ${name}`);
  const grips = KINDS.map(([, , x]) => [svg.add('circle', { cx: x, r: 14, class: 'e halo' }), svg.add('circle', { cx: x, r: 8, class: 'e grip' })]);
  /** A bacterium of kind i: a rod, a chain of balls, or a bent one. */
  function bacterium(i, x, y, turn) {
    const g = life.group({ transform: `translate(${x} ${y}) rotate(${turn})` }), c = KINDS[i][1];
    if (i === 0) g.add('rect', { x: -10, y: -4.5, width: 20, height: 9, rx: 4.5, class: `${c} solid plain` });
    if (i === 1) for (const u of [-7, 0, 7]) g.add('circle', { cx: u, cy: 0, r: 4.3, class: `${c} solid plain` });
    if (i === 2) g.add('path', { d: 'M-9 4Q0 -9 9 4', class: c, style: 'stroke-width:7.5;stroke-linecap:round' });
  }
  stage.drawn(() => {
    life.clear();
    acids.clear();
    KINDS.forEach(([, c, x], i) => {
      let d = `M${x} ${TOP - 4}`;
      const end = Y(down[i]), n = Math.max(2, Math.round((end - TOP) / 11));
      for (let k = 0; k < n; k++) d += `q${k % 2 ? -7 : 7} ${round((end - TOP + 4) / n / 2, 2)} 0 ${round((end - TOP + 4) / n, 2)}`;
      life.add('path', { d, class: `${c} bold` });
      for (let k = 0; k < down[i]; k++) bacterium(i, x + (k % 2 ? 1 : -1) * (23 + (k * 7) % 9), TOP + 14 + k * LONG / MOST, (k * 37) % 50 - 25);
      for (const e of grips[i]) svg.set(e, { cy: end });
    });
    const n = all();
    for (let k = 0; k < n; k++) acids.add('circle', { cx: 12 + ((k * 0.618) % 1) * 290, cy: WALL - 17 + ((k * 0.377 + 0.2) % 1) * 12, r: 2.6, class: 'c solid plain' });
    cells.forEach(([box, core], k) => {
      const on = k < fed();
      svg.set(box, { style: `${mix(on ? 55 : 8)};stroke-width:${on ? 2 : 1.2}` });
      svg.set(core, { class: on ? 'e solid' : 'e' });
    });
  });
  stage.numbers(() => `bacteria: [a:${down[0]}], [b:${down[1]}], [d:${down[2]}] | cells of the wall with fuel: **${fed()}** of ${CELLS}`);
  KINDS.forEach(([name, , x], i) => stage.handle({
    at: () => [x, Y(down[i])], way: 'upright', to: (_, y) => set(i, (y - TOP - 14) / LONG * MOST),
    axes: [{ label: `Fiber from ${name}`, min: 0, max: MOST, step: 1, get: () => down[i], set: (v) => set(i, v) }],
  }));
  const go = (...to) => () => { down = to; stage.update(); };
  return {
    checks: { one: () => down[0] === MOST && down[1] <= 2 && down[2] <= 2, three: () => down.every((n) => n >= 5), wall: () => fed() === CELLS },
    solve: { one: go(MOST, 1, 1), three: go(MOST, 7, 7), wall: go(MOST, MOST, MOST) },
  };
});
