// Light knocks electrons out of a metal: a finger picks the color on a band that is also the scale of the energy of one portion.
// The cost to get out lies on the same scale under it, so what is left over for the electron can be seen.
visual('physics-light-portions', (stage) => {
  // What it takes to get out of the metal, in eV, and how much a portion of light has.
  const METALS = [['Sodium', 2.46], ['Zinc', 4.31]], MOST = 6, LAMP = 6;
  let metal = 0, energy = 1.8, rate = 2;
  const cost = () => METALS[metal][1], left = () => energy - cost(), out = () => left() >= 0;
  const nm = (eV) => 1240 / eV;
  const name = (eV) => { const l = nm(eV); return l > 750 ? 'infrared' : l > 620 ? 'red' : l > 590 ? 'orange' : l > 565 ? 'yellow' : l > 510 ? 'green' : l > 480 ? 'blue-green' : l > 435 ? 'blue' : l > 380 ? 'violet' : 'ultraviolet'; };
  /** About the color of a wavelength on a screen. What can't be seen is gray. */
  function color(l) {
    const PLACES = [[380, 110, 40, 170], [430, 90, 60, 255], [470, 0, 110, 255], [495, 0, 200, 220], [530, 0, 200, 60], [575, 235, 215, 0], [600, 255, 140, 0], [640, 240, 30, 20], [750, 130, 0, 0]];
    const i = PLACES.findIndex(([at]) => at >= l);
    if (i < 1) return '#8f8ba6';
    const [p, q] = [PLACES[i - 1], PLACES[i]], k = (l - p[0]) / (q[0] - p[0]);
    return `rgb(${[1, 2, 3].map((c) => Math.round(p[c] + (q[c] - p[c]) * k))})`;
  }

  const W = 360, H = 288, PLATE = 148, X0 = 14, EACH = 55, X = (eV) => X0 + eV * EACH, BAND = 208, PAY = 260;
  const svg = stage.svg(W, H, 'Light falls on a metal plate. Below it a band of colors, and bars for the energy of one portion of light and for what it takes to get out');
  const air = svg.group();
  svg.add('rect', { x: 8, y: PLATE, width: 344, height: 28, rx: 5, class: 'f area bold' });
  const inside = svg.group(), title = svg.add('text', { x: 180, y: 167, class: 'strong middle' });
  for (let i = 0; i < 15; i++) if (i < 5 || i > 9) inside.add('circle', { cx: 23 + i * 22.4, cy: PLATE + 9 + (i * 7) % 11, r: 5, class: 'a dot', style: 'stroke-width:1' });

  // The band: a small piece for each color, and gray where the eye sees nothing.
  const PIECE = 0.05;
  for (let v = 0; v < MOST - 1e-6; v += PIECE) svg.add('rect', { x: X(v), y: BAND, width: PIECE * EACH + 0.6, height: 16, style: `stroke:none;fill:${color(nm(v + PIECE / 2))}` });
  svg.add('text', { x: X(0), y: BAND - 6 }, 'infrared');
  svg.add('text', { x: X(MOST), y: BAND - 6, class: 'end' }, 'ultraviolet');
  const portion = svg.add('rect', { x: X(0), y: 234, height: 20, class: 'b area bold' });
  const pay = svg.add('rect', { x: X(0), y: PAY, height: 20, class: 'c area bold' }), rest = svg.add('rect', { y: PAY, height: 20, class: 'a area bold' });
  const edge = svg.add('line', { y1: BAND, y2: PAY + 20, class: 'c bold dashed' });
  const portionName = svg.add('text', { y: 249 }), payName = svg.add('text', { x: X(0) + 7, y: PAY + 15, class: 'c', style: 'stroke:none' }), restName = svg.add('text', { y: PAY + 15, class: 'a' });
  const grip = [svg.add('circle', { cy: BAND + 8, r: 9, class: 'b grip' }), svg.add('circle', { cy: BAND + 8, r: 14, class: 'b halo' })];

  // The portions on their way, and the electrons that got out. count makes the places differ, the same way each time.
  const FROM = [-60, -100], WAY = 0.9;
  let flying = [], free = [], due = 0, count = 0;
  function step(s) {
    due += s * rate;
    while (due >= 1) { due--; count++; flying.push({ x: 120 + (count * 97) % 200, t: 0, energy }); }
    for (const p of flying) {
      p.t += s;
      if (p.t < WAY) continue;
      const more = p.energy - cost();
      // The more is left, the faster: the speed goes with the root of the energy.
      if (more >= 0) { const a = -0.35 + (count * 0.37 + p.x * 0.13) % 0.9, v = 26 + 90 * Math.sqrt(more); free.push({ x: p.x, y: PLATE - 4, vx: v * Math.sin(a), vy: -v * Math.cos(a) }); }
    }
    flying = flying.filter((p) => p.t < WAY);
    for (const e of free) { e.x += e.vx * s; e.y += e.vy * s; }
    free = free.filter((e) => e.y > 8 && e.x < 352 && e.x > 8);
  }
  const start = () => { [flying, free, due, count] = [[], [], 0.7, 0]; for (let i = 0; i < 100; i++) step(1 / 50); };
  let shown = '';
  function draw() {
    // Without motion the picture is one moment of the light that is set now.
    if (stage.calm && shown !== `${metal} ${energy} ${rate}`) { shown = `${metal} ${energy} ${rate}`; start(); }
    air.clear();
    for (const p of flying) {
      const k = p.t / WAY, x = p.x + FROM[0] * (1 - k) * 1.5, y = PLATE + FROM[1] * (1 - k) * 1.5, l = limit(nm(p.energy) / 45, 4, 15);
      if (y < 36) continue;
      // A short wave, along the way of the light.
      const a = Math.atan2(FROM[1], FROM[0]), long = 34;
      let d = '';
      for (let q = 0; q <= long; q += 1.5) { const h = 6 * Math.sin(q / l * TAU) * Math.sin(q / long * Math.PI); d += `${d ? 'L' : 'M'}${(x + q * Math.cos(a) - h * Math.sin(a)).toFixed(1)} ${Math.max(2, y + q * Math.sin(a) + h * Math.cos(a)).toFixed(1)}`; }
      air.add('path', { d, style: `stroke:${color(nm(p.energy))};stroke-width:3` });
    }
    for (const e of free) {
      air.add('line', { x1: e.x, y1: e.y, x2: e.x - e.vx * 0.16, y2: Math.min(PLATE - 2, e.y - e.vy * 0.16), class: 'a', style: 'stroke-opacity:.5' });
      air.add('circle', { cx: e.x, cy: e.y, r: 5, class: 'a dot', style: 'stroke-width:1' });
    }
    svg.set(title, {}, METALS[metal][0]);
    svg.set(portion, { width: energy * EACH });
    svg.set(pay, { width: cost() * EACH });
    svg.set(edge, { x1: X(cost()), x2: X(cost()) });
    svg.set(rest, { x: X(cost()), width: Math.max(0, left()) * EACH });
    svg.show(rest, left() > 0.01);
    // The name goes where the bar leaves room.
    const inBar = energy > 2.5, most = cost() + Math.max(0, left());
    svg.set(portionName, { x: inBar ? X(0) + 7 : X(cost()) + 8, class: 'b', style: inBar ? 'stroke:none' : null }, 'one portion of light');
    svg.set(payName, {}, `to get out: ${say(cost())} eV`);
    const inRest = left() * EACH > 90, before = !inRest && X(most) > 270;
    svg.set(restName, { x: inRest ? X(cost()) + 7 : before ? X(cost()) - 8 : X(most) + 8, class: before ? 'a end' : 'a', style: inRest ? 'stroke:none' : null }, `left: ${say(left())} eV`);
    svg.show(restName, left() > 0.01);
    for (const e of grip) svg.set(e, { cx: X(energy) });
  }
  if (!stage.calm) start();
  stage.motion((s) => { step(s); draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `One portion: [b:${say(energy)} eV], ${name(energy)} | ${out() ? `[a:${rate}] ${rate === 1 ? 'electron' : 'electrons'} each second` : '[a:no electron] gets out'}`);
  const set = (v) => { energy = limit(snap(v, 0.05), 1.3, MOST); };
  stage.handle({
    at: () => [X(energy), BAND + 8], way: 'sideways', to: (x) => set((x - X0) / EACH),
    axes: [{ label: 'The color of the light', min: 1.3, max: MOST, step: 0.05, get: () => energy, set, say: (v) => `${say(v)} eV, ${name(v)}` }],
  });
  stage.stepper({ label: 'Portions each second', color: 'b', min: 1, max: LAMP, get: () => rate, set: (n) => { rate = n; } });
  stage.choice({ label: 'The metal', options: METALS.map(([n]) => n), get: () => metal, set: (i) => { metal = i; } });
  const go = (m, e, r) => () => { [metal, energy, rate] = [m, e, r]; stage.update(); };
  return {
    checks: {
      bright: () => metal === 0 && name(energy) === 'red' && rate === LAMP,
      edge: () => metal === 0 && out() && left() <= 0.2,
      fast: () => metal === 0 && left() >= 1 && rate === 1,
      zinc: () => metal === 1 && out(),
    },
    solve: { bright: go(0, 1.8, LAMP), edge: go(0, 2.5, LAMP), fast: go(0, 3.6, 1), zinc: go(1, 4.7, 1) },
  };
});
