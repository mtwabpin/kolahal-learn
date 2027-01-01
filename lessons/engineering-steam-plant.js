// A steam plant as a loop in the diagram of entropy and temperature. Three points set the pressure in the boiler, the temperature of its steam and that of the condenser.
// The axis counts from absolute zero, so areas are heat: all below the top is taken in, all below the bottom is given away, and the loop between them is work.
visual('engineering-steam-plant', (stage) => {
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
  // Steam alone: IAPWS-IF97, region 2. Exponents of the pressure and of the temperature, and the factor.
  const REST = [[1, 0, -0.0017731742473213],[1, 1, -0.017834862292358],[1, 2, -0.045996013696365],[1, 3, -0.057581259083432],[1, 6, -0.05032527872793],[2, 1,
    -3.3032641670203e-05],[2, 2, -0.00018948987516315],[2, 4, -0.0039392777243355],[2, 7, -0.043797295650573],[2, 36, -2.6674547914087e-05],[3, 0, 2.0481737692309e-08],[3,
    1, 4.3870667284435e-07],[3, 3, -3.227767723857e-05],[3, 6, -0.0015033924542148],[3, 35, -0.040668253562649],[4, 1, -7.8847309559367e-10],[4, 2,
    1.2790717852285e-08],[4, 3, 4.8225372718507e-07],[5, 7, 2.2922076337661e-06],[6, 3, -1.6714766451061e-11],[6, 16, -0.0021171472321355],[6, 35, -23.895741934104],[7, 0,
    -5.905956432427e-18],[7, 11, -1.2621808899101e-06],[7, 25, -0.038946842435739],[8, 8, 1.1256211360459e-11],[8, 36, -8.2311340897998],[9, 13, 1.9809712802088e-08],[10,
    4, 1.0406965210174e-19],[10, 10, -1.0234747095929e-13],[10, 14, -1.0018179379511e-09],[16, 29, -8.0882908646985e-11],[16, 50, 0.10693031879409],[18, 57,
    -0.33662250574171],[20, 20, 8.9185845355421e-25],[20, 35, 3.0629316876232e-13],[20, 48, -4.2002467698208e-06],[21, 21, -5.9056029685639e-26],[22, 53,
    3.7826947613457e-06],[23, 39, -1.2768608934681e-15],[24, 26, 7.3087610595061e-29],[24, 40, 5.5414715350778e-17],[24, 58, -9.436970724121e-07]];
  const IDEAL = [[0, -9.6927686500217], [1, 10.086655968018], [-5, -0.005608791128302], [-4, 0.071452738081455], [-3, -0.40710498223928], [-2, 1.4240819171444], [-1, -4.383951131945], [2, -0.28408632460772], [3, 0.021268463753307]];
  /** Enthalpy in kJ and entropy in kJ/K of 1 kg of steam at t °C and p bar. */
  function steam(t, p) {
    const T = t + 273.15, y = 540 / T, q = p / 10, R = 0.461526;
    let g = Math.log(q), d = 0;
    for (const [j, n] of IDEAL) { g += n * y ** j; d += n * j * y ** (j - 1); }
    for (const [i, j, n] of REST) { const a = n * q ** i; g += a * (y - 0.5) ** j; if (j) d += a * j * (y - 0.5) ** (j - 1); }
    return { h: R * T * y * d, s: R * (y * d - g) };
  }
  let p = 20, hot = 400, cold = 100;
  /** The plant without losses: the pump and the turbine leave the entropy as it is. */
  function plant() {
    const low = sat(cold), top = boils(p), high = sat(top), three = steam(hot, p), pump = low.vf * (p - low.p) * 100;
    const x = (three.s - low.sf) / (low.sg - low.sf);
    let end = cold, h = low.hf + x * (low.hg - low.hf);
    if (x > 1) { let a = cold, b = hot; for (let i = 0; i < 30; i++) { end = (a + b) / 2; if (steam(end, low.p).s < three.s) a = end; else b = end; } h = steam(end, low.p).h; }
    const taken = three.h - low.hf - pump;
    return { low, high, top, s: three.s, end, water: Math.max(0, 1 - x), share: (three.h - h - pump) / taken };
  }

  // ---- The drawing ----
  const W = 360, H = 326, K = 273.15, svg = stage.svg(W, H, 'The loop of a steam plant in the diagram of entropy and temperature, with three points to pull, and two bars for its work and for the water at the end of the turbine');
  const waste = svg.add('path', { class: 'a area plain' }), work = svg.add('path', { class: 'd area plain' });
  const plot = stage.plot({ svg, x: [0, 9], y: [0, 1000], box: [38, 12, 352, 226], xStep: 2, yStep: 200, yName: 'K', xSay: (v) => (v === 8 ? '8 kJ/K' : v) }), { X, Y } = plot;
  const dome = []; for (let i = 0; i <= 50; i++) { const t = CRIT * (1 - (1 - i / 50) ** 2), s = sat(t); dome.push([s.sf, t + K]); dome.unshift([s.sg, t + K]); }
  plot.points(dome, 'f dashed');
  const sides = ['c heavy', 'f heavy', 'a heavy'].map((k) => svg.add('path', { class: k, style: 'stroke-linejoin:round' }));
  svg.add('text', { x: X(4.6), y: Y(110), class: 'a middle' }, 'heat given away');
  const inner = svg.add('text', { class: 'd strong middle' }, 'work');
  const grips = ['c', 'c', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const says = ['c', 'c', 'a'].map((c, i) => svg.add('text', { class: `${c} strong${i === 1 ? ' middle' : ''}` }));
  const B0 = 12, B1 = 348, rows = [['d', 264], ['a', 306]].map(([c, y]) => { svg.add('rect', { x: B0, y, width: B1 - B0, height: 12, rx: 3, class: `${c} area plain` }); return { text: svg.add('text', { x: B0, y: y - 6 }), bar: svg.add('rect', { x: B0, y, height: 12, rx: 3, class: `${c} solid plain` }), y }; });
  const WET = 0.3, mark = B0 + (B1 - B0) * 0.12 / WET;
  svg.add('path', { d: `M${mark} ${rows[1].y - 1}V${rows[1].y + 16}`, class: 'c bold' });
  const line = (list) => list.map(([s, t], i) => `${i ? 'L' : 'M'}${round(X(s), 1)} ${round(Y(t + K), 1)}`).join('');
  const places = () => { const r = plant(); return [[X(r.high.sf + 0.35 * (r.high.sg - r.high.sf)), Y(r.top + K)], [X(r.s), Y(hot + K)], [X(1.6), Y(cold + K)]]; };

  function draw() {
    const r = plant(), up = [], down = [[r.s, r.end]];
    for (let i = 0; i <= 14; i++) { const t = cold + (r.top - cold) * i / 14; up.push([sat(t).sf, t]); }
    up.push([r.high.sg, r.top]);
    for (let i = 1; i <= 12; i++) { const t = r.top + (hot - r.top) * i / 12; up.push([steam(t, p).s, t]); }
    if (r.end > cold + 0.1) { for (let i = 5; i > 0; i--) { const t = cold + (r.end - cold) * i / 6; down.push([steam(t, r.low.p).s, t]); } down.push([r.low.sg, cold]); }
    down.push([r.low.sf, cold]);
    svg.set(sides[0], { d: line(up) });
    svg.set(sides[1], { d: line([[r.s, hot], [r.s, r.end]]) });
    svg.set(sides[2], { d: line(down) });
    svg.set(work, { d: `${line([...up, ...down])}Z` });
    svg.set(waste, { d: `${line(down)}L${X(r.low.sf)} ${Y(0)}L${X(r.s)} ${Y(0)}Z` });
    svg.set(inner, { x: X(4.6), y: (Y(r.top + K) + Y(cold + K)) / 2 + 5 });
    const at = places();
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: at[i][0], cy: at[i][1] }); });
    svg.set(says[0], { x: at[0][0] - 44, y: at[0][1] - 18 }, `${p} bar`);
    svg.set(says[1], { x: at[1][0], y: at[1][1] - 19 }, `${hot} °C`);
    svg.set(says[2], { x: at[2][0] + 2, y: at[2][1] + 28 }, `${cold} °C`);
    svg.set(rows[0].text, {}, `of 100 kJ of heat, ${say(r.share * 100, 1)} kJ become work`);
    svg.set(rows[1].text, {}, `at the turbine's end ${Math.round(r.water * 100)}% is water (mark: 12%)`);
    svg.set(rows[0].bar, { width: (B1 - B0) * r.share });
    svg.set(rows[1].bar, { width: (B1 - B0) * Math.min(1, r.water / WET) });
  }
  stage.drawn(draw);
  const setP = (q) => { p = limit(Math.round(q / 5) * 5, 10, 120); }, setHot = (q) => { hot = limit(Math.round(q / 10) * 10, 400, 600); }, setCold = (q) => { cold = limit(Math.round(q / 5) * 5, 30, 100); };
  const deg = (q) => `${q} °C`;
  stage.handle({ at: () => places()[0], to: (x, y) => setP(sat(limit(plot.yAt(y) - K, 150, 340)).p), way: 'upright', axes: [{ label: 'Pressure in the boiler', min: 10, max: 120, step: 5, get: () => p, set: setP, say: (q) => `${q} bar` }] });
  stage.handle({ at: () => places()[1], to: (x, y) => setHot(plot.yAt(y) - K), way: 'upright', axes: [{ label: 'Temperature of the steam', min: 400, max: 600, step: 10, get: () => hot, set: setHot, say: deg }] });
  stage.handle({ at: () => places()[2], to: (x, y) => setCold(plot.yAt(y) - K), way: 'upright', axes: [{ label: 'Temperature in the condenser', min: 30, max: 100, step: 5, get: () => cold, set: setCold, say: deg }] });
  const free = (f) => () => !stage.held && f();
  const go = (a, b, c) => () => { [p, hot, cold] = [a, b, c]; stage.update(); };
  return {
    checks: { cool: free(() => cold <= 40), high: free(() => p >= 60 && plant().share >= 0.3695), dry: free(() => { const r = plant(); return r.share >= 0.3795 && r.water < 0.125; }) },
    solve: { cool: () => go(p, hot, 35)(), high: () => go(80, hot, cold)(), dry: go(30, 600, 35) },
  };
});
