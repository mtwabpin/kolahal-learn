// A beam that a finger bends until it breaks, and the cracked section in balance: how deep the concrete is pressed, whether the steel yields, and the moment it bears.
visual('engineering-concrete-bars', (stage) => {
  // 300 mm wide, the steel 450 mm from the top, in bars of 20 mm. Concrete as in EN 1992-1-1, 3.1.7: a parabola up to 0.2% strain, then 30 MPa up to 0.35%. Steel: 200 GPa, and it yields at 500 MPa. Curvature in 1/km.
  const B = 300, D = 450, ONE = Math.PI * 100, FC = 30, FY = 500, ES = 200000, FULL = 0.002, LAST = 0.0035;
  let bars = 3, bend = 0, broken = false;
  /** Force and moment of the pressed concrete about the neutral axis, for a strain at the top and a depth x: the integrals of the stress. */
  function concrete(top, x) {
    const f = B * FC * x, u = top / FULL;
    if (u <= 1) return [f * (u - u * u / 3), f * x * (2 * u / 3 - u * u / 4)];
    return [f * (1 - 1 / (3 * u)), f * x * (0.5 - 1 / (12 * u * u))];
  }
  /** The section bent by [k]: the depth x at which the pressed concrete is as strong as the pull of the steel. */
  function section(k, n = bars) {
    const c = k * 1e-6, steel = (x) => Math.min(FY, ES * c * (D - x));
    let a = 0, b = D;
    for (let i = 0; i < 40; i++) { const x = (a + b) / 2; if (concrete(c * x, x)[0] > n * ONE * steel(x)) b = x; else a = x; }
    const [f, m] = concrete(c * a, a);
    return { x: a, top: c * a, strain: c * (D - a), stress: steel(a), moment: (m + f * (D - a)) / 1e6 };
  }
  const ends = new Map();
  /** The curvature at which the concrete at the top is crushed. */
  function last(n = bars) { if (!ends.has(n)) { let a = 1, b = 200; for (let i = 0; i < 40; i++) { const k = (a + b) / 2; if (section(k, n).top > LAST) b = k; else a = k; } ends.set(n, a); } return ends.get(n); }

  const W = 360, H = 326, LEFT = 22, LONG = 316, TOP = 26, HIGH = 32, svg = stage.svg(W, H, 'A bent beam, its cross section, and the moment it bears against how far it is bent');
  const beam = svg.add('path', { class: 'f area' }), cracks = svg.add('path', { class: 'c bold', style: 'fill:none' }), crush = svg.add('path', { class: 'a solid plain' }), rod = svg.add('path', { class: 'e bold', style: 'fill:none' });
  for (const x of [LEFT + 6, LEFT + LONG - 6]) svg.add('path', { d: `M${x} ${TOP + HIGH + 2}l-9 15h18Z`, class: 'd area' });
  const halo = svg.add('circle', { cx: 180, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 180, r: 8, class: 'b grip' });
  // The section: 300 by 500 mm.
  const SX = 20, SY = 174, MM = 0.25, cut = svg.group();
  cut.add('rect', { x: SX, y: SY, width: B * MM, height: 500 * MM, class: 'f area' });
  const pressed = cut.add('rect', { x: SX, y: SY, width: B * MM, class: 'a area plain' }), axis = cut.add('path', { class: 'a dashed bold' }), dots = Array.from({ length: 18 }, () => cut.add('circle', { r: 2.8 }));
  svg.add('text', { x: SX + B * MM / 2, y: SY + 142, class: 'middle' }, 'cross section');
  const plot = stage.plot({ svg, x: [0, 60], y: [0, 800], box: [150, 160, 346, 292], xStep: 20, yStep: 200 });
  svg.add('text', { x: 112, y: 150 }, 'moment it bears, in kN·m');
  svg.add('text', { x: 346, y: 322, class: 'end' }, 'how far it is bent');
  const before = plot.inside.add('path', { class: 'f bold', style: 'fill:none;stroke-opacity:.6' }), edge = plot.inside.add('path', { class: 'c', style: 'stroke-width:9;stroke-linecap:round' }), line = plot.points([[0, 0]], 'e bold'), dot = plot.inside.add('circle', { r: 6, class: 'e dot' });
  const seen = {};
  const curve = (to, n = bars) => Array.from({ length: 41 }, (_, i) => { const k = to * (i / 40) ** 1.5; return [k, k ? section(k, n).moment : 0]; });

  const PX = 0.7, sag = () => bend * PX + (broken ? 10 : 0), dip = (x) => { const s = (x - LEFT) / LONG; return broken ? sag() * (1 - Math.abs(2 * s - 1)) : sag() * Math.sin(Math.PI * s); };
  stage.drawn(() => {
    const now = bend ? section(bend) : { x: 0, top: 0, strain: 0, stress: 0, moment: 0 }, xs = Array.from({ length: 41 }, (_, i) => LEFT + LONG * i / 40), p = (x, y) => `${round(x, 1)} ${round(y + dip(x), 1)}`;
    svg.set(beam, { d: `M${xs.map((x) => p(x, TOP)).join('L')}L${[...xs].reverse().map((x) => p(x, TOP + HIGH)).join('L')}Z` });
    svg.set(rod, { d: `M${xs.slice(1, -1).map((x) => p(x, TOP + HIGH * 0.9)).join('L')}` });
    // Cracks reach up to the neutral axis.
    const up = (1 - Math.min(now.x || D, D) / 500) * HIGH, cs = bend > 1 ? [-84, -56, -28, 0, 28, 56, 84] : [];
    svg.set(cracks, { d: cs.map((d) => { const x = 180 + d, r = up * (1 - Math.abs(d) / 260), w = bend * 0.035; return `M${p(x - w, TOP + HIGH)}L${p(x, TOP + HIGH - r)}L${p(x + w, TOP + HIGH)}`; }).join('') });
    svg.set(crush, { d: broken ? `M${p(160, TOP)}L${p(168, TOP + 7)}L${p(173, TOP + 2)}L${p(180, TOP + 12)}L${p(188, TOP + 2)}L${p(193, TOP + 7)}L${p(200, TOP)}Z` : '' });
    for (const e of [halo, grip]) svg.set(e, { cy: TOP + HIGH + 16 + sag() });
    svg.set(pressed, { height: now.x * MM, style: `fill-opacity:${round(0.15 + Math.min(1, now.top / LAST) * 0.5, 2)}` });
    svg.set(axis, { d: bend ? `M${SX - 6} ${SY + now.x * MM}h${B * MM + 12}` : '' });
    const rows = Math.ceil(bars / 6), yields = now.stress > FY - 0.01;
    dots.forEach((e, i) => { svg.show(e, i < bars); const r = Math.floor(i / 6), many = Math.min(6, bars - r * 6); svg.set(e, { cx: SX + B * MM / 2 + (i % 6 - (many - 1) / 2) * 11, cy: SY + D * MM + (r - (rows - 1) / 2) * 7, class: `${yields ? 'c' : 'e'} solid plain` }); });
    // The beams that broke before stay as gray lines, each with a red end.
    const old = Object.keys(seen).map(Number).filter((n) => broken || n !== bars).map((n) => curve(last(n), n).map(([k, m]) => `${round(plot.X(k), 1)} ${round(plot.Y(m), 1)}`));
    svg.set(before, { d: old.map((l) => `M${l.join('L')}`).join('') });
    svg.set(edge, { d: old.map((l) => `M${l.at(-1)}h0`).join('') });
    line.redo(curve(bend || 0.001));
    svg.set(dot, { cx: plot.X(bend), cy: plot.Y(now.moment) });
  });
  stage.numbers(() => {
    if (!bend) return '[e:steel] 0 MPa | [a:concrete at the top] 0%';
    const s = section(bend);
    return `[e:steel] ${Math.round(s.stress)} MPa${s.stress > FY - 0.01 ? ', [c:yields]' : ''} | ${broken ? `[c:broken] at ${Math.round(s.moment)} kN·m` : `[a:concrete at the top] ${(s.top * 100).toFixed(2)}%`}`;
  });
  // A broken beam stays so until there is another one. The place at which it broke is kept.
  const set = (v) => { if (broken) return; bend = limit(snap(v, 0.5), 0, 60); if (bend >= last()) { bend = last(); broken = true; seen[bars] = true; } };
  const again = () => { [bend, broken] = [0, false]; };
  stage.handle({ at: () => [180, TOP + HIGH + 16 + sag()], to: (x, y) => set((y - TOP - HIGH - 16) / PX), way: 'upright', axes: [{ label: 'How far it is bent', min: 0, max: 60, step: 0.5, get: () => bend, set, say: (v) => say(v, 1) }] });
  stage.stepper({ label: 'Steel bars', color: 'e', min: 3, max: 18, step: 3, get: () => bars, set: (v) => { bars = v; again(); } });
  stage.buttons([['New beam', again]]);
  const solve = (n) => () => { bars = n; again(); set(60); stage.update(); }, film = (n) => async (f) => { if (bars !== n) await f.set(1, n); await f.set(0, Math.min(60, last(n) + 3)); await f.wait(1.2); };
  return {
    checks: { few: () => broken && bars === 3, many: () => broken && bars === 18, even: () => broken && bars === 12 },
    solve: { few: solve(3), many: solve(18), even: solve(12) },
    film: { few: film(3), many: film(18), even: film(12) },
  };
});
