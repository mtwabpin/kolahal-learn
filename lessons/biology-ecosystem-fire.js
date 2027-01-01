// How deep a fire reaches: a finger pulls how long it burns in one place, and the heat is calculated through the soil. A year later
// whatever stayed below 60 °C comes up again. One surface temperature and one kind of dry soil, chosen; the way the heat goes is the real equation.
visual('biology-ecosystem-fire', (stage) => {
  const SOIL = 0.25e-6, AIR = 15, FIRE = 400, DEAD = 60, MIN = 0.5, MAX = 480; // m²/s, °C, minutes
  /** The complementary error function (Abramowitz and Stegun 7.1.26). */
  const erfc = (x) => { const t = 1 / (1 + 0.3275911 * x); return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x); };
  /** The warmest it gets at depth z (m), when the surface is at FIRE for `minutes` and then cool again. */
  function warmest(z, minutes) {
    const burn = minutes * 60, rise = (t) => (t > 0 ? (FIRE - AIR) * erfc(z / Math.sqrt(4 * SOIL * t)) : 0);
    let best = 0;
    for (let t = burn; t < burn * 4 + 4e5; t *= 1.06) best = Math.max(best, rise(t) - rise(t - burn));
    return AIR + best;
  }
  const PLANTS = [
    { name: 'seeds', deep: 1, x: 30 }, { name: 'grass', deep: 3, x: 92 }, { name: 'bulb', deep: 8, x: 200 }, { name: 'aspen root', deep: 15, x: 276 },
  ];
  let minutes = 20, later = false;
  const lives = (p) => warmest(p.deep / 100, minutes) < DEAD;

  const svg = stage.svg(360, 314, 'A meadow cut open: a fire above, and below seeds, the buds of grass, a bulb and a root at different depths');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const GROUND = 116, CM = 9.6, DEEP = 20, Y = (cm) => GROUND + cm * CM;
  svg.add('rect', { x: 0, y: GROUND, width: 360, height: DEEP * CM, class: 'f', style: `${mix(22)};stroke:none` });
  const layers = [[300, 64], [150, 46], [DEAD, 28]].map(([t, part]) => ({ t, shape: svg.add('rect', { x: 0, y: GROUND, width: 360, class: 'c', style: `${mix(part)};stroke:none` }) }));
  const line = svg.add('path', { class: 'c bold dashed' }), lineText = svg.add('text', { x: 354, class: 'c end', style: 'font-weight:600' });
  for (const cm of [5, 10, 15]) { svg.add('path', { d: `M146 ${Y(cm)}H153`, class: 'f bold' }); svg.add('text', { x: 142, y: Y(cm) + 4.5, class: 'end', style: 'fill:var(--text)' }, `${cm} cm`); }
  const above = svg.group(), below = svg.group(), fire = svg.group(), title = svg.add('text', { x: 4, y: 14, class: 'strong' });
  const GX = (m) => 24 + Math.log(m / MIN) / Math.log(MAX / MIN) * 312, mAt = (x) => MIN * (MAX / MIN) ** ((x - 24) / 312), GY = 92;
  const words = (m) => (m < 1 ? `${Math.round(m * 60)} seconds` : m < 90 ? `${Math.round(m)} ${Math.round(m) === 1 ? 'minute' : 'minutes'}` : `${say(Math.round(m / 30) / 2, 1)} hours`);
  /** Where the name of a plant stands, below it. */
  const nameAt = (i, deep) => (i === 0 ? GROUND + 32 : Y(deep) + [0, 46, 36, 29][i]);
  function leaf(g, x, y, h, bend, c = 'd') { g.add('path', { d: `M${x} ${y}Q${x} ${y - h * 0.6} ${x + bend} ${y - h}`, class: `${c} bold` }); }
  function draw() {
    for (const { t, shape } of layers) { let a = 0, b = 0.4; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (warmest(m, minutes) > t) a = m; else b = m; } shape.reach = a * 100; svg.set(shape, { height: Math.min(a * 100, DEEP) * CM }); }
    const reach = layers[2].shape.reach, ly = Y(Math.min(reach, DEEP));
    // The line stops before a word or a number that lies at its height.
    const labels = [[5, 126, 22], [10, 126, 22], [15, 126, 22]].map(([cm, x, w]) => [x, w, Y(cm) - 8, Y(cm) + 8]);
    PLANTS.forEach(({ deep, x }, i) => { const ty = nameAt(i, deep); labels.push([x, i === 3 ? 36 : 22, ty - 13, ty + 20]); });
    let from = 0;
    const cuts = labels.filter(([, , a, b]) => ly > a && ly < b).sort((a, b) => a[0] - b[0]);
    svg.set(line, { d: `M0 ${ly}${cuts.map(([x, w]) => { const to = `H${Math.max(from, x - w)}M${x + w} ${ly}`; from = x + w; return to; }).join('')}H360` });
    svg.show(line, reach < DEEP);
    above.clear();
    below.clear();
    fire.clear();
    const alive = PLANTS.map(lives);
    PLANTS.forEach(({ name, deep, x }, i) => {
      const y = Y(deep), ok = alive[i], c = ok ? 'd' : 'f';
      if (i === 0) for (const d of [-12, 0, 12]) below.add('ellipse', { cx: x + d, cy: y, rx: 4, ry: 2.8, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1' });
      if (i === 1) { for (const d of [-9, 0, 9]) { below.add('path', { d: `M${x + d} ${y - 2}q-3 14 -1 30M${x + d} ${y}q4 12 5 24`, class: c }); below.add('circle', { cx: x + d, cy: y, r: 4, class: `${c} solid` }); } }
      if (i === 2) { below.add('path', { d: `M${x} ${y - 15}Q${x + 15} ${y} ${x} ${y + 10}Q${x - 15} ${y} ${x} ${y - 15}Z`, class: `${c} area bold` }); below.add('path', { d: `M${x - 4} ${y + 10}l-3 10M${x} ${y + 10}v11M${x + 4} ${y + 10}l3 10`, class: c }); }
      if (i === 3) { below.add('path', { d: `M${x - 52} ${y + 7}Q${x - 20} ${y - 5} ${x} ${y}T${x + 54} ${y - 4}`, class: `${c} heavy` }); below.add('path', { d: `M${x - 26} ${y + 1}l-7 14M${x + 24} ${y}l8 14`, class: c }); }
      const ty = nameAt(i, deep);
      below.add('text', { x, y: ty, class: 'middle', style: 'fill:var(--text)' }, name);
      below.add('text', { x, y: ty + 15, class: `${ok ? 'd' : 'c'} middle`, style: 'font-weight:600' }, ok ? 'alive' : 'dead');
      // A year later: up from what stayed alive.
      if (later && ok) {
        if (i === 0) for (const d of [-12, 0, 12]) { leaf(above, x + d, GROUND, 22, 0); above.add('circle', { cx: x + d, cy: GROUND - 25, r: 4.5, class: 'b solid' }); below.add('path', { d: `M${x + d} ${y}V${GROUND}`, class: 'd' }); }
        if (i === 1) for (const d of [-14, -7, 0, 7, 14]) leaf(above, x + d * 0.8, GROUND, 34 + d % 4, d * 0.7);
        if (i === 2) { below.add('path', { d: `M${x} ${y - 15}V${GROUND}`, class: 'd bold' }); leaf(above, x - 3, GROUND, 26, -12); leaf(above, x + 3, GROUND, 26, 12); leaf(above, x, GROUND, 40, 0); above.add('path', { d: `M${x} ${GROUND - 52}l8 6l-3 9h-10l-3 -9Z`, class: 'e solid' }); }
        if (i === 3) for (const [d, h] of [[-22, 44], [4, 58], [26, 48]]) { below.add('path', { d: `M${x + d} ${y}V${GROUND}`, class: 'd bold' }); above.add('path', { d: `M${x + d} ${GROUND}v${-h}`, class: 'f bold' }); for (const [a, b] of [[-6, 0.55], [6, 0.7], [-5, 0.85], [0, 1]]) above.add('circle', { cx: x + d + a, cy: GROUND - h * b, r: 5, class: 'd area' }); }
      }
    });
    if (later && !alive.includes(true)) { leaf(above, 164, GROUND, 18, 0); leaf(above, 164, GROUND - 6, 8, 8); above.add('text', { x: 164, y: GROUND - 28, class: 'middle', style: 'fill:var(--text)' }, 'a seed the wind brought'); }
    svg.set(title, {}, later ? 'One year later' : `It burns for ${words(minutes)}`);
    svg.set(lineText, { y: reach < 2.2 ? ly + 15 : ly - 6 }, '60 °C');
    svg.show(lineText, reach < DEEP);
    if (!later) {
      // The fuel for it: grass, branches, a log.
      const x = GX(minutes), big = Math.log(minutes / MIN) / Math.log(MAX / MIN);
      if (minutes < 5) for (let i = -4; i <= 4; i++) leaf(fire, x + i * 6, GROUND, 20, i % 2 * 5, 'b');
      else if (minutes < 60) for (const [a, b] of [[-26, 3], [-20, 9], [-24, 14]]) fire.add('path', { d: `M${x + a} ${GROUND - b}L${x - a} ${GROUND - 17 + b}`, class: 'f heavy' });
      else { fire.add('rect', { x: limit(x - 46, 2, 266), y: GROUND - 22, width: 92, height: 22, rx: 11, class: 'f', style: mix(60) }); fire.add('circle', { cx: limit(x - 46, 2, 266) + 81, cy: GROUND - 11, r: 6, class: 'f' }); }
      const h = 42 + 16 * big;
      for (const [d, k] of [[-15, 0.7], [13, 0.78], [0, 1]]) fire.add('path', { d: `M${x + d - 11} ${GROUND - 8}Q${x + d - 13} ${GROUND - 8 - h * k * 0.5} ${x + d} ${GROUND - 8 - h * k}Q${x + d + 3} ${GROUND - 8 - h * k * 0.6} ${x + d + 11} ${GROUND - 8 - h * k * 0.4}Q${x + d + 14} ${GROUND - 8} ${x + d - 11} ${GROUND - 8}Z`, class: 'b area', style: 'fill-opacity:.55' });
      fire.add('circle', { cx: x, cy: GY, r: 14, class: 'e halo' });
      fire.add('circle', { cx: x, cy: GY, r: 8, class: 'e grip' });
    }
  }
  svg.add('path', { d: `M0 ${GROUND}H360`, class: 'f heavy' });
  stage.drawn(draw);
  stage.numbers(() => `Burning for **${words(minutes)}** | [c:over 60 °C] down to ${layers[2].shape.reach > DEEP ? 'more than 20' : say(layers[2].shape.reach, 1)} cm`);
  const grip = stage.handle({
    at: () => [GX(minutes), GY], way: 'sideways', to: (x) => { if (!later) minutes = limit(mAt(limit(x, 24, 336)), MIN, MAX); },
    axes: [{ label: 'How long it burns in one place', min: 0, max: 100, step: 1, get: () => Math.log(minutes / MIN) / Math.log(MAX / MIN) * 100, set: (v) => { if (!later) minutes = MIN * (MAX / MIN) ** (v / 100); }, say: () => words(minutes) }],
  });
  stage.buttons([[() => (later ? 'Back to the fire' : 'One year later'), () => { later = !later; grip.show(!later); }]]);
  const n = () => PLANTS.filter(lives).length, sees = (k) => () => !stage.held && later && n() === k;
  const put = (m) => () => { minutes = m; later = true; grip.show(false); stage.update(); };
  const at = (m) => Math.log(m / MIN) / Math.log(MAX / MIN) * 100;
  const film = (m, back) => async (f) => { if (back) await f.press('Back to the fire', 0.3); await f.set(0, at(m)); await f.press('One year later', 0.6); };
  return {
    checks: { quick: () => !stage.held && later && n() >= 3, log: sees(1), all: sees(0) },
    solve: { quick: put(2), log: put(110), all: put(400) },
    film: { quick: film(2), log: film(110, true), all: film(400, true) },
  };
});
