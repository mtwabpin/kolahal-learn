// Two mirrors look over a hedge: light from a bird meets the top mirror, then the lower one, then an eye. A finger turns the mirrors, and pulls the bird to another place.
visual('primary-light-mirrors', (stage) => {
  const W = 360, H = 322, GROUND = 304, TREE = 322, TOP = [128, 58], LOW = [128, 252], EYE = [40, 252], LONG = 26, ARM = 44, HEDGE = { x: 184, y: 118, w: 34 };
  let bird = 58;
  // How far each mirror is tipped up from lying flat, in degrees.
  const tip = [62, 66], LEAST = 15, MOST = 75;
  const surface = (t) => [Math.cos(t / 360 * TAU), -Math.sin(t / 360 * TAU)];
  /** Light that goes along [d] and meets a mirror with the surface [s]: as slanted away as it came. */
  const bounce = ([dx, dy], [sx, sy]) => { const k = 2 * (dx * sx + dy * sy); return [k * sx - dx, k * sy - dy]; };
  const unit = ([ax, ay], [bx, by]) => { const l = Math.hypot(bx - ax, by - ay); return [(bx - ax) / l, (by - ay) / l]; };
  /** How far along a ray from [p] to [d] the line from [a] to [b] is met, or Infinity. */
  const meets = ([px, py], [dx, dy], [ax, ay], [bx, by]) => {
    const ex = bx - ax, ey = by - ay, n = dx * ey - dy * ex;
    if (Math.abs(n) < 1e-9) return Infinity;
    const t = ((ax - px) * ey - (ay - py) * ex) / n, s = ((ax - px) * dy - (ay - py) * dx) / n;
    return t > 1 && s >= 0 && s <= 1 ? t : Infinity;
  };
  const ends = ([x, y], t, long = LONG) => { const [sx, sy] = surface(t); return [[x - sx * long, y - sy * long], [x + sx * long, y + sy * long]]; };
  const walls = [[[0, GROUND], [W, GROUND]], [[0, 0], [0, H]], [[0, 0], [W, 0]], [[W, 0], [W, H]], [[HEDGE.x, HEDGE.y], [HEDGE.x, GROUND]], [[HEDGE.x, HEDGE.y], [HEDGE.x + HEDGE.w, HEDGE.y]]];
  /** The way of the light: its corners, and whether it meets the lower mirror and the eye. */
  function way() {
    const from = [TREE - 12, bird], list = [from, TOP];
    let d = bounce(unit(from, TOP), surface(tip[0])), p = TOP, low = false, seen = false;
    const wall = () => Math.min(...walls.map(([a, b]) => meets(p, d, a, b)));
    let t = wall();
    const m = meets(p, d, ...ends(LOW, tip[1]));
    if (m < t) {
      low = true;
      p = [p[0] + d[0] * m, p[1] + d[1] * m];
      list.push(p);
      d = bounce(d, surface(tip[1]));
      t = wall();
      const e = meets(p, d, [EYE[0], EYE[1] - 12], [EYE[0], EYE[1] + 12]);
      if (e < t) { seen = true; t = e; }
    }
    list.push([p[0] + d[0] * t, p[1] + d[1] * t]);
    return { list, low, seen };
  }
  /** How a mirror has to be tipped to send light from [a] over [m] to [b]. */
  const right = (a, m, b) => { const [ix, iy] = unit(a, m), [ox, oy] = unit(m, b); return Math.atan2(-(oy + iy), ox + ix) / TAU * 360; };
  const upright = (deg) => ((deg % 180) + 180) % 180;
  const wanted = [() => upright(right([TREE - 12, bird], TOP, LOW)), () => upright(right(TOP, LOW, EYE))];

  const svg = stage.svg(W, H, 'A child sits behind a hedge. On the other side a bird sits in a tree. Two mirrors stand one over the other beside the child');
  svg.add('path', { d: `M0 ${GROUND}H${W}V${H}H0Z`, class: 'd area plain' });
  svg.add('line', { x1: 0, x2: W, y1: GROUND, y2: GROUND, class: 'd bold' });
  svg.add('path', { d: `M${TREE + 12} ${GROUND}V24`, class: 'f', style: 'stroke-width:9' });
  for (const y of [58, 90, 122]) svg.add('path', { d: `M${TREE + 12} ${y + 12}H${TREE - 14}`, class: 'f heavy' });
  let leaves = `M${HEDGE.x} ${GROUND}V${HEDGE.y + 8}`;
  leaves += `q0 -10 11 -8q6 -6 12 0q11 -2 11 8V${GROUND}Z`;
  svg.add('path', { d: leaves, class: 'd solid', style: 'fill-opacity:.5' });
  let dots = '';
  for (let k = 0; k < 22; k++) { const x = HEDGE.x + 7 + (k * 0.618 % 1) * (HEDGE.w - 15), y = HEDGE.y + 14 + k * 8; dots += `M${x} ${y}q3 -5 6 0`; }
  svg.add('path', { d: dots, class: 'd' });
  const poles = svg.add('path', { d: `M${TOP[0]} ${TOP[1]}V${GROUND}`, class: 'f', style: 'stroke-width:3;stroke-opacity:.5' });
  const kid = svg.group();
  kid.add('path', { d: `M4 ${GROUND}q0 -28 22 -30q20 2 22 30Z`, class: 'a solid plain' });
  kid.add('circle', { cx: 27, cy: EYE[1], r: 20, class: 'a', style: 'fill:var(--card);stroke-width:2.5' });
  kid.add('path', { d: `M8 ${EYE[1] - 6}q2 -18 20 -17q12 1 16 10q-14 -1 -18 -2q-6 8 -18 9Z`, class: 'a solid plain' });
  kid.add('circle', { cx: EYE[0] - 2, cy: EYE[1] + 1, r: 3, class: 'plain', style: 'fill:var(--text)' });
  const smile = kid.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  // What the child sees.
  const cloud = svg.group();
  cloud.add('circle', { cx: 44, cy: 160, r: 36, class: 'a', style: 'fill:var(--card)' });
  for (const [x, y, r] of [[34, 208, 5], [30, 222, 3]]) cloud.add('circle', { cx: x, cy: y, r, class: 'a', style: 'fill:var(--card)' });
  /** A bird that looks to the left, around the middle of [g]. */
  const robin = (g) => {
    g.add('path', { d: 'M-13 -7L-20 -4L-12 -2Z', class: 'b solid plain' });
    g.add('path', { d: 'M8 0L22 -5L20 6Z', class: 'c solid plain' });
    g.add('ellipse', { cx: 1, cy: 3, rx: 11, ry: 8, class: 'c solid plain' });
    g.add('circle', { cx: -8, cy: -5, r: 6.5, class: 'c solid plain' });
    g.add('path', { d: 'M-3 1Q3 8 10 1', class: 'bold', style: 'stroke:var(--card)' });
    g.add('circle', { cx: -10, cy: -6.5, r: 1.6, class: 'plain', style: 'fill:var(--card)' });
  };
  const thought = cloud.group({ transform: 'translate(44 161) scale(1.35)' });
  robin(thought);
  const none = cloud.add('path', { d: 'M18 172q6 -12 12 -2q6 -12 12 -2q6 -12 12 -2q6 -12 12 2M24 156q6 -10 12 -1q6 -10 12 -1q6 -10 12 1', class: 'd bold' });
  const ray = svg.add('path', { class: 'b heavy' }), heads = [0, 1, 2].map(() => svg.add('path', { class: 'b solid plain' }));
  const singer = svg.group();
  robin(singer);
  singer.add('circle', { r: 21, class: 'c halo' });
  const mirrors = [TOP, LOW].map((at, i) => {
    const c = i ? 'd' : 'e';
    return { at, back: svg.add('path', { class: 'f', style: 'stroke-width:3' }), face: svg.add('line', { class: c, style: 'stroke-width:5' }), stick: svg.add('line', { class: `${c} dashed` }), grip: svg.add('circle', { r: 8, class: `${c} grip` }), halo: svg.add('circle', { r: 14, class: `${c} halo` }) };
  });
  const knob = (i) => { const [x, y] = mirrors[i].at, [sx, sy] = surface(tip[i]); return [x + sx * ARM, y + sy * ARM]; };
  function draw() {
    const { list, seen } = way();
    svg.set(ray, { d: list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join('') });
    heads.forEach((e, i) => {
      const [p, q] = [list[i], list[i + 1]], far = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0;
      svg.show(e, far > 30);
      if (far <= 30) return;
      const [dx, dy] = unit(p, q), [x, y] = [p[0] + dx * (far / 2 + 7), p[1] + dy * (far / 2 + 7)];
      svg.set(e, { d: `M${x} ${y}L${x - dx * 14 - dy * 8} ${y - dy * 14 + dx * 8}L${x - dx * 14 + dy * 8} ${y - dy * 14 - dx * 8}Z` });
    });
    mirrors.forEach((m, i) => {
      const [[ax, ay], [bx, by]] = ends(m.at, tip[i]), [gx, gy] = knob(i), [sx, sy] = surface(tip[i]), side = i ? -1 : 1;
      svg.set(m.face, { x1: ax, y1: ay, x2: bx, y2: by });
      // Its back, on the side that no light comes from.
      const off = [sy * 4 * side, -sx * 4 * side];
      svg.set(m.back, { d: `M${ax + off[0]} ${ay + off[1]}L${bx + off[0]} ${by + off[1]}` });
      svg.set(m.stick, { x1: bx, y1: by, x2: gx, y2: gy });
      for (const e of [m.grip, m.halo]) svg.set(e, { cx: gx, cy: gy });
    });
    svg.set(singer.root, { transform: `translate(${TREE} ${bird})` });
    svg.show(thought, seen);
    svg.show(none, !seen);
    svg.set(smile, { d: seen ? `M30 ${EYE[1] + 9}q5 5 10 0` : `M31 ${EYE[1] + 11}h8` });
  }
  stage.drawn(draw);
  stage.numbers(() => `The child sees: **${way().seen ? 'the bird' : 'only the hedge'}**`);
  ['Top mirror', 'Lower mirror'].forEach((label, i) => {
    const turn = (t) => { tip[i] = limit(t, LEAST, MOST); };
    stage.handle({
      at: () => knob(i),
      to: (x, y) => { const [mx, my] = mirrors[i].at, t = Math.atan2(my - y, x - mx) / TAU * 360; turn(Math.abs(t - wanted[i]()) < 2.5 ? wanted[i]() : t); },
      axes: [{ label: `${label}: how far it is tipped`, min: LEAST, max: MOST, step: 1, get: () => tip[i], set: turn, say: (n) => `${Math.round(n)}°` }],
    });
  });
  const hop = (y) => { bird = limit(y, 44, 122); };
  stage.handle({ at: () => [TREE, bird], way: 'upright', to: (_, y) => hop(y), axes: [{ label: 'Where the bird sits', min: 44, max: 122, step: 2, get: () => bird, set: hop, say: (n) => `${Math.round((122 - n) / 78 * 100)}% of the way up` }] });
  return {
    checks: { down: () => way().low, seen: () => way().seen, again: () => bird >= 108 && way().seen },
    solve: {
      down: () => { tip[0] = wanted[0](); stage.update(); },
      seen: () => { tip[0] = wanted[0](); tip[1] = wanted[1](); stage.update(); },
      again: () => { hop(118); tip[0] = wanted[0](); tip[1] = wanted[1](); stage.update(); },
    },
  };
});
