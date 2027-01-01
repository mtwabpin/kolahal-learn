// A wheel in space that turns so that people stand on the inside of its rim. A ball thrown there flies straight on, seen from outside, and along a curve for those who turn along.
visual('physics-tops-space-wheel', (stage) => {
  const RIM = 10, HAND = 8.5, OMEGA = 1, LONGEST = 2 * TAU, FASTEST = 10; // m, m from the middle, radians in a second, s, m/s
  const W = 360, H = 276, IN = { x: 106, y: 138, k: 10 }, OUT = { x: 290, y: 138, k: 6.4 }, SPEED = 6; // SPEED: units for 1 m/s in the arrow
  let vx = 0, vy = 7, clock = Infinity;
  // ---- The numbers: the middle is at 0, x to the right, y up, and the wheel turns counterclockwise ----
  const from = [0, -HAND], velocity = () => [OMEGA * HAND + vx, vy]; // seen from outside: the hand's own speed is added
  const outside = (t) => { const [a, b] = velocity(); return [from[0] + a * t, from[1] + b * t]; };
  const turn = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], inside = (t) => turn(outside(t), -OMEGA * t);
  /** When the ball meets the floor, or the end of the picture if it takes longer. */
  function lands() { const [a, b] = velocity(), v2 = a * a + b * b; if (v2 < 1e-6) return LONGEST; const p = b * from[1]; return Math.min(LONGEST, (-p + Math.sqrt(p * p + v2 * (RIM ** 2 - HAND ** 2))) / v2); }
  const meets = () => lands() < LONGEST - 1e-6;
  /** How far from the feet it lands, along the floor: to the right is more than 0. */
  const beside = () => { const [x, y] = inside(lands()); return Math.atan2(x, -y) * RIM; };

  const svg = stage.svg(W, H, 'The same throw in a turning wheel twice: as one sees it who stands in the wheel, and as one sees it from outside');
  svg.add('text', { x: IN.x, y: 18, class: 'middle strong' }, 'Seen in the wheel'); svg.add('text', { x: OUT.x, y: 50, class: 'middle strong' }, 'From outside');
  const rooms = [IN, OUT].map((o) => {
    svg.add('circle', { cx: o.x, cy: o.y, r: RIM * o.k + 3, class: 'f', style: 'stroke-width:6;stroke-opacity:.45' });
    return { o, marks: svg.add('path', { class: 'f', style: 'stroke-opacity:.5' }), late: svg.group(), start: svg.group(), path: svg.add('path', { class: 'c bold' }), dots: svg.add('path', { class: 'c', style: 'stroke-width:5' }) };
  });
  const person = (g, k, c) => ({ g, root: g.root, legs: g.add('path', { class: `${c} bold`, d: `M${-0.28 * k} ${10 * k}L0 ${9.1 * k}L${0.28 * k} ${10 * k}M0 ${9.1 * k}V${8.35 * k}M0 ${8.6 * k}L${0.45 * k} ${8.5 * k}` }), head: g.add('circle', { cx: 0, cy: 8.1 * k, r: 0.27 * k, class: `${c} solid` }) });
  const people = [person(rooms[0].start, IN.k, 'a'), person(rooms[1].start, OUT.k, 'f'), person(rooms[1].late, OUT.k, 'a')];
  const at = (o, [x, y]) => [o.x + x * o.k, o.y - y * o.k], text = (q) => q.map((v) => v.toFixed(1)).join(' ');
  const bow = svg.add('path', { class: 'f bold', d: `M${OUT.x - 22} ${OUT.y + 82}A84 84 0 0 0 ${OUT.x + 18} ${OUT.y + 83}` }), tip = svg.add('path', { class: 'f solid plain', d: `M${OUT.x + 29} ${OUT.y + 80}l-11 -3l3 10Z` });
  void bow; void tip;
  const arrow = svg.arrow('d heavy'), ballIn = svg.add('circle', { r: 5.5, class: 'c dot' }), ballOut = svg.add('circle', { r: 5, class: 'c dot' });
  const end = () => [IN.x + vx * SPEED, IN.y + HAND * IN.k - vy * SPEED];
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  stage.drawn(() => {
    const T = lands(), t = stage.held ? T : Math.min(clock, T), n = 80;
    const [a, b] = [inside, outside].map((f, i) => { const o = [IN, OUT][i]; svg.set(rooms[i].path, { d: `M${Array.from({ length: n + 1 }, (_, k) => text(at(o, f(T * k / n)))).join('L')}` }); return o; });
    void a; void b;
    [inside, outside].forEach((f, i) => { let d = ''; for (let s = 0.25; s < T; s += 0.25) d += `M${text(at([IN, OUT][i], f(s)))}h0`; svg.set(rooms[i].dots, { d }); });
    rooms.forEach((r, i) => svg.set(r.marks, { d: Array.from({ length: 12 }, (_, k) => { const w = k / 12 * TAU + (i ? OMEGA * t : 0), c = [Math.cos(w), Math.sin(w)]; return `M${text(at(r.o, c.map((v) => v * 9.5)))}L${text(at(r.o, c.map((v) => v * 10)))}`; }).join('') }));
    people.forEach((p, i) => svg.set(p.root, { transform: `translate(${(i ? OUT : IN).x} ${(i ? OUT : IN).y}) rotate(${i === 2 ? round(-OMEGA * t * 360 / TAU, 2) : 0})`, style: i === 1 ? 'opacity:.5' : null }));
    const [ix, iy] = at(IN, inside(t)), [ox, oy] = at(OUT, outside(t));
    svg.set(ballIn, { cx: ix, cy: iy }); svg.set(ballOut, { cx: ox, cy: oy });
    const [gx, gy] = end();
    arrow.to(IN.x, IN.y + HAND * IN.k, gx, gy, 10);
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  });
  stage.numbers(() => { const d = beside(), v = Math.hypot(vx, vy); return `${v ? `[d:throw] ${say(v, 1)} m/s` : '[d:let go]'} | ${!meets() ? 'it never comes down in two turns' : `lands **${say(Math.abs(d), 1)} m** ${d < 0 ? 'left' : 'right'} of the feet, after ${say(lands(), 1)} s`}`; });
  const put = (x, y) => { const far = Math.hypot(x, y), k = far > FASTEST ? FASTEST / far : 1; vx = snap(x * k, 0.5); vy = Math.max(0, snap(y * k, 0.5)); clock = stage.calm ? Infinity : 0; };
  stage.handle({ at: end, to: (x, y) => put((x - IN.x) / SPEED, (IN.y + HAND * IN.k - y) / SPEED), axes: [
    { label: 'Throw to the right, in meters per second', min: -10, max: 10, step: 0.5, get: () => vx, set: (x) => put(x, vy) }, { label: 'Throw upward, in meters per second', min: 0, max: 10, step: 0.5, get: () => vy, set: (y) => put(vx, y) }] });
  stage.motion((s) => { if (clock > lands()) return; clock += s * (lands() > 4 ? 2 : 0.8); stage.draw(); });
  const go = (x, y) => () => { vx = x; vy = y; clock = stage.calm ? Infinity : 0; stage.update(); }, still = () => !stage.held;
  return {
    checks: { drop: () => still() && vx === 0 && vy === 0, back: () => still() && vy >= 3 && meets() && Math.abs(beside()) <= 0.6, float: () => still() && Math.hypot(OMEGA * HAND + vx, vy) <= 0.75 },
    solve: { drop: go(0, 0), back: go(...(() => { let best = [9], keep = [vx, vy]; for (let x = -6; x <= 6; x += 0.5) { [vx, vy] = [x, 4]; if (meets() && Math.abs(beside()) < best[0]) best = [Math.abs(beside()), x, 4]; } [vx, vy] = keep; return [best[1], best[2]]; })()), float: go(-8.5, 0) },
  };
});
