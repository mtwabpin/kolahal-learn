// Nitrogen: the air is full of it, and wheat can't use it. A field over six years: a finger sows wheat or clover in each of them, and
// the soil keeps an account of the nitrogen. Clover has bacteria at its roots that take it from the air.
visual('biology-clover-years', (stage) => {
  const W = 360, H = 322, YEARS = 6, GROUND = 176, FLOOR = 250, UP = 270, DOWN = 306, FULL = 240, FIXED = 80, BACK = 15;
  // What is sown in each year, 1 for clover, and the nitrogen from the factory for each year of wheat, in kg for a hectare.
  let plan = [0, 0, 0, 0, 0, 0], bought = 0;

  // ---- The account of the soil, in kg for a hectare ----

  /** For each year: what is in the soil, and what the wheat gives, in tonnes. It takes half of the nitrogen: 25 kg for a tonne of grain. */
  function years() {
    let soil = 150;
    return plan.map((clover) => {
      if (clover) { soil = Math.min(FULL, soil + FIXED); return { soil, grain: 0 }; }
      const had = Math.min(FULL, soil + bought);
      soil = had / 2 + BACK;
      return { soil: had, grain: had / 2 / 25 };
    });
  }
  const total = () => years().reduce((sum, y) => sum + y.grain, 0);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A field in six years, side by side, with wheat or clover on it and the nitrogen in its soil');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const X = (i) => 30 + 60 * i;
  svg.add('text', { x: 4, y: 14, class: 'a strong' }, 'air: 78% nitrogen, N₂');
  // Molecules of nitrogen: two atoms with three bonds.
  for (const [x, y, a] of [[196, 12, 20], [232, 30, -30], [270, 12, 60], [306, 30, 10], [340, 14, -50], [30, 36, -20], [84, 34, 40], [142, 34, 0]]) {
    const g = svg.group({ transform: `translate(${x} ${y}) rotate(${a})` });
    g.add('path', { d: 'M-5 -3H5M-5 0H5M-5 3H5', class: 'a' });
    for (const s of [-1, 1]) g.add('circle', { cx: 8 * s, r: 5, class: 'a solid plain' });
  }
  svg.add('rect', { x: 0, y: GROUND, width: W, height: FLOOR - GROUND, class: 'b plain', style: mix(14) });
  svg.add('path', { d: `M0 ${GROUND}H360`, class: 'axis' });
  const field = svg.group();
  for (let i = 0; i < YEARS; i++) svg.add('path', { d: `M${X(i)} ${UP}V${DOWN}`, class: 'f', style: 'stroke-width:3;stroke-opacity:.45' });
  const grips = plan.map(() => [svg.add('circle', { r: 14, class: 'halo' }), svg.add('circle', { r: 8, class: 'grip' })]);
  let from = null;

  function wheat(x, grain) {
    const tall = 10 + 17 * grain;
    for (const [dx, k] of [[-12, 0.92], [0, 1], [12, 0.88]]) {
      const top = GROUND - tall * k, ears = Math.max(2, Math.round(grain * 1.5));
      let d = `M${x + dx} ${GROUND}V${top}`;
      field.add('path', { d, class: 'b' });
      d = '';
      for (let e = 0; e < ears; e++) d += `M${x + dx} ${top + e * 5}l-3.5 -5M${x + dx} ${top + e * 5}l3.5 -5`;
      field.add('path', { d, class: 'b', style: 'stroke-width:3' });
    }
    field.add('text', { x, y: GROUND - tall - 12, class: 'b strong middle' }, `${say(grain, 1)} t`);
  }
  function clover(x) {
    for (const dx of [-12, 2, 14]) {
      field.add('path', { d: `M${x + dx} ${GROUND}V${GROUND - 14}`, class: 'd' });
      for (const [a, b] of [[-4.5, -15], [4.5, -15], [0, -22]]) field.add('circle', { cx: x + dx + a, cy: GROUND + b, r: 4.6, class: 'd solid', style: 'stroke-width:.5' });
    }
    // The roots with their knots, where the bacteria are.
    field.add('path', { d: `M${x} ${GROUND}V${GROUND + 34}M${x} ${GROUND + 8}L${x - 14} ${GROUND + 26}M${x} ${GROUND + 12}L${x + 14} ${GROUND + 30}`, class: 'd' });
    for (const [a, b] of [[-8, 18], [0, 24], [9, 23], [-13, 26], [1, 34]]) field.add('circle', { cx: x + a, cy: GROUND + b, r: 3.6, class: 'c solid', style: 'stroke-width:.5' });
    const down = field.arrow('a bold');
    down.to(x, 58, x, GROUND - 34, 10);
  }
  function draw() {
    if (from && !stage.held) from = null;
    field.clear();
    years().forEach(({ soil, grain }, i) => {
      const x = X(i), h = soil / FULL * (FLOOR - GROUND - 4);
      field.add('rect', { x: x - 27, y: FLOOR - h, width: 54, height: h, class: 'a area' });
      if (plan[i]) clover(x); else wheat(x, grain);
      field.add('text', { x, y: h < 22 ? FLOOR - h - 5 : FLOOR - 5, class: 'middle', style: 'fill:var(--text)' }, `${say(soil, 0)} kg`);
      const y = from?.i === i ? from.y : plan[i] ? DOWN : UP;
      for (const e of grips[i]) svg.set(e, { cx: x, cy: y, class: `${plan[i] ? 'd' : 'b'} ${e === grips[i][0] ? 'halo' : 'grip'}` });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Wheat] in six years: **${say(total(), 1)} t** | [a:kg]: nitrogen that plants can use`);
  plan.forEach((_, i) => stage.handle({
    at: () => [X(i), from?.i === i ? from.y : plan[i] ? DOWN : UP], to: (x, y) => { from = { i, y: limit(y, UP, DOWN) }; plan[i] = from.y > (UP + DOWN) / 2 ? 1 : 0; }, way: 'upright',
    axes: [{ label: `Year ${i + 1}`, min: 0, max: 1, step: 1, get: () => plan[i], set: (v) => { plan[i] = v > 0.5 ? 1 : 0; }, say: (v) => (v > 0.5 ? 'clover' : 'wheat') }],
  }));
  stage.slider({ label: 'Nitrogen from the factory', color: 'a', min: 0, max: 100, step: 10, get: () => bought, set: (v) => { bought = v; }, say: (v) => `${v} kg a year` });
  const go = (list, v = 0) => () => { [plan, bought] = [[...list], v]; stage.update(); };
  return {
    checks: {
      once: () => !bought && plan[4] === 1 && !plan[5] && plan.filter(Boolean).length === 1, twice: () => !bought && total() >= 12, factory: () => !plan.includes(1) && years().every((y) => y.grain >= 3),
    },
    solve: { once: go([0, 0, 0, 0, 1, 0]), twice: go([1, 0, 1, 0, 1, 0]), factory: go([0, 0, 0, 0, 0, 0], 60) },
  };
});
