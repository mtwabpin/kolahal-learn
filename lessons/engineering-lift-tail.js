// A strut in the wind, cut across. A finger pulls its tail longer: the push of the pressure falls, the rubbing along the sides grows.
visual('engineering-lift-tail', (stage) => {
  const AIR = 1.2, NU = 1.5e-5, WIND = 20, THICK = 0.1, BAR = 1.2, FULL = AIR / 2 * WIND * WIND * THICK; // for each meter of strut: this times a coefficient is the force in N
  let long = 1, phase = 0; // the length as a multiple of the thickness
  const skin = (s) => 0.074 / (WIND * s * THICK / NU) ** 0.2;
  /** Coefficients for the front area. From 2 on Hoerner's formula for streamlined sections; a round bar has 1.2, and between the two lies a smooth curve. */
  function parts(s) {
    const rub = 2 * skin(s) * (s + 2), press = (k) => 120 * skin(k) / k ** 3;
    if (s >= 2) return { rub, press: press(s) };
    const low = Math.log(press(2)), high = Math.log(BAR - 2 * skin(1) * 3), p = s - 1;
    return { rub, press: Math.exp(high + (low - high) * p) };
  }
  const force = (s = long) => { const p = parts(s); return { rub: p.rub * FULL, press: p.press * FULL, all: (p.rub + p.press) * FULL }; };
  let best = 2;
  for (let s = 2; s <= 8; s += 0.05) if (force(s).all < force(best).all) best = s;

  const W = 360, H = 306, T = 36, X0 = 34, CY = 74, X = (s) => X0 + s * T;
  const svg = stage.svg(W, H, 'A strut cut across, in wind from the left, and below it a curve of the force on it for each length');
  const clip = svg.add('clipPath', { id: 'lift-tail-air' });
  clip.append(svg.add('rect', { x: 0, y: 8, width: W, height: 132 }));
  const air = svg.group({ 'clip-path': 'url(#lift-tail-air)' }), lines = air.add('path', { class: 'f', style: 'stroke-opacity:.6' }), dots = air.add('path', { class: 'b', style: 'stroke-width:4' });
  const wake = air.add('path', { class: 'c area plain' }), swirl = air.add('path', { class: 'c bold' }), body = svg.add('path', { class: 'e area bold' });
  const wire = svg.add('circle', { cx: 12, cy: 150, class: 'f solid plain' }), wireText = svg.add('text', { x: 24, y: 155 });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The curve below has the same lengths under the body, so the tail's end points at its place in it.
  const TOP = 178, LOW = 280, MOST = 6, F = (n) => LOW - n / MOST * (LOW - TOP);
  const cut = svg.add('clipPath', { id: 'lift-tail-plot' });
  cut.append(svg.add('rect', { x: X(1) - 1, y: TOP, width: 7 * T + 2, height: LOW - TOP }));
  const plot = svg.group({ 'clip-path': 'url(#lift-tail-plot)' }), list = Array.from({ length: 71 }, (_, i) => 1 + i / 10), at = (k) => list.map((s) => `${round(X(s), 1)} ${round(Math.max(-400, F(force(s)[k])), 1)}`).join('L');
  plot.add('path', { d: `M${X(1)} ${LOW}L${at('rub')}L${X(8)} ${LOW}Z`, class: 'd area plain' });
  plot.add('path', { d: `M${at('rub')}L${list.slice().reverse().map((s) => `${round(X(s), 1)} ${round(Math.max(-400, F(force(s).all)), 1)}`).join('L')}Z`, class: 'c area plain' });
  plot.add('path', { d: `M${at('rub')}`, class: 'd bold' });
  plot.add('path', { d: `M${at('all')}`, class: 'bold' });
  for (const n of [0, 2, 4, 6]) svg.add('text', { x: X(1) - 8, y: F(n) + 4, class: 'end' }, n === 6 ? '6 N' : n);
  const mark = svg.add('path', { class: 'e dashed' });
  svg.add('path', { d: `M${X(1)} ${LOW}H${X(8)}M${X(1)} ${LOW}V${TOP}`, class: 'axis' });
  for (const s of [2, 4, 6, 8]) svg.add('text', { x: X(s), y: LOW + 18, class: 'middle' }, s);
  svg.add('text', { x: X(1) - 8, y: LOW + 18, class: '' }, 'length');
  svg.add('text', { x: X(7), y: F(1) + 4, class: 'd middle' }, 'friction');
  svg.add('text', { x: X(3), y: F(4.6), class: 'c' }, 'pressure');
  const dot = svg.add('circle', { r: 6, class: 'e dot' });
  /** Half of the thickness at a place from 0 to 1 along the body: a circle that turns into a wing's section. */
  function half(p, s = long) {
    const wing = 5 * (0.2969 * Math.sqrt(p) - 0.126 * p - 0.3516 * p * p + 0.2843 * p ** 3 - 0.1036 * p ** 4), ring = Math.sqrt(Math.max(0, p * (1 - p))), k = limit(s - 1, 0, 1);
    return (ring * (1 - k) + wing * k) * T;
  }
  let key = null, ways = [];
  function draw() {
    const f = force(), tail = X(long), dead = T / 2 * Math.min(1.05, Math.sqrt(parts(long).press / BAR) * 1.05);
    svg.set(body, { d: `M${Array.from({ length: 61 }, (_, i) => { const p = (1 - Math.cos(i / 60 * Math.PI)) / 2; return [p, half(p)]; }).map(([p, h], i, all) => `${round(X0 + p * long * T, 1)} ${round(CY - h, 1)}`).join('L')}L${Array.from({ length: 61 }, (_, i) => { const p = (1 + Math.cos(i / 60 * Math.PI)) / 2; return `${round(X0 + p * long * T, 1)} ${round(CY + half(p), 1)}`; }).join('L')}Z` });
    // Where the body gets thinner than the dead air behind it, the stream leaves it.
    let off = 0.3;
    while (off < 1 && half(off) > dead) off += 0.01;
    const leave = X0 + off * long * T, edge = (x) => (x < X0 ? 0 : x < leave ? half((x - X0) / long / T) : dead * Math.exp(-Math.max(0, x - leave) / 260));
    if (key !== long) {
      key = long;
      ways = [-52, -38, -26, -16, -8, 8, 16, 26, 38, 52].map((y) => Array.from({ length: 74 }, (_, i) => {
        const x = -5 + i * 5;
        // The mean of the edge around this place, more of it from ahead: the air gives way before the body comes.
        let sum = 0, weight = 0;
        for (let k = -3; k <= 5; k++) { const w = Math.exp(-((k - 0.6) ** 2) / 5); sum += w * edge(x + k * 5); weight += w; }
        const h = Math.max(sum / weight, edge(x) + 2);
        return [x, CY + Math.sign(y) * Math.sqrt(y * y * 0.8 + (h + Math.abs(y) * 0.2) ** 2)];
      }));
      svg.set(lines, { d: ways.map((l) => `M${l.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`).join('') });
      svg.set(wake, { d: `M${leave} ${CY - dead}${Array.from({ length: 20 }, (_, i) => { const x = leave + (W - leave) * (i + 1) / 20; return `L${round(x, 1)} ${round(CY - edge(x + 0.1), 1)}`; }).join('')}${Array.from({ length: 21 }, (_, i) => { const x = W - (W - leave) * i / 20; return `L${round(x, 1)} ${round(CY + edge(x + 0.1), 1)}`; }).join('')}Z` });
    }
    flow();
    svg.show(swirl, dead > 6);
    const r = dead * 0.42, turn = (x, y, way) => `M${Array.from({ length: 16 }, (_, i) => { const a = i / 15 * TAU * 1.2 * way, q = r * (0.3 + 0.7 * i / 15); return `${round(x + q * Math.cos(a), 1)} ${round(y + q * Math.sin(a), 1)}`; }).join('L')}`;
    svg.set(swirl, { d: dead > 6 ? [0, 1, 2, 3].map((k) => turn(tail + 26 + k * 30, CY + (k % 2 ? 1 : -1) * dead * 0.38, k % 2 ? -1 : 1)).join('') : '' });
    const mm = (f.all / FULL) / BAR * THICK * 1000;
    svg.set(wire, { r: mm / 200 * T });
    svg.show(wire, mm < 50);
    svg.set(wireText, { x: mm < 50 ? 30 : 8 }, mm < 99 ? `a round wire ${say(mm, 0)} mm thick has the same drag` : 'a round bar, 100 mm thick');
    for (const e of [halo, grip]) svg.set(e, { cx: tail, cy: CY });
    svg.set(mark, { d: `M${tail} ${CY + 16}V134${f.all <= MOST ? `M${tail} ${round(F(f.all), 1)}V${LOW}` : ''}` });
    svg.show(dot, f.all <= MOST);
    svg.set(dot, { cx: tail, cy: F(Math.min(f.all, MOST)) });
  }
  function flow() {
    let d = '';
    for (const l of ways) for (let t = phase * 8; t < l.length - 1; t += 8) { const i = Math.floor(t), q = t - i; d += `M${round(l[i][0] + 5 * q, 1)} ${round(l[i][1] + (l[i + 1][1] - l[i][1]) * q, 1)}h.01`; }
    svg.set(dots, { d });
  }
  stage.motion((s) => { phase = (phase + s * 1.4) % 1; flow(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => { const f = force(); return `Length ${say(long, 1)} times the thickness | [c:Pressure] ≈ ${say(f.press, f.press < 10 ? 2 : 1)} N | [d:Friction] ≈ ${say(f.rub)} N | **Drag ≈ ${say(f.all, f.all < 10 ? 2 : 1)} N**`; });
  const set = (s) => { long = limit(snap(s, 0.1), 1, 8); };
  stage.handle({ at: () => [X(long), CY], way: 'sideways', to: (x) => set((x - X0) / T), axes: [{ label: 'Length of the strut, in thicknesses', min: 1, max: 8, step: 0.1, get: () => long, set, say: (s) => `${say(s, 1)} times the thickness` }] });
  const go = (s) => () => { long = s; stage.update(); };
  return {
    checks: {
      tenth: () => !stage.held && force().all < force(1).all / 10 && long <= 3,
      least: () => !stage.held && Math.abs(long - best) <= 0.45,
      longest: () => !stage.held && long >= 7.8,
    },
    solve: { tenth: go(2.5), least: go(round(best, 1)), longest: go(8) },
  };
});
