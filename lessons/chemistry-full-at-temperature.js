// Solubility: a point in a field of temperature and amount of salt. Over the curve, what is too much lies at the bottom
// of the beaker, and in the plot it is the piece between the curve and the point.
visual('chemistry-full-at-temperature', (stage) => {
  // Grams that dissolve in 100 g of water at 0, 10, 20 … 60 °C.
  const SALTS = [
    { name: 'Potassium nitrate', most: [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110] },
    { name: 'Table salt', most: [35.65, 35.72, 35.89, 36.09, 36.37, 36.69, 37.04] },
  ];
  const HOT = 60, MOST = 120, EACH = 2;
  let salt = 0, warm = 20, amount = 20;
  /** Between two values of the table on a smooth curve through its points. */
  function full(t, k = salt) {
    const list = SALTS[k].most, i = Math.min(Math.floor(t / 10), list.length - 2), u = t / 10 - i;
    const slope = (n) => (n <= 0 ? list[1] - list[0] : n >= list.length - 1 ? list[n] - list[n - 1] : (list[n + 1] - list[n - 1]) / 2);
    return list[i] * (1 + 2 * u) * (1 - u) ** 2 + slope(i) * u * (1 - u) ** 2 + list[i + 1] * u * u * (3 - 2 * u) + slope(i + 1) * u * u * (u - 1);
  }
  const dissolved = () => Math.min(amount, full(warm)), rest = () => amount - dissolved();

  const svg = stage.svg(360, 296, 'A beaker with water and salt, and beside it a plot of how much dissolves at each temperature');
  const X = 10, WIDE = 108, TOP = 84, FLOOR = 262;
  svg.add('rect', { x: X, y: TOP, width: WIDE, height: FLOOR - TOP, rx: 6, class: 'a plain', style: 'fill:var(--info);fill-opacity:.13' });
  const inside = svg.group();
  svg.add('path', { d: `M${X} 58V${FLOOR - 6}q0 6 6 6h${WIDE - 12}q6 0 6 -6V58`, class: 'f bold' });
  const heat = svg.add('text', { x: X + WIDE / 2, y: 44, class: 'middle strong' });
  svg.add('text', { x: X + WIDE / 2, y: FLOOR + 20, class: 'middle' }, '100 g of water');
  const plot = stage.plot({ svg, x: [0, HOT], y: [0, MOST], box: [160, 14, 350, 262], xStep: 20, yStep: 40, yName: 'grams of salt', xSay: (v) => `${v} °C` });
  const curve = plot.curve(full, 'e bold');
  const under = svg.add('line', { class: 'a heavy' }), over = svg.add('line', { class: 'b heavy' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  stage.drawn(() => {
    curve.redo((t) => full(t));
    const x = plot.X(warm), y = plot.Y(amount), edge = plot.Y(dissolved());
    svg.set(under, { x1: x, x2: x, y1: plot.Y(0), y2: edge });
    svg.set(over, { x1: x, x2: x, y1: edge, y2: y });
    svg.show(over, rest() > 0);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(heat, {}, `${Math.round(warm)} °C`);
    inside.clear();
    const lying = Math.ceil(rest() / EACH - 0.2), swimming = Math.round(dissolved() / EACH), rows = Math.ceil(lying / 9);
    for (let i = 0; i < lying; i++) {
      const row = Math.floor(i / 9), count = Math.min(9, lying - row * 9);
      inside.add('rect', { x: X + WIDE / 2 + (i % 9 - (count - 1) / 2) * 11 - 4.5, y: FLOOR - 12 - row * 10.5, width: 9, height: 9, rx: 1.5, class: 'b solid plain' });
    }
    const low = FLOOR - 8 - rows * 10.5 - 6;
    for (let i = 1; i <= swimming; i++) inside.add('circle', { cx: X + 8 + (i * 0.7549) % 1 * (WIDE - 16), cy: TOP + 9 + (0.16 + i * 0.5698) % 1 * (low - TOP - 9), r: 3, class: 'a solid plain' });
  });
  const setWarm = (t) => { warm = limit(Math.round(t), 0, HOT); }, setAmount = (m) => { amount = limit(Math.round(m), 0, MOST); };
  stage.handle({
    at: () => [plot.X(warm), plot.Y(amount)], to: (x, y) => { setWarm(plot.xAt(x)); setAmount(plot.yAt(y)); },
    axes: [
      { label: 'Temperature', min: 0, max: HOT, step: 1, get: () => warm, set: setWarm, say: (v) => `${v} °C` },
      { label: 'Salt put in', min: 0, max: MOST, step: 1, get: () => amount, set: setAmount, say: (v) => `${v} g` },
    ],
  });
  stage.numbers(() => `[c:put in]: ${amount} g | [a:dissolved]: **${say(dissolved(), 0)} g** | [b:at the bottom]: **${say(amount - Math.round(dissolved()), 0)} g**`);
  stage.choice({ label: 'Which salt', options: SALTS.map((s) => s.name), get: () => salt, set: (v) => { salt = v; } });
  const sixty = () => salt === 0 && Math.abs(amount - 60) <= 3;
  const put = (k, t, m) => () => { [salt, warm, amount] = [k, t, m]; stage.update(); };
  return {
    checks: {
      full: () => salt === 0 && Math.abs(warm - 20) <= 1 && rest() > 0.4 && rest() < 5,
      warm: () => sixty() && rest() === 0,
      cool: () => sixty() && Math.abs(warm - 10) <= 1 && !stage.held,
      table: () => salt === 1 && Math.abs(amount - 50) <= 4 && warm >= 57,
    },
    solve: { full: put(0, 20, 33), warm: put(0, 42, 60), cool: put(0, 10, 60), table: put(1, 60, 50) },
  };
});
