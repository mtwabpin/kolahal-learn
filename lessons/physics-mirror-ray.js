// A flat mirror from above: a finger aims a ray at an eye by the point where it meets the mirror. Seen from two places, the ray leads back to the image.
visual('physics-mirror-ray', (stage) => {
  // In squares, from the middle of the mirror: to the right, and away from it.
  const SIDE = 7, DEEP = 6, lamp = { x: -4, y: 3 }, eye = { x: 3, y: 4 };
  let hit = -1.8, seen = [], found = false;
  /** Where a ray has to meet the mirror to get from the lamp to the eye. */
  const right = () => lamp.x + (eye.x - lamp.x) * lamp.y / (lamp.y + eye.y);
  const hits = () => Math.abs(hit - right()) < 1e-6;
  const angle = () => Math.atan2(Math.abs(hit - lamp.x), lamp.y) / TAU * 360;

  const N = 24, W = 360, H = 316, MID = 158, X = (x) => W / 2 + x * N, Y = (y) => MID - y * N;
  const svg = stage.svg(W, H, 'A mirror seen from above. A lamp and an eye are in front of it, and a ray goes from the lamp to the mirror and back');
  for (let k = -SIDE; k <= SIDE; k++) svg.add('line', { x1: X(k), x2: X(k), y1: 2, y2: H - 2, class: 'grid' });
  for (let k = -DEEP; k <= DEEP; k++) svg.add('line', { x1: 1, x2: W - 1, y1: Y(k), y2: Y(k), class: 'grid' });
  svg.add('rect', { x: 0, y: MID, width: W, height: H - MID, class: 'f area plain', style: 'fill-opacity:.12' });
  let marks = '';
  for (let x = 8; x < W; x += 12) marks += `M${x} ${MID + 3}l-6 8`;
  svg.add('path', { d: marks, class: 'f' });
  svg.add('line', { x1: 2, x2: W - 2, y1: MID, y2: MID, class: 'f heavy' });
  const where = svg.add('text', { y: H - 10 }, 'behind the mirror');
  const old = svg.group(), back = svg.add('path', { class: 'b dashed bold' });
  const upright = svg.add('line', { y1: MID, y2: MID - 92, class: 'f dashed' });
  const arcs = ['c', 'd'].map((c) => ({ line: svg.add('path', { class: `${c} bold` }), text: svg.add('text', { class: `${c} strong middle` }) }));
  const ray = svg.add('path', { class: 'b heavy' });
  const image = svg.group(), glow = image.add('circle', { r: 11, class: 'b area dashed' }), word = image.add('text', { class: 'b strong middle' }, 'image');
  const bulb = svg.group(), rays = bulb.add('path', { class: 'b bold' }), light = [bulb.add('circle', { r: 8, class: 'b grip' }), bulb.add('circle', { r: 14, class: 'b halo' })];
  const look = svg.group(), lid = look.add('path', { class: 'a bold', style: 'fill:var(--card)' }), iris = look.add('circle', { r: 6, class: 'a solid plain' }), ring = look.add('circle', { r: 18, class: 'a halo' });
  const grip = svg.add('circle', { cy: MID, r: 8, class: 'e grip' }), halo = svg.add('circle', { cy: MID, r: 14, class: 'e halo' });

  /** The end of a line from the point on the mirror toward (dx, dy), at the edge of the picture. */
  const edge = (dx, dy) => { const p = X(hit), k = Math.min(dx ? ((dx > 0 ? W : 0) - p) / dx : 1e9, dy ? ((dy > 0 ? H : 0) - MID) / dy : 1e9); return [p + dx * k, MID + dy * k]; };
  const hitX = () => X(hit);
  function draw() {
    if (hits()) {
      const same = seen.find((s) => s.x === eye.x && s.y === eye.y);
      if (!same) seen = [...seen, { ...eye, hit }].slice(-3);
      // Two different lines cross in one point.
      if (seen.some((s) => Math.abs(s.hit - seen[0].hit) > 0.2)) found = true;
    }
    const p = X(hit), dx = hit - lamp.x, dy = lamp.y;
    const [ex, ey] = hits() ? [X(eye.x), Y(eye.y)] : edge(dx, -dy);
    svg.set(ray, { d: `M${X(lamp.x)} ${Y(lamp.y)}L${p} ${MID}L${ex} ${ey}` });
    old.clear();
    // A little beyond the image, so that one sees them cross.
    const past = (m) => { const [ax, ay] = [X(lamp.x) - X(m), Y(-lamp.y) - MID], k = 1 + 34 / Math.hypot(ax, ay); return [X(m) + ax * k, MID + ay * k]; };
    for (const s of seen) old.add('line', { x1: X(s.hit), y1: MID, x2: past(s.hit)[0], y2: past(s.hit)[1], class: 'b dashed' });
    svg.show(back, hits());
    svg.set(back, { d: `M${p} ${MID}L${past(hit).join(' ')}` });
    svg.set(upright, { x1: p, x2: p });
    const a = angle() / 360 * TAU, way = Math.sign(dx) || 1;
    arcs.forEach(({ line, text }, i) => {
      const s = i ? way : -way, r = 34, t = a > 0.72 ? a / 2 : a + 0.36, l = a > 0.72 ? 60 : 54;
      svg.set(line, { d: a < 0.03 ? '' : `M${p} ${MID - r}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${p + s * r * Math.sin(a)} ${MID - r * Math.cos(a)}` });
      const tx = limit(p + s * l * Math.sin(t), 20, W - 20), ty = MID - l * Math.cos(t);
      svg.set(text, { x: tx, y: ty + 5 }, `${Math.round(angle())}°`);
      // Not over the lamp or the eye. The line below has it too.
      svg.show(text, [lamp, eye].every((o) => Math.hypot(X(o.x) - tx, Y(o.y) - ty) > 32));
    });
    const [lx, ly] = [X(lamp.x), Y(lamp.y)], [vx, vy] = [X(eye.x), Y(eye.y)];
    for (const e of light) svg.set(e, { cx: lx, cy: ly });
    svg.set(rays, { d: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const c = Math.cos(k * TAU / 8), s = Math.sin(k * TAU / 8); return `M${lx + 16 * c} ${ly + 16 * s}L${lx + 21 * c} ${ly + 21 * s}`; }).join('') });
    svg.set(lid, { d: `M${vx - 15} ${vy}Q${vx} ${vy - 17} ${vx + 15} ${vy}Q${vx} ${vy + 17} ${vx - 15} ${vy}Z` });
    for (const e of [iris, ring]) svg.set(e, { cx: vx, cy: vy });
    for (const e of [grip, halo]) svg.set(e, { cx: p });
    svg.show(image, found);
    svg.set(glow, { cx: lx, cy: Y(-lamp.y) });
    // Its name on the side away from the lines, and under it where there is no room at the side.
    const side = lx + (lx > hitX() ? 40 : -40), room = side > 24 && side < W - 24;
    svg.set(word, { x: room ? side : lx, y: Y(-lamp.y) + (room ? 5 : 27) });
    svg.set(where, { x: lx > W / 2 ? 8 : W - 8, class: lx > W / 2 ? '' : 'end' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:Angle in] ≈ ${Math.round(angle())}° | [d:Angle out] ≈ ${Math.round(angle())}°`);
  const aim = (x) => { x = limit(x, 1 - SIDE, SIDE - 1); hit = Math.abs(x - right()) < 0.3 ? right() : x; };
  stage.handle({
    at: () => [X(hit), MID], way: 'sideways', to: (x) => aim((x - W / 2) / N),
    axes: [{ label: 'Where the ray meets the mirror', min: 1 - SIDE, max: SIDE - 1, step: 0.25, get: () => hit, set: aim, say: (n) => say(n, 1) }],
  });
  const put = (thing, other, moved) => (x, y) => {
    [x, y] = [limit(Math.round(x), -SIDE + 1, SIDE - 1), limit(Math.round(y), 2, DEEP - 1)];
    // Not on each other: a finger could no longer tell them apart.
    if (Math.hypot(x - other.x, y - other.y) < 2.5 || (x === thing.x && y === thing.y)) return;
    [thing.x, thing.y] = [x, y];
    moved();
  };
  const axes = (name, thing, to) => [
    { label: `${name}, along the mirror`, min: -SIDE + 1, max: SIDE - 1, step: 1, get: () => thing.x, set: (n) => to(n, thing.y) },
    { label: `${name}, away from the mirror`, min: 2, max: DEEP - 1, step: 1, get: () => thing.y, set: (n) => to(thing.x, n) },
  ];
  const lampTo = put(lamp, eye, () => { seen = []; }), eyeTo = put(eye, lamp, () => {});
  stage.handle({ at: () => [X(lamp.x), Y(lamp.y)], to: (x, y) => lampTo((x - W / 2) / N, (MID - y) / N), axes: axes('Lamp', lamp, lampTo) });
  stage.handle({ at: () => [X(eye.x), Y(eye.y)], to: (x, y) => eyeTo((x - W / 2) / N, (MID - y) / N), axes: axes('Eye', eye, eyeTo) });
  return {
    checks: { hit: () => !stage.held && hits(), image: () => !stage.held && found && hits(), ten: () => !stage.held && found && lamp.y === 5 },
    solve: {
      hit: () => { aim(right()); stage.update(); },
      image: () => { aim(right()); stage.update(); eyeTo(0, 5); aim(right()); stage.update(); },
      ten: () => { eyeTo(3, 3); lampTo(-4, 5); aim(right()); stage.update(); },
    },
  };
});
