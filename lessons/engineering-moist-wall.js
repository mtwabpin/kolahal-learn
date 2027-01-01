// A brick wall in winter with a board of wool that a finger pushes from its cold side to its warm side. The two lines are the vapor in the wall and the most there can be:
// where they touch, water collects (Glaser's method, as a rope pulled tight under the upper line).
visual('engineering-moist-wall', (stage) => {
  /** The pressure of water vapor in Pa where it is in balance with water at t °C, below 0 °C with ice. IAPWS: SR1-86(1992) and R14-08(2011). */
  function vapor(t) {
    if (t < 0.01) { const h = (t + 273.15) / 273.16; return 611.657 * Math.exp((-21.2144006 * h ** 0.00333333333 + 27.3203819 * h ** 1.20666667 - 6.1059813 * h ** 1.70333333) / h); }
    const r = (t + 273.15) / 647.096, k = 1 - r;
    return 22.064e6 * Math.exp((-7.85951783 * k + 1.84408259 * k ** 1.5 - 11.7866497 * k ** 3 + 22.6807411 * k ** 3.5 - 15.9618719 * k ** 4 + 1.80122502 * k ** 7.5) / r);
  }
  const BRICK = 24, WOOL = 10, IN = 20, OUT = -5; // cm, °C
  // Heat: W for 1 m and a degree, and m²·K/W at the two faces. Vapor: how many times more a layer holds back than air of the same depth, and kg for 1 m, a second and a Pa through air.
  const LEADS = { brick: 0.6, wool: 0.04 }, FACE = [0.13, 0.04], STOPS = { brick: 10, wool: 1 }, FOIL = 100, AIR = 2e-10;
  let brick = 24, rh = 0.5, foil = 0; // cm of brick on the room's side of the wool

  // ---- The numbers ----
  function wall() {
    const layers = [['brick', brick], ['wool', WOOL], ['brick', BRICK - brick]].filter(([, d]) => d > 0.01);
    const all = FACE[0] + FACE[1] + layers.reduce((s, [k, d]) => s + d / 100 / LEADS[k], 0), fall = (IN - OUT) / all;
    let t = IN - fall * FACE[0], x = 0, s = 0;
    const list = [{ x, s, t }];
    for (const [k, d] of layers) {
      if (k === 'wool' && foil) { s += FOIL; list.push({ x, s, t }); }
      const n = Math.max(2, Math.round(d * 2));
      for (let i = 0; i < n; i++) { t -= fall * d / 100 / LEADS[k] / n; x += d / n; s += STOPS[k] * d / 100 / n; list.push({ x, s, t }); }
    }
    for (const p of list) p.most = vapor(p.t);
    const ends = [rh * vapor(IN), Math.min(0.8 * vapor(OUT), list.at(-1).most)];
    const rope = []; // the tight rope: the lowest line that bends only upward
    list.forEach((p, i) => {
      const q = { ...p, e: i === 0 ? ends[0] : i === list.length - 1 ? ends[1] : p.most };
      while (rope.length > 1) { const [a, b] = rope.slice(-2); if ((b.e - a.e) * (q.s - a.s) >= (q.e - a.e) * (b.s - a.s)) rope.pop(); else break; }
      rope.push(q);
    });
    const slope = (a, b) => (a.e - b.e) / (b.s - a.s), stays = (slope(rope[0], rope[1]) - slope(rope.at(-2), rope.at(-1))) * AIR * 86400 * 1000;
    let k = 1;
    for (const p of list) { while (k < rope.length - 1 && rope[k].s < p.s) k++; const [a, b] = [rope[k - 1], rope[k]]; p.e = a.e + (b.e - a.e) * (p.s - a.s) / (b.s - a.s); }
    return { list, wet: rope.slice(1, -1), stays: rope.length > 2 && stays > 0.05 ? stays : 0 };
  }

  // ---- The drawing ----
  const W = 360, H = 300, L = 74, PER = 6.2, R = L + 34 * PER, T = 26, B = 208, svg = stage.svg(W, H, 'A wall between a warm room and the cold, with a board of wool in it that can be moved, and two lines for the vapor in it');
  svg.add('rect', { x: 0, y: T, width: L, height: B - T, class: 'c area plain', style: 'fill-opacity:.1' }); svg.add('rect', { x: R, y: T, width: 360 - R, height: B - T, class: 'a area plain', style: 'fill-opacity:.12' });
  const X = (x) => L + x * PER, Y = (e) => B - 6 - e / 2400 * (B - T - 14);
  const bricks = [0, 1].map(() => [svg.add('rect', { y: T, height: B - T, class: 'f area bold' }), svg.add('path', { class: 'f', style: 'stroke-opacity:.45' })]);
  const wool = svg.add('rect', { y: T, height: B - T, width: WOOL * PER, class: 'b area bold' }), curls = svg.add('path', { class: 'b', style: 'stroke-opacity:.5' });
  const film = svg.add('path', { class: 'd', style: 'stroke-width:4' });
  svg.add('text', { x: 4, y: 16, class: 'strong' }, 'room, 20 °C'); svg.add('text', { x: 356, y: 16, class: 'strong end' }, 'outside, −5 °C');
  const most = svg.add('path', { class: 'c heavy' }), has = svg.add('path', { class: 'a heavy' });
  const drops = Array.from({ length: 14 }, () => svg.add('path', { d: 'M0 -6C3.4 -1.4 4.2 1 4.2 2.6A4.2 4.2 0 0 1 -4.2 2.6C-4.2 1 -3.4 -1.4 0 -6Z', class: 'a solid', style: 'stroke:var(--card);stroke-width:1' }));
  const names = [svg.add('text', { x: 4, class: 'c' }, 'most'), svg.add('text', { x: 4, class: 'a' }, 'vapor')];
  const KY = 232, grip = [svg.add('circle', { cy: KY, r: 14, class: 'b halo' }), svg.add('circle', { cy: KY, r: 8, class: 'b grip' })];
  svg.add('path', { d: `M${X(5)} ${KY}H${X(29)}`, class: 'axis' });
  svg.root.append(...grip);
  const label = svg.add('text', { y: KY + 27, class: 'middle' }, 'wool'), verdict = svg.add('text', { x: 180, y: 288, class: 'strong middle' });
  const path = (l, f) => l.map((p, i) => `${i ? 'L' : 'M'}${round(X(p.x), 1)} ${round(Y(f(p)), 1)}`).join('');

  function draw() {
    const s = wall(), w0 = X(brick), w1 = X(brick + WOOL);
    [[L, w0], [w1, R]].forEach(([a, b], i) => {
      const [box, lines] = bricks[i], on = b - a > 0.5;
      svg.show(box, on); svg.show(lines, on);
      svg.set(box, { x: a, width: Math.max(0, b - a) });
      let d = ''; for (let y = T + 14, k = 0; y < B; y += 14, k++) { d += `M${a} ${y}H${b}`; for (let x = L + (k % 2 ? 12 : 30); x < R; x += 36) if (x > a + 1 && x < b - 1) d += `M${x} ${y - 14}V${y}`; }
      svg.set(lines, { d });
    });
    svg.set(wool, { x: w0 });
    let d = ''; for (let x = w0 + 10; x < w1 - 4; x += 14) { d += `M${round(x, 1)} ${T + 4}`; for (let y = T + 4; y < B - 16; y += 16) d += 'q7 4 0 8t0 8'; }
    svg.set(curls, { d });
    svg.set(film, { d: foil ? `M${w0} ${T - 3}V${B + 3}` : '' });
    svg.set(most, { d: `M${0} ${round(Y(vapor(IN)), 1)}H${L - 22}L${path(s.list, (p) => p.most).slice(1)}L${R + 14} ${round(Y(vapor(OUT)), 1)}H360` });
    svg.set(has, { d: `M${0} ${round(Y(rh * vapor(IN)), 1)}H${L}L${path(s.list, (p) => p.e).slice(1)}H360` });
    svg.set(names[0], { y: Y(vapor(IN)) - 6 }); svg.set(names[1], { y: Y(rh * vapor(IN)) + 16 });
    const n = s.stays ? limit(3 + Math.round(s.stays / 7), 3, 14) : 0, at = s.wet.length ? s.wet.reduce((a, p) => a + p.x, 0) / s.wet.length : 0;
    drops.forEach((e, i) => { svg.show(e, i < n); svg.set(e, { transform: `translate(${round(X(at) + (i % 2 ? 6 : -4), 1)} ${B - 9 - i * 9})` }); });
    for (const e of grip) svg.set(e, { cx: (w0 + w1) / 2 });
    svg.set(label, { x: (w0 + w1) / 2 });
    svg.set(verdict, { class: `${s.stays ? 'a' : 'd'} strong middle` }, s.stays ? `${say(s.stays, s.stays < 10 ? 1 : 0)} g of water collect each day on 1 m²` : 'the wall stays dry inside');
  }
  stage.drawn(draw);
  const set = (v) => { brick = limit(snap(v, 0.5), 0, BRICK); };
  stage.handle({ at: () => [X(brick + WOOL / 2), KY], to: (x) => set((x - L) / PER - WOOL / 2), way: 'sideways', axes: [{ label: 'Brick between the room and the wool', min: 0, max: BRICK, step: 0.5, get: () => brick, set, say: (v) => `${v} centimeters` }] });
  stage.choice({ label: 'Foil', options: ['No foil', 'Foil on the room\'s side'], get: () => foil, set: (i) => { foil = i; } });
  stage.slider({ label: 'Humidity in the room', color: 'a', min: 30, max: 70, step: 5, get: () => Math.round(rh * 100), set: (v) => { rh = v / 100; }, say: (v) => `${v}%` });
  const free = (f) => () => !stage.held && f(wall().stays);
  const go = (b, f) => () => { brick = b; foil = f; stage.update(); };
  return {
    checks: { inside: free((g) => brick <= 1 && !foil && g > 0), foil: free((g) => brick <= 1 && foil && !g), back: free((g) => !foil && !g && brick <= 22.5 && rh > 0.475) },
    solve: { inside: go(0, 0), foil: go(0, 1), back: () => { rh = 0.5; go(22, 0)(); } },
  };
});
