// Alpha particles fly past the nucleus of a gold atom, seen at a scale of femtometers. The paths are worked out step by step from the force of the charge, which can sit in the nucleus or be spread over a ball of any size.
visual('physics-particles-foil', (stage) => {
  const W = 360, H = 300, FM = 1.5, CX = 196, CY = 150; // units for each femtometer, and the place of the nucleus
  const NEAR = 2 * 79 * 1.44 / 7.7, NUCLEUS = 7.3, ATOM = 144000; // fm: how near 7.7 MeV get head-on; the radius of the gold nucleus; and of the gold atom
  const SIZES = [[NUCLEUS, 'in the nucleus'], [20, '20 fm around'], [60, '60 fm around'], [200, '200 fm around'], [ATOM, 'the whole atom']];
  let b = 40, size = 0; // how far beside the middle it is aimed, in fm; the place in SIZES

  /** The path of an alpha particle aimed b beside the middle, past a charge spread evenly over a ball of radius R. Lengths in fm, the speed at the start is 1. Gives the points in the picture and the angle at the end. */
  function fly(b, R) {
    const A = NEAR / 2, pts = [];
    const pull = (x, y) => { const r = Math.hypot(x, y), f = r > R ? A / r ** 3 : A / R ** 3; return [x * f, y * f]; };
    let x = -6000, y = b, vx = Math.sqrt(1 - 2 * A / Math.hypot(x, y) * (R > 6000 ? 0 : 1)), vy = 0, [ax, ay] = pull(x, y);
    for (let i = 0; i < 4000; i++) {
      const r = Math.hypot(x, y), h = limit(r * 0.03, 0.25, 200);
      const ux = vx + ax * h / 2, uy = vy + ay * h / 2;
      x += ux * h; y += uy * h;
      [ax, ay] = pull(x, y);
      vx = ux + ax * h / 2; vy = uy + ay * h / 2;
      if (Math.abs(x) < 170 && Math.abs(y) < 130) pts.push([x, y]);
      if (Math.hypot(x, y) > 6000 && i > 50) break;
    }
    return { pts, angle: Math.atan2(vy, vx) * 180 / Math.PI };
  }
  const path = (pts) => pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1).map(([x, y], i) => `${i ? 'L' : 'M'}${round(CX + x * FM, 1)} ${round(CY - y * FM, 1)}`).join('');
  const RAYS = Array.from({ length: 17 }, (_, i) => (i - 8) * 11), drawn = new Map();
  const fan = () => { if (!drawn.has(size)) drawn.set(size, RAYS.map((v) => path(fly(v, SIZES[size][0]).pts))); return drawn.get(size); };
  const angle = () => Math.abs(fly(b, SIZES[size][0]).angle);

  const svg = stage.svg(W, H, 'Paths of alpha particles that come from the left and fly past a gold nucleus');
  const cut = `foil${Stage.count = (Stage.count ?? 0) + 1}`;
  const clip = svg.add('clipPath', { id: cut });
  clip.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 12 }));
  const inside = svg.group({ 'clip-path': `url(#${cut})` });
  const cloud = inside.add('circle', { cx: CX, cy: CY, class: 'b area plain' });
  const rays = RAYS.map(() => inside.add('path', { class: 'f', style: 'stroke-opacity:.5' }));
  const aim = inside.add('path', { class: 'a dashed' }), way = inside.add('path', { class: 'a', style: 'stroke-width:3.5' });
  const tip = inside.add('path', { class: 'a solid' });
  const gold = inside.add('circle', { cx: CX, cy: CY, r: NUCLEUS * FM, class: 'b solid' });
  svg.add('path', { d: 'M282 284h60M282 279v10M342 279v10', class: 'f bold' });
  svg.add('text', { x: 312, y: 274, class: 'middle' }, '40 fm');
  const halo = svg.add('circle', { cx: 24, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: 24, r: 8, class: 'a grip' });

  stage.drawn(() => {
    const R = SIZES[size][0], { pts } = fly(b, R);
    fan().forEach((d, i) => svg.set(rays[i], { d }));
    svg.set(way, { d: path(pts) });
    const [p, q] = [pts.at(-4), pts.at(-1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, [ux, uy] = [(q[0] - p[0]) / l, -(q[1] - p[1]) / l];
    // The arrow sits where the path leaves the picture.
    const seen = pts.filter(([x, y]) => Math.abs(y * FM) < CY - 10 && Math.abs(CX + x * FM - W / 2) < W / 2 - 10).at(-1) ?? pts[0], [tx, ty] = [CX + seen[0] * FM, CY - seen[1] * FM];
    svg.set(tip, { d: `M${round(tx + ux * 7, 1)} ${round(ty + uy * 7, 1)}l${round(-ux * 14 - uy * 7, 1)} ${round(-uy * 14 + ux * 7, 1)}l${round(uy * 14, 1)} ${round(-ux * 14, 1)}Z` });
    svg.set(aim, { d: `M40 ${CY - b * FM}H${W}` });
    svg.show(gold, size === 0);
    svg.show(cloud, size > 0);
    svg.set(cloud, { r: Math.min(R * FM, 900) });
    for (const e of [halo, grip]) svg.set(e, { cy: CY - b * FM });
  });
  stage.numbers(() => `aimed [a:${say(Math.abs(b), 0)} fm] beside the middle | turned by **${angle() < 0.5 ? 'less than 1' : say(angle(), 0)}°**`);
  const set = (v) => { b = limit(Math.round(v), -90, 90); };
  stage.handle({ at: () => [24, CY - b * FM], way: 'upright', to: (_, y) => set((CY - y) / FM), axes: [{ label: 'How far beside the middle it is aimed', min: -90, max: 90, step: 1, get: () => b, set, say: (v) => `${say(v, 0)} femtometers` }] });
  stage.slider({ label: 'Gold\'s charge spread over', color: 'b', min: 0, max: 4, get: () => size, set: (v) => { size = v; }, say: (v) => SIZES[v][1] });
  const put = (v, s) => () => { b = v; size = s; stage.update(); };
  return {
    checks: { back: () => !stage.held && size === 0 && angle() > 90, through: () => !stage.held && size > 1 && size < 4 && Math.abs(b) <= 3, atom: () => !stage.held && size === 4 },
    solve: { back: put(6, 0), through: put(0, 2), atom: put(0, 4) },
  };
});
