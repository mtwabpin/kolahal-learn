// A ring around the Moon: one ice crystal in a high cloud bends moonlight, and its light reaches the eye only from the right place. The finger carries the
// crystal along the cloud and turns it. No turn bends the light by less than 22°, so the sky inside the ring stays dark.
// The way of the light is that through two sides of a hexagon that are 60° to each other, from Snell's law with n = 1.31 for ice.
visual('earth-halo-crystal', (stage) => {
  const N = 1.31, DEG = 360 / TAU, LEAST = 21.84, LOW = 14, HIGH = 88;
  let x = 40, turn = 70, many = 0; // where the crystal is, the angle at which the light meets its side, and whether the cloud is full of them
  /** By how many degrees the light is bent in all. */
  const inner = (i) => Math.asin(Math.sin(i / DEG) / N) * DEG;
  const bent = (i) => i - 60 + Math.asin(Math.min(1, N * Math.sin((60 - inner(i)) / DEG))) * DEG;

  const W = 360, H = 324, EX = 168, FLOOR = 306, EYE = FLOOR - 25, CLOUD = 64, SKY = 300;
  const svg = stage.svg(W, H, 'Moonlight from above, an ice crystal in a high cloud and a person below it');
  const cut = svg.add('clipPath', { id: 'halo-night' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  const scene = svg.group({ 'clip-path': 'url(#halo-night)' });
  scene.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:#14182e;stroke:none' });
  scene.add('rect', { x: 0, y: CLOUD - 26, width: W, height: 52, style: 'fill:#56618a;fill-opacity:.45;stroke:none' });
  const cloudName = scene.add('text', { y: CLOUD + 42, style: 'stroke:none;fill:#c9cfe6' }, 'cloud of ice');
  for (let k = 0; k < 15; k++) scene.add('path', { d: `M${12 + k * 24} 0V${CLOUD - 26}`, style: 'stroke:#f3e6b0;stroke-opacity:.22' });
  for (const [r, o] of [[20, 0.14], [11, 1]]) scene.add('circle', { cx: EX, cy: 14, r, style: `fill:#f7efcf;fill-opacity:${o};stroke:none` });
  scene.add('text', { x: EX + 26, y: 19, style: 'stroke:none;fill:#f7efcf' }, 'Moon');
  // The cloud full of crystals, each turned its own way: those whose light meets the eye shine.
  const edge = (d) => (EYE - CLOUD) * Math.tan(d / DEG), crowd = scene.add('path', { style: 'stroke:#aab4da;stroke-opacity:.5;stroke-width:2;stroke-linecap:round' });
  const shine = scene.add('path', { style: 'stroke:#fff6d2;stroke-width:4;stroke-linecap:round' }), rays = scene.add('path', { style: 'stroke:#f6d98a;stroke-opacity:.5;stroke-width:1' });
  const ICE = [];
  for (let k = 0; k < 1700; k++) ICE.push([(k * 0.618034) % 1 * W, CLOUD - 22 + (k * 0.754878) % 1 * 44, LOW + (k * 0.569840) % 1 * (HIGH - LOW)]);
  // The direction of the Moon, the one crystal, and its light.
  scene.add('path', { d: `M${EX} 27V${EYE - 8}`, style: 'stroke:#f3e6b0;stroke-dasharray:3 5' });
  const look = scene.add('path', { style: 'stroke:#fff;stroke-opacity:.55;stroke-dasharray:3 5' });
  const light = scene.add('path', { style: 'stroke:#f6d98a;stroke-width:3;stroke-linejoin:round' });
  const hex = scene.add('path', { style: 'fill:#a9d3ee;fill-opacity:.55;stroke:#dff1ff;stroke-width:2;stroke-linejoin:round' });
  const inIce = scene.add('path', { style: 'stroke:#fff6d2;stroke-width:3' });
  const arc = scene.add('path', { style: 'stroke:#fff;stroke-width:1.5' }), angle = scene.add('text', { class: 'strong middle', style: 'stroke:none;fill:#fff' });
  scene.add('path', { d: `M0 ${FLOOR}H${W}V${H}H0Z`, style: 'fill:#2c3a3c;stroke:none' });
  scene.add('path', { d: `M${EX} ${EYE + 5}V${FLOOR - 9}M${EX - 5} ${FLOOR}L${EX} ${FLOOR - 9}L${EX + 5} ${FLOOR}M${EX - 6} ${EYE + 14}L${EX} ${EYE + 9}L${EX + 6} ${EYE + 14}`, style: 'stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round' });
  const head = scene.add('circle', { cx: EX, cy: EYE, r: 6, style: 'fill:#fff;stroke:none' }), glow = scene.add('circle', { cx: EX, cy: EYE, r: 12, style: 'stroke:#f6d98a;stroke-width:3' });

  const R = 23, ray = (from, a, far) => [from[0] + far * Math.sin(a / DEG), from[1] + far * Math.cos(a / DEG)];
  /** The crystal on the left of the eye, or its mirror image on the right: corners and the way of the light, from straight above to the eye's side. */
  function crystal() {
    const s = x < EX ? 1 : -1, d = bent(turn), i = turn, inside = i - inner(i); // all angles from straight down, toward the eye
    // The side where the light comes in faces up and away from the eye: its normal is i from straight up. The side where it goes out is 120° further on.
    const n1 = 180 + i, n2 = n1 + 120, at = (a, r) => [r * Math.sin(a / DEG), r * Math.cos(a / DEG)];
    const corners = Array.from({ length: 6 }, (_, k) => at(n1 - 30 - k * 60, R)), flat = R * Math.cos(Math.PI / 6);
    // Inside, the light goes through the middle between the middles of both sides.
    const [ax, ay] = at(n1, flat), [bx, by] = at(n2, flat), m = [(ax + bx) / 2, (ay + by) / 2], [ux, uy] = at(inside, 1);
    const meet = (n) => { const [nx, ny] = at(n, 1), t = (flat - m[0] * nx - m[1] * ny) / (ux * nx + uy * ny); return [m[0] + ux * t, m[1] + uy * t]; };
    const put = ([a, b]) => [x + s * a, CLOUD + b];
    return { s, d, corners: corners.map(put), from: put(meet(n1)), to: put(meet(n2)) };
  }
  /** How far beside the eye the light goes by, in units of the drawing. */
  const miss = () => { const c = crystal(), [px] = ray(c.to, c.s * c.d, (EYE - c.to[1]) / Math.cos(c.d / DEG)); return px - EX; };
  const seen = () => Math.abs(miss()) < 5;
  /** How far beside the Moon the place is where the light leaves the crystal, as the person sees it. */
  const away = () => { const c = crystal(); return seen() ? c.d : Math.atan(Math.abs(c.to[0] - EX) / (EYE - c.to[1])) * DEG; };
  function draw() {
    const c = crystal(), p = (q) => `${round(q[0], 1)} ${round(q[1], 1)}`, ok = seen(), end = ok ? [EX, EYE] : ray(c.to, c.s * c.d, (FLOOR - c.to[1]) / Math.cos(c.d / DEG));
    for (const e of [look, light, hex, inIce, arc, angle]) svg.show(e, !many);
    for (const e of [crowd, shine, rays]) svg.show(e, !!many);
    svg.show(cloudName, !many);
    svg.set(cloudName, x < EX ? { x: W - 8, class: 'end' } : { x: 8, class: '' }); // on the side where no light goes
    svg.set(hex, { d: `M${c.corners.map(p).join('L')}Z` });
    svg.set(light, { d: `M${c.from[0]} 0L${p(c.from)}M${p(c.to)}L${p(end)}` });
    svg.set(inIce, { d: `M${p(c.from)}L${p(c.to)}` });
    svg.set(look, { d: `M${EX} ${EYE}L${p(c.to)}` });
    const a = away() / DEG, r = 92, w = a / 2;
    svg.set(arc, { d: `M${EX} ${EYE - r}A${r} ${r} 0 0 ${c.s > 0 ? 0 : 1} ${EX - c.s * r * Math.sin(a)} ${EYE - r * Math.cos(a)}` });
    // A narrow angle has no room for its number: that stands on the other side of the Moon's line then.
    svg.set(angle, { x: away() < 20 ? EX + c.s * 20 : EX - c.s * (r - 15) * Math.sin(w), y: EYE - (r - 15) * Math.cos(w) + 5 }, `${say(away(), 0)}°`);
    svg.show(glow, many || ok);
    svg.set(head, { style: `fill:${many || ok ? '#f6d98a' : '#fff'};stroke:none` });
    if (!many) return;
    const on = ICE.filter(([u, v, i]) => Math.abs(Math.abs(u - EX) - (EYE - v) * Math.tan(bent(i) / DEG)) < 3);
    const dots = (l) => l.map(([u, v]) => `M${u.toFixed(1)} ${v.toFixed(1)}h.01`).join('');
    svg.set(crowd, { d: dots(ICE) });
    svg.set(shine, { d: dots(on) });
    svg.set(rays, { d: on.map(([u, v]) => `M${u.toFixed(1)} ${v.toFixed(1)}L${EX} ${EYE}`).join('') });
  }
  stage.drawn(draw);
  stage.numbers(() => (many ? 'No light closer than 22° to the Moon' : `crystal ${say(away(), 0)}° beside the Moon | bends the light by ${say(bent(turn), 0)}° | ${seen() ? 'its light reaches the eye' : 'its light goes past'}`));
  const setX = (v) => { x = Math.round(limit(v, 26, 334)); many = 0; }, setTurn = (v) => { turn = v; many = 0; };
  stage.handle({
    at: () => [x, CLOUD], way: 'sideways', to: (v) => setX(v),
    axes: [{ label: 'Where the crystal is in the cloud', min: 26, max: 334, step: 1, get: () => x, set: setX, say: () => `${say(away(), 0)} degrees beside the Moon` }],
  });
  stage.slider({ label: 'Turn the crystal', color: 'a', min: LOW, max: HIGH, step: 1, get: () => turn, set: setTurn, say: (v) => `${v - LOW}°` });
  stage.buttons([[() => (many ? 'One crystal' : 'Fill the cloud with crystals'), () => { many = 1 - many; }]]);
  /** Where a crystal has to be for its light to reach the eye, found by trying. */
  const fits = () => { let best = x, least = 1e9; for (let k = 26; k < EX; k++) { x = k; const m = Math.abs(miss()); if (m < least) [best, least] = [k, m]; } x = best; };
  const solve = (t) => () => { many = 0; turn = t; fits(); stage.update(); };
  return {
    checks: { hit: () => !many && seen() && !stage.held, least: () => !many && seen() && bent(turn) < 22.3 && !stage.held, all: () => !!many },
    solve: { hit: solve(70), least: solve(41), all: () => { many = 1; stage.update(); } },
  };
});
