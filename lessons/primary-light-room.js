// A dark room from above, with a lamp, an eye, a ball and a cat, and two walls in between. A thing is seen when light gets to it, and from it to the eye.
visual('primary-light-room', (stage) => {
  const W = 360, H = 324, TOP = 72, ROOM = { l: 4, t: TOP, r: 356, b: 320 };
  const ball = { name: 'ball', x: 66, y: 276 }, cat = { name: 'cat', x: 316, y: 116 }, things = [ball, cat];
  const lamp = { x: 224, y: 116 }, eye = { x: 62, y: 128 };
  const blocks = [{ l: 138, t: TOP, r: 152, b: 212 }, { l: 262, t: TOP, r: 276, b: 196 }];
  const corners = ({ l, t, r, b }) => [[l, t], [r, t], [r, b], [l, b]], sides = (box) => corners(box).map((p, i, all) => [p, all[(i + 1) % 4]]);
  const edges = [ROOM, ...blocks].flatMap(sides), inner = blocks.flatMap(sides);
  /** How far along the way from [p] in the direction [d] a side is met. */
  const meets = (p, dx, dy, [[ax, ay], [bx, by]]) => {
    const ex = bx - ax, ey = by - ay, n = dx * ey - dy * ex;
    if (Math.abs(n) < 1e-9) return Infinity;
    const t = ((ax - p.x) * ey - (ay - p.y) * ex) / n, s = ((ax - p.x) * dy - (ay - p.y) * dx) / n;
    return t > 1e-6 && s >= -1e-6 && s <= 1 + 1e-6 ? t : Infinity;
  };
  const free = (p, q) => inner.every((e) => meets(p, q.x - p.x, q.y - p.y, e) >= 1);
  const lit = (o) => free(lamp, o), seen = (o) => lit(o) && free(o, eye);
  /** All that the lamp shines on, as a path. */
  function bright() {
    const list = [ROOM, ...blocks].flatMap(corners).flatMap(([x, y]) => { const a = Math.atan2(y - lamp.y, x - lamp.x); return [a - 1e-4, a, a + 1e-4]; }).sort((a, b) => a - b);
    return `M${list.map((a) => { const [dx, dy] = [Math.cos(a), Math.sin(a)], t = Math.min(...edges.map((e) => meets(lamp, dx, dy, e))); return `${round(lamp.x + dx * t, 1)} ${round(lamp.y + dy * t, 1)}`; }).join('L')}Z`;
  }

  const svg = stage.svg(W, H, 'A dark room from above with two walls in it. In the room are a lamp, an eye, a ball and a cat. Over it is what the eye sees');
  svg.add('text', { x: 6, y: 36, class: 'strong' }, 'The eye sees');
  const slots = [118, 200, 282].map((x) => svg.add('rect', { x, y: 2, width: 72, height: 58, rx: 12 }));
  svg.add('rect', { x: ROOM.l, y: ROOM.t, width: ROOM.r - ROOM.l, height: ROOM.b - ROOM.t, rx: 2, class: 'f solid', style: 'fill-opacity:.42' });
  const shine = [svg.add('path', { class: 'plain', style: 'fill:var(--card)' }), svg.add('path', { class: 'b area plain', style: 'fill-opacity:.38' })];
  for (const { l, t, r, b } of blocks) svg.add('rect', { x: l, y: t, width: r - l, height: b - t, class: 'plain', style: 'fill:var(--text);fill-opacity:.75' });
  svg.add('rect', { x: ROOM.l, y: ROOM.t, width: ROOM.r - ROOM.l, height: ROOM.b - ROOM.t, rx: 2, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.75' });
  const ways = things.map(() => ({ to: svg.arrow('b bold'), on: svg.arrow('a bold') }));
  /** A ball or a cat around a place, and how to color it: with its colors, or as a dark shape. */
  const figure = {
    ball: (g) => { const all = [g.add('circle', { r: 15 }), g.add('path', { d: 'M-14 0H14M0 -14Q11 0 0 14M0 -14Q-11 0 0 14' })]; return (on) => { svg.set(all[0], { class: on ? 'c solid plain' : 'f dashed' }); svg.set(all[1], { class: 'bold', style: on ? 'stroke:var(--card)' : 'stroke:none' }); }; },
    cat: (g) => {
      const all = [g.add('path', { d: 'M-14 0L-13 -18L-5 -12H5L13 -18L14 0Q12 13 0 13Q-12 13 -14 0Z' }), g.add('path', { d: 'M-6 -2v2M6 -2v2M-3 6q3 3 6 0M-9 5h-9M9 5h9' })];
      return (on) => { svg.set(all[0], { class: on ? 'd solid plain' : 'f dashed' }); svg.set(all[1], { class: 'bold', style: on ? 'stroke:var(--card)' : 'stroke:none' }); };
    },
    lamp: (g) => { g.add('circle', { r: 16, class: 'b area plain' }); g.add('circle', { r: 9, class: 'b solid plain' }); return () => {}; },
  };
  const inRoom = things.map((o) => figure[o.name](svg.group({ transform: `translate(${o.x} ${o.y})` })));
  const inView = ['lamp', 'ball', 'cat'].map((name, i) => { const g = svg.group({ transform: `translate(${[154, 236, 318][i]} ${name === 'cat' ? 33 : 31})` }); figure[name](g)(true); return g; });
  const bulb = svg.group(), look = svg.group();
  bulb.add('circle', { r: 8, class: 'b grip' });
  bulb.add('circle', { r: 15, class: 'b halo' });
  look.add('path', { d: 'M-16 0Q0 -18 16 0Q0 18 -16 0Z', class: 'a bold', style: 'fill:var(--card)' });
  look.add('circle', { r: 6, class: 'a solid plain' });
  look.add('circle', { r: 20, class: 'a halo' });
  /** From one thing to another, and not quite to their middles. */
  const between = (arrow, p, q, [from, to], on, off = 0) => {
    const l = Math.hypot(q.x - p.x, q.y - p.y), [ux, uy] = [(q.x - p.x) / l, (q.y - p.y) / l];
    if (!on || l < from + to + 12) return arrow.show(false);
    arrow.to(p.x + ux * from - uy * off, p.y + uy * from + ux * off, q.x - ux * to - uy * off, q.y - uy * to + ux * off);
  };
  function draw() {
    const d = bright();
    for (const e of shine) svg.set(e, { d });
    things.forEach((o, i) => {
      inRoom[i](lit(o));
      between(ways[i].to, lamp, o, [18, 20], lit(o));
      between(ways[i].on, o, eye, [20, 23], seen(o));
    });
    const view = [free(lamp, eye), ...things.map(seen)];
    inView.forEach((g, i) => { svg.show(g, view[i]); svg.set(slots[i], { class: view[i] ? 'b area' : 'f solid', style: view[i] ? 'fill-opacity:.2' : 'fill-opacity:.42' }); });
    svg.set(bulb.root, { transform: `translate(${lamp.x} ${lamp.y})` });
    svg.set(look.root, { transform: `translate(${eye.x} ${eye.y})` });
  }
  stage.drawn(draw);
  stage.numbers(() => things.map((o) => `The ${o.name}: **${seen(o) ? 'seen' : lit(o) ? 'lit, not seen' : 'dark'}**`).join(' | '));
  const put = (o, other, edge) => (x, y) => {
    [x, y] = [limit(x, ROOM.l + edge, ROOM.r - edge), limit(y, ROOM.t + edge, ROOM.b - edge)];
    // Not in a wall, and not on something else.
    if (blocks.some((b) => x > b.l - 8 && x < b.r + 8 && y < b.b + 8)) return;
    if (Math.hypot(x - other.x, y - other.y) < 46 || things.some((t) => Math.hypot(x - t.x, y - t.y) < 40)) return;
    [o.x, o.y] = [x, y];
  };
  const axes = (name, o, to) => [
    { label: `${name}, from left to right`, min: 24, max: 336, step: 4, get: () => o.x, set: (x) => to(x, o.y), say: (n) => `${Math.round(n / W * 100)}%` },
    { label: `${name}, from the top down`, min: TOP + 20, max: 300, step: 4, get: () => o.y, set: (y) => to(o.x, y), say: (n) => `${Math.round((n - TOP) / (ROOM.b - TOP) * 100)}%` },
  ];
  const lampTo = put(lamp, eye, 20), eyeTo = put(eye, lamp, 22);
  stage.handle({ at: () => [lamp.x, lamp.y], to: lampTo, axes: axes('Lamp', lamp, lampTo) });
  stage.handle({ at: () => [eye.x, eye.y], to: eyeTo, axes: axes('Eye', eye, eyeTo) });
  const set = (o, x, y) => { [o.x, o.y] = [x, y]; };
  const first = () => set(lamp, 200, 268), second = () => set(lamp, 316, 240), third = () => set(eye, 250, 284);
  return {
    checks: { ball: () => seen(ball), cat: () => lit(cat), both: () => seen(cat) },
    solve: { ball: () => { first(); stage.update(); }, cat: () => { second(); stage.update(); }, both: () => { second(); third(); stage.update(); } },
    film: { both: async (film) => { await film.move([eye.x, eye.y], [150, 250], 0.9); await film.move([eye.x, eye.y], [250, 284], 0.7); } },
  };
});
