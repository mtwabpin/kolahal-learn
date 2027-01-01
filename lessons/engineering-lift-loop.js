// A loop in the air around a wing. Going around it once, one adds up how much the air helps or hinders: the circulation, which gives the lift.
visual('engineering-lift-loop', (stage) => {
  const SPEED = 40, AIR = 1.2, DEG = TAU / 360, W = 360, H = 268, PX = 30, CHORD = 4.03; // m/s, kg/m³, units for 1 of the wing's plane; the wing is 1 m long
  let tilt = 4, x0 = 64, y0 = 62, x1 = 268, y1 = 196, phase = 0; // two corners of the loop
  // The flow: a circle in a stream, bent into the shape of a wing (Joukowski), as in things-airplane-wing. Complex numbers are [real, imaginary].
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], add = ([a, b], [c, d]) => [a + c, b + d], over = ([a, b], [c, d]) => { const n = c * c + d * d; return [(a * c + b * d) / n, (b * c - a * d) / n]; };
  const root = ([a, b]) => { const r = Math.hypot(a, b), x = Math.sqrt((r + a) / 2), y = Math.sqrt(Math.max(0, (r - a) / 2)); return [x, b < 0 ? -y : y]; }, turn = (a) => [Math.cos(a), Math.sin(a)];
  const MID = [-0.08, 0.1], R = Math.hypot(1 - MID[0], MID[1]), FLAT = Math.asin(MID[1] / R), PIVOT = [0, 0.1], CENTER = [166, 130];
  const wing = (c) => add(c, over([1, 0], c));
  const back = (z) => { const s = root(add(mul(z, z), [-4, 0])), p = [(z[0] + s[0]) / 2, (z[1] + s[1]) / 2], q = [(z[0] - s[0]) / 2, (z[1] - s[1]) / 2], far = (c) => Math.hypot(c[0] - MID[0], c[1] - MID[1]); return far(p) > far(q) ? p : q; };
  const place = (z) => { const [x, y] = mul(add(z, [-PIVOT[0], -PIVOT[1]]), turn(-tilt * DEG)); return [CENTER[0] + x * PX, CENTER[1] - y * PX]; };
  const from = ([x, y]) => add(mul([(x - CENTER[0]) / PX, (CENTER[1] - y) / PX], turn(tilt * DEG)), PIVOT);
  /** The velocity of the air, in parts of the speed far away: [right, down]. */
  function air(p) {
    const a = tilt * DEG, c = back(from(p)), d = add(c, [-MID[0], -MID[1]]), w = add(add(turn(-a), over([0, 2 * R * Math.sin(a + FLAT)], d)), over([-R * R * Math.cos(a), -R * R * Math.sin(a)], mul(d, d)));
    const v = over(w, add([1, 0], over([-1, 0], mul(c, c)))), [x, y] = mul([v[0], -v[1]], turn(-a));
    return [x, -y];
  }
  const outline = () => Array.from({ length: 90 }, (_, i) => place(wing(add(MID, mul([R, 0], turn(i / 90 * TAU))))));
  const M = 1 / (CHORD * PX); // meters for each unit of the drawing
  /** What each side adds, going around clockwise: along the top to the right, down the right side, back below, up the left side. In m²/s. */
  function sides() {
    const N = 60, go = (ax, ay, bx, by) => { let s = 0; for (let i = 0; i < N; i++) { const q = (i + 0.5) / N, v = air([ax + (bx - ax) * q, ay + (by - ay) * q]); s += (v[0] * (bx - ax) + v[1] * (by - ay)) / N; } return s * M * SPEED; };
    return [go(x0, y0, x1, y0), go(x1, y0, x1, y1), go(x1, y1, x0, y1), go(x0, y1, x0, y0)];
  }
  const state = () => { const list = outline(), n = list.filter(([x, y]) => x > x0 - 3 && x < x1 + 3 && y > y0 - 3 && y < y1 + 3).length; return n === list.length ? 'around' : n ? 'cut' : clear(list) ? 'beside' : 'cut'; };
  /** No point of the wing is inside: still a side can cross it, if the loop is thin. */
  const clear = (list) => !list.some(([x, y], i) => { const [u, v] = list[(i + 1) % list.length]; return [0.25, 0.5, 0.75].some((q) => { const a = x + (u - x) * q, b = y + (v - y) * q; return a > x0 - 1 && a < x1 + 1 && b > y0 - 1 && b < y1 + 1; }); });
  const exact = () => 4 * Math.PI * R * Math.sin(tilt * DEG + FLAT) / CHORD * SPEED;

  const svg = stage.svg(W, H, 'A wing cut across in a stream of air from the left, with a rectangular loop that can be moved and made larger');
  const lines = svg.add('path', { class: 'f', style: 'stroke-width:1.2;stroke-opacity:.5' }), dots = svg.add('path', { class: 'f', style: 'stroke-width:3.5' }), body = svg.add('path', { class: 'e area bold' });
  const loop = svg.add('path', { class: 'b bold' }), heads = [0, 1, 2, 3].map(() => svg.add('path', { class: 'b solid' })), values = [0, 1, 2, 3].map(() => svg.add('text', { class: 'strong' }));
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);
  let key = null, ways = [];
  function trace() {
    if (key === tilt) return;
    key = tilt;
    ways = [];
    for (let y = 8; y < H + 24; y += 16) {
      const list = [];
      let p = [-30, y];
      for (let t = 0; t < 420 && p[0] < W + 4; t += 3) { list.push(p); const a = air(p), b = air([p[0] + a[0] * 1.5, p[1] + a[1] * 1.5]), n = Math.max(1, Math.hypot(...b) / 3); p = [p[0] + b[0] * 3 / n, p[1] + b[1] * 3 / n]; }
      ways.push(list);
    }
  }
  function flow() {
    let d = '';
    for (const l of ways) for (let t = phase * 9; t < l.length - 1; t += 9) { const i = Math.floor(t), q = t - i, x = l[i][0] + (l[i + 1][0] - l[i][0]) * q, y = l[i][1] + (l[i + 1][1] - l[i][1]) * q; if (x > 1 && y > 1 && y < H - 1) d += `M${round(x, 1)} ${round(y, 1)}h.01`; }
    svg.set(dots, { d });
  }
  const signed = (n) => `${round(n, 1) > 0 ? '+' : ''}${say(n, 1)}`;
  let now = { kind: 'around', list: [0, 0, 0, 0], sum: 0 };
  function count() { const kind = state(), list = kind === 'cut' ? [0, 0, 0, 0] : sides(); now = { kind, list, sum: list.reduce((a, b) => a + b, 0) }; }
  function draw() {
    trace();
    count();
    svg.set(lines, { d: ways.map((l) => l.filter((p, i) => i % 2 === 0 && p[0] > -8 && p[1] > -4 && p[1] < H + 4).map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('')).join('') });
    flow();
    svg.set(body, { d: `M${outline().map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    const cut = now.kind === 'cut', mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    svg.set(loop, { d: `M${x0} ${y0}H${x1}V${y1}H${x0}Z`, class: `${cut ? 'f dashed' : 'b'} bold` });
    const tri = (x, y, ux, uy) => `M${x + ux * 7} ${y + uy * 7}L${x - ux * 5 - uy * 6} ${y - uy * 5 + ux * 6}L${x - ux * 5 + uy * 6} ${y - uy * 5 - ux * 6}Z`;
    [[mx, y0, 1, 0], [x1, my, 0, 1], [mx, y1, -1, 0], [x0, my, 0, -1]].forEach((p, i) => { svg.set(heads[i], { d: tri(...p) }); svg.show(heads[i], !cut); });
    // The values stand outside of the loop where there is room, and inside where there isn't.
    const spots = [[mx, y0 < 24 ? y0 + 22 : y0 - 10, 'middle'], x1 > W - 46 ? [x1 - 10, my + 5, 'end'] : [x1 + 10, my + 5, ''], [mx, y1 > H - 24 ? y1 - 12 : y1 + 20, 'middle'], x0 < 46 ? [x0 + 10, my + 5, ''] : [x0 - 10, my + 5, 'end']];
    spots.forEach(([x, y, anchor], i) => { svg.show(values[i], !cut); svg.set(values[i], { x, y, class: `strong ${anchor} ${now.list[i] < -0.05 ? 'c' : 'd'}` }, signed(now.list[i])); });
    [[x0, y0], [x1, y1]].forEach(([x, y], i) => grips[i].forEach((e) => svg.set(e, { cx: x, cy: y })));
  }
  stage.motion((s) => { phase = (phase + s * 1.5) % 1; flow(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => (now.kind === 'cut' ? 'The loop runs through the wing: pull it around it, or beside it' : `All four sides: **[b:Γ] ≈ ${say(Math.abs(now.sum) < 0.06 ? 0 : now.sum, 1)} m²/s** | [e:Lift] ≈ ${say(Math.round(AIR * SPEED * exact() / 10) * 10, 0)} N for each meter of wing`));
  const LEAST = [62, 52], keep = (v, low, high) => limit(Math.round(v), low, high);
  // The first corner takes the loop along, the second one makes it larger.
  const moveX = (x) => { const w = x1 - x0; x0 = keep(x, 16, W - 16 - w); x1 = x0 + w; }, moveY = (y) => { const h = y1 - y0; y0 = keep(y, 16, H - 16 - h); y1 = y0 + h; };
  const sizeX = (x) => { x1 = keep(x, x0 + LEAST[0], W - 16); }, sizeY = (y) => { y1 = keep(y, y0 + LEAST[1], H - 16); };
  stage.handle({ at: () => [x0, y0], to: (x, y) => { moveX(x); moveY(y); }, axes: [{ label: 'The loop, sideways', min: 16, max: W - 78, step: 2, get: () => x0, set: moveX }, { label: 'The loop, up and down', min: 16, max: H - 68, step: 2, get: () => y0, set: moveY }] });
  stage.handle({ at: () => [x1, y1], to: (x, y) => { sizeX(x); sizeY(y); }, axes: [{ label: 'Width of the loop', min: 78, max: W - 16, step: 2, get: () => x1, set: sizeX }, { label: 'Height of the loop', min: 68, max: H - 16, step: 2, get: () => y1, set: sizeY }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Tilt of the wing', color: 'e', min: -8, max: 10, step: 0.5, get: () => tilt, set: (v) => { tilt = v; }, say: (v) => `${say(v)}°` });
  const go = (a, b, c, d, t) => () => { [x0, y0, x1, y1, tilt] = [a, b, c, d, t]; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      beside: () => free() && now.kind === 'beside',
      large: () => free() && now.kind === 'around' && x1 - x0 >= 270 && y1 - y0 >= 180,
      none: () => free() && now.kind === 'around' && Math.abs(now.sum) < 1.6,
    },
    solve: { beside: go(60, 176, 200, 236, 4), large: go(26, 30, 326, 236, 4), none: go(26, 30, 326, 236, -5.5) },
    film: {
      beside: async (f) => { await f.set(1, 200, 122); await f.set(0, 60, 176); },
      large: async (f) => { await f.set(0, 26, 30); await f.set(1, 326, 236); },
    },
  };
});
