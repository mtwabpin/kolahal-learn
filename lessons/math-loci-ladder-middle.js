// A ladder slides down a wall. A spot of paint on it leaves a trail: from the middle of the ladder it is a quarter of a circle around the corner, from any other place a quarter of an ellipse.
visual('math-loci-ladder-middle', (stage) => {
  const W = 360, H = 316, L = 238, OX = 64, OY = 276, LONG = 4; // the ladder is 4 m long, which are L units
  let t = 22, part = 0.5, trails = new Map(); // t: how far the ladder leans, 0 upright and 90 flat, in degrees. part: where the spot is, from its foot up. trails: for each part from where to where
  const rad = (v) => v * Math.PI / 180, foot = () => L * Math.sin(rad(t)), top = () => L * Math.cos(rad(t));
  /** Where the spot is with the ladder at v: a part of the way from the foot up. */
  const spot = (v = t, k = part) => [OX + L * Math.sin(rad(v)) * (1 - k), OY - L * Math.cos(rad(v)) * k];
  const trail = () => { if (!trails.has(part)) trails.set(part, [t, t]); return trails.get(part); };
  const set = (v) => { const r = trail(); t = limit(v, 0, 90); r[0] = Math.min(r[0], t); r[1] = Math.max(r[1], t); };
  const whole = (k) => { const r = trails.get(k); return !!r && r[0] <= 0.5 && r[1] >= 89.5; };
  trail();

  const svg = stage.svg(W, H, 'A ladder that leans on a wall, with a spot of paint on it and the trail that the spot leaves');
  svg.add('rect', { x: OX - 22, y: 10, width: 22, height: OY - 10, class: 'f area plain' });
  svg.add('rect', { x: OX - 22, y: OY, width: W - OX + 16, height: 14, class: 'f area plain' });
  svg.add('path', { d: `M${OX} 10V${OY}H${W - 6}`, class: 'f bold' });
  const old = svg.group(), line = svg.add('path', { class: 'e heavy', style: 'stroke-linecap:round' }), ladder = svg.group();
  const reach = svg.add('line', { x1: OX, y1: OY, class: 'a bold dashed' });
  const drop = svg.add('circle', { r: 8, class: 'e dot' });
  const halo = svg.add('circle', { cy: OY, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: OY, r: 8, class: 'b grip' });
  /** The trail from v to w: it is a piece of an ellipse, so it is one arc. */
  const arc = (k, [v, w]) => { const [x1, y1] = spot(v, k), [x2, y2] = spot(w, k); return w - v < 0.01 ? '' : `M${round(x1, 1)} ${round(y1, 1)}A${round(L * (1 - k), 1)} ${round(L * k, 1)} 0 0 1 ${round(x2, 1)} ${round(y2, 1)}`; };
  stage.drawn(() => {
    const A = [OX + foot(), OY], B = [OX, OY - top()], [x, y] = spot(), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-u[1] * 7, u[0] * 7]; // n: to the side that is away from the wall
    ladder.clear();
    for (const s of [0, 1]) ladder.add('line', { x1: A[0] + n[0] * s, y1: A[1] + n[1] * s, x2: B[0] + n[0] * s, y2: B[1] + n[1] * s, class: 'f bold' });
    for (let k = 1; k < 12; k++) ladder.add('line', { x1: A[0] + u[0] * L * k / 12, y1: A[1] + u[1] * L * k / 12, x2: A[0] + u[0] * L * k / 12 + n[0], y2: A[1] + u[1] * L * k / 12 + n[1], class: 'f' });
    old.clear();
    for (const [k, r] of trails) if (k !== part) old.add('path', { d: arc(k, r), class: 'e', style: 'stroke-width:2;stroke-opacity:.5' });
    svg.set(line, { d: arc(part, trail()) });
    svg.set(reach, { x2: x, y2: y });
    svg.set(drop, { cx: x, cy: y });
    for (const e of [halo, grip]) svg.set(e, { cx: A[0] });
  });
  const far = () => { const [x, y] = spot(); return Math.hypot(x - OX, y - OY) / L * LONG; };
  stage.numbers(() => `ladder 4 m | [e:spot] ${say(part * LONG)} m up the ladder | [a:corner to spot ${is(far())} m]`);
  stage.handle({
    at: () => [OX + foot(), OY], way: 'sideways',
    to: (x) => { const s = limit((x - OX) / L, 0, 1); set(s > 0.992 ? 90 : s < 0.02 ? 0 : Math.asin(s) * 180 / Math.PI); },
    axes: [{ label: 'Foot of the ladder, away from the wall', min: 0, max: LONG, step: 0.05, get: () => round(foot() / L * LONG, 2), set: (v) => set(v >= LONG - 0.001 ? 90 : Math.asin(v / LONG) * 180 / Math.PI), say: (v) => `${say(v)} meters, the spot is ${say(far())} meters from the corner` }],
  });
  stage.slider({ label: 'The spot, up the ladder', color: 'e', min: 0.5, max: 3.5, step: 0.5, get: () => part * LONG, set: (v) => { part = v / LONG; set(t); }, say: (v) => (v === 2 ? '2 m, the middle' : `${say(v)} m`) });
  const sweep = (k) => () => { part = k; set(0); set(90); set(50); stage.update(); };
  return {
    checks: { middle: () => part === 0.5 && whole(0.5) && !stage.held, low: () => part < 0.5 && whole(part) && !stage.held, high: () => part > 0.5 && whole(part) && !stage.held },
    solve: { middle: sweep(0.5), low: sweep(0.25), high: sweep(0.75) },
    film: {
      middle: async (film) => { await film.set(0, 0); await film.set(0, 4); },
      low: async (film) => { await film.set(1, 1); await film.set(0, 0); },
      high: async (film) => { await film.set(1, 3); await film.set(0, 4); },
    },
  };
});
