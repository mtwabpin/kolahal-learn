// A small block in a ball or in a cylinder: its three edges, and how they grow with the place. A finger pulls it outward and toward the pole.
visual('engineering-math-coord-block', (stage) => {
  const W = 360, H = 292, CX = 180, CY = 146, U = 58, R = 2, TILT = 20 * Math.PI / 180, DEG = Math.PI / 180, STEP = 0.4, TURN = 38 * DEG, SIDE = 46; // 58 units are 1 m; the grip stands SIDE beside the block, so that the block can be seen
  let shape = 0, r = 1, theta = 90, z = 0; // 0: a ball, 1: a cylinder. Meters, and degrees from the axis

  // ---- The numbers ----
  const sine = () => (theta === 30 || theta === 150 ? 0.5 : Math.sin(theta * DEG)); // without the dust of a computed sine
  /** The three edges of the block: outward, along the meridian or up, and around the axis. */
  const edges = () => (shape ? [STEP, STEP, r * STEP] : [STEP, r * STEP, r * sine() * STEP]);
  const volume = () => edges().reduce((a, b) => a * b, 1);

  // ---- From space to the drawing: x right, y toward the eye, z up. The eye looks down a little. ----
  const [ct, st] = [Math.cos(TILT), Math.sin(TILT)];
  const flat = (x, y, h) => [CX + U * x, CY - U * (h * ct - y * st)];
  /** From distance to the axis, height and the angle around it. */
  const ring = (q, h, a) => flat(q * Math.sin(a), q * Math.cos(a), h);
  const place = (v, t, a) => (shape ? ring(v, t, a) : ring(v * Math.sin(t), v * Math.cos(t), a));
  const text = (list) => `M${list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`, line = (n, g) => Array.from({ length: n + 1 }, (_, k) => g(k / n));
  /** A circle around the axis, its near half or its far one. */
  const half = (q, h, near) => text(line(24, (t) => ring(q, h, (near ? -90 : 90) * DEG + t * Math.PI)));
  const svg = stage.svg(W, H, 'A ball or a cylinder with its axis, and a small block in it that can be pulled');
  const back = svg.add('path', { class: 'f dashed', style: 'stroke-width:1;stroke-opacity:.6' }), skin = svg.add('path', { class: 'f area', style: 'fill-opacity:.08;stroke-width:1.5' });
  const front = svg.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.6' }), axis = svg.add('path', { class: 'axis' });
  const round_ = svg.add('path', { class: 'c dashed' }), spoke = svg.add('path', { class: 'e dashed' });
  const faces = [0, 1, 2].map((k) => svg.add('path', { class: 'b', style: `fill:color-mix(in srgb, var(--c) ${[62, 46, 30][k]}%, var(--card));stroke-width:1` }));
  const marks = ['a heavy', 'd heavy', 'c heavy'].map((c) => svg.add('path', { class: c }));
  const thread = svg.add('path', { class: 'e dashed' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const middle = () => place(r, shape ? z : theta * DEG, TURN);
  function draw() {
    const t = shape ? z : theta * DEG, h = STEP / 2, [r0, r1, t0, t1, a0, a1] = [r - h, r + h, t - h, t + h, TURN - h, TURN + h];
    const levels = shape ? [-2, -1, 0, 1, 2].map((v) => [R, v]) : [30, 60, 90, 120, 150].map((v) => [R * Math.sin(v * DEG), R * Math.cos(v * DEG)]);
    svg.set(back, { d: levels.map(([q, v]) => half(q, v, false)).join('') });
    svg.set(front, { d: levels.map(([q, v]) => half(q, v, true)).join('') });
    svg.set(skin, { d: shape ? `${half(R, 2, false)}L${half(R, -2, true).slice(1)}Z` : `M${CX - R * U} ${CY}A${R * U} ${R * U} 0 0 1 ${CX + R * U} ${CY}A${R * U} ${R * U} 0 0 1 ${CX - R * U} ${CY}Z` });
    svg.set(axis, { d: text([flat(0, 0, -2), flat(0, 0, 2.3)]) });
    const q = shape ? r : r * Math.sin(t), level = shape ? z : r * Math.cos(t);
    svg.set(round_, { d: half(q, level, true) + half(q, level, false) });
    svg.set(spoke, { d: text([flat(0, 0, shape ? z : 0), middle()]) });
    const n = 6, along = (v, s) => line(n, (k) => place(v, s, a0 + (a1 - a0) * k)), up = (v, a) => line(n, (k) => place(v, t0 + (t1 - t0) * k, a));
    // What the eye sees: always the side at a0, and of each other pair of faces at most the one turned to the eye. In a ball the top is turned away near the upper pole, and the outer face near the lower one.
    const toward = (v) => Math.cos(v) * Math.cos(TURN) * ct - Math.sin(v) * st; // how far the lower face at this angle looks at the eye, above 0 when it is seen
    const high = shape ? t1 : t0, low = shape ? t0 : t1, lid = shape || toward(high) < 0 ? high : toward(low) > 0 ? low : null;
    const outside = shape || Math.sin(t) * Math.cos(TURN) * ct + Math.cos(t) * st > 0, wall = outside ? r1 : r0;
    svg.set(faces[1], { d: `${text([...up(r0, a0), ...up(r1, a0).reverse()])}Z` });
    svg.show(faces[2], lid !== null);
    if (lid !== null) svg.set(faces[2], { d: `${text([...along(r0, lid), ...along(r1, lid).reverse()])}Z` });
    svg.set(faces[0], { d: `${text([...along(wall, t0), ...along(wall, t1).reverse()])}Z` });
    svg.set(marks[0], { d: text([place(r0, lid ?? high, a0), place(r1, lid ?? high, a0)]) });
    svg.set(marks[1], { d: text(up(wall, a1)) });
    svg.set(marks[2], { d: text(along(wall, lid === low ? high : low)) });
    const [x, y] = middle();
    svg.set(thread, { d: `M${x} ${y}H${x + SIDE - 9}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x + SIDE, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => { const [o, m, w] = edges(); return `$r$ = ${say(r)} m | ${shape ? `$z$ = ${say(z)} m` : `$\\theta$ = ${say(theta)}°`} | [a:${say(o)}] · [d:${say(m, 3)}] · [c:${say(w, 3)}] m | [b:Volume] ≈ ${say(volume(), 3)} m³`; });
  const far = (v) => { r = limit(snap(v, 0.1), 0.4, R); };
  const tip = (v) => { if (shape) z = limit(snap(v, 0.1), -1.8, 1.8); else theta = limit(snap(v, 5), 15, 165); };
  stage.handle({
    at: () => [middle()[0] + SIDE, middle()[1]],
    // The block stays over one direction, so a place in the drawing is one distance to the axis and one height.
    to: (x, y) => {
      const q = Math.max(0, (x - SIDE - CX) / U / Math.sin(TURN)), h = ((CY - y) / U + q * Math.cos(TURN) * st) / ct;
      if (shape) { far(q); tip(h); } else { far(Math.hypot(q, h)); if (Math.hypot(q, h) > 0.2) tip(Math.atan2(q, h) / DEG); }
    },
    axes: [
      { label: 'Distance r', min: 0.4, max: R, step: 0.1, get: () => r, set: far, say: (v) => `${say(v)} meters, volume ${say(volume(), 3)} cubic meters` },
      { label: 'Place from the bottom to the top', min: 0, max: 30, step: 1, get: () => (shape ? (z + 1.8) / 3.6 * 30 : (165 - theta) / 5), set: (v) => tip(shape ? v / 30 * 3.6 - 1.8 : 165 - 5 * v), say: () => (shape ? `height ${say(z)} meters` : `${say(theta)} degrees from the axis`) },
    ],
  });
  const choose = (k) => { if (k !== shape) { shape = k; r = 1; theta = 90; z = 0; } };
  stage.choice({ label: 'The coordinates', options: ['In a ball', 'In a cylinder'], get: () => shape, set: choose });
  const go = (k, v, t) => () => { choose(k); r = v; if (k) z = t; else theta = t; stage.update(); };
  return {
    checks: {
      out: () => !stage.held && !shape && r === 2 && theta === 90, pole: () => !stage.held && !shape && r === 2 && (theta === 30 || theta === 150),
      tube: () => !stage.held && shape === 1 && r === 2 && Math.abs(z) >= 1.5,
    },
    solve: { out: go(0, 2, 90), pole: go(0, 2, 30), tube: go(1, 2, 1.6) },
  };
});
