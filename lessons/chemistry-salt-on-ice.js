// Salt on ice: a block of a hundred grams of it, a thermometer that a finger moves, and salt. At the border as much
// freezes as melts, until salt in the water gets in the way.
visual('chemistry-salt-on-ice', (stage) => {
  // At which temperature water with so many percent of salt (by weight, of all of it) begins to freeze.
  const FREEZES = [[0, 0], [1, -0.59], [2, -1.19], [3, -1.79], [4, -2.41], [5, -3.05], [6, -3.7], [7, -4.38], [8, -5.08], [9, -5.81], [10, -6.56], [12, -8.18], [14, -9.94], [16, -11.89], [18, -14.04], [20, -16.46], [22, -19.18], [23.3, -21.1]];
  const LOWEST = -21.1, ICE = 100;
  let warm = -5, salt = 0, melted = 0;
  /** The percent of salt in water that is in balance with ice at t. */
  function percent(t) {
    const i = FREEZES.findIndex(([, f]) => f <= t), [p1, t1] = FREEZES[i], [p0, t0] = FREEZES[Math.max(i - 1, 0)];
    return i === 0 ? 0 : p0 + (p1 - p0) * (t0 - t) / (t0 - t1);
  }
  /** How many grams of the ice are water in the end: as many as the salt needs to be thinned to that percent. */
  function goal() {
    if (warm > 0) return ICE;
    if (!salt || warm < LOWEST) return 0;
    const p = percent(warm);
    return p ? Math.min(ICE, salt * (100 - p) / p) : ICE;
  }
  const inWater = () => Math.min(salt, Math.round(melted * 0.304));

  const CELL = 21, LEFT = 12, TOP = 46, SIDE = CELL * 10, UP = 24, PER = 8.5, Y = (t) => UP + (5 - t) * PER, TUBE = 308;
  const svg = stage.svg(360, 300, 'A block of ice with water on it, and a thermometer');
  const cells = svg.group(), grains = svg.group();
  const border = svg.add('line', { x1: LEFT - 4, x2: LEFT + SIDE + 52, class: 'e dashed' });
  const melts = svg.arrow('a bold'), freezes = svg.arrow('d bold');
  const words = [svg.add('text', { class: 'a middle', x: 250 }, 'melts'), svg.add('text', { class: 'd middle', x: 250 }, 'freezes')];
  svg.add('path', { d: `M${LEFT - 4} ${TOP + SIDE + 6}h${SIDE + 8}`, class: 'f heavy' });
  svg.add('text', { x: LEFT + SIDE / 2, y: TOP + SIDE + 26, class: 'middle' }, 'the road');
  svg.add('rect', { x: TUBE - 7, y: UP - 10, width: 14, height: Y(-25) - UP + 20, rx: 7, class: 'f' });
  const column = svg.add('rect', { x: TUBE - 4, width: 8, rx: 4, class: 'c solid plain' });
  for (const t of [0, -10, -20]) {
    svg.add('line', { x1: TUBE + 7, x2: TUBE + 13, y1: Y(t), y2: Y(t), class: 'f' });
    svg.add('text', { x: TUBE + 17, y: Y(t) + 4 }, say(t));
  }
  const halo = svg.add('circle', { cx: TUBE, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: TUBE, r: 8, class: 'c grip' });
  function paint() {
    const water = Math.round(melted), end = goal();
    cells.clear();
    grains.clear();
    for (let i = 0; i < ICE; i++) {
      const cx = LEFT + (i % 10 + 0.5) * CELL, cy = TOP + (Math.floor(i / 10) + 0.5) * CELL;
      if (i < water) cells.add('circle', { cx, cy, r: 9, class: 'a area plain' });
      else cells.add('path', { d: `M${[0, 1, 2, 3, 4, 5].map((k) => `${round(cx + 10 * Math.sin(k * TAU / 6), 1)} ${round(cy + 10 * Math.cos(k * TAU / 6), 1)}`).join('L')}Z`, class: 'f', style: 'fill:var(--muted);fill-opacity:.14' });
    }
    // Salt in the water as dots, spread over all of it, and what isn't dissolved as grains on top.
    const inside = inWater(), lying = salt - inside;
    for (let i = 0; i < inside; i++) {
      const k = Math.floor((i + 0.5) * water / inside);
      grains.add('circle', { cx: LEFT + (k % 10 + 0.5) * CELL, cy: TOP + (Math.floor(k / 10) + 0.5) * CELL, r: 5, class: 'b dot', style: 'stroke-width:1' });
    }
    for (let i = 0; i < lying; i++) grains.add('rect', { x: LEFT + 3 + i % 15 * 14, y: TOP - 11 - Math.floor(i / 15) * 11, width: 8, height: 8, rx: 1, class: 'b solid plain' });
    // The two arrows: as long as each other in balance.
    const both = water > 0 && water < ICE, y = TOP + melted / 10 * CELL, off = limit((end - melted) * 0.5, -16, 16);
    for (const e of [border, ...words]) svg.show(e, both);
    for (const a of [melts, freezes]) a.show(both);
    if (both) {
      const up = 26, down = Math.min(26 - off, Math.max(26, 280 - y));
      svg.set(border, { y1: y, y2: y });
      melts.to(238, y, 238, y - up, 9);
      freezes.to(262, y, 262, y + down, 9);
      svg.set(words[0], { y: y - up - 7 });
      svg.set(words[1], { y: y + down + 15 });
    }
    svg.set(column, { y: Y(warm), height: Y(-25) + 6 - Y(warm) });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(warm) });
  }
  let motion = null;
  stage.drawn(() => {
    if (stage.calm) melted = goal(); else if (melted !== goal()) motion?.go();
    paint();
  });
  motion = stage.motion((s) => {
    const by = goal() - melted, step = s * (18 + Math.abs(by) * 1.2);
    melted = Math.abs(by) <= step ? goal() : melted + Math.sign(by) * step;
    if (melted === goal()) motion.rest();
    stage.update();
  }, { go: false, held: false });
  const setWarm = (t) => { warm = limit(Math.round(t), -25, 5); };
  stage.handle({
    at: () => [TUBE, Y(warm)], way: 'upright', to: (x, y) => setWarm(5 - (y - UP) / PER),
    axes: [{ label: 'Temperature', min: -25, max: 5, step: 1, get: () => warm, set: setWarm, say: (v) => `${say(v)} °C` }],
  });
  stage.numbers(() => `[c:${say(warm)} °C] | [a:melted]: **${Math.round(melted)} g** of 100 g${inWater() && melted ? ` | the water is ${say(inWater() / (inWater() + melted) * 100, 0)}% [b:salt]` : ''}`);
  stage.stepper({ label: 'Salt, g', color: 'b', min: 0, max: 30, get: () => salt, set: (v) => { salt = v; } });
  const still = () => !stage.held && melted === goal();
  const put = (t, s) => () => { [warm, salt] = [t, s]; stage.update(); };
  return {
    checks: {
      half: () => still() && warm === -5 && melted >= 50 && melted < ICE,
      colder: () => still() && salt >= 4 && warm >= LOWEST && warm <= -10 && melted <= 35,
      never: () => still() && salt >= 10 && warm < LOWEST,
    },
    solve: { half: put(-5, 5), colder: put(-12, 5), never: put(-23, 20) },
  };
});
