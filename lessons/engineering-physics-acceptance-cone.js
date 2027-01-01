// The end of a fiber and a lamp that a finger carries around it. Inside a cone its light stays in the core. The cladding's index makes the cone wide or narrow.
visual('engineering-physics-acceptance-cone', (stage) => {
  const CORE = 1.48;
  let lamp = 36, clad = 1.46; // degrees from the axis, upwards

  const rad = (d) => d / 360 * TAU, deg = (r) => r / TAU * 360;
  const aperture = () => Math.sqrt(CORE * CORE - clad * clad), widest = () => deg(Math.asin(aperture()));
  const inside = () => deg(Math.asin(Math.sin(rad(lamp)) / CORE)), stays = () => Math.abs(lamp) <= widest();

  const W = 360, H = 256, X = 150, Y = 128, R = 27, C = 62, ARM = 122;
  const svg = stage.svg(W, H, 'A lamp in front of the end of a fiber. A cone shows from where its light stays inside');
  svg.add('rect', { x: X, y: Y - C, width: W - X, height: 2 * C, class: 'd area plain' });
  svg.add('rect', { x: X, y: Y - R, width: W - X, height: 2 * R, class: 'a area', style: 'fill-opacity:.35' });
  svg.add('line', { x1: X, x2: X, y1: Y - C, y2: Y + C, class: 'f bold' });
  const cone = svg.add('path', { class: 'e area plain' }), edges = svg.add('path', { class: 'e' });
  svg.add('line', { x1: 6, x2: W, y1: Y, y2: Y, class: 'f dashed' });
  const around = svg.add('text', { x: W - 8, y: Y - C + 20, class: 'd strong end' });
  svg.add('text', { x: W - 8, y: Y + C + 20, class: 'a strong end' }, `core n = ${CORE}`);
  const ray = svg.add('path', { class: 'b heavy' }), lost = svg.add('path', { class: 'b heavy' });
  const size = svg.add('text', { class: 'e strong middle' });
  const grip = svg.add('circle', { r: 9, class: 'b grip' }), halo = svg.add('circle', { r: 15, class: 'b halo' });
  const at = (a = lamp, r = ARM) => [X - r * Math.cos(rad(a)), Y - r * Math.sin(rad(a))];
  stage.drawn(() => {
    const w = widest(), [ax, ay] = at(w, 142), [bx, by] = at(-w, 142), [lx, ly] = at();
    svg.set(cone, { d: `M${X} ${Y}L${ax} ${ay}A142 142 0 0 0 ${bx} ${by}Z` });
    svg.set(edges, { d: `M${ax} ${ay}L${X} ${Y}L${bx} ${by}` });
    svg.set(size, { x: 84, y: Y + 98 }, `cone ±${round(w, 1)}°`);
    svg.set(around, {}, `cladding n = ${clad.toFixed(2)}`);
    // The ray in the core: down when the lamp is above the axis.
    let d = `M${lx} ${ly}L${X} ${Y}`, x = X, y = Y, side = Math.sign(lamp), out = '';
    const t = Math.tan(rad(Math.abs(inside())));
    if (t < 1e-9) d += `L${W} ${Y}`;
    else for (let first = true; x < W; first = false) {
      const to = x + (first ? R : 2 * R) / t;
      if (to >= W) { d += `L${W} ${y + side * (W - x) * t}`; break; }
      [x, y] = [to, Y + side * R];
      d += `L${round(x, 1)} ${y}`;
      if (!stays()) {
        // It goes on into the cladding, flatter than before.
        const s = Math.min(1, CORE / clad * Math.cos(rad(Math.abs(inside())))), up = Math.sqrt(1 - s * s), l = Math.min((C - R) / Math.max(up, 0.01), (W - x) / s);
        out = `M${round(x, 1)} ${y}L${round(x + l * s, 1)} ${round(y + side * l * up, 1)}`;
        break;
      }
      side = -side;
    }
    svg.set(ray, { d });
    svg.set(lost, { d: out, style: 'stroke-opacity:.6' });
    for (const e of [grip, halo]) svg.set(e, { cx: lx, cy: ly });
  });
  stage.numbers(() => `[b:lamp] ${Math.abs(lamp)}° from the axis | ${stays() ? '**the light stays in**' : '**it leaves the core**'}`);
  const turn = (a) => { lamp = limit(Math.round(a), -65, 65); };
  stage.handle({
    at: () => at(), to: (x, y) => turn(deg(Math.atan2(Y - y, Math.max(1, X - x)))),
    axes: [{ label: 'The lamp, in degrees from the axis', min: -65, max: 65, step: 1, get: () => lamp, set: turn, say: (a) => `${Math.abs(a)}° ${a < 0 ? 'below' : 'above'} the axis` }],
  });
  stage.slider({ label: 'Refractive index of the cladding', color: 'd', min: 1.4, max: 1.47, step: 0.01, get: () => clad, set: (v) => { clad = snap(v, 0.01); }, say: (v) => v.toFixed(2) });
  const solve = (a, c) => () => { clad = c; turn(a); stage.update(); };
  return {
    checks: { stay: stays, edge: () => !stage.held && Math.abs(lamp) === Math.floor(widest()), wide: () => Math.abs(lamp) >= 25 && stays() },
    solve: { stay: solve(8, 1.46), edge: solve(14, 1.46), wide: solve(26, 1.4) },
  };
});
