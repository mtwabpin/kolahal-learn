// Flour and water in a jar. Three kinds of life grow in it: bacteria that can't stand acid, lactic acid bacteria that make it, and yeast that can live with it.
// Every quarter of an hour each grows with the food that is left, as far as the acid lets it. The speeds were chosen so that the order is the one that is measured.
visual('things-bread-sourdough', (stage) => {
  const SPAN = 14;
  let jar, line, keep = 0.5, starved = false;
  const acid = (a) => 3.6 + 2.4 * Math.exp(-a * 1.6); // pH from the acid that was made
  function fresh() { jar = { o: 1e5, l: 1e3, y: 1e2, a: 0, food: 1, rise: 0, fed: 0, idle: 0, day: 0 }; line = [{ day: 0, ...jar, ph: 6 }]; starved = false; }
  function day() {
    const j = jar, dt = 0.25;
    j.rise = 0;
    for (let h = 0; h < 24; h += dt) {
      const p = acid(j.a), f = j.food / (j.food + 0.15), ok = (lo, hi) => limit((p - lo) / (hi - lo), 0, 1), room = Math.max(0, 1 - (j.o + j.l) / 3e9), hungry = j.food < 0.1;
      const o = j.o * (0.75 * f * ok(4.3, 5.2) * room - (p < 4.4 ? 0.18 : 0)), l = j.l * (0.62 * f * ok(3.65, 4.3) * room - (hungry ? 0.02 : 0)), y = j.y * (0.42 * f * ok(3, 3.6) * (1 - j.y / 6e7) - (hungry ? 0.03 : 0));
      const made = 0.2 * f * (j.l + j.o * 0.5) / 3e9 * ok(3.6, 3.9), eaten = 0.1 * f * (j.o + j.l) / 3e9 + 0.03 * f * j.y / 3e7;
      j.rise += 0.35 * f * j.y / 3e7 * dt;
      Object.assign(j, { o: Math.max(1, j.o + o * dt), l: Math.max(1, j.l + l * dt), y: Math.max(1, j.y + y * dt), a: j.a + made * dt, food: Math.max(0, j.food - eaten * dt) });
    }
    j.day++;
    line.push({ ...j, ph: acid(j.a) });
  }
  function feed() { const k = keep, j = jar; for (const n of ['o', 'l', 'y', 'a']) j[n] *= k; j.food = j.food * k + 1 - k; j.fed++; j.idle = 0; day(); }
  function wait() { jar.idle++; day(); if (jar.idle >= 3) starved = true; }
  fresh();
  const ph = () => acid(jar.a), tall = () => 1 + Math.min(1.5, jar.rise * 0.5);

  const W = 360, H = 306, svg = stage.svg(W, H, 'A jar of sourdough with its tiny inhabitants, and three curves of how many there are on each day');
  const L = 24, R = 132, FOOT = 262, UNIT = 78;
  const fill = svg.add('path', { class: 'e area plain' }), surface = svg.add('path', { class: 'e bold' }), gone = svg.add('path', { class: 'f area plain' });
  const spot = (i, s) => Math.abs(Math.sin(i * 12.9898 + s) * 43758.5453) % 1;
  // Places that don't touch, filled from the bottom up in an order of their own.
  const places = []; for (let i = 0; places.length < 56 && i < 4000; i++) { const p = [L + 12 + spot(i, 1) * (R - L - 24), spot(i, 2)]; if (places.every((q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 76) > 8.6)) places.push(p); }
  const KINDS = { o: 'f', l: 'a', y: 'b' }, things = places.map((_, i) => ({ o: svg.add('circle', { r: 2.8, class: 'f solid plain' }), l: svg.add('path', { class: 'a heavy' }), y: svg.add('ellipse', { rx: 6.5, ry: 5.2, class: 'b solid plain' }), a: spot(i, 5) * Math.PI }));
  const gas = Array.from({ length: 14 }, (_, i) => svg.add('circle', { cx: L + 14 + spot(i, 8) * (R - L - 28), style: 'fill:var(--card);stroke:var(--muted)' }));
  svg.add('path', { d: `M${L - 2} 52V${FOOT + 2}Q${L - 2} ${FOOT + 8} ${L + 6} ${FOOT + 8}H${R - 6}Q${R + 2} ${FOOT + 8} ${R + 2} ${FOOT + 2}V52`, class: 'f heavy' });
  svg.add('path', { d: `M${L - 6} ${FOOT - UNIT}H${R + 6}`, class: 'f bold dashed' });
  const cut = svg.add('path', { class: 'd bold' }), halo = svg.add('circle', { cx: R + 2, r: 15, class: 'd halo' }), grip = svg.add('circle', { cx: R + 2, r: 9, class: 'd grip' }), kept = svg.add('text', { x: (L + R) / 2, y: 292, class: 'd middle strong' });
  const state = svg.add('text', { x: (L + R) / 2, y: 36, class: 'middle strong' });
  // The curves: each line of the grid is ten times the one below.
  const PL = 184, PR = 346, PT = 40, PB = 190, X = (d) => PL + d / SPAN * (PR - PL), Y = (n) => PB - limit(Math.log10(Math.max(n, 1)) - 1, 0, 9) / 9 * (PB - PT);
  for (const e of [1, 4, 7, 10]) { svg.add('path', { d: `M${PL} ${Y(10 ** e)}H${PR}`, class: 'grid' }); svg.add('text', { x: PL - 6, y: Y(10 ** e) + 5, class: 'end' }, { 1: '10', 4: '10⁴', 7: '10⁷', 10: '10¹⁰' }[e]); }
  svg.add('text', { x: PL - 24, y: 20 }, 'how many in a gram');
  const curves = ['o', 'l', 'y'].map((k) => ({ k, e: svg.add('path', { class: `${KINDS[k]} heavy` }), dot: svg.add('circle', { r: 4.5, class: `${KINDS[k]} solid plain` }) }));
  const days = svg.add('text', { x: PR, y: PB + 20, class: 'end' }), first = svg.add('text', { x: PL, y: PB + 20, class: 'middle' });
  // How sour it is.
  const SX = (p) => PL + (6.2 - p) / 2.8 * (PR - PL), SY = 250;
  svg.add('text', { x: PL - 6, y: SY - 14 }, 'sour');
  svg.add('path', { d: `M${PL} ${SY}H${PR}`, class: 'f heavy' });
  const sour = svg.add('path', { class: 'c heavy' }), tip = svg.add('circle', { cy: SY, r: 6, class: 'c solid plain' });
  for (const p of [6, 5, 4]) { svg.add('path', { d: `M${SX(p)} ${SY + 6}v6`, class: 'f' }); svg.add('text', { x: SX(p), y: SY + 27, class: 'middle' }, p === 6 ? 'pH 6' : `${p}`); }

  function draw() {
    const h = tall(), y = FOOT - UNIT * h, all = UNIT * h;
    svg.set(fill, { d: `M${L} ${FOOT + 6}V${round(y)}H${R}V${FOOT + 6}Z` });
    svg.set(surface, { d: `M${L} ${round(y)}Q${(L + R) / 2} ${round(y - (h - 1) * 10)} ${R} ${round(y)}` });
    const line0 = FOOT - keep * UNIT;
    svg.set(gone, { d: `M${L} ${round(line0)}V${FOOT - UNIT}H${R}V${round(line0)}Z`, style: 'fill-opacity:.22' });
    svg.set(cut, { d: `M${L} ${round(line0)}H${R - 8}` });
    for (const e of [halo, grip]) svg.set(e, { cy: line0 });
    svg.set(kept, {}, `keep ${Math.round(keep * 100)}%`);
    // The drawing shows more of the rare ones than there are: how many of each is in the curves.
    const many = (n, from, most) => Math.round(limit((Math.log10(Math.max(n, 1)) - from) / (9.3 - from), 0, 1) * most), o = many(jar.o, 4, 18), l = many(jar.l, 4, 22), b = many(jar.y * 30, 4, 6);
    things.forEach((t, i) => {
      const x = places[i][0], cy = FOOT - 2 - places[i][1] * (all - 12), k = i < b ? 'y' : i >= 6 && i < 6 + o ? 'o' : i >= 24 && i < 24 + l ? 'l' : '';
      for (const n of ['o', 'l', 'y']) svg.show(t[n], n === k);
      if (k === 'l') svg.set(t.l, { d: `M${round(x - 4.5 * Math.cos(t.a), 1)} ${round(cy - 4.5 * Math.sin(t.a), 1)}l${round(9 * Math.cos(t.a), 1)} ${round(9 * Math.sin(t.a), 1)}` }); else if (k) svg.set(t[k], { cx: x, cy });
    });
    gas.forEach((e, i) => { const r = Math.min(8, jar.rise * 2.4) * (0.5 + spot(i, 9) * 0.5); svg.show(e, r > 1); svg.set(e, { r, cy: FOOT - 8 - (i + 0.5) / 14 * (all - 14) }); });
    const from = Math.max(0, line.length - 1 - SPAN), seen = line.slice(from);
    for (const c of curves) {
      svg.set(c.e, { d: `M${seen.map((p, i) => `${round(X(i), 1)} ${round(Y(p[c.k]), 1)}`).join('L')}` });
      svg.set(c.dot, { cx: X(seen.length - 1), cy: Y(seen.at(-1)[c.k]) });
    }
    svg.set(first, {}, `${from}`);
    svg.set(days, {}, `${from + SPAN} days`);
    svg.set(sour, { d: `M${PL} ${SY}H${round(SX(ph()), 1)}` });
    svg.set(tip, { cx: SX(ph()) });
    svg.set(state, {}, tall() >= 1.95 ? 'it doubles' : tall() > 1.2 ? 'it rises' : jar.day ? 'flat' : 'flour, water');
  }
  stage.drawn(draw);
  stage.numbers(() => `Day **${jar.day}** | [f:others] | [a:lactic acid bacteria] | [b:yeast]`);
  const setK = (v) => { keep = limit(Math.round(v * 20) / 20, 0.1, 0.9); };
  stage.handle({ at: () => [R + 2, FOOT - keep * UNIT], way: 'upright', to: (x, y) => setK((FOOT - y) / UNIT), axes: [{ label: 'How much of the old dough is kept', min: 10, max: 90, step: 5, get: () => keep * 100, set: (v) => setK(v / 100), say: (v) => `${say(v)}% kept` }] });
  stage.buttons([['Feed', feed], ['Only wait', wait], ['Start again', fresh]]);
  const lead = () => jar.l > jar.o * 3 && ph() <= 4.2, lively = () => lead() && tall() >= 1.8;
  return {
    checks: { sour: lead, live: () => jar.fed >= 5 && lively(), back: () => starved && jar.idle === 0 && lively() },
    solve: {
      sour() { fresh(); keep = 0.5; while (!lead()) feed(); stage.update(); },
      live() { keep = 0.2; while (!(jar.fed >= 5 && lively())) feed(); stage.update(); },
      back() { keep = 0.2; for (let i = 0; i < 3; i++) wait(); while (!lively()) feed(); stage.update(); },
    },
    film: {
      sour: async (f) => { for (let i = 0; i < 9 && !lead(); i++) await f.press('Feed', 0.2); },
      live: async (f) => { await f.set(0, 20); for (let i = 0; i < 9 && !(jar.fed >= 5 && lively()); i++) await f.press('Feed', 0.25); },
      back: async (f) => { for (let i = 0; i < 3; i++) await f.press('Only wait', 0.25); for (let i = 0; i < 9 && !lively(); i++) await f.press('Feed', 0.25); },
    },
  };
});
