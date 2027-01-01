// Light inside a glass core. A finger slides the point where the ray meets the wall, and so its angle. What is around the core decides from which angle on nothing gets out.
visual('engineering-physics-core-cladding', (stage) => {
  const CORE = 1.5, AROUND = [['Air', 1], ['Water', 1.33], ['Glass cladding', 1.46]];
  let around = 0, angle = 30; // degrees, from the upright line on the wall

  const n = () => AROUND[around][1], rad = (d) => d / 360 * TAU;
  const critical = () => Math.asin(n() / CORE) / TAU * 360;
  /** The part of the light that stays at one bounce (Fresnel, for light that swings in all directions). */
  function stays() {
    const s = CORE / n() * Math.sin(rad(angle));
    if (s >= 1) return 1;
    const c = Math.cos(rad(angle)), d = Math.sqrt(1 - s * s);
    return (((CORE * c - n() * d) / (CORE * c + n() * d)) ** 2 + ((CORE * d - n() * c) / (CORE * d + n() * c)) ** 2) / 2;
  }

  const W = 360, H = 212, Y = 92, R = 34, FROM = 14, OUT = 52;
  const svg = stage.svg(W, H, 'A glass core from the side, with a ray that zigzags inside');
  const outer = svg.add('rect', { x: 0, y: Y - R - OUT, width: W, height: 2 * (R + OUT), rx: 8, class: 'd area plain' });
  svg.add('rect', { x: 0, y: Y - R, width: W, height: 2 * R, class: 'a area plain' });
  for (const s of [-1, 1]) svg.add('line', { x1: 0, x2: W, y1: Y + s * R, y2: Y + s * R, class: 'a bold' });
  const upright = svg.add('line', { y1: Y - R - 42, y2: Y + R - 4, class: 'f dashed' }), rays = svg.group(), arc = svg.add('path', { class: 'c bold' });
  const grip = svg.add('circle', { cy: Y - R, r: 9, class: 'c grip' }), halo = svg.add('circle', { cy: Y - R, r: 15, class: 'c halo' }), size = svg.add('text', { y: Y - R - 24, class: 'c strong end' });
  const name = svg.add('text', { x: 8, y: Y + R + 44, class: 'd strong' });
  svg.add('text', { x: W - 8, y: H - 6, class: 'a strong end' }, `core, n = ${CORE.toFixed(2)}`);
  svg.add('circle', { cx: FROM, cy: Y, r: 5, class: 'b dot' });
  const meets = () => FROM + R * Math.tan(rad(angle));
  stage.drawn(() => {
    const keep = stays(), step = R * Math.tan(rad(angle)), x = meets(), lost = CORE / n() * Math.sin(rad(angle));
    rays.clear();
    let light = 1, side = -1, [px, py] = [FROM, Y];
    const opacity = (v) => `stroke-opacity:${limit(Math.sqrt(v), 0, 1).toFixed(2)}`;
    for (let k = 0; px < W && light > 0.002; k++) {
      let hx = FROM + step * (1 + 2 * k), hy = Y + side * R;
      const end = hx > W;
      if (end) { hy = py + (hy - py) * (W - px) / (hx - px); hx = W; }
      rays.add('line', { x1: px, y1: py, x2: hx, y2: hy, class: 'b heavy', style: opacity(light) });
      if (!end && keep < 1) {
        const a = Math.asin(lost), l = Math.min(OUT / Math.cos(a), 70);
        rays.add('line', { x1: hx, y1: hy, x2: hx + l * Math.sin(a), y2: hy + side * l * Math.cos(a), class: 'b bold', style: opacity(light * (1 - keep)) });
      }
      light *= keep;
      [px, py, side] = [hx, hy, -side];
    }
    svg.set(upright, { x1: x, x2: x });
    svg.set(arc, { d: `M${x} ${Y - R + 26}A26 26 0 0 1 ${x - 26 * Math.sin(rad(angle))} ${Y - R + 26 * Math.cos(rad(angle))}` });
    for (const e of [grip, halo]) svg.set(e, { cx: x });
    svg.set(size, { x: Math.max(x - 7, 25) }, `${angle}°`);
    svg.set(name, {}, `${AROUND[around][0]}, n = ${n().toFixed(2)}`);
    svg.set(outer, { style: `fill-opacity:${[0.05, 0.2, 0.32][around]}` });
  });
  stage.numbers(() => `[c:angle] ${angle}° | ${stays() === 1 ? '**all light stays** in the core' : `at each bounce **${stays() < 0.01 ? 'less than 1' : Math.round(stays() * 100)}%** stays`}`);
  const turn = (a) => { angle = limit(Math.round(a), 20, 84); };
  stage.handle({
    at: () => [meets(), Y - R], to: (x) => turn(Math.atan((x - FROM) / R) / TAU * 360), way: 'sideways',
    axes: [{ label: 'The angle of the ray at the wall', min: 20, max: 84, step: 1, get: () => angle, set: turn, say: (a) => `${a}°` }],
  });
  stage.choice({ label: 'Around the core', options: AROUND.map(([a]) => a), get: () => around, set: (i) => { around = i; } });
  const solve = (i, a) => () => { around = i; turn(a); stage.update(); };
  return {
    checks: {
      air: () => around === 0 && stays() === 1, water: () => around === 1 && stays() === 1,
      least: () => !stage.held && around === 2 && angle === Math.ceil(critical()),
    },
    solve: { air: solve(0, 48), water: solve(1, 66), least: solve(2, 77) },
  };
});
