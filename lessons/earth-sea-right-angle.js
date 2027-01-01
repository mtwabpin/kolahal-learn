// Wind over the sea by a coast. Above, from high up: the wind, the water at the surface and the water of the whole stirred layer, at a right angle to the wind. Below, a cut from west to east.
// The water moved for each meter is the wind's drag divided by density and the turning of the Earth, at 45°. The layers above each other are Ekman's spiral.
visual('earth-sea-right-angle', (stage) => {
  const W = 360, H = 318, C = [138, 88], R = 60, MOST = 15, COAST = 262, FULL = 176; // the wind's arrow is 60 long at 15 m/s
  const AIR = 1.22, DRAG = 0.0013, WATER = 1025, TURN = 1.031e-4, SHELF = 20000; // kg/m³, no unit, kg/m³, 1/s, and the strip of sea in which the water comes up, in m
  let wind = [11, 0], south = false; // where the wind blows to: east and north, in m/s

  // ---- The numbers ----
  const speed = () => Math.hypot(...wind), moved = () => AIR * DRAG * speed() ** 2 / WATER / TURN; // m² a second for each meter
  /** Where the water of the whole layer goes: at a right angle to the wind, to the right of it in the north. */
  const way = () => { const s = speed() || 1, k = south ? -1 : 1; return [wind[1] / s * k, -wind[0] / s * k]; };
  const rise = () => -way()[0] * moved() / SHELF * 86400; // m a day, where the coast is in the east

  const svg = stage.svg(W, H, 'The sea with a coast on the right, arrows for the wind and for the water, and a cut through the sea below');
  const clip = svg.add('clipPath', { id: 'sea-angle' });
  clip.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: FULL, rx: 12 }));
  const map = svg.group({ 'clip-path': 'url(#sea-angle)' });
  map.add('rect', { x: 0, y: 0, width: W, height: FULL + 4, class: 'a area plain', style: 'fill-opacity:.2' });
  const cold = map.add('path', { d: `M${COAST - 34} 0Q${COAST - 46} 60 ${COAST - 30} 100T${COAST - 36} ${FULL + 4}H${COAST}V0Z`, class: 'a solid plain' });
  map.add('path', { d: `M${COAST} 0q-7 22 0 44t2 46t-5 44t3 46H${W}V0Z`, class: 'd area', style: 'fill-opacity:.5;stroke-width:2' });
  map.add('text', { x: 312, y: 150, class: 'middle', style: 'fill:var(--text)' }, 'land');
  map.add('path', { d: 'M338 52v-28m-6 9l6 -11l6 11', style: 'stroke:var(--text);stroke-width:2' });
  map.add('text', { x: 322, y: 42, class: 'middle', style: 'fill:var(--text)' }, 'N');
  const layers = Array.from({ length: 7 }, () => svg.arrow('a')), total = svg.arrow('c heavy'), gust = svg.arrow('e heavy');
  svg.add('circle', { cx: C[0], cy: C[1], r: 4, class: 'dot' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const tip = () => [C[0] + wind[0] * R / MOST, C[1] - wind[1] * R / MOST];
  // The cut.
  const SEA = 204, DEEP = 306, cut = svg.add('clipPath', { id: 'sea-cut' });
  cut.append(svg.add('rect', { x: 2, y: 190, width: W - 4, height: DEEP - 190, rx: 12 }));
  const under = svg.group({ 'clip-path': 'url(#sea-cut)' });
  under.add('rect', { x: 0, y: SEA, width: W, height: 120, class: 'a area plain', style: 'fill-opacity:.62' });
  const warm = under.add('path', { style: 'fill:var(--card);stroke:none' }), warm2 = under.add('path', { class: 'b area', style: 'fill-opacity:.4;stroke-width:2' });
  under.add('path', { d: `M${COAST - 2} 196L${COAST - 14} 246Q${COAST - 40} 292 ${COAST - 110} 320H${W}V190Z`, style: 'fill:var(--card);stroke:none' });
  under.add('path', { d: `M${COAST - 2} 196L${COAST - 14} 246Q${COAST - 40} 292 ${COAST - 110} 320H${W}V190Z`, class: 'd area', style: 'fill-opacity:.5;stroke-width:2' });
  const top = svg.arrow('c heavy'), lift = svg.arrow('a heavy'), deep = svg.arrow('a heavy');
  const names = [svg.add('text', { x: 14, y: 226, style: 'fill:var(--text)' }, 'warm'), svg.add('text', { x: 14, y: 296, style: 'fill:var(--text)' }, 'cold')];
  function draw() {
    const s = speed(), [tx, ty] = tip(), w = way(), m = moved(), a0 = Math.atan2(wind[1], wind[0]), side = south ? 1 : -1;
    gust.show(false);
    if (s > 0.5) gust.to(C[0], C[1], tx, ty, 14);
    layers.forEach((l, i) => {
      const z = i * 0.42, long = s * 3.4 * Math.exp(-z), a = a0 + side * (TAU / 8 + z);
      l.show(false);
      if (long > 2) l.to(C[0], C[1], C[0] + Math.cos(a) * long, C[1] - Math.sin(a) * long, 7);
      for (const e of [l.line, l.head]) e.style.strokeOpacity = e.style.fillOpacity = 1 - i * 0.1;
    });
    const long = Math.min(62, Math.sqrt(m) * 34);
    total.show(false);
    if (s > 0.5) total.to(C[0], C[1], C[0] + w[0] * long, C[1] - w[1] * long, 15);
    for (const e of [halo, grip]) svg.set(e, { cx: tx, cy: ty });
    const r = rise(), up = limit(r / 8, -1, 1);
    svg.set(cold, { style: `fill-opacity:${round(limit(up, 0, 1) * 0.75)}` });
    // The border of the warm water: it comes up at the coast, or is pressed down there.
    const e = 250 - up * (up > 0 ? 50 : 30), d = `M0 ${SEA}H${COAST}V${e}C${COAST - 50} ${e} ${COAST - 70} ${254 + up * 4} 0 ${254 + up * 4}Z`;
    for (const q of [warm, warm2]) svg.set(q, { d });
    const h = Math.abs(up) * 62;
    for (const q of [top, lift, deep]) q.show(false);
    if (h > 5) {
      const k = Math.sign(up);
      top.to(150 + k * h / 2, 217, 150 - k * h / 2, 217, 13);
      lift.to(212, 255 + k * h * 0.28, 212, 255 - k * h * 0.28, 12);
      deep.to(120 - k * h / 2, 280, 120 + k * h / 2, 280, 13);
    }
    for (const n of names) svg.set(n, {});
  }
  stage.drawn(draw);
  const happens = () => { const r = rise(); return Math.abs(r) < 0.5 ? 'nothing comes up at the coast' : r > 0 ? `cold water comes up: **${say(r, 0)} m** a day` : `warm water is pressed down: **${say(-r, 0)} m** a day`; };
  stage.numbers(() => `[e:Wind] **${say(speed(), 0)} m/s** | ${happens()}`);
  const set = (x, y) => { const s = Math.hypot(x, y), k = s > MOST ? MOST / s : 1; wind = [snap(x * k, 0.5), snap(y * k, 0.5)]; };
  stage.handle({
    at: tip, to: (x, y) => set((x - C[0]) * MOST / R, (C[1] - y) * MOST / R),
    axes: [
      { label: 'Wind toward the east', min: -MOST, max: MOST, step: 0.5, get: () => wind[0], set: (v) => set(v, wind[1]), say: (v) => `${v} meters per second` },
      { label: 'Wind toward the north', min: -MOST, max: MOST, step: 0.5, get: () => wind[1], set: (v) => set(wind[0], v), say: (v) => `${v} meters per second, ${happens().replace(/\*/g, '')}` },
    ],
  });
  stage.choice({ label: 'Which half of the Earth', options: ['North half', 'South half'], get: () => (south ? 1 : 0), set: (i) => { south = !!i; } });
  const solve = (x, y, s) => () => { wind = [x, y]; south = s; stage.update(); };
  return {
    checks: { up: () => !stage.held && !south && rise() >= 5, down: () => !stage.held && !south && rise() <= -5, other: () => !stage.held && south && rise() >= 5 },
    solve: { up: solve(0, -12, false), down: solve(0, 12, false), other: solve(0, 12, true) },
  };
});
