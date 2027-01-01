// One kilogram of water in the diagram of volume and pressure, both in steps of ten. A finger carries its state: liquid, steam, or both together under the dome.
// The cylinder below uses the same scale for its length, so the piston stands right under the point.
visual('engineering-steam-dome', (stage) => {
  // Water where liquid and steam are together, at t °C: pressure in bar, and volume in m³, enthalpy in kJ and entropy in kJ/K for 1 kg, of the liquid (f) and the steam (g).
  // The equations of IAPWS, "Saturation Properties of Ordinary Water Substance", SR1-86(1992).
  function sat(t) {
    const T = t + 273.15, r = T / 647.096, k = Math.max(1 - r, 0), sum = (list) => list.reduce((s, [c, e]) => s + c * k ** e, 0);
    const A = [[-7.85951783, 1], [1.84408259, 1.5], [-11.7866497, 3], [22.6807411, 3.5], [-15.9618719, 4], [1.80122502, 7.5]];
    const ln = sum(A) / r, p = 220.64 * Math.exp(ln), slope = -p / T * (ln + A.reduce((s, [c, e]) => s + c * e * k ** (e - 1), 0)) * 100;
    const f = 322 * (1 + sum([[1.99274064, 1 / 3], [1.09965342, 2 / 3], [-0.510839303, 5 / 3], [-1.75493479, 16 / 3], [-45.5170352, 43 / 3], [-6.7469445e5, 110 / 3]]));
    const g = 322 * Math.exp(sum([[-2.0315024, 2 / 6], [-2.6830294, 4 / 6], [-5.38626492, 8 / 6], [-17.2991605, 18 / 6], [-44.7586581, 37 / 6], [-63.9201063, 71 / 6]]));
    const h = -1135.905627715 - 5.65134998e-8 * r ** -19 + 2690.66631 * r + 127.287297 * r ** 4.5 - 135.003439 * r ** 5 + 0.981825814 * r ** 54.5;
    const s = (2319.5246 - 19 / 20 * 5.65134998e-8 * r ** -20 + 2690.66631 * Math.log(r) + 9 / 7 * 127.287297 * r ** 3.5 - 5 / 4 * 135.003439 * r ** 4 + 109 / 107 * 0.981825814 * r ** 53.5) / 647.096;
    return { p, vf: 1 / f, vg: 1 / g, hf: h + T * slope / f, hg: h + T * slope / g, sf: s + slope / f, sg: s + slope / g };
  }
  const CRIT = 373.946, PC = 220.64;
  /** The temperature at which water boils at p bar. */
  const boils = (p) => { let a = 0, b = CRIT; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (sat(m).p < p) a = m; else b = m; } return a; };
  const V = [-3.1, 1.3], P = [-1, 2.7], EDGE = [38, 12, 352, 190];
  let v = Math.log10(0.05), p = Math.log10(5), clean = false; // logarithms of m³ and bar; clean: it came here from the liquid, and not through the dome

  // ---- The numbers ----
  /** From 0 °C on the left to 800 °C on the right (IAPWS-IF97, fitted within 0.5%). */
  const least = (bar) => 0.0010002 - 4.7e-8 * bar, most = (bar) => 4.9515 / bar * (1 - 1.78e-4 * bar + 2e-8 * bar * bar);
  function state(lv = v, lp = p) {
    const bar = 10 ** lp, vol = 10 ** lv;
    if (bar >= PC) return { bar, kind: 'above' };
    const t = boils(bar), s = sat(t);
    if (vol <= s.vf) return { bar, t, kind: 'liquid', x: 0, room: 1 };
    if (vol >= s.vg) return { bar, t, kind: 'steam', x: 1, room: 0 };
    const x = (vol - s.vf) / (s.vg - s.vf);
    return { bar, t, kind: 'both', x, room: (1 - x) * s.vf / vol };
  }
  /** Carries the water there, and remembers whether it went through the dome. */
  function carry(toV, toP) {
    toP = limit(toP, P[0], P[1]);
    toV = limit(toV, Math.log10(least(10 ** toP)), Math.min(V[1], Math.log10(most(10 ** toP))));
    for (let i = 1; i <= 24; i++) {
      const { kind } = state(v + (toV - v) * i / 24, p + (toP - p) * i / 24);
      if (kind === 'liquid') clean = true;
      if (kind === 'both') clean = false;
    }
    v = toV; p = toP;
  }

  // ---- The drawing ----
  const W = 360, H = 318, [L, T, R, B] = EDGE;
  const svg = stage.svg(W, H, 'A dome in the diagram of volume and pressure, with a point to carry, and a cylinder with a piston below it');
  const X = (lv) => L + (lv - V[0]) / (V[1] - V[0]) * (R - L), Y = (lp) => B - (lp - P[0]) / (P[1] - P[0]) * (B - T);
  for (const d of [-3, -2, -1, 0, 1]) { svg.add('line', { x1: X(d), x2: X(d), y1: T, y2: B, class: 'grid' }); svg.add('text', { x: X(d), y: B + 15, class: 'middle' }, d < 0 ? (10 ** d).toFixed(-d) : 10 ** d); }
  for (const d of [-1, 0, 1, 2]) { svg.add('line', { x1: L, x2: R, y1: Y(d), y2: Y(d), class: 'grid' }); svg.add('text', { x: L - 5, y: Y(d) + 4, class: 'end' }, d < 0 ? '0.1' : 10 ** d); }
  svg.add('path', { d: `M${L} ${T}V${B}H${R}`, class: 'axis' });
  const left = [], right = [];
  for (let i = 0; i <= 40; i++) { const t = 45.9 + (CRIT - 45.9) * (1 - (1 - i / 40) ** 2.4), s = sat(t), y = Y(Math.log10(s.p)); left.push([X(Math.log10(s.vf)), y]); right.unshift([X(Math.log10(s.vg)), y]); }
  const line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
  svg.add('path', { d: `${line([...left, ...right])}L${left[0][0]} ${B}Z`, class: 'b area plain' });
  svg.add('path', { d: line(left), class: 'a heavy' });
  svg.add('path', { d: line(right), class: 'c heavy' });
  svg.add('text', { x: R - 2, y: T + 11, class: 'end' }, 'pressure in bar, volume in m³');
  const level = svg.add('path', { class: 'e dashed' }), ends = ['a', 'c'].map((c) => svg.add('circle', { r: 4, class: `${c} dot` }));
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  // The cylinder.
  const C0 = X(V[0]), CT = 218, CB = 254;
  const fluid = svg.add('rect', { x: C0, y: CT, height: CB - CT, class: 'c area plain' }), wet = svg.add('rect', { x: C0, class: 'a solid plain' });
  const dots = Array.from({ length: 60 }, (_, i) => ({ a: (i * 0.618034 + 0.2) % 1, b: (i * 0.754878 + 0.4) % 1, e: svg.add('circle', { r: 1.9, class: 'c solid plain' }) }));
  const piston = svg.add('path', { class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: `M${R} ${CT - 2}H${C0 - 2}V${CB + 2}H${R}`, class: 'f heavy' });
  // What share of the mass, and of the room, is liquid and steam.
  const bars = [['mass', 264], ['room', 290]].map(([name, y]) => {
    svg.add('text', { x: L - 1, y: y + 15, class: 'end' }, name);
    return { y, wet: svg.add('rect', { x: L + 6, y, height: 20, class: 'a area bold' }), dry: svg.add('rect', { y, height: 20, class: 'c area bold' }), one: svg.add('text', { x: L + 12, y: y + 15 }), two: svg.add('text', { x: R - 6, y: y + 15, class: 'end' }) };
  });
  const LONG = R - L - 6, few = (q) => (q < 0.0005 ? 'under 0.1%' : q < 0.0995 ? `${say(q * 100, q < 0.0095 ? 2 : 1)}%` : q > 0.995 && q < 1 ? `${say(Math.min(99.9, q * 100), 1)}%` : `${Math.round(q * 100)}%`);

  function draw() {
    const s = state(), px = X(v), py = Y(p), above = s.kind === 'above', both = s.kind === 'both';
    for (const e of grip) svg.set(e, { cx: px, cy: py });
    for (const e of [level, ...ends]) svg.show(e, both);
    if (both) {
      const at = sat(s.t), x = [at.vf, at.vg].map((q) => X(Math.log10(q)));
      svg.set(level, { d: `M${x[0]} ${py}H${x[1]}` });
      ends.forEach((e, i) => svg.set(e, { cx: x[i], cy: py }));
    }
    const high = above || s.kind === 'steam' ? 0 : Math.max(2.5, (CB - CT) * s.room);
    svg.set(fluid, { width: px - C0, class: above ? 'd area plain' : 'c area plain' });
    svg.set(wet, { width: px - C0, y: CB - high, height: high });
    const shown = above ? 60 : Math.round(60 * s.x);
    dots.forEach(({ a, b, e }, i) => { svg.show(e, i < shown && px - C0 > 9); svg.set(e, { cx: C0 + 3 + a * (px - C0 - 6), cy: CT + 3 + b * Math.max(0, CB - CT - high - 6), class: above ? 'd solid plain' : 'c solid plain' }); });
    svg.set(piston, { d: `M${px} ${CT}H${px + 7}V${CB}H${px}ZM${px + 7} ${(CT + CB) / 2}H${Math.max(R, px + 7)}` });
    bars.forEach((b, i) => {
      const q = above ? 0 : i ? s.room : 1 - s.x, wide = LONG * q;
      svg.set(b.wet, { width: wide }); svg.set(b.dry, { x: L + 6 + wide, width: LONG - wide, class: above ? 'd area bold' : 'c area bold' });
      svg.show(b.wet, q > 0); svg.show(b.dry, q < 1);
      svg.set(b.one, {}, above ? (i ? '' : 'no border between liquid and steam') : q > 0 ? `liquid ${few(q)}` : '');
      svg.set(b.two, {}, above || q === 1 ? '' : `steam ${few(1 - q)}`);
    });
  }
  stage.drawn(draw);
  const bar = (b) => (b < 9.95 ? say(b, 1) : Math.round(b));
  stage.numbers(() => { const s = state(); return `**${bar(s.bar)} bar** | ${s.kind === 'above' ? 'above the dome' : s.kind === 'both' ? `${Math.round(s.t)} °C | x = ${say(s.x, s.x < 0.1 ? 3 : 2)}` : s.kind === 'liquid' ? `liquid, below ${Math.round(s.t)} °C` : `steam, above ${Math.round(s.t)} °C`}`; });
  stage.handle({
    at: () => [X(v), Y(p)], to: (x, y) => carry(V[0] + (x - L) / (R - L) * (V[1] - V[0]), P[0] + (B - y) / (B - T) * (P[1] - P[0])),
    axes: [
      { label: 'Volume', min: -3, max: V[1], step: 0.02, get: () => v, set: (q) => carry(q, p), say: (q) => `${(10 ** q).toPrecision(2)} cubic meters` },
      { label: 'Pressure', min: P[0], max: P[1], step: 0.02, get: () => p, set: (q) => carry(v, q), say: (q) => `${(10 ** q).toPrecision(2)} bar` },
    ],
  });
  const half = () => { const s = sat(100); carry(Math.log10((s.vf + s.vg) / 2), Math.log10(s.p)); stage.update(); };
  const room = () => { const s = sat(boils(100)); carry(Math.log10(2 * s.vf * s.vg / (s.vf + s.vg)), 2); stage.update(); };
  const WAY = [[-3, 0], [-3, 2.55], [-1.6, 2.55], [-0.2, 0.7]];
  return {
    checks: {
      half: () => { const s = state(); return !stage.held && s.kind === 'both' && Math.abs(s.x - 0.5) <= 0.05; },
      room: () => { const s = state(); return !stage.held && s.kind === 'both' && Math.abs(s.room - 0.5) <= 0.09; },
      around: () => !stage.held && clean && state().kind === 'steam',
    },
    solve: { half, room, around: () => { for (const [a, b] of WAY) carry(a, b); stage.update(); } },
    film: { around: async (film) => { for (const [a, b] of WAY) await film.set(0, a, b); } },
  };
});
