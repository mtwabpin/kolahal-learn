// A beam of particles flies through a lens to a screen. Each is a point on a map of place and direction. Lens and way press, shear and turn the patch of points, and its area stays.
visual('physics-action-beam', (stage) => {
  const W = 360, H = 326, L = 20, KZ = 32, CY = 78, KX = 27, A = 0.5, B = 0.15, MX = 180, MY = 244, UX = 62, UT = 130, WIDE = 2.6, HIGH = 0.5; // A: half the width in mm. B: half the spread in mm for each m
  let lens = 3, power = 0.3, wall = 7;
  // ---- The numbers: a way of z adds z times the direction to the place, the lens takes power times the place from the direction ----
  const after = (x, t, z) => { if (z <= lens) return [x + z * t, t]; const a = x + lens * t, u = t - power * a; return [a + (z - lens) * u, u]; };
  const CORNERS = [[A, B], [A, -B], [-A, -B], [-A, B]];
  const patch = () => CORNERS.map(([x, t]) => after(x, t, wall));
  const width = () => Math.max(...patch().map((p) => Math.abs(p[0]))), spread = () => Math.max(...patch().map((p) => Math.abs(p[1])));
  const area = () => { const p = patch(); return Math.abs(p.reduce((s, [x, t], i) => { const [u, w] = p[(i + 1) % 4]; return s + x * w - u * t; }, 0)) / 2; };

  const svg = stage.svg(W, H, 'Above, a beam of particles through a lens to a screen. Below, a map of place and direction with the patch of the particles at the start and at the screen');
  for (const [id, x, y, w, h] of [['ray', 0, 14, W, 128], ['map', MX - WIDE * UX, MY - HIGH * UT, 2 * WIDE * UX, 2 * HIGH * UT]]) svg.add('clipPath', { id: `action-beam-${id}` }).append(svg.add('rect', { x, y, width: w, height: h, rx: id === 'map' ? 12 : 0 }));
  const X = (z) => L + z * KZ, Y = (x) => CY - x * KX;
  svg.add('path', { class: 'grid', d: `M${L} ${CY}H${X(10)}` });
  const rays = svg.group({ 'clip-path': 'url(#action-beam-ray)' }), RAYS = [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, 0, 1].map((b) => [a * A, b * B, rays.add('path', { class: b > 0 ? 'b' : b < 0 ? 'e' : 'f', style: 'stroke-opacity:.85' })]));
  svg.add('path', { class: 'f heavy', d: `M${L} ${Y(A)}V${Y(-A)}` });
  const glass = svg.add('path', { class: 'd area' }), screen = svg.add('path', { class: 'a heavy' }), hit = svg.add('path', { class: 'a', style: 'stroke-width:8' });
  const names = [svg.add('text', { y: 14, class: 'd' }, 'lens'), svg.add('text', { y: 144, class: 'a' }, 'screen')];
  const grips = ['d', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]), PLACES = [() => [X(lens), 26], () => [X(wall), 136]];
  const box = svg.group({ 'clip-path': 'url(#action-beam-map)' });
  box.add('rect', { x: MX - WIDE * UX, y: MY - HIGH * UT, width: 2 * WIDE * UX, height: 2 * HIGH * UT, class: 'f area plain', style: 'fill-opacity:.1' });
  box.add('path', { class: 'axis', d: `M0 ${MY}H${W}M${MX} 0V${H}` });
  const P = ([x, t]) => `${(MX + x * UX).toFixed(1)} ${(MY - t * UT).toFixed(1)}`;
  box.add('path', { class: 'f bold dashed', d: `M${CORNERS.map(P).join('L')}Z` });
  const shape = box.add('path', { class: 'a area bold' });
  const dots = Array.from({ length: 35 }, (_, i) => [((i % 7) / 3 - 1) * A * 0.86, (Math.floor(i / 7) / 2 - 1) * B * 0.8, box.add('circle', { r: 2, class: 'a solid plain' })]);
  svg.add('text', { x: MX + 6, y: MY - HIGH * UT + 15 }, 'direction'); svg.add('text', { x: MX + WIDE * UX - 6, y: MY + HIGH * UT - 8, class: 'end' }, 'place →');
  stage.drawn(() => {
    for (const [x, t, e] of RAYS) svg.set(e, { d: `M${[0, lens, wall].map((z) => `${X(z)} ${Y(after(x, t, z)[0]).toFixed(1)}`).join('L')}` });
    const q = 1.5 + power * 14, x = X(lens);
    svg.set(glass, { d: `M${x} 34Q${x + q} ${CY} ${x} 122Q${x - q} ${CY} ${x} 34Z` });
    svg.set(screen, { d: `M${X(wall) + 2} 30V126`, style: 'stroke-opacity:.5' }); const w = Math.min(width(), 1.75); svg.set(hit, { d: `M${X(wall) + 2} ${Y(w)}V${Y(-w)}` });
    grips.forEach((g, i) => { const [a, b] = PLACES[i](); g.forEach((e) => svg.set(e, { cx: a, cy: b })); });
    svg.set(names[0], lens > 7 ? { x: x - 20, y: 20, class: 'd end' } : { x: x + 20, y: 20, class: 'd' });
    svg.set(names[1], { x: X(wall) - 20, y: 142, class: 'a end' });
    svg.set(shape, { d: `M${patch().map(P).join('L')}Z` });
    for (const [a, b, e] of dots) { const [u, v] = P(after(a, b, wall)).split(' '); svg.set(e, { cx: u, cy: v }); }
  });
  stage.numbers(() => `width ±${say(width(), 2)} mm | spread ±${say(spread(), 2)} mm/m | [a:area] **${say(area(), 2)}**`);
  const GAP = 0.5, putLens = (z) => { lens = limit(snap(z, 0.25), 0.5, 8); if (wall < lens + GAP) wall = lens + GAP; }, putWall = (z) => { wall = limit(snap(z, 0.25), 1, 10); if (wall < lens + GAP) lens = wall - GAP; };
  [['lens', putLens, () => lens, 0.5, 8], ['screen', putWall, () => wall, 1, 10]].forEach(([name, put, get, min, max], i) => stage.handle({ at: PLACES[i], way: 'sideways', to: (x) => put((x - L) / KZ), axes: [{ label: `Place of the ${name}, in meters`, min, max, step: 0.25, get, set: put }] }));
  stage.slider({ label: 'strength of the lens', color: 'd', min: 0, max: 0.8, step: 0.05, get: () => power, set: (v) => { power = v; }, say: (v) => (v ? `${say(v, 2)} per m` : 'off') });
  const go = (l, k, s) => () => { putLens(l); power = k; putWall(s); stage.update(); };
  return {
    checks: { drift: () => !stage.held && power === 0 && wall >= 8, narrow: () => !stage.held && width() <= 0.2501, parallel: () => !stage.held && spread() <= 0.1001 },
    solve: { drift: go(3, 0, 10), narrow: go(3, 0.7, 4.5), parallel: go(6, 0.15, 9) },
  };
});
