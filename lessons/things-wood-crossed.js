// Three thin sheets of wood, glued, each turned along or across, and how the panel swells and bends in damp air. Each direction is calculated as layers
// that share one length and one bend: 12 000 and 800 N/mm² of stiffness, 0.005% and 0.37% of swelling for each percent of water. Chosen values, like beech.
visual('things-wood-crossed', (stage) => {
  const E1 = 12000, E2 = 800, S1 = 0.00005, S2 = 0.0037, T = 2, SIDE = 300, DRY = 8; // N/mm², per percent of water, mm
  const turned = [false, false, false]; let wet = DRY; // from the top down: false is along
  /** How much longer one direction gets, and how far it bends up at its ends [mm] over the side. way: 0 along, 1 across. */
  function grow(way) {
    let a = 0, b = 0, d = 0, n = 0, m = 0;
    turned.forEach((t, i) => { const along = Number(t) === way, E = along ? E1 : E2, s = (along ? S1 : S2) * (wet - DRY), z = (1 - i) * T; a += E * T; b += E * T * z; d += E * (T * z * z + T ** 3 / 12); n += E * T * s; m += E * T * z * s; });
    const det = a * d - b * b, e = (n * d - m * b) / det, k = (m * a - n * b) / det; // k > 0: the top is longer, and the ends go down
    return { e, up: -k * (SIDE / 2) ** 2 / 2 };
  }
  const W = 360, H = 322, svg = stage.svg(W, H, 'Three sheets of wood one above the other, and the panel that is glued from them');
  // The sheets. Along goes to the right and back, across to the right and front.
  const AX = 88, A = [38, -17], B = [38, 17], at = [44, 104, 164], point = (cx, cy, u, v) => `${round(cx + A[0] * u + B[0] * v, 1)} ${round(cy + A[1] * u + B[1] * v, 1)}`;
  const sheets = at.map((y, i) => { const back = svg.add('path', { d: `M${point(AX, y, -1, -1)}L${point(AX, y, 1, -1)}L${point(AX, y, 1, 1)}L${point(AX, y, -1, 1)}Z`, style: 'fill:var(--card);stroke:none' }), face = svg.add('path', { d: back.getAttribute('d'), class: 'b area bold' }); return { lines: svg.add('path', { class: 'b bold' }), face }; });
  svg.add('text', { x: 88, y: 222, class: 'middle' }, 'tap a sheet to turn it');
  svg.add('path', { d: 'M168 104h12m-6 -6l7 6l-7 6', class: 'f bold' });
  const PX = 272, PY = 112, panel = svg.add('path', { class: 'b area plain' }), grid = svg.add('path', { class: 'b bold' }), frame = svg.add('path', { class: 'f dashed' }), rim = svg.add('path', { class: 'b heavy' });
  const say1 = svg.add('text', { x: PX, y: 204, class: 'middle strong' });
  const T0 = 70, T1 = 336, TY = 258, X = (w) => T0 + (w - DRY) / 12 * (T1 - T0);
  svg.add('text', { x: 14, y: TY + 5 }, 'damp'); svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' }); const gone = svg.add('path', { class: 'a heavy' }), h = [svg.add('circle', { cy: TY, r: 15, class: 'a halo' }), svg.add('circle', { cy: TY, r: 9, class: 'a grip' })];
  svg.add('text', { x: 203, y: 290, class: 'middle' }, 'Swelling is drawn 6 times as strong.');
  const flat = () => { const a = grow(0), b = grow(1); return Math.abs(a.up) < 1 && Math.abs(b.up) < 1; };
  function draw() {
    sheets.forEach((s, i) => { let d = ''; for (let k = -3; k <= 3; k++) { const c = k * 0.28; d += turned[i] ? `M${point(AX, at[i], c, -0.9)}L${point(AX, at[i], c, 0.9)}` : `M${point(AX, at[i], -0.9, c)}L${point(AX, at[i], 0.9, c)}`; } svg.set(s.lines, { d }); });
    const a = grow(0), b = grow(1), k = 0.56, la = k * (1 + 6 * a.e) * 2, lb = k * (1 + 6 * b.e) * 2, lift = (u, v) => limit(a.up, -60, 60) * 0.55 * u * u + limit(b.up, -60, 60) * 0.55 * v * v;
    const pt = (u, v) => `${round(PX + 0.84 * (A[0] * u * la + B[0] * v * lb), 1)} ${round(PY + 0.84 * (A[1] * u * la + B[1] * v * lb) - lift(u, v), 1)}`;
    const line = (f) => `M${Array.from({ length: 13 }, (_, i) => f(i / 6 - 1)).join('L')}`, edge = `${line((t) => pt(t, -1))}${line((t) => pt(1, t)).replace('M', 'L')}${line((t) => pt(-t, 1)).replace('M', 'L')}${line((t) => pt(-1, -t)).replace('M', 'L')}Z`;
    svg.set(panel, { d: edge }); svg.set(rim, { d: edge }); let g = ''; for (let i = -3; i <= 3; i++) g += turned[0] ? line((t) => pt(i * 0.28, t * 0.96)) : line((t) => pt(t * 0.96, i * 0.28)); svg.set(grid, { d: g });
    const q = (u, v) => `${round(PX + 0.84 * 1.12 * (A[0] * u + B[0] * v), 1)} ${round(PY + 0.84 * 1.12 * (A[1] * u + B[1] * v), 1)}`; svg.set(frame, { d: `M${q(-1, -1)}L${q(1, -1)}L${q(1, 1)}L${q(-1, 1)}Z` });
    svg.set(say1, {}, wet === DRY ? 'dry and flat' : !flat() ? 'it bends' : Math.max(a.e, b.e) > 0.01 ? 'flat, but wider' : 'flat, nearly the same');
    svg.set(gone, { d: `M${T0} ${TY}H${round(X(wet), 1)}` }); for (const e of h) svg.set(e, { cx: X(wet) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Water: [a:${wet}%] | 300 mm grow by **${say(grow(0).e * SIDE, 1)} mm** and **${say(grow(1).e * SIDE, 1)} mm** | Bend: ${say(Math.max(Math.abs(grow(0).up), Math.abs(grow(1).up)), 0)} mm`);
  const setW = (v) => { wet = limit(Math.round(v), DRY, 20); }, turn = (i) => { turned[i] = !turned[i]; };
  stage.handle({ at: () => [X(wet), TY], way: 'sideways', to: (x) => setW(DRY + (x - T0) / (T1 - T0) * 12), axes: [{ label: 'Water in the wood', min: DRY, max: 20, step: 1, get: () => wet, set: setW, say: (v) => `${v}%` }] });
  stage.tap((x, y) => { const i = at.findIndex((cy) => Math.abs(x - AX) / 82 + Math.abs(y - cy) / 40 < 1.02 && Math.abs(y - cy) <= 30); if (i >= 0) { turn(i); stage.update(); } });
  stage.buttons([['Top', () => turn(0)], ['Middle', () => turn(1)], ['Bottom', () => turn(2)]]);
  const same = () => turned.every((t) => t === turned[0]), go = (list, w) => () => { list.forEach((t, i) => { turned[i] = t; }); wet = w; stage.update(); };
  return {
    checks: { one: () => !stage.held && same() && wet >= 18, bend: () => !stage.held && turned[0] !== turned[2] && wet >= 18, cross: () => !stage.held && turned[0] === turned[2] && turned[1] !== turned[0] && wet >= 18 },
    solve: { one: go([false, false, false], 20), bend: go([false, false, true], 20), cross: go([false, true, false], 20) },
    film: { one: async (f) => { await f.set(0, 20); }, bend: async (f) => { await f.press('Bottom', 0.8); }, cross: async (f) => { await f.press('Bottom', 0.3); await f.press('Middle', 0.8); } },
  };
});
