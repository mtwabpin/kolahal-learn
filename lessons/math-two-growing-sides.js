// The product rule: a rectangle whose width and height both change, each with an arrow for its speed. An arrow is as long as its
// side changes in 1 s at that speed, so the strip next to it is the area which that side brings in 1 s.
visual('math-two-growing-sides', (stage) => {
  const W = 360, H = 280, S = 34, LEFT = 40, LOW = 254;
  const side = { u: 5, v: 4 }, speed = { u: 1, v: 0 };
  const right = () => speed.u * side.v, top = () => side.u * speed.v, rate = () => right() + top();

  const svg = stage.svg(W, H, 'A rectangle, with an arrow on its right side and one on its top side for how fast they move');
  const body = svg.add('rect', { class: 'f area' });
  const strips = { u: svg.add('rect', { class: 'a area' }), v: svg.add('rect', { class: 'b area' }) };
  const corner = svg.add('rect', { class: 'f dashed' });
  const text = (c) => svg.add('text', { class: c, style: 'stroke:none' });
  const names = { u: text('a strong middle'), v: text('b strong middle'), area: text('strong middle'), right: text('a strong middle'), top: text('b strong middle'), du: text('a strong'), dv: text('b strong middle') };
  const arrows = { u: svg.add('path', { class: 'a heavy' }), v: svg.add('path', { class: 'b heavy' }) };
  const dots = { u: 'a', v: 'b', both: 'e' };
  for (const [k, c] of Object.entries(dots)) dots[k] = [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })];

  const X = (m) => LEFT + m * S, Y = (m) => LOW - m * S;
  // The arrows are off the middle, so that a finger has room between them and the corner.
  const tipU = () => [X(side.u + speed.u), Y(side.v * 0.32)], tipV = () => [X(side.u * 0.32), Y(side.v + speed.v)];
  const block = (e, a, b, c, d) => svg.set(e, { x: X(Math.min(a, c)), y: Y(Math.max(b, d)), width: Math.abs(c - a) * S, height: Math.abs(d - b) * S });
  function draw() {
    const { u, v } = side, du = speed.u, dv = speed.v;
    block(body, 0, 0, u, v);
    block(strips.u, u, 0, u + du, v);
    block(strips.v, 0, v, u, v + dv);
    block(corner, u, v, u + du, v + dv);
    svg.show(corner, du > 0 && dv > 0);
    const [ux, uy] = tipU(), [vx, vy] = tipV();
    svg.set(arrows.u, { d: `M${X(u)} ${uy}H${ux}` });
    svg.set(arrows.v, { d: `M${vx} ${Y(v)}V${vy}` });
    for (const [k, [x, y]] of [['u', [ux, uy]], ['v', [vx, vy]], ['both', [X(u), Y(v)]]]) for (const e of dots[k]) svg.set(e, { cx: x, cy: y });
    svg.set(names.u, { x: X(u / 2), y: LOW + 19 }, `u = ${say(u)} m`);
    svg.set(names.v, { transform: `translate(${LEFT - 11} ${Y(v / 2)}) rotate(-90)` }, `v = ${say(v)} m`);
    svg.set(names.area, { x: X(u * 0.56), y: Y(v * 0.56) }, `${say(u * v)} m²`);
    // Beside the foot of each arrow, on the side it doesn't point to.
    svg.set(names.du, { x: X(u) + (du < 0 ? 18 : -19), y: uy + 5, class: `a strong ${du < 0 ? '' : 'end'}` }, `u′ = ${say(du)}`);
    svg.set(names.dv, { x: vx, y: Y(v) + (dv < 0 ? -18 : 29) }, `v′ = ${say(dv)}`);
    // Where a strip is narrow, or lies on another one, its number has no room. It is in the line below too.
    const apart = du >= 0 || dv >= 0;
    svg.show(names.right, Math.abs(du) >= 1 && apart);
    svg.show(names.top, Math.abs(dv) >= 0.8 && apart);
    svg.show(names.area, du > -1 && dv > -1);
    svg.set(names.right, { x: X(u + du / 2), y: Y(v * 0.7) }, say(right()));
    svg.set(names.top, { x: X(u * 0.7), y: Y(v + dv / 2) + 5 }, say(top()));
  }
  stage.drawn(draw);
  const signed = (n) => (n < 0 ? `(${say(n)})` : say(n));
  stage.numbers(() => `[a:right] ${say(right())} + [b:top] ${signed(top())} = **${say(rate())} m² each second**`);
  const setSide = (k, v) => { side[k] = limit(snap(v, 0.5), 3, k === 'u' ? 7 : 4.5); }, setSpeed = (k, v) => { speed[k] = limit(snap(v, 0.2), -1, 2); };
  const axis = (label, k, of, set, min, max, step) => ({ label, min, max, step, get: () => of[k], set: (v) => set(k, v) });
  stage.handle({ at: tipU, to: (x) => setSpeed('u', (x - LEFT) / S - side.u), way: 'sideways', axes: [axis('Speed of the width', 'u', speed, setSpeed, -1, 2, 0.2)] });
  stage.handle({ at: tipV, to: (x, y) => setSpeed('v', (LOW - y) / S - side.v), way: 'upright', axes: [axis('Speed of the height', 'v', speed, setSpeed, -1, 2, 0.2)] });
  stage.handle({
    at: () => [X(side.u), Y(side.v)], to: (x, y) => { setSide('u', (x - LEFT) / S); setSide('v', (LOW - y) / S); },
    axes: [axis('Width', 'u', side, setSide, 3, 7, 0.5), axis('Height', 'v', side, setSide, 3, 4.5, 0.5)],
  });
  const put = (u, v, du, dv) => () => { Object.assign(side, { u, v }); Object.assign(speed, { u: du, v: dv }); stage.update(); };
  return {
    checks: {
      nine: () => Math.abs(rate() - 9) < 0.01 && speed.u > 0 && speed.v > 0,
      still: () => speed.u >= 0.4 && Math.abs(rate()) < 0.25,
      twice: () => speed.u > 0 && speed.u === speed.v && side.u === 2 * side.v,
    },
    solve: { nine: put(5, 4, 1, 1), still: put(5, 4, 1, -0.8), twice: put(6, 3, 1, 1) },
  };
});
