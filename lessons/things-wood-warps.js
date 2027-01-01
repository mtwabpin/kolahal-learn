// A board cut out of a log, and how it changes as it dries. Beech shrinks by 5.1% across its rings and by 11.0% along them from 30% moisture to 0%. Each
// place moves as r(1 - R) and angle(1 - T)/(1 - R), which has these two shrinkages everywhere and no stress. Drawn 3 times as strong.
visual('things-wood-warps', (stage) => {
  const LOG = 11, WIDE = 4, THICK = 1, MORE = 3, FULL = 30; // cm: the log's radius, half the board's width, half its thickness
  let cx = 0, cy = 3, wet = 30;
  const share = (k) => [0.051, 0.11].map((s) => s * k * (FULL - wet) / FULL);
  const pith = () => Math.abs(cx) < WIDE && Math.abs(cy) < THICK;
  /** Where the place x, y of the log is when the board is dry, with the shrinkage k times as strong. */
  function moved(x, y, k) {
    const [R, T] = share(k), way = Math.hypot(cx, cy) < 0.01 ? Math.PI / 2 : pith() && Math.abs(cx) < 2.5 ? (cy < 0 ? -1 : 1) * Math.PI / 2 : Math.atan2(cy, cx);
    let a = Math.atan2(y, x) - way; a = a - TAU * Math.round(a / TAU);
    const r = Math.hypot(x, y) * (1 - R), b = way + a * (1 - T) / (1 - R);
    return [r * Math.cos(b), r * Math.sin(b)];
  }
  /** The board's net of places, dry, with its middle at 0 and laid level. */
  function dry(k, nx = 24, ny = 4) {
    const at = (u, v) => moved(cx - WIDE + 2 * WIDE * u, cy - THICK + 2 * THICK * v, k), ends = [at(0, 0.999), at(1, 0.999)], tilt = Math.atan2(ends[1][1] - ends[0][1], ends[1][0] - ends[0][0]);
    const mid = [(ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2], [c, s] = [Math.cos(tilt), Math.sin(tilt)];
    const turn = ([x, y]) => [(x - mid[0]) * c + (y - mid[1]) * s, -(x - mid[0]) * s + (y - mid[1]) * c];
    return { at: (u, v) => turn(at(u, v)), nx, ny };
  }
  const sizes = () => { const b = dry(1), e0 = b.at(0, 0.999), e1 = b.at(1, 0.999), m = b.at(0.5, 0.999); return { wide: Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), cup: (e0[1] + e1[1]) / 2 - m[1] }; };
  const W = 360, H = 322, LX = 96, LY = 100, U = 8, svg = stage.svg(W, H, 'The end of a log with its rings, a board marked in it, and the same board as it dries');
  svg.add('circle', { cx: LX, cy: LY, r: LOG * U + 4, style: 'fill:color-mix(in srgb, var(--warn) 30%, var(--muted));stroke:none' }); svg.add('circle', { cx: LX, cy: LY, r: LOG * U, style: 'fill:var(--card);stroke:none' }); svg.add('circle', { cx: LX, cy: LY, r: LOG * U, class: 'b area plain' });
  for (let i = 1; i < 11; i++) svg.add('circle', { cx: LX, cy: LY, r: i * U, class: 'b', style: 'stroke-opacity:.6' });
  svg.add('circle', { cx: LX, cy: LY, r: 2.5, class: 'b solid plain' });
  const mark = svg.add('rect', { width: 2 * WIDE * U, height: 2 * THICK * U, rx: 1, class: 'd area heavy' }), h1 = [svg.add('circle', { r: 15, class: 'd halo' }), svg.add('circle', { r: 9, class: 'd grip' })];
  // The board, enlarged.
  const BX = 180, BY = 236, V = 27, before = svg.add('rect', { x: BX - WIDE * V, y: BY - THICK * V, width: 2 * WIDE * V, height: 2 * THICK * V, class: 'f dashed' });
  const board = svg.add('path', { class: 'b area plain' }), edge = svg.add('path', { class: 'b bold' }), rings = svg.add('path', { class: 'b', style: 'stroke-opacity:.8' });
  const note = svg.add('text', { x: 206, y: 40, class: 'strong' }), note2 = svg.add('text', { x: 206, y: 60 }); svg.add('text', { x: 206, y: 96 }, 'The bend is drawn'); svg.add('text', { x: 206, y: 113 }, '3 times as strong.');
  const T0 = 104, T1 = 336, TY = 300, XT = (w) => T0 + (FULL - w) / 24 * (T1 - T0);
  svg.add('text', { x: 14, y: TY + 5 }, 'wet'); svg.add('text', { x: 40, y: TY + 5 }, 'to dry'); svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' });
  const gone = svg.add('path', { class: 'a heavy' }), h2 = [svg.add('circle', { cy: TY, r: 15, class: 'a halo' }), svg.add('circle', { cy: TY, r: 9, class: 'a grip' })];
  function draw() {
    svg.set(mark, { x: LX + (cx - WIDE) * U, y: LY - (cy + THICK) * U }); for (const e of h1) svg.set(e, { cx: LX + cx * U, cy: LY - cy * U });
    const b = dry(MORE); let cells = '', out = '';
    // In small pieces, so that a split through the pith opens.
    const NX = 48, NY = 8, q = (i, j) => b.at(limit(i / NX, 0.0001, 0.9999), limit(j / NY, 0.0001, 0.9999)), near = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]) < 0.62;
    const thick = (b.at(0, 0.999)[1] - b.at(0, 0.001)[1] + b.at(1, 0.999)[1] - b.at(1, 0.001)[1]) / 2, p = ([x, y]) => `${round(BX + x * V, 1)} ${round(BY - (y + thick / 2) * V, 1)}`; // its ends stay level with the outline
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const k = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]; if (k.every((a, n) => near(a, k[(n + 1) % 4]))) cells += `M${k.map((a) => p(a)).join('L')}Z`; }
    const rim = []; for (let i = 0; i <= NX; i++) rim.push(q(i, 0)); for (let j = 1; j <= NY; j++) rim.push(q(NX, j)); for (let i = NX - 1; i >= 0; i--) rim.push(q(i, NY)); for (let j = NY - 1; j >= 0; j--) rim.push(q(0, j));
    rim.forEach((a, i) => { out += `${i && near(a, rim[i - 1]) ? 'L' : 'M'}${p(a)}`; });
    let lines = ''; for (let r = 1; r < 14; r++) { let pen = false, old = null; for (let k = 0; k <= 240; k++) { const a = k / 240 * TAU, u = (r * Math.cos(a) - cx + WIDE) / (2 * WIDE), v = (r * Math.sin(a) - cy + THICK) / (2 * THICK); if (u < 0 || u > 1 || v < 0 || v > 1) { pen = false; continue; } const at = b.at(u, v); lines += `${pen && near(at, old) ? 'L' : 'M'}${p(at)}`; pen = true; old = at; } }
    svg.set(board, { d: cells, style: 'stroke:none' }); svg.set(edge, { d: out }); svg.set(rings, { d: lines });
    const s = sizes(), dried = wet <= 28;
    svg.set(note, {}, !dried ? 'fresh and flat' : pith() ? 'it splits' : Math.abs(s.cup) < 0.02 ? 'nearly flat' : 'it cups');
    svg.set(note2, {}, !dried ? 'not dried yet' : pith() ? 'around the pith' : `hollow: ${say(Math.abs(s.cup) * 10, 1)} mm`);
    svg.set(gone, { d: `M${T0} ${TY}H${round(XT(wet), 1)}` }); for (const e of h2) svg.set(e, { cx: XT(wet) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Water in the wood: [a:${wet}%] | Width: 80 mm, now **${pith() && wet < 28 ? 'split' : `${say(sizes().wide * 10, 1)} mm`}**`);
  function put(x, y) { // the board stays inside the log
    const lim = Math.sqrt(LOG ** 2 - WIDE ** 2) - THICK - 0.1; cy = limit(round(y, 1), -lim, lim); const room = Math.sqrt(LOG ** 2 - (Math.abs(cy) + THICK) ** 2) - WIDE; cx = limit(round(x, 1), -room, room);
    if (Math.abs(cy) < 0.5) cy = 0; if (Math.abs(cx) < 0.5) cx = 0;
  }
  const setW = (v) => { wet = limit(Math.round(v), 6, FULL); };
  stage.handle({ at: () => [LX + cx * U, LY - cy * U], to: (x, y) => put((x - LX) / U, (LY - y) / U), axes: [{ label: 'The board in the log, sideways', min: -6.9, max: 6.9, step: 0.5, get: () => cx, set: (v) => put(v, cy), say: (v) => `${say(v, 1)} cm from the middle` }, { label: 'The board in the log, up and down', min: -9, max: 9, step: 0.5, get: () => cy, set: (v) => put(cx, v), say: (v) => `${say(v, 1)} cm from the middle` }] });
  stage.handle({ at: () => [XT(wet), TY], way: 'sideways', to: (x) => setW(FULL - (x - T0) / (T1 - T0) * 24), axes: [{ label: 'Dry the board', min: 6, max: FULL, step: 1, get: () => FULL + 6 - wet, set: (v) => setW(FULL + 6 - v), say: () => `${wet}% water` }] });
  const go = (x, y, w) => () => { put(x, y); wet = w; stage.update(); };
  return {
    checks: { cup: () => !stage.held && cy >= 5 && wet <= 10 && sizes().cup > 0.05, flat: () => !stage.held && !pith() && wet <= 10 && Math.abs(sizes().cup) < 0.02, split: () => !stage.held && pith() && wet <= 10 },
    solve: { cup: go(0, 6, 8), flat: go(5.5, 0, 8), split: go(0, 0, 8) },
  };
});
