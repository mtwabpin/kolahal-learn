// A round loaf in the oven, cut in half. Heat creeps from shell to shell (the heat equation for a ball), water boils off at 100 °C, and a shell gets hotter
// only when it is dry. How fast heat spreads in the dough was chosen so that a roll and a loaf take about as long as they do in a kitchen.
visual('things-bread-oven', (stage) => {
  const SHELLS = 36, OVEN = 220, SPREAD = 3.4e-7, HOLDS = 1.1e6, PASS = 20, WATER = 260 * 2.26e6, LAST = 80; // m²/s, J/(m³ K), W/(m² K), J/m³ to dry it, minutes
  const made = new Map();
  /** The temperature and the water of each shell for every minute, for a loaf with the radius [cm]. */
  function bake(cm) {
    if (made.has(cm)) return made.get(cm);
    const R = cm / 100, d = R / SHELLS, k = SPREAD * HOLDS, dt = Math.min(2, 0.3 * d * d / SPREAD), T = new Array(SHELLS).fill(25), wet = new Array(SHELLS).fill(1), out = [];
    const face = (i) => 3 * (i * d) ** 2, room = (i) => ((i + 1) * d) ** 3 - (i * d) ** 3;
    for (let t = 0, next = 0; next <= LAST; t += dt) {
      if (t >= next * 60) { out.push({ T: [...T], wet: [...wet] }); next++; }
      const flow = new Array(SHELLS + 1).fill(0);
      for (let i = 1; i < SHELLS; i++) flow[i] = k * (T[i] - T[i - 1]) / d * face(i) * (wet[i] < 0.3 ? 0.5 : 1);
      flow[SHELLS] = PASS * (OVEN - T[SHELLS - 1]) * face(SHELLS);
      for (let i = 0; i < SHELLS; i++) {
        let to = T[i] + (flow[i + 1] - flow[i]) * dt / room(i) / HOLDS;
        if (to > 100 && wet[i] > 0) { const over = (to - 100) * HOLDS; wet[i] = Math.max(0, wet[i] - over / WATER); to = 100; }
        T[i] = to;
      }
    }
    made.set(cm, out);
    return out;
  }
  let size = 5, time = 0;
  const now = () => bake(size)[time], middle = () => now().T[0], skin = () => now().T[SHELLS - 1];
  const crust = () => now().wet.filter((w) => w < 0.3).length / SHELLS * size * 10; // mm
  const firm = () => now().T.filter((t) => t >= 70).length / SHELLS; // how far in the crumb is set, as a part of the radius
  const ready = () => middle() >= 93;

  const W = 360, H = 322, CX = 150, CY = 144, CM = 15.5, svg = stage.svg(W, H, 'A round loaf in the oven, cut in half: dough in the middle, firm crumb around it, crust outside');
  svg.add('rect', { x: 10, y: 10, width: 340, height: 266, rx: 16, class: 'c area plain', style: 'fill-opacity:.1' });
  svg.add('text', { x: 338, y: 32, class: 'c end' }, 'oven 220 °C');
  const back = svg.add('circle', { cx: CX, cy: CY, style: 'fill:var(--card);stroke:none' }), crumb = svg.add('circle', { cx: CX, cy: CY, class: 'e area plain' }), dough = svg.add('circle', { cx: CX, cy: CY, class: 'b solid plain', style: 'fill-opacity:.5' });
  const holes = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 90); return { r, x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.6 + Math.abs(Math.sin(i * 7.7)) * 0.9, e: svg.add('circle', { style: 'fill:var(--card);stroke:none' }) }; });
  const rim = svg.add('circle', { cx: CX, cy: CY, class: 'c', style: 'stroke-linecap:butt' }), skinLine = svg.add('circle', { cx: CX, cy: CY, class: 'c bold' });
  const heat = Array.from({ length: 8 }, () => svg.arrow('c bold'));
  const plate = svg.add('rect', { x: CX - 34, y: CY - 14, width: 68, height: 28, rx: 14, style: 'fill:var(--card);stroke:none' }), deg = svg.add('text', { x: CX, y: CY + 5, class: 'middle strong' });
  const halo = svg.add('circle', { cy: CY, r: 15, class: 'a halo' }), grip = svg.add('circle', { cy: CY, r: 9, class: 'a grip' });
  // What is what.
  const key = [['b', 'dough'], ['e', 'firm crumb'], ['c', 'dry crust']].map(([c, t], i) => { svg.add('circle', { cx: [34, 112, 222][i], cy: 263, r: 6, class: `${c} solid plain`, style: c === 'e' ? 'fill-opacity:.4' : c === 'b' ? 'fill-opacity:.6' : null }); return svg.add('text', { x: [46, 124, 234][i], y: 268 }, t); });
  const T0 = 64, T1 = 336, TY = 302, X = (m) => T0 + m / LAST * (T1 - T0);
  svg.add('text', { x: 18, y: TY + 5 }, 'time');
  svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' });
  const gone = svg.add('path', { class: 'd heavy' }), grip2 = [svg.add('circle', { cy: TY, r: 15, class: 'd halo' }), svg.add('circle', { cy: TY, r: 9, class: 'd grip' })];

  function draw() {
    const f = firm(), c = crust(), warm = limit((now().T.reduce((s, t, i) => s + t * ((i + 1) ** 3 - i ** 3), 0) / SHELLS ** 3 - 25) / 40, 0, 1);
    const R = size * CM * (0.9 + 0.1 * warm); // the gas grows with the warmth until the dough is firm
    const inner = R * (1 - f), cr = c / (size * 10) * R;
    for (const e of [back, crumb]) svg.set(e, { r: R });
    svg.show(dough, inner > 1);
    svg.set(dough, { r: inner });
    for (const h of holes) { svg.show(h.e, h.r * R < R - cr - 4 && !(Math.abs(h.x * R) < 40 && Math.abs(h.y * R) < 19)); svg.set(h.e, { cx: CX + h.x * R, cy: CY + h.y * R, r: h.s * (1.2 + 1.5 * warm) * (0.6 + size / 12) }); }
    svg.show(rim, cr > 0.3);
    svg.set(rim, { r: Math.max(0, R - cr / 2), style: `stroke-linecap:butt;stroke-width:${round(cr, 1)};stroke-opacity:${round(0.45 + limit((skin() - 100) / 80, 0, 1) * 0.5, 2)}` });
    svg.set(skinLine, { r: R });
    heat.forEach((a, i) => { const t = (i + 0.5) / 8 * TAU, [x, y] = [Math.cos(t), Math.sin(t)]; a.to(CX + x * (R + 21), CY + y * (R + 21), CX + x * (R + 7), CY + y * (R + 7), 8); });
    svg.set(deg, {}, `${Math.round(middle())} °C`);
    for (const e of [halo, grip]) svg.set(e, { cx: CX + size * CM + 34 });
    svg.set(gone, { d: `M${T0} ${TY}H${round(X(time), 1)}` });
    for (const e of grip2) svg.set(e, { cx: X(time) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Across] **${say(size * 2)} cm** | [d:${time} min] | Crust: [c:${Math.round(skin())} °C], ${say(crust(), 0)} mm | ${ready() ? '**done inside**' : middle() >= 70 ? 'firm, still moist' : 'middle still dough'}`);
  const setS = (v) => { size = limit(Math.round(v * 2) / 2, 2.5, 6); }, setM = (v) => { time = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [CX + size * CM + 34, CY], way: 'sideways', to: (x) => setS((x - CX - 34) / CM), axes: [{ label: 'How thick the loaf is', min: 5, max: 12, step: 1, get: () => size * 2, set: (v) => setS(v / 2), say: (v) => `${v} cm` }] });
  stage.handle({ at: () => [X(time), TY], way: 'sideways', to: (x) => setM((x - T0) / (T1 - T0) * LAST), axes: [{ label: 'Time in the oven', min: 0, max: LAST, step: 1, get: () => time, set: setM, say: (v) => `${v} minutes, ${Math.round(middle())} degrees in the middle` }] });
  const first = (cm) => bake(cm).findIndex((m) => m.T[0] >= 93), go = (cm, m) => () => { setS(cm); setM(m); stage.update(); };
  return {
    checks: { raw: () => !stage.held && skin() >= 110 && middle() < 70, loaf: () => !stage.held && size === 5 && ready() && time <= first(5) + 6, roll: () => !stage.held && size === 2.5 && ready() && time <= first(2.5) + 3 },
    solve: { raw: go(5, 17), loaf: () => go(5, first(5) + 1)(), roll: () => go(2.5, first(2.5) + 1)() },
  };
});
