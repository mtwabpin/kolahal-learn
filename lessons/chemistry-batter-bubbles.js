// What makes a cake rise: a tin with batter, a spoon of baking soda and one of lemon juice to drop into it, and a thermometer.
// Where both meet there is gas. Warm gas takes up more room, and above 90 °C the batter gets firm around it.
visual('chemistry-batter-bubbles', (stage) => {
  const LEFT = 36, RIGHT = 224, FLOOR = 280, TUBE = 312, MOST = 5, EACH = 4, FIRM = 90;
  const HOME = { soda: [70, 40], lemon: [180, 40] };
  let has, warm, firm, held = null, at;
  function fresh() { [has, warm, firm, at] = [{ soda: 0, lemon: 0 }, 20, 0, structuredClone(HOME)]; }
  fresh();
  const pairs = () => Math.min(has.soda, has.lemon), bubbles = () => pairs() * EACH, over = (k) => (has[k] - pairs()) * EACH;
  /** How much room the gas takes up, against the same gas at 20 °C. */
  const swells = (t) => 1 + 1.2 * ((t - 20) / 80) ** 1.5;
  const height = (t) => 60 + pairs() * 10 * swells(t);
  const size = () => swells(firm || warm) ** (1 / 3);
  const Y = (t) => 256 - (t - 20) * 1.9;
  const inTin = ([x, y]) => x > LEFT - 24 && x < RIGHT + 24 && y > 84;
  /** What was let go of over the tin falls in, and the spoon is back in its place. */
  function settle() {
    if (stage.held || !held) return;
    if (inTin(at[held]) && !firm) has[held] = Math.min(MOST, has[held] + 1);
    at[held] = [...HOME[held]];
    held = null;
  }
  const heat = (t) => { warm = limit(snap(t, 5), 20, 100); if (warm >= FIRM) firm = Math.max(firm, warm); };

  const svg = stage.svg(360, 300, 'A cake tin with batter, a spoon of baking soda, a spoon of lemon juice, and a thermometer');
  const batter = svg.add('path', { class: 'plain' }), crust = svg.add('path', { class: 'b heavy' }), dots = svg.group();
  svg.add('path', { d: `M${LEFT - 6} 164L${LEFT} ${FLOOR}H${RIGHT}L${RIGHT + 6} 164`, class: 'heavy', style: 'stroke:var(--text)' });
  // The thermometer is in the middle of the cake, and is drawn beside it.
  svg.add('line', { x1: TUBE, x2: TUBE, y1: Y(100), y2: Y(20), style: 'stroke:var(--line);stroke-width:12' });
  const column = svg.add('line', { x1: TUBE, x2: TUBE, y1: Y(20), class: 'c', style: 'stroke-width:12' });
  svg.add('circle', { cx: TUBE, cy: Y(20) + 12, r: 13, class: 'c solid plain' });
  svg.add('text', { x: TUBE, y: 78, class: 'middle' }, 'in the cake');
  const degrees = svg.add('text', { x: TUBE - 18, class: 'end c strong' });
  const knob = svg.add('circle', { cx: TUBE, r: 9, class: 'c grip' }), ring = svg.add('circle', { cx: TUBE, r: 15, class: 'c halo' });
  const spoons = {};
  for (const [k, color, name] of [['soda', 'a', 'baking soda'], ['lemon', 'c', 'lemon juice']]) {
    const label = svg.add('text', { x: HOME[k][0], y: 78, class: `middle ${color}` }, name), g = svg.group();
    g.add('path', { d: 'M18 -3L52 -22', class: 'heavy', style: 'stroke:var(--muted)' });
    g.add('path', { d: k === 'soda' ? 'M-16 -2Q-8 -15 0 -15T16 -2Z' : 'M-18 -6Q0 -10 18 -6V0H-18Z', class: `${color} solid plain` });
    g.add('path', { d: 'M-20 -3H20Q16 12 0 12T-20 -3Z', style: 'fill:var(--card);stroke:var(--muted);stroke-width:2.5' });
    g.add('circle', { r: 23, class: `${color} halo` });
    spoons[k] = { g, label };
  }
  function draw() {
    settle();
    const h = height(firm || warm), top = FLOOR - h, bulge = firm ? 14 : 4;
    const edge = `M${LEFT} ${top + bulge}Q${(LEFT + RIGHT) / 2} ${top - bulge} ${RIGHT} ${top + bulge}`;
    svg.set(batter, { d: `${edge}V${FLOOR - 2}H${LEFT}Z`, style: `fill:var(--warn);fill-opacity:${firm ? 0.34 : 0.18}` });
    svg.set(crust, { d: edge, style: firm ? '' : 'stroke-width:1.5' });
    dots.clear();
    // Places spread over the batter, the same each time.
    const place = (i, a, b) => [LEFT + 14 + (0.5 + i * a) % 1 * (RIGHT - LEFT - 28), top + 20 + (0.5 + i * b) % 1 * (h - 34)];
    for (let i = 0; i < bubbles(); i++) { const [x, y] = place(i, 0.755, 0.57); dots.add('circle', { cx: x, cy: y, r: 5.5 * size(), class: 'd area' }); }
    for (let i = 0; i < over('soda'); i++) { const [x, y] = place(i + 0.4, 0.618, 0.414); dots.add('rect', { x: x - 3.5, y: y - 3.5, width: 7, height: 7, class: 'a solid plain' }); }
    for (let i = 0; i < over('lemon'); i++) { const [x, y] = place(i + 0.4, 0.618, 0.414); dots.add('path', { d: `M${x} ${y - 5}L${x + 5} ${y}L${x} ${y + 5}L${x - 5} ${y}Z`, class: 'c solid plain' }); }
    for (const [k, { g, label }] of Object.entries(spoons)) {
      svg.set(g.root, { transform: `translate(${at[k].map((v) => round(v, 1)).join(' ')})` });
      svg.show(g, !firm);
      svg.show(label, !firm);
    }
    svg.set(column, { y2: Y(warm) });
    svg.set(knob, { cy: Y(warm) });
    svg.set(ring, { cy: Y(warm) });
    svg.set(degrees, { y: Y(warm) + 5 }, `${warm} °C`);
  }
  stage.drawn(draw);
  for (const [k, label] of [['soda', 'Baking soda'], ['lemon', 'Lemon juice']]) {
    const handle = stage.handle({
      at: () => at[k], to: (x, y) => { if (!firm) { held = k; at[k] = [limit(x, 24, 336), limit(y, 24, 270)]; } },
      axes: [{ label: `${label}: portions in the batter`, min: 0, max: MOST, step: 1, get: () => has[k], set: (v) => { if (!firm) has[k] = Math.round(v); } }],
    });
    stage.again.push(() => handle.show(!firm));
  }
  stage.handle({ at: () => [TUBE, Y(warm)], way: 'upright', to: (x, y) => heat(20 + (256 - y) / 1.9), axes: [{ label: 'Temperature in the cake', min: 20, max: 100, step: 5, get: () => warm, set: heat, say: (v) => `${v} degrees Celsius` }] });
  stage.numbers(() => {
    const left = over('soda') ? '[a:baking soda]' : over('lemon') ? '[c:lemon juice]' : 'nothing';
    return `[d:Gas]: **${bubbles()}** bubbles | left over: ${left} | ${firm ? '**firm**' : 'still liquid'}`;
  });
  stage.buttons([['New batter', fresh]]);
  const fill = (n) => { if (firm || has.soda > n || has.lemon > n) fresh(); has = { soda: n, lemon: n }; };
  const drop = (film, k) => film.move(HOME[k], [HOME[k][0] + 20, 170], 0.7);
  return {
    checks: { gas: () => bubbles() > 0, twelve: () => !firm && bubbles() === 12 && !over('soda') && !over('lemon'), stays: () => firm > 0 && warm === 20 && bubbles() >= 12 },
    solve: {
      gas: () => { fill(1); stage.update(); },
      twelve: () => { fill(3); stage.update(); },
      stays: () => { fill(3); heat(95); stage.update(); heat(20); stage.update(); },
    },
    film: {
      gas: async (film) => { await drop(film, 'soda'); await drop(film, 'lemon'); await film.wait(0.5); },
      twelve: async (film) => { for (const k of ['soda', 'lemon', 'soda', 'lemon', 'soda', 'lemon']) if (has[k] < 3) await drop(film, k); },
      stays: async (film) => { if (bubbles() < 12) { fill(3); stage.update(); } await film.set(2, 95); await film.wait(0.5); await film.set(2, 20); },
    },
  };
});
