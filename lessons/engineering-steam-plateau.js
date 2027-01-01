// The temperature of 1 kg of water, over the heat put into it since 0 °C, at a pressure that a finger sets. The flat piece is boiling: it gets shorter with more pressure, and above 221 bar it is gone.
visual('engineering-steam-plateau', (stage) => {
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
  // For each pressure in bar: the temperature in °C at 0, 100, 200 … 3600 kJ. Calculated with IAPWS-IF97.
  const TABLE = [
    [1, '0 24 48 72 95 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 100 112 162 212 263 313 362 410 458 505 552'],
    [5, '0 24 48 72 95 119 142 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 152 174 221 269 317 365 413 461 507 553'],
    [20, '0 23 47 71 95 119 142 165 188 210 212 212 212 212 212 212 212 212 212 212 212 212 212 212 212 212 212 212 213 249 290 333 378 424 469 514 559'],
    [50, '0 23 47 71 95 118 142 165 188 210 232 253 264 264 264 264 264 264 264 264 264 264 264 264 264 264 264 264 265 292 325 362 401 443 485 528 571'],
    [100, '0 22 46 70 94 117 141 164 187 210 232 253 273 292 310 311 311 311 311 311 311 311 311 311 311 311 311 311 323 344 370 401 435 471 510 549 590'],
    [140, '0 21 45 69 93 117 140 164 187 210 232 253 273 293 311 327 337 337 337 337 337 337 337 337 337 337 337 343 357 376 399 427 458 492 527 565 603'],
    [180, '0 20 44 68 92 116 140 163 186 209 231 253 274 293 312 328 343 354 357 357 357 357 357 357 357 357 362 372 385 403 424 450 478 510 544 579 616'],
    [210, '0 19 43 68 92 116 139 163 186 209 231 253 274 294 312 329 345 357 366 370 370 370 370 370 371 374 381 390 403 420 441 465 492 522 555 589 625'],
    [250, '0 18 43 67 91 115 139 162 186 208 231 253 274 294 313 331 347 360 371 378 382 384 386 387 390 395 402 411 424 441 460 483 509 538 569 602 637'],
    [300, '0 17 41 66 90 114 138 162 185 208 231 253 274 294 314 332 349 363 376 386 393 398 402 406 410 416 424 434 447 463 482 504 528 556 585 617 650'],
  ].map(([p, t]) => ({ p, t: t.split(' ').map(Number) }));
  let level = 0, h = 210;

  // ---- The numbers ----
  for (const row of TABLE) {
    const flat = row.p < PC, at = flat ? boils(row.p) : 0, s = flat ? sat(at) : null;
    Object.assign(row, { flat, at, from: s?.hf, to: s?.hg });
    row.curve = row.t.map((t, i) => [i * 100, t]).filter(([q]) => !flat || q < s.hf - 20 || q > s.hg + 20);
    if (flat) row.curve.splice(row.curve.findIndex(([q]) => q > s.hf), 0, [s.hf, at], [s.hg, at]);
  }
  const now = () => TABLE[level];
  const warm = (q = h) => { const c = now().curve, i = limit(c.findIndex(([k]) => k >= q), 1, c.length - 1), [a, b] = [c[i - 1], c[i]]; return a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0]); };

  // ---- The drawing ----
  const MOST = 3200, W = 360, H = 306, svg = stage.svg(W, H, 'The temperature of a kilogram of water over the heat put into it, with a point to pull along the line, and the pressure to set at the right');
  const plot = stage.plot({ svg, x: [0, 3600], y: [0, 650], box: [36, 14, 298, 208], xStep: 1000, yStep: 100, yName: '°C', xSay: (v) => (v === 3000 ? '3000 kJ' : v) }), { X, Y, inside } = plot;
  const dome = []; for (let i = 0; i <= 50; i++) { const t = CRIT * (1 - (1 - i / 50) ** 2), s = sat(t); dome.push([s.hf, t]); dome.unshift([s.hg, t]); }
  plot.points(dome, 'f dashed');
  const pieces = ['a heavy', 'b heavy', 'c heavy', 'd heavy'].map((k) => inside.add('path', { class: k }));
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  // The pressure, on a rail with a stop for each.
  const RX = 332, STOP = (i) => 202 - i * 18;
  svg.add('path', { d: `M${RX} ${STOP(0)}V${STOP(TABLE.length - 1)}`, class: 'f', style: 'stroke-width:3' });
  TABLE.forEach((_, i) => svg.add('path', { d: `M${RX - 5} ${STOP(i)}h10`, class: 'f' }));
  const knob = [svg.add('circle', { cx: RX, r: 14, class: 'd halo' }), svg.add('circle', { cx: RX, r: 8, class: 'd grip' })], press = svg.add('text', { x: 357, y: 14, class: 'd strong end' });
  // The same heat as a band: pale is what it needs, full what it has.
  const BY = 238, HIGH = 26, band = ['a', 'b', 'c'].map((c) => [svg.add('rect', { y: BY, height: HIGH, class: `${c} area bold` }), svg.add('rect', { y: BY + 18, height: 8, class: `${c} solid plain` }), svg.add('text', { y: BY + 14, class: 'middle' })]);
  const names = [['to warm it', 'a'], ['to boil it', 'b'], ['for hotter steam', 'c']].map(([t, c], i) => svg.add('text', { x: [36, 167, 298][i], y: BY + 46, class: `${c} ${['', 'middle', 'end'][i]}` }, t));
  const none = svg.add('text', { x: 167, y: BY + 46, class: 'd middle' }, 'no boiling: it gets thinner bit by bit');
  const line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(X(x), 1)} ${round(Y(y), 1)}`).join('');

  function draw() {
    const r = now(), c = r.curve;
    const parts = r.flat ? [c.filter(([q]) => q <= r.from), [[r.from, r.at], [r.to, r.at]], c.filter(([q]) => q >= r.to), []] : [[], [], [], c];
    pieces.forEach((e, i) => svg.set(e, { d: line(parts[i]) }));
    for (const e of grip) svg.set(e, { cx: X(h), cy: Y(warm()) });
    for (const e of knob) svg.set(e, { cy: STOP(level) });
    svg.set(press, {}, `${r.p} bar`);
    const cuts = r.flat ? [0, r.from, r.to, 3600] : [0, 3600, 3600, 3600];
    band.forEach(([pale, full, text], i) => {
      const [a, b] = [cuts[i], cuts[i + 1]], on = b > a, color = r.flat ? 'abc'[i] : 'd';
      for (const e of [pale, full, text]) svg.show(e, on);
      svg.set(pale, { x: X(a), width: X(b) - X(a), class: `${color} area bold` });
      svg.set(full, { x: X(a), width: limit(X(h) - X(a), 0, X(b) - X(a)), class: `${color} solid plain` });
      svg.set(text, { x: X((a + b) / 2) }, r.flat && i < 2 ? `${Math.round(b - a)}` : '');
    });
    for (const e of names) svg.show(e, r.flat);
    svg.show(none, !r.flat);
  }
  stage.drawn(draw);
  stage.numbers(() => { const r = now(); return `**${Math.round(warm())} °C** | ${Math.round(h)} kJ | ${!r.flat ? 'no boiling' : h < r.from ? 'liquid' : h >= r.to ? 'all steam' : `${Math.round((h - r.from) / (r.to - r.from) * 100)}% steam`}`; });
  const near = (q) => { const r = now(), hit = r.flat ? [r.from, r.to].find((k) => Math.abs(k - q) < 50) : undefined; return limit(hit ?? q, 0, MOST); };
  stage.handle({ at: () => [X(h), Y(warm())], to: (x) => { h = near(plot.xAt(x)); }, axes: [{ label: 'Heat put in', min: 0, max: MOST, step: 10, get: () => h, set: (q) => { h = limit(q, 0, MOST); }, say: (q) => `${Math.round(q)} kilojoules` }] });
  stage.handle({ at: () => [RX, STOP(level)], to: (x, y) => { level = limit(Math.round((202 - y) / 18), 0, TABLE.length - 1); }, way: 'upright', axes: [{ label: 'Pressure', min: 0, max: TABLE.length - 1, step: 1, get: () => level, set: (q) => { level = Math.round(q); }, say: (q) => `${TABLE[Math.round(q)].p} bar` }] });
  const free = (f) => () => !stage.held && f(now());
  return {
    checks: { boiled: free((r) => level === 0 && h >= r.to - 12 && h <= r.to + 25), half: free((r) => r.flat && (r.to - r.from) * 2 <= TABLE[0].to - TABLE[0].from), gone: free((r) => !r.flat) },
    solve: { boiled: () => { level = 0; h = TABLE[0].to; stage.update(); }, half: () => { level = 5; stage.update(); }, gone: () => { level = 8; stage.update(); } },
  };
});
