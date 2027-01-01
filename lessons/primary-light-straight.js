// Light goes straight: a lamp, two boards with a hole each, and a wall. A finger pulls the holes, and light gets to the wall only along a straight line.
visual('primary-light-straight', (stage) => {
  const W = 360, H = 292, LAMP = 30, LEFT = 122, RIGHT = 214, WALL = 312, HOLE = 9, TOP = 30, LOW = 262;
  const flower = 64, snail = 226;
  let lamp = 150, a = 104, b = 180;
  /** Where the line from the lamp through a height [y] at [x] is at [to]. */
  const on = (y, x, to) => lamp + (y - lamp) * (to - LAMP) / (x - LAMP);
  /** What gets through the left hole, at the right board: [top, bottom]. */
  const first = () => [on(a - HOLE, LEFT, RIGHT), on(a + HOLE, LEFT, RIGHT)];
  /** What of it gets through the right hole too, or null. */
  const second = () => { const [p, q] = first(), from = Math.max(p, b - HOLE), to = Math.min(q, b + HOLE); return to - from > 1 ? [from, to] : null; };
  /** Where that goes on to, at the wall's place, and what of it meets the wall: a steep beam goes into the floor or the ceiling before. */
  const ahead = () => second()?.map((y) => on(y, RIGHT, WALL)) ?? null;
  const spot = () => { const w = ahead(); if (!w) return null; const from = Math.max(w[0], 8), to = Math.min(w[1], H - 8); return to - from > 1 ? [from, to] : null; };
  const lit = (y) => { const s = spot(); return !!s && s[0] <= y - 3 && s[1] >= y + 3; };

  const svg = stage.svg(W, H, 'A lamp on the left, two boards with a hole in each, and a wall on the right with a flower high up and a snail low down');
  const id = `straight${Stage.straights = (Stage.straights ?? 0) + 1}`, room = svg.add('clipPath', { id });
  room.append(svg.add('rect', { x: 0, y: 8, width: W, height: H - 16 }));
  const air = svg.group({ 'clip-path': `url(#${id})` });
  const fan = air.add('path', { class: 'b area plain', style: 'fill-opacity:.13' }), one = air.add('path', { class: 'b area plain', style: 'fill-opacity:.42' }), two = air.add('path', { class: 'b area plain', style: 'fill-opacity:.6' });
  const line = air.add('path', { class: 'b bold' });
  const patch = svg.add('line', { x1: RIGHT - 7, x2: RIGHT - 7, class: 'b heavy' });
  const boards = [['a', LEFT], ['d', RIGHT]].map(([c, x]) => ({
    x, parts: [0, 1].map(() => svg.add('rect', { x: x - 5, width: 10, rx: 3, class: `${c} solid plain` })),
    grip: svg.add('circle', { cx: x, r: 14, class: `${c} halo` }), marks: svg.add('path', { class: `${c} bold` }),
  }));
  svg.add('rect', { x: WALL, y: 8, width: 8, height: H - 16, rx: 3, class: 'f solid plain' });
  const glow = svg.add('line', { x1: WALL, x2: WALL, class: 'b', style: 'stroke-width:7' });
  // The flower and the snail stand on the wall's other side, where there is room for them, at the height where they are lit.
  const bloom = svg.group({ transform: `translate(340 ${flower})` }), slug = svg.group({ transform: `translate(340 ${snail})` });
  const stem = bloom.add('path', { d: 'M0 6V26M0 20q8 -2 9 -8', class: 'd bold' });
  const petals = [0, 1, 2, 3, 4].map((k) => bloom.add('circle', { cx: 8 * Math.sin(k * TAU / 5), cy: -8 * Math.cos(k * TAU / 5), r: 5.5 })), heart = bloom.add('circle', { r: 4.5 });
  const foot = slug.add('path', { d: 'M-15 12H10q5 0 5 -6V-4M15 -4l-4 -6M15 -4l3 -6' }), shell = slug.add('circle', { cx: -3, cy: 1, r: 10 }), curl = slug.add('path', { d: 'M-3 2a3 3 0 1 1 4 -3a6 6 0 1 1 -10 1' });
  const bulb = svg.group();
  bulb.add('circle', { r: 20, class: 'b area plain' });
  bulb.add('circle', { r: 9, class: 'b grip' });
  bulb.add('circle', { r: 15, class: 'b halo' });

  function draw() {
    svg.set(bulb.root, { transform: `translate(${LAMP} ${lamp})` });
    svg.set(fan, { d: `M${LAMP} ${lamp}L${LEFT - 5} 12V${H - 12}Z` });
    const f = first(), s = second(), w = ahead(), light = spot();
    svg.set(one, { d: `M${LAMP} ${lamp}L${RIGHT} ${f[0]}V${f[1]}Z` });
    svg.set(two, { d: s ? `M${RIGHT} ${s[0]}L${WALL} ${w[0]}V${w[1]}L${RIGHT} ${s[1]}Z` : '' });
    svg.show(line, !!s);
    if (s) svg.set(line, { d: `M${LAMP} ${lamp}L${WALL} ${(w[0] + w[1]) / 2}` });
    svg.show(patch, f[1] > 12 && f[0] < H - 12 && (f[1] < b - HOLE || f[0] > b + HOLE || f[0] < b - HOLE - 2 || f[1] > b + HOLE + 2));
    svg.set(patch, { y1: limit(f[0], 10, H - 10), y2: limit(f[1], 10, H - 10) });
    svg.show(glow, !!light);
    if (light) svg.set(glow, { y1: light[0], y2: light[1] });
    boards.forEach(({ x, parts, grip, marks }, i) => {
      const y = i ? b : a;
      svg.set(parts[0], { y: 8, height: y - HOLE - 8 });
      svg.set(parts[1], { y: y + HOLE, height: H - 8 - y - HOLE });
      svg.set(grip, { cy: y });
      svg.set(marks, { d: `M${x - 5} ${y - 20}l5 -6l5 6M${x - 5} ${y + 20}l5 6l5 -6`, style: 'stroke:var(--card)' });
    });
    const [up, down] = [lit(flower), lit(snail)];
    for (const p of petals) svg.set(p, { class: up ? 'c solid plain' : 'f' });
    svg.set(heart, { class: up ? 'b solid plain' : 'f' });
    svg.set(stem, { class: up ? 'd bold' : 'f' });
    svg.set(foot, { class: down ? 'd heavy' : 'f' });
    svg.set(shell, { class: down ? 'b area' : 'f' });
    svg.set(curl, { class: down ? 'b' : 'f' });
  }
  stage.drawn(draw);
  stage.numbers(() => (lit(flower) ? 'Light falls on the **flower**' : lit(snail) ? 'Light falls on the **snail**' : spot() ? 'Light gets to the **wall**' : 'No light gets to the wall'));
  const pull = (x, get, set, label) => stage.handle({
    at: () => [x, get()], way: 'upright', to: (_, y) => set(limit(y, TOP, LOW)),
    axes: [{ label, min: TOP, max: LOW, step: 2, get, set, say: (n) => `${Math.round((LOW - n) / (LOW - TOP) * 100)}% of the way up` }],
  });
  pull(LEFT, () => a, (y) => { a = y; }, 'Left hole');
  pull(RIGHT, () => b, (y) => { b = y; }, 'Right hole');
  pull(LAMP, () => lamp, (y) => { lamp = y; }, 'Lamp');
  const solve = (l, p, q) => () => { [lamp, a, b] = [l, p, q]; stage.update(); };
  return {
    checks: { through: () => { const s = spot(); return !!s && s[1] - s[0] > 12; }, flower: () => lit(flower), snail: () => lamp <= 70 && lit(snail) },
    solve: { through: solve(150, 165, 180), flower: solve(150, 122, 94), snail: solve(44, 104, 162) },
  };
});
