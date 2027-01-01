// A book fixed on an axle at an angle. Its angular momentum points along the axle only when the axle is one of the book's own axes; else it leans, goes around with the book, and the bearings have to push.
visual('physics-tops-book-axle', (stage) => {
  const MASS = 1, LONG = 0.3, SHORT = 0.2, RATE = 5 * TAU, APART = 0.4; // kg, m, radians in a second, and the distance of the bearings in m
  const W = 360, H = 318, CX = 180, CY = 168, UNIT = 520, TOP = 50, LOW = 286; // UNIT: units of the drawing for a meter
  const ALONG = MASS * SHORT ** 2 / 12, ACROSS = MASS * LONG ** 2 / 12; // moments of inertia of a thin plate: about its long axis, and about its short one
  let tilt = 25, turn = 0, spins = false, turned = 0, first = null; // tilt: degrees between the long side and the axle
  const rad = () => tilt / 360 * TAU;
  /** The angular momentum: along the axle, and across it in the book's plane (toward the side where the long end leans). */
  const L = () => { const c = Math.cos(rad()), s = Math.sin(rad()); return { up: RATE * (ALONG * c * c + ACROSS * s * s), side: RATE * (ALONG - ACROSS) * s * c }; };
  const push = () => RATE * Math.abs(L().side) / APART; // newtons on each bearing

  const svg = stage.svg(W, H, 'A book on an upright axle that turns in two bearings, with an arrow for its angular momentum and arrows for the push of the bearings');
  for (const y of [TOP, LOW]) svg.add('ellipse', { cx: CX, cy: y, rx: 60, ry: 15, class: 'f dashed', style: 'stroke-opacity:.35' });
  const axle = svg.add('path', { d: `M${CX} ${TOP - 12}V${LOW + 14}`, class: 'f heavy' });
  const book = svg.add('path', { class: 'b area bold' }), spine = svg.add('path', { class: 'b heavy' }), way = svg.add('path', { class: 'b dashed' }), axle2 = svg.add('path', { class: 'f dashed', d: `M${CX} ${TOP}V${LOW}`, style: 'stroke-opacity:.8' });
  const cone = svg.add('ellipse', { class: 'a dashed', style: 'stroke-opacity:.7' }), arrow = svg.arrow('a heavy'), name = svg.add('text', { class: 'a strong middle' }, 'L');
  const pushes = [TOP, LOW].map((y) => { svg.add('rect', { x: CX - 9, y: y - 9, width: 18, height: 18, rx: 5, class: 'f dot', style: 'fill:var(--muted)' }); return svg.arrow('c heavy'); });
  svg.add('text', { x: CX, y: 22, class: 'middle' }, 'axle');
  const word = svg.add('text', { class: 'c middle', y: TOP - 20 }, 'push');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  /** A place in the turning frame on the picture: across the axle in the book's plane, and up. Seen a little from above. */
  const at = (side, up) => [CX + side * Math.cos(turn), CY - up - side * Math.sin(turn) * 0.25];
  const end = () => [CX + LONG / 2 * UNIT * Math.sin(rad()), CY - LONG / 2 * UNIT * Math.cos(rad())];
  stage.drawn(() => {
    const c = Math.cos(rad()), s = Math.sin(rad()), a = LONG / 2 * UNIT, b = SHORT / 2 * UNIT, p = (u, v) => at(u * a * s - v * b * c, u * a * c + v * b * s).map((x) => round(x, 1)).join(' ');
    svg.set(book, { d: `M${p(1, 1)}L${p(1, -1)}L${p(-1, -1)}L${p(-1, 1)}Z` }); svg.set(spine, { d: `M${p(1, 1)}L${p(-1, 1)}` }); svg.set(way, { d: `M${p(1, 0)}L${p(-1, 0)}` });
    const l = L(), K = 100 / (ACROSS * RATE), tip = at(l.side * K, l.up * K);
    arrow.to(CX, CY, ...tip, 14);
    svg.set(name, { x: tip[0] + (Math.abs(l.side) < 1e-4 ? 15 : tip[0] < CX - 2 ? -13 : 13), y: tip[1] + 6 });
    svg.set(cone, { cx: CX, cy: CY - l.up * K, rx: Math.abs(l.side * K), ry: Math.abs(l.side * K) * 0.25 }); svg.show(cone, Math.abs(l.side) > 1e-4);
    const f = push() * 11, [x1, y1] = at(1, 0).map((v, i) => v - [CX, CY][i]);
    // The upper end leans outward and is flung that way, so the upper bearing pushes it back.
    [[TOP, -1], [LOW, 1]].forEach(([y, sign], i) => { if (f > 1) pushes[i].to(CX + sign * x1 * 12, y + sign * y1 * 12, CX + sign * x1 * (12 + f), y + sign * y1 * (12 + f), 12); else pushes[i].show(false); });
    svg.show(word, f > 20 && !spins); svg.set(word, { x: CX - 14 - f / 2, y: TOP - 11 });
    const [hx, hy] = end();
    for (const e of [halo, grip]) { svg.set(e, { cx: hx, cy: hy }); svg.show(e, !spins); }
  });
  stage.numbers(() => `[b:tilt] ${Math.round(tilt)}° | [c:each bearing pushes] ${push() < 0.005 ? '0' : `≈ ${say(push(), 1)}`} N`);
  const rest = () => tilt === 0 || tilt === 90;
  const set = (v) => { v = Math.round(v); tilt = v < 3 ? 0 : v > 87 ? 90 : v; };
  const handle = stage.handle({
    at: end, to: (x, y) => { set(limit(Math.atan2(x - CX, CY - y) * 360 / TAU, 0, 90)); },
    axes: [{ label: 'Angle between the long side of the book and the axle', min: 0, max: 90, step: 1, get: () => tilt, set, say: (v) => `${Math.round(v)} degrees` }],
  });
  const motion = stage.motion((s) => { turn += s * 2.2; turned += s * 2.2; stage.update(); }, { go: false });
  const spin = () => { spins = !spins; handle.show(!spins); if (!spins) { turn = 0; motion.rest(); } else if (stage.calm) { turn = 2.4; turned = TAU; } else { turned = 0; motion.go(); } };
  stage.buttons([[() => spins ? 'Stop' : 'Turn it', spin]]);
  const still = () => !stage.held && !spins, mark = () => { if (still() && rest() && first === null) first = tilt; };
  const halt = () => { if (spins) spin(); };
  return {
    checks: { turn: () => spins && turned >= TAU && !rest(), worst: () => still() && Math.abs(tilt - 45) <= 2, quiet: () => { mark(); return still() && rest(); }, other: () => still() && rest() && first !== null && tilt !== first },
    solve: { turn: () => { if (!spins) spin(); stage.update(); }, worst: () => { halt(); tilt = 45; stage.update(); }, quiet: () => { halt(); first = null; tilt = 0; stage.update(); }, other: () => { halt(); tilt = first === 90 ? 0 : 90; stage.update(); } },
    film: { turn: async (film) => { await film.press('Turn it', 3.2); }, worst: async (film) => { await film.press('Stop', 0.4); await film.set(0, 45); await film.wait(0.5); }, other: async (film) => { if (spins) await film.press('Stop', 0.4); await film.set(0, first === 90 ? 0 : 90); await film.wait(0.5); } },
  };
});
