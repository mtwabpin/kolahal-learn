// Moody's chart, and under it the wall of the pipe magnified: a finger pulls the point, and the grains of the wall drown in the calm layer or stick out of it.
visual('engineering-pipes-moody', (stage) => {
  const LAMINAR = 2300, FULL = 4000, RELMAX = 0.05;
  let logRe = 4.6, rel = 0.002; // log10 of the Reynolds number; roughness as a part of the diameter
  const colebrook = (re, r) => { let q = 6; for (let i = 0; i < 40; i++) q = -2 * Math.log10(r / 3.7 + 2.51 * q / re); return 1 / (q * q); };
  /** The factor for a finished rough pipe, which no longer depends on Re: Colebrook's equation without its second part. */
  const rough = (r) => 1 / (2 * Math.log10(r / 3.7)) ** 2;
  const factor = (re, r) => (re <= LAMINAR ? 64 / re : re < FULL ? null : colebrook(re, r));
  /** The way back: which roughness belongs to a factor f at re. */
  const relOf = (re, f) => limit(3.7 * (10 ** (-1 / (2 * Math.sqrt(f))) - 2.51 / (re * Math.sqrt(f))), 0, RELMAX);
  const re = () => 10 ** logRe, f = () => factor(re(), rel);
  /** The grains' height in units of the calm layer at the wall, which is 5 ν/u* thick with u* = v √(f/8). */
  const stick = () => { const q = f(); return q && re() > LAMINAR ? re() * Math.sqrt(q / 8) * rel / 5 : null; };
  const flat = () => rel > 0 && re() >= FULL && f() / rough(rel) < 1.01;

  const W = 360, H = 318, box = [40, 24, 304, 196], LO = 2.8, HI = 8, FL = Math.log10(0.0055), FH = Math.log10(0.1);
  const X = (l) => box[0] + (l - LO) / (HI - LO) * (box[2] - box[0]), Y = (v) => box[3] - (Math.log10(v) - FL) / (FH - FL) * (box[3] - box[1]);
  const svg = stage.svg(W, H, 'A chart of the friction factor against the Reynolds number, both on scales of powers of ten, with a point to pull. Under it the wall of the pipe, magnified');
  for (let e = 3; e <= 8; e++) { svg.add('path', { d: `M${X(e)} ${box[1]}V${box[3]}`, class: 'grid' }); svg.add('text', { x: X(e), y: box[3] + 16, class: 'middle' }, `10${'³⁴⁵⁶⁷⁸'[e - 3]}`); }
  for (const v of [0.01, 0.02, 0.05, 0.1]) { svg.add('path', { d: `M${box[0]} ${Y(v)}H${box[2]}`, class: 'grid' }); svg.add('text', { x: box[0] - 5, y: Y(v) + 4, class: 'end' }, v); }
  svg.add('path', { d: `M${box[0]} ${box[1]}V${box[3]}H${box[2]}`, class: 'axis' });
  svg.add('text', { x: 8, y: 14 }, 'friction factor f');
  svg.add('text', { x: 240, y: 14, class: 'middle' }, 'against Re');
  svg.add('text', { x: 312, y: 14, class: 'b' }, 'ε/D');
  const path = (from, to, g) => `M${Array.from({ length: 41 }, (_, k) => { const l = from + (to - from) * k / 40; return `${round(X(l), 1)} ${round(Y(g(10 ** l)), 1)}`; }).join('L')}`;
  const L1 = Math.log10(LAMINAR), L2 = Math.log10(FULL);
  svg.add('path', { d: `M${X(L1)} ${box[1]}H${X(L2)}V${box[3]}H${X(L1)}Z`, class: 'f area plain', style: 'fill-opacity:.15' });
  svg.add('path', { d: path(LO, L1, (n) => 64 / n), class: 'd bold' });
  for (const r of [0, 1e-4, 1e-3, 1e-2, 5e-2]) svg.add('path', { d: path(L2, HI, (n) => colebrook(n, r)), class: r ? 'f' : 'f bold' });
  for (const [r, t] of [[0, 'smooth'], [1e-4, '0.0001'], [1e-3, '0.001'], [1e-2, '0.01'], [5e-2, '0.05']]) svg.add('text', { x: 311, y: Y(colebrook(1e8, r)) + 4, class: 'b' }, t);
  const own = svg.add('path', { class: 'b bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  // The wall: grains of sand with fixed sizes, and over them the layer where the flow is calm.
  const BASE = 306, TALL = 46;
  const calm = svg.add('path', { class: 'a area plain' }), rim = svg.add('path', { class: 'a dashed bold' }), grains = svg.add('path', { class: 'b area bold' });
  svg.add('path', { d: `M12 ${BASE}H348`, class: 'f heavy' });
  const said = svg.add('text', { x: 180, y: 240, class: 'middle' });
  let seed = 11;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, SIZES = Array.from({ length: 21 }, () => 0.7 + 0.3 * chance());
  function draw() {
    const q = f(), n = re(), s = stick(), y = q ? Y(q) : Y(0.034);
    svg.set(own, { d: n >= FULL ? path(L2, HI, (m) => colebrook(m, rel)) : '' });
    for (const e of [halo, grip]) svg.set(e, { cx: X(logRe), cy: y });
    // Magnified so that the larger of the two fills the picture.
    const grain = s === null ? 14 : s < 1 ? TALL * s : TALL, layer = s === null ? 0 : s < 1 ? TALL : TALL / s;
    svg.show(calm, layer > 0);
    svg.show(rim, layer > 0);
    svg.set(calm, { d: `M12 ${BASE}V${BASE - layer}H348V${BASE}Z` });
    svg.set(rim, { d: `M12 ${BASE - layer}H348` });
    svg.show(grains, rel > 0);
    svg.set(grains, { d: SIZES.map((k, i) => { const h = Math.max(0.6, grain * k); return `M${14 + i * 16} ${BASE}C${14 + i * 16} ${round(BASE - h * 1.33, 1)} ${28 + i * 16} ${round(BASE - h * 1.33, 1)} ${28 + i * 16} ${BASE}`; }).join('') });
    svg.set(said, {}, n <= LAMINAR ? 'laminar: the grains change nothing' : q === null ? 'changing: no fixed value here' : rel === 0 ? 'a wall without any grains' : flat() ? 'the grains stick far out of the calm layer' : s < 1 ? 'the grains lie within the calm layer' : 'the grains begin to stick out');
  }
  stage.drawn(draw);
  const power = (l) => { const e = Math.floor(l + 1e-9); return `${say(10 ** (l - e), 1)} · 10${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]}`; };
  stage.numbers(() => `Re ≈ ${power(logRe)} | f ${f() ? `≈ ${f().toFixed(4)}` : 'not fixed'} | [b:ε/D] ${rel === 0 ? '= 0' : `≈ ${rel < 0.001 ? rel.toFixed(5) : rel.toFixed(4)}`}`);
  const setRe = (l) => { logRe = limit(snap(l, 0.05), 2.95, HI); };
  // For the keyboard the roughness goes in powers of ten, and its lowest step is a smooth wall.
  const STEPS = -6, toStep = () => (rel < 1.01e-6 ? STEPS : Math.log10(rel)), setStep = (l) => { rel = l <= STEPS + 0.01 ? 0 : Math.min(RELMAX, 10 ** l); };
  stage.handle({
    at: () => [X(logRe), f() ? Y(f()) : Y(0.034)],
    to: (x, y) => {
      setRe(LO + (x - box[0]) / (box[2] - box[0]) * (HI - LO));
      if (re() >= FULL) { const r = relOf(re(), 10 ** (FL + (box[3] - y) / (box[3] - box[1]) * (FH - FL))); rel = r < 1e-6 ? 0 : r; }
    },
    axes: [{ label: 'Reynolds number', min: 2.95, max: HI, step: 0.05, get: () => logRe, set: setRe, say: (l) => power(l) },
      { label: 'Roughness of the wall', min: STEPS, max: Math.log10(RELMAX), step: 0.05, get: toStep, set: setStep, say: () => (rel ? `${say(rel, 5)} of the diameter` : 'smooth') }],
  });
  const go = (l, r) => () => { logRe = l; rel = r; stage.update(); };
  return {
    checks: {
      laminar: () => !stage.held && re() <= LAMINAR,
      smooth: () => !stage.held && Math.abs(logRe - 5) < 0.06 && f() < 0.0184,
      rough: () => !stage.held && flat(),
    },
    solve: { laminar: go(3, rel), smooth: go(5, 0), rough: go(7, 0.002) },
  };
});
