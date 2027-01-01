// An eye goes around a spot on water, glass or gold. The share of the light that is mirrored grows when it looks more flatly.
visual('programming-light-glancing', (stage) => {
  const W = 360, H = 268, PX = 172, PY = 178, R = 150, DISC = [296, 68, 56];
  const KINDS = [{ name: 'Water', n: 1.33 }, { name: 'Glass', n: 1.5 }, { name: 'Gold', metal: [1, 0.71, 0.29] }];
  let angle = 35, kind = 0; // the angle between the sight and the line that stands straight on the surface
  const rad = (g) => g * TAU / 360;

  // ---- The numbers ----
  /** Fresnel's equations for light that isn't polarized, and for a metal Schlick's formula with its three colors. */
  const share = (g = angle, k = kind) => {
    const c = Math.cos(rad(g)), { n, metal } = KINDS[k];
    if (metal) return metal.map((f) => f + (1 - f) * (1 - c) ** 5);
    const t = Math.sqrt(1 - (Math.sin(rad(g)) / n) ** 2), r = (((c - n * t) / (c + n * t)) ** 2 + ((n * c - t) / (n * c + t)) ** 2) / 2;
    return [r, r, r];
  };
  const mean = (list) => list.reduce((a, b) => a + b) / 3;

  const svg = stage.svg(W, H, 'A surface from the side, with an eye that looks at a spot on it, and a round picture of what it sees there');
  const body = svg.add('rect', { x: 8, y: PY, width: 246, height: 78, class: 'a area plain' }), stones = svg.group();
  for (const [x, y, rx, ry] of [[40, 250, 18, 8], [84, 252, 22, 7], [132, 250, 16, 8], [176, 252, 21, 7], [222, 251, 17, 7]]) stones.add('ellipse', { cx: x, cy: y, rx, ry, class: 'f area' });
  svg.add('line', { x1: 8, x2: 254, y1: PY, y2: PY, style: 'stroke:var(--text);stroke-width:2' });
  svg.add('line', { x1: PX, x2: PX, y1: PY - R, y2: PY, class: 'grid', style: 'stroke-width:2' });
  const arc = (g, r) => `${(PX - r * Math.sin(rad(g))).toFixed(1)} ${(PY - r * Math.cos(rad(g))).toFixed(1)}`;
  svg.add('path', { d: `M${arc(0, R)}A${R} ${R} 0 0 0 ${arc(88, R)}`, class: 'grid' });
  const mirrored = svg.add('path', { class: 'b' }), through = svg.add('path', { class: 'a' }), sight = svg.add('path', { class: 'e dashed' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), eye = svg.add('text', { class: 'e strong' }, 'eye');
  svg.add('circle', { cx: PX, cy: PY, r: 4, class: 'e dot' });
  // What is seen at the spot: what lies under it, and over that the mirrored sky with a mountain.
  const [dx, dy, dr] = DISC, clip = `light-glancing-${Math.random().toString(36).slice(2)}`;
  svg.add('clipPath', { id: clip }).append(svg.add('circle', { cx: dx, cy: dy, r: dr }));
  const view = svg.group({ 'clip-path': `url(#${clip})` });
  view.add('rect', { x: dx - dr, y: dy - dr, width: 2 * dr, height: 2 * dr, style: 'fill:#20566b;stroke:none' });
  const under = view.group(), plain = view.add('rect', { x: dx - dr, y: dy - dr, width: 2 * dr, height: 2 * dr, style: 'fill:#1b1a22;stroke:none' });
  for (const [x, y, rx, ry, c] of [[-34, -26, 20, 13, '#8c8271'], [6, -34, 17, 11, '#6f7a78'], [36, -12, 21, 14, '#9a8b70'], [-12, -2, 19, 12, '#77706a'], [-40, 18, 18, 13, '#6c7c80'], [20, 20, 22, 14, '#8a7c68'], [-10, 42, 21, 12, '#94897a'], [44, 40, 15, 11, '#6f7a78']]) under.add('ellipse', { cx: dx + x, cy: dy + y, rx, ry, style: `fill:${c};stroke:#173f50;stroke-width:1` });
  const over = view.group(), paint = ['sky', 'hill', 'snow'].map((name, i) => over.add('path', { style: 'stroke:none', d: [`M${dx - dr} ${dy - dr}h${2 * dr}v${2 * dr}h${-2 * dr}Z`, `M${dx - dr} ${dy - dr}h${2 * dr}v18L${dx + 22} ${dy - 12}L${dx + 8} ${dy + 2}L${dx - 14} ${dy + 26}L${dx - 36} ${dy - 10}L${dx - dr} ${dy - 20}Z`, `M${dx - 14} ${dy + 26}L${dx - 24} ${dy + 9}L${dx - 15} ${dy + 13}L${dx - 7} ${dy + 7}L${dx - 1} ${dy + 12}Z`][i] }));
  svg.add('circle', { cx: dx, cy: dy, r: dr, style: 'fill:none;stroke:var(--text);stroke-width:2' });
  svg.add('text', { x: dx, y: 142, class: 'middle' }, 'seen at the spot');
  const names = [svg.add('text', { x: 264, y: 184, class: 'b' }, 'mirrored'), svg.add('text', { x: 264, y: 234, class: 'a' }, 'from below')], parts = [svg.add('text', { x: 264, y: 202, class: 'b strong' }), svg.add('text', { x: 264, y: 252, class: 'a strong' })];

  stage.drawn(() => {
    const list = share(), r = mean(list), metal = !!KINDS[kind].metal, s = Math.sin(rad(angle)), c = Math.cos(rad(angle)), ex = PX - R * s, ey = PY - R * c;
    for (const e of [halo, grip]) svg.set(e, { cx: ex, cy: ey });
    svg.set(eye, { x: ex + (angle > 60 ? 0 : -20), y: ey + (angle > 60 ? -20 : 5), class: `e strong ${angle > 60 ? 'middle' : 'end'}` });
    svg.set(sight, { d: `M${ex} ${ey}L${PX} ${PY}` });
    // Light from the sky comes in on the other side, as slanted as it leaves. Light from below bends at the surface.
    const up = 76, deep = 74, t = metal ? 0 : Math.asin(s / KINDS[kind].n);
    svg.set(mirrored, { d: `M${PX + up * s} ${PY - up * c}L${PX} ${PY}`, style: `stroke-width:${round(1 + 9 * r)};stroke-opacity:.8` });
    svg.show(through, !metal); svg.show(stones, !metal);
    svg.set(through, { d: `M${PX} ${PY}L${PX + Math.min(deep * Math.tan(t), 78)} ${PY + deep}`, style: `stroke-width:${round(1 + 9 * (1 - r))};stroke-opacity:.8` });
    svg.set(body, { class: metal ? 'b solid plain' : 'a area plain' });
    svg.show(plain, metal); svg.show(under, !metal);
    const colors = [[150, 196, 232], [70, 92, 84], [240, 244, 250]];
    paint.forEach((e, i) => svg.set(e, { style: `stroke:none;fill:rgb(${colors[i].map((v, k) => Math.round(v * (metal ? list[k] : 1))).join()})` }));
    svg.set(over.root, { style: `opacity:${round(metal ? 1 : r, 3)}` });
    svg.set(names[1], {}, metal ? 'swallowed' : 'from below');
    const say_ = (v) => `${v < 0.1 ? round(v * 100, 1) : Math.round(v * 100)}%`;
    svg.set(parts[0], {}, say_(r)); svg.set(parts[1], {}, say_(1 - r));
  });
  stage.handle({
    at: () => [PX - R * Math.sin(rad(angle)), PY - R * Math.cos(rad(angle))],
    to: (x, y) => { angle = limit(snap(Math.atan2(PX - x, Math.max(0.01, PY - y)) * 360 / TAU, 1), 0, 88); },
    axes: [{ label: 'The eye: angle from straight above', min: 0, max: 88, step: 1, get: () => angle, set: (v) => { angle = v; }, say: (v) => `${v}°` }],
  });
  stage.choice({ label: 'What the surface is', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { kind = v; } });
  stage.numbers(() => { const l = share(), p = (v) => `${Math.round(v * 100)}%`; return `[e:${angle}° from straight above]${KINDS[kind].metal ? ` | red ${p(l[0])}, green ${p(l[1])}, blue ${p(l[2])}` : ''}`; });
  const go = (g, k) => () => { angle = g; kind = k; stage.update(); };
  return {
    checks: { above: () => !stage.held && kind === 0 && angle <= 10, half: () => !stage.held && kind === 0 && Math.abs(share()[0] - 0.5) < 0.085, gold: () => !stage.held && kind === 2 && angle <= 30 },
    solve: { above: go(0, 0), half: go(83, 0), gold: go(10, 2) },
  };
});
