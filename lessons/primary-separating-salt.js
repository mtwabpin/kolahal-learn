// A glass of water on a scale. A spoon brings salt and stirs it. The grains vanish, and the scale keeps what it showed. Then the sun takes the water away.
visual('primary-separating-salt', (stage) => {
  const SPOON = 5, WATER = 100, MOST = 4, DAYS = 10, BOWL = [52, 196];
  const GLASS = { left: 138, right: 262, top: 74, bottom: 222, full: 104 }, MID = 200;
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  let tip = [...BOWL], loaded = true, spoons = 0, stirred = 0, day = 0;

  // ---- The numbers, in grams ----

  const water = () => WATER * (1 - day / DAYS);
  const salt = () => spoons * SPOON;
  /** 100 g of water can hold about 36 g of salt. What is over that shows as grains, and so does what isn't stirred in yet. */
  const dissolved = () => Math.min(stirred, water() * 0.36);
  const grains = () => salt() - dissolved();
  const shown = () => round(water() + salt(), 1);

  // ---- The picture ----

  const svg = stage.svg(360, 312, 'A glass of water on a scale, a bowl of salt with a spoon, and the sun');
  const sun = svg.group(), up = svg.group();
  sun.add('circle', { cx: 322, cy: 44, r: 20, class: 'b', style: fill('warn', 60) });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; sun.add('path', { d: `M${322 + 26 * Math.cos(a)} ${44 + 26 * Math.sin(a)}L${322 + 34 * Math.cos(a)} ${44 + 34 * Math.sin(a)}`, class: 'b bold' }); }
  const wet = svg.add('rect', { x: GLASS.left + 3, width: GLASS.right - GLASS.left - 6, class: 'a plain', style: fill('info', 30) });
  const top = svg.add('path', { class: 'a bold' });
  /** Where grain [i] of [count] lies: a heap of rows, each two grains narrower than the one below. */
  const place = (i, count) => {
    let row = 0, n = i, wide = 2 * Math.ceil(Math.sqrt(count)) - 1;
    while (n >= wide) { n -= wide; row++; wide -= 2; }
    return [MID + (n - (wide - 1) / 2) * 4.8, GLASS.bottom - 5 - row * 4.6];
  };
  const heap = Array.from({ length: 100 }, () => svg.add('rect', { width: 4, height: 4, class: 'e solid plain' }));
  svg.add('path', { d: `M${GLASS.left} ${GLASS.top}V${GLASS.bottom}H${GLASS.right}V${GLASS.top}`, style: 'stroke:var(--text);stroke-width:3' });
  const rings = svg.group();
  // The scale.
  svg.add('path', { d: 'M124 232H276L288 300H112Z', class: 'f', style: `${fill('muted', 22)};stroke-width:2` });
  svg.add('path', { d: 'M120 229H280', style: 'stroke:var(--text);stroke-width:5' });
  svg.add('rect', { x: 150, y: 246, width: 100, height: 38, rx: 8, style: 'fill:var(--card);stroke:var(--muted)' });
  const number = svg.add('text', { x: MID, y: 273, class: 'middle strong', style: 'font-size:22px' });
  // The bowl of salt, with the spoon.
  svg.add('path', { d: 'M18 214Q52 176 88 214Z', class: 'e', style: fill('accent', 50) });
  svg.add('path', { d: 'M12 212H94Q88 246 53 246Q18 246 12 212Z', class: 'f', style: `${fill('muted', 22)};stroke-width:2` });
  svg.add('text', { x: 53, y: 268, class: 'middle strong' }, 'salt');
  const spoon = svg.group();
  spoon.add('path', { d: 'M8 -3L44 -58', style: 'stroke:var(--text);stroke-width:5' });
  const load = spoon.add('path', { d: 'M-14 -3Q0 -17 14 -3Z', class: 'e solid plain' });
  spoon.add('path', { d: 'M-16 -3H16Q12 9 0 9Q-12 9 -16 -3Z', style: 'fill:var(--text);stroke:none' });
  spoon.add('circle', { cx: 44, cy: -58, r: 15, class: 'e halo' });
  spoon.add('circle', { cx: 44, cy: -58, r: 9, class: 'e grip' });

  const level = () => GLASS.bottom - 2 - GLASS.full * water() / WATER;
  let turn = 0;
  function draw() {
    const y = level(), sunny = day > 0;
    svg.show(sun, sunny);
    svg.show(wet, water() > 0);
    svg.show(top, water() > 0);
    svg.set(wet, { y, height: GLASS.bottom - 2 - y });
    svg.set(top, { d: `M${GLASS.left + 4} ${y}H${GLASS.right - 4}` });
    // 5 grains for each gram.
    const count = Math.round(grains() * 5);
    heap.forEach((h, i) => { svg.show(h, i < count); if (i < count) { const [gx, gy] = place(i, count); svg.set(h, { x: gx - 2, y: gy - 2 }); } });
    svg.set(number, {}, `${say(shown(), 0)} g`);
    svg.show(spoon, !sunny);
    svg.show(load, loaded);
    svg.set(spoon.root, { transform: `translate(${tip[0]} ${tip[1]})` });
    up.clear();
    if (sunny && water() > 0) {
      for (const [i, x] of [160, 200, 240].entries()) {
        const a = up.arrow('a bold'), h = (i % 2 ? 0 : 12);
        a.to(x, Math.max(y - 10, 60) - h, x, Math.max(y - 46, 24) - h);
      }
    }
    rings.clear();
    if (inWater() && !sunny) rings.add('ellipse', { cx: tip[0], cy: y, rx: 24 + 3 * Math.sin(turn), ry: 4, class: 'a' });
  }

  // ---- What a finger does ----

  const over = () => tip[0] > GLASS.left + 16 && tip[0] < GLASS.right - 16;
  const inWater = () => over() && tip[1] > level() - 2;
  function move(x, y) {
    if (day > 0) return;
    const before = tip;
    x = limit(x, 22, 300);
    y = limit(y, 50, 204);
    // The walls hold a spoon that is in the glass. One that comes from outside is lifted over the rim.
    const within = (p) => p > GLASS.left + 17 && p < GLASS.right - 17;
    if (within(before[0]) && before[1] > GLASS.top - 4) x = limit(x, GLASS.left + 18, GLASS.right - 18);
    if (!within(x) && x > GLASS.left - 20 && x < GLASS.right + 20) y = Math.min(y, GLASS.top - 6);
    tip = [x, y];
    if (Math.hypot(x - BOWL[0], y - BOWL[1]) < 30) loaded = true;
    if (over() && loaded && spoons < MOST && y > GLASS.top - 30) { loaded = false; spoons++; }
    else if (inWater() && stirred < salt()) { const way = Math.hypot(x - before[0], y - before[1]); stirred = Math.min(salt(), stirred + way * 0.034); turn += way / 9; }
  }
  const start = () => { tip = [...BOWL]; loaded = true; [spoons, stirred, day] = [0, 0, 0]; };
  stage.drawn(draw);
  stage.numbers(() => {
    const g = grains(), s = salt();
    const where = !s ? 'no salt in it yet' : g <= 0.001 ? 'you can\'t see the salt' : 'you can see the salt';
    return `Water: **${say(water(), 0)} g** | Salt: **${s} g** | ${where}`;
  });
  const grip = stage.handle({
    at: () => [tip[0] + 44, tip[1] - 58], to: (x, y) => move(x - 44, y + 58),
    axes: [
      { label: 'The spoon, across', min: 22, max: 300, step: 10, get: () => tip[0], set: (v) => move(v, tip[1]), say: (v) => say(v, 0) },
      { label: 'The spoon, down', min: 50, max: 204, step: 10, get: () => tip[1], set: (v) => move(tip[0], v), say: (v) => say(v, 0) },
    ],
  });
  stage.again.push(() => grip.show(day === 0));
  stage.slider({ label: 'Days in the sun', color: 'b', min: 0, max: DAYS, get: () => day, set: (v) => { day = v; if (v) tip = [...BOWL]; } });
  stage.buttons([['Start again', start]]);

  const pour = () => { move(tip[0], 50); move(200, 50); move(200, 90); };
  const stir = () => { move(200, 190); for (let i = 0; i < 40 && stirred < salt(); i++) move(i % 2 ? 170 : 230, 190); };
  return {
    checks: { spoon: () => spoons > 0, stir: () => spoons > 0 && day === 0 && grains() <= 0.001, sun: () => spoons > 0 && day === DAYS },
    solve: {
      spoon: () => { start(); pour(); stage.update(); },
      stir: () => { start(); pour(); stir(); stage.update(); },
      sun: () => { start(); pour(); stir(); day = DAYS; tip = [...BOWL]; stage.update(); },
    },
    film: {
      spoon: async (film) => { await film.set(0, 200, 92); },
      stir: async (film) => { for (const x of [200, 168, 232]) await film.set(0, x, 190); await film.wait(0.3); },
      sun: async (film) => { await film.set(1, DAYS); await film.wait(0.6); },
    },
  };
});
