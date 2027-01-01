// Two joints of one child: the elbow bends along one line, the shoulder turns to all sides. A finger pulls the hands, and where they have been stays painted.
visual('primary-joint-hinge-ball', (stage) => {
  const W = 360, H = 326, FORE = 62, ARM = 108, FOLD = 145;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  const SKIN = mix('warn', 35, '#f0cdb0'), SHIRT = mix('text', 30), INK = '#2b2540', HAIR = mix('warn', 30, '#7d4b32'), BONE = mix('text', 6, '#fffdf8'), EDGE = mix('text', 45, '#4a4560');
  const ELBOW = [92, 112], SHOULDER = [212, 112];
  // The fold of the elbow in degrees, and where the other hand is, from its shoulder. The arm is ARM long: what is missing points to us.
  const now = { fold: 20, x: 40, y: 96 };
  const seen = { from: 20, to: 20 }, painted = new Set(), sides = new Set();
  const STARS = [[ELBOW[0] + 4, ELBOW[1] + FORE], [SHOULDER[0] + 80, SHOULDER[1] + 46]];

  const forearm = (fold, r = FORE) => [ELBOW[0] - r * Math.cos(fold / 360 * TAU), ELBOW[1] - r * Math.sin(fold / 360 * TAU)];
  const hand = () => [SHOULDER[0] + now.x, SHOULDER[1] + now.y];
  function bendTo(fold) {
    now.fold = limit(Math.round(fold), 0, FOLD);
    seen.from = Math.min(seen.from, now.fold);
    seen.to = Math.max(seen.to, now.fold);
  }
  /** The hand of the long arm goes anywhere that the arm is long enough for, and leaves its trail. */
  function swingTo(x, y) {
    const far = Math.hypot(x, y), k = far > ARM ? ARM / far : 1;
    const [a, b] = [now.x, now.y], [c, d] = [x * k, y * k], steps = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 8));
    for (let i = 1; i <= steps; i++) {
      const px = a + (c - a) * i / steps, py = b + (d - b) * i / steps;
      painted.add(`${Math.round(px / 10)} ${Math.round(py / 10)}`);
      if (Math.hypot(px, py) > 50) sides.add(Math.floor((Math.atan2(py, px) / TAU + 1) % 1 * 8));
    }
    Object.assign(now, { x: round(c, 1), y: round(d, 1) });
  }

  const svg = stage.svg(W, H, 'A child with both arms out. One forearm bends at the elbow, the other arm swings from the shoulder. Below, both joints are shown large');
  const paint = svg.group();
  const line = (g, d, color, width) => g.add('path', { d, style: `stroke:${color};stroke-width:${width};fill:none` });
  // The child.
  svg.add('path', { d: 'M152 196L150 108Q150 98 162 98H202Q214 98 214 108L212 196Z', style: `fill:${SHIRT};stroke:none` });
  svg.add('rect', { x: 174, y: 82, width: 16, height: 20, style: `fill:${SKIN};stroke:none` });
  svg.add('circle', { cx: 182, cy: 62, r: 25, style: `fill:${SKIN};stroke:none` });
  svg.add('path', { d: 'M157 60A25 25 0 0 1 207 60Q196 52 182 52Q168 52 157 60Z', style: `fill:${HAIR};stroke:none` });
  for (const x of [173, 191]) svg.add('circle', { cx: x, cy: 64, r: 2.6, style: `fill:${INK};stroke:none` });
  svg.add('path', { d: 'M175 74q7 5 14 0', style: `stroke:${INK};stroke-width:2` });
  const stars = STARS.map(([x, y]) => svg.add('path', { d: Array.from({ length: 10 }, (_, i) => `${i ? 'L' : 'M'}${round(x + (i % 2 ? 5 : 11) * Math.sin(i * TAU / 10), 1)} ${round(y - (i % 2 ? 5 : 11) * Math.cos(i * TAU / 10), 1)}`).join('') + 'Z', class: 'b area bold' }));
  const arms = svg.group();
  /** An arm with its bone in it. */
  const limb = (x1, y1, x2, y2, w) => {
    line(arms, `M${x1} ${y1}L${x2} ${y2}`, SKIN, w);
    line(arms, `M${x1} ${y1}L${x2} ${y2}`, EDGE, 7);
    line(arms, `M${x1} ${y1}L${x2} ${y2}`, BONE, 4.6);
  };
  const big = svg.group();

  function draw() {
    paint.clear(); arms.clear(); big.clear();
    // Where the hands have been.
    const [a, b] = [forearm(seen.from), forearm(seen.to)];
    line(paint, `M${a[0]} ${a[1]}A${FORE} ${FORE} 0 0 1 ${b[0]} ${b[1]}`, mix('info', 34), 18);
    for (const p of painted) { const [x, y] = p.split(' '); paint.add('circle', { cx: SHOULDER[0] + x * 10, cy: SHOULDER[1] + y * 10, r: 9, style: `fill:${mix('good', 34)};stroke:none` }); }
    // The arm with the elbow. The upper arm keeps still.
    const f = forearm(now.fold);
    limb(154, 112, ...ELBOW, 17);
    limb(...ELBOW, ...forearm(now.fold, FORE - 8), 15);
    arms.add('circle', { cx: ELBOW[0], cy: ELBOW[1], r: 6, class: 'a dot' });
    arms.add('circle', { cx: f[0], cy: f[1], r: 11, style: `fill:${SKIN};stroke:none` });
    // The arm with the shoulder. A hand that is nearer to us looks larger.
    const h = hand(), near = Math.sqrt(Math.max(0, 1 - (now.x ** 2 + now.y ** 2) / ARM ** 2));
    limb(...SHOULDER, h[0], h[1], 17 + near * 4);
    arms.add('circle', { cx: SHOULDER[0], cy: SHOULDER[1], r: 7, class: 'd dot' });
    arms.add('circle', { cx: h[0], cy: h[1], r: 11 + near * 5, style: `fill:${SKIN};stroke:none` });
    for (const [x, y, c] of [[...f, 'a'], [...h, 'd']]) { arms.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); arms.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    STARS.forEach(([x, y], i) => svg.set(stars[i], { class: Math.hypot(x - (i ? h : f)[0], y - (i ? h : f)[1]) < 14 ? 'b solid bold' : 'b area bold' }));
    joints(near);
  }
  /** Both joints, large: a bone that rolls around a bar, and a ball in a cup. */
  function joints(near) {
    const [x, y] = [66, 274], a = now.fold / 360 * TAU, bar = (x1, y1, x2, y2, w) => { line(big, `M${x1} ${y1}L${x2} ${y2}`, EDGE, w + 3); line(big, `M${x1} ${y1}L${x2} ${y2}`, BONE, w); };
    bar(x + 16, y, x + 52, y, 15);
    big.add('circle', { cx: x, cy: y, r: 16, style: `fill:${BONE};stroke:${EDGE};stroke-width:1.5` });
    const ring = (from, to, r) => `M${x - r * Math.cos(from)} ${y - r * Math.sin(from)}A${r} ${r} 0 0 1 ${x - r * Math.cos(to)} ${y - r * Math.sin(to)}`;
    line(big, ring(a - 1.1, a + 1.1, 21), EDGE, 11);
    bar(x - 24 * Math.cos(a), y - 24 * Math.sin(a), x - 50 * Math.cos(a), y - 50 * Math.sin(a), 13);
    line(big, ring(a - 1.1, a + 1.1, 21), BONE, 8);
    big.add('circle', { cx: x, cy: y, r: 5, class: 'a dot' });
    big.add('text', { x: 130, y: 306, class: 'a strong middle' }, 'hinge');
    const [u, v] = [222, 268], d = [now.x / ARM, now.y / ARM];
    line(big, `M${u - 6} ${v - 25}A26 26 0 0 0 ${u - 6} ${v + 25}`, EDGE, 13);
    line(big, `M${u - 6} ${v - 25}A26 26 0 0 0 ${u - 6} ${v + 25}`, BONE, 10);
    big.add('circle', { cx: u, cy: v, r: 19, style: `fill:${BONE};stroke:${EDGE};stroke-width:1.5` });
    bar(u + d[0] * 15, v + d[1] * 15, u + d[0] * 52, v + d[1] * 52, 13 + near * 8);
    big.add('circle', { cx: u + d[0] * 9, cy: v + d[1] * 9, r: 5, class: 'd dot' });
    big.add('text', { x: 308, y: 306, class: 'd strong middle' }, 'ball');
  }
  stage.drawn(draw);

  stage.handle({
    at: () => forearm(now.fold),
    to: (x, y) => {
      let fold = Math.atan2(ELBOW[1] - y, ELBOW[0] - x) * 360 / TAU;
      if (fold < -90) fold += 360; // past the top, on the side of the head
      if (Math.abs(limit(fold, 0, FOLD) - now.fold) < 100) bendTo(fold); // it does not jump from one end to the other
    },
    axes: [{ label: 'Elbow', min: 0, max: FOLD, step: 1, get: () => now.fold, set: bendTo, say: (v) => `folded by ${Math.round(v)} degrees` }],
  });
  stage.handle({
    at: hand, to: (x, y) => swingTo(x - SHOULDER[0], y - SHOULDER[1]),
    axes: [{ label: 'Hand, left and right', min: -ARM, max: ARM, step: 2, get: () => now.x, set: (v) => swingTo(v, now.y) }, { label: 'Hand, up and down', min: -ARM, max: ARM, step: 2, get: () => now.y, set: (v) => swingTo(now.x, v) }],
  });
  const ROUND = Array.from({ length: 9 }, (_, i) => { const a = 1.2 - i * TAU / 8; return [round(92 * Math.cos(a)), round(92 * Math.sin(a))]; });
  const shut = () => { bendTo(0); bendTo(FOLD); }, all = () => { for (const p of ROUND) swingTo(...p); };
  return {
    checks: {
      fold: () => seen.to >= FOLD - 8 && seen.from <= 8,
      round: () => sides.size === 8,
      star: () => sides.size === 8 && Math.hypot(hand()[0] - STARS[1][0], hand()[1] - STARS[1][1]) < 14,
    },
    solve: {
      fold: () => { shut(); stage.update(); },
      round: () => { all(); stage.update(); },
      star: () => { if (sides.size < 8) all(); swingTo(80, 46); stage.update(); },
    },
    film: {
      fold: async (film) => { await film.set(0, 0); await film.set(0, FOLD); },
      round: async (film) => { let from = hand(); for (const p of ROUND) { const to = [SHOULDER[0] + p[0], SHOULDER[1] + p[1]]; if (Math.hypot(to[0] - from[0], to[1] - from[1]) > 3) await film.move(from, to, 0.28, (x, y) => swingTo(x - SHOULDER[0], y - SHOULDER[1])); from = to; } },
      star: async (film) => { await film.set(0, 0); await film.set(1, 80, 46); },
    },
  };
});
