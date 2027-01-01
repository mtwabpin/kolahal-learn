// Where a rainbow stands: every drop in the rain sends its bright light back at 42°, and the eye sees only those drops that stand in the right direction.
// The finger moves the Sun and the person. Above is the scene from the side, below what the person sees.
// The colors of light are the subject here, so they are fixed ones and don't follow the theme.
visual('earth-rainbow-place', (stage) => {
  // The angle at which a drop sends back the most of each color, from Snell's law with the refractive index of water for it (earth-drop-rays.js shows why).
  const COLORS = [['#e5483f', 1.3310], ['#ee8a2f', 1.3330], ['#e3c53a', 1.3345], ['#4fae57', 1.3365], ['#4a7de0', 1.3405], ['#8a5bd0', 1.3435]];
  const DEG = 360 / TAU, peak = (n) => { const i = Math.acos(Math.sqrt((n * n - 1) / 3)); return (4 * Math.asin(Math.sin(i) / n) - 2 * i) * DEG; };
  const ANGLES = COLORS.map(([, n]) => peak(n)), RED = ANGLES[0], VIOLET = ANGLES[5];
  let sun = 24, at = 92; // the Sun's height in degrees, and where the person stands

  const W = 360, FLOOR = 158, EYE = FLOOR - 23, RAIN = 196, VIEW = 180, TALL = 146, LAND = 18, PX = 2.6; // PX: units for one degree in the lower picture
  const svg = stage.svg(W, VIEW + TALL, 'From the side: the Sun, a person and rain. Below, the rainbow that this person sees');
  const clip = (id, y, h) => { const c = svg.add('clipPath', { id }); c.append(svg.add('rect', { x: 0, y, width: W, height: h, rx: 12 })); return svg.group({ 'clip-path': `url(#${id})` }); };
  const top = clip('rainbow-side', 0, VIEW - 8), low = clip('rainbow-view', VIEW, TALL);

  // ---- From the side ----
  top.add('rect', { x: RAIN - 6, y: 0, width: W, height: FLOOR, class: 'f area plain', style: 'fill-opacity:.12' });
  const DROPS = [];
  for (let k = 0; k < 620; k++) DROPS.push([RAIN + (k * 0.61803) % 1 * (W - RAIN), (k * 0.75488 + 0.3) % 1 * FLOOR]); // spread evenly, and the same each time
  const gray = top.add('path', { class: 'f', style: 'stroke-width:2;stroke-linecap:round;stroke-opacity:.55' });
  const line = top.add('path', { class: 'b dashed' }), beam = top.add('path', { class: 'b bold' }), back = top.add('path', { style: `stroke:${COLORS[0][0]};stroke-width:2.5` });
  const lit = COLORS.map(([c]) => top.add('path', { style: `stroke:${c};stroke-width:4.5;stroke-linecap:round` }));
  const bend = top.add('path', { style: 'stroke:var(--text);stroke-width:1.5' }), bendName = top.add('text', { class: 'strong middle' }, '42°');
  top.add('rect', { x: 0, y: FLOOR, width: W, height: 20, class: 'd area plain' });
  top.add('path', { d: `M0 ${FLOOR}H${W}`, class: 'd bold' });
  const shade = top.add('path', { style: 'stroke:var(--text);stroke-width:5;stroke-opacity:.35;stroke-linecap:round' });
  const body = top.add('path', { style: 'stroke:var(--text);stroke-width:3;stroke-linecap:round;stroke-linejoin:round' }), head = top.add('circle', { cy: EYE, r: 5.5, style: 'fill:var(--text);stroke:none' });
  const ring = top.add('circle', { cy: FLOOR - 8, r: 14, class: 'e halo' });
  const ball = [top.add('circle', { r: 19, class: 'b halo' }), top.add('circle', { r: 12, class: 'b solid plain' })];
  top.add('text', { x: W - 8, y: 20, class: 'end' }, 'rain');

  // ---- What the person sees ----
  low.add('rect', { x: 0, y: VIEW, width: W, height: TALL, style: 'fill:#5a6b82;stroke:none' });
  const inside = low.add('circle', { cx: W / 2, style: 'fill:#8d9bb0;stroke:none' });
  const bow = COLORS.map(([c]) => low.add('circle', { cx: W / 2, style: `stroke:${c};stroke-width:2` }));
  const LINE = VIEW + TALL - LAND;
  low.add('path', { d: `M0 ${LINE - 3}Q70 ${LINE - 9} 150 ${LINE - 2}T${W} ${LINE - 5}V${VIEW + TALL}H0Z`, style: 'fill:#3c5a44;stroke:none' });
  low.add('text', { x: 10, y: VIEW + 19, style: 'stroke:none;fill:#fff' }, 'what the person sees');
  const none = low.add('text', { x: W / 2, y: VIEW + 78, class: 'strong middle', style: 'stroke:none;fill:#fff' }, 'no rainbow');

  const place = () => [at - 74 * Math.cos(sun / DEG), EYE - 122 * Math.sin(sun / DEG) + 2];
  /** How far a drop is from the line that goes from the Sun through the head, in degrees, as the person sees it. */
  const off = ([x, y]) => Math.atan2(EYE - y, x - at) * DEG + sun;
  const dots = (list) => list.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('');
  function draw() {
    const [sx, sy] = place(), c = Math.cos(sun / DEG), s = Math.sin(sun / DEG), foot = at + 23 * c / Math.max(s, 0.001);
    for (const e of ball) svg.set(e, { cx: sx, cy: sy });
    svg.set(head, { cx: at });
    svg.set(ring, { cx: at });
    svg.set(body, { d: `M${at} ${EYE + 5}V${FLOOR - 9}M${at - 5} ${FLOOR - 1}L${at} ${FLOOR - 9}L${at + 5} ${FLOOR - 1}M${at - 6} ${EYE + 13}L${at} ${EYE + 8}L${at + 6} ${EYE + 13}` });
    svg.set(shade, { d: `M${at + 4} ${FLOOR + 2}H${Math.min(foot, W)}` });
    svg.set(line, { d: `M${sx} ${sy}L${at + 400 * c} ${EYE + 400 * s}` });
    // With a higher Sun a few drops right above the ground would still shine, against the grass. They are left out.
    const groups = COLORS.map(() => []), rest = [], wide = (RED - VIOLET) / 6 + 0.25;
    for (const d of DROPS) { const a = off(d), k = sun > RED ? -1 : ANGLES.findIndex((p) => Math.abs(a - p) < wide); (k < 0 ? rest : groups[k]).push(d); }
    svg.set(gray, { d: dots(rest) });
    groups.forEach((g, k) => svg.set(lit[k], { d: dots(g) }));
    // One beam, as far into the rain as its red light still comes from above the ground.
    const up = (RED - sun) / DEG, seen = up > 0.01, far = Math.min((296 - at) / Math.cos(up), (EYE - 12) / Math.max(Math.sin(up), 0.01)), x = at + far * Math.cos(up), y = EYE - far * Math.sin(up);
    for (const e of [beam, back, bend, bendName]) svg.show(e, seen);
    svg.set(beam, { d: `M${x - 400 * c} ${y - 400 * s}L${x} ${y}` });
    svg.set(back, { d: `M${x} ${y}L${at + 7 * Math.cos(up)} ${EYE - 7 * Math.sin(up)}` });
    const r = 46, low = Math.max(-sun, -24) / DEG;
    svg.set(bend, { d: `M${at + r * Math.cos(up)} ${EYE - r * Math.sin(up)}A${r} ${r} 0 0 1 ${at + r * Math.cos(-sun / DEG)} ${EYE - r * Math.sin(-sun / DEG)}` });
    svg.set(bendName, { x: at + (r + 19) * Math.cos((up + low) / 2), y: EYE - (r + 19) * Math.sin((up + low) / 2) + 5 });
    const mid = LINE + sun * PX;
    svg.set(inside, { cy: mid, r: (RED - (RED - VIOLET) * 2) * PX });
    bow.forEach((b, k) => svg.set(b, { cy: mid, r: (RED - (RED - ANGLES[k]) * 2) * PX }));
    svg.show(none, !seen);
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Sun] ${sun}° high | top of the rainbow ${sun < RED ? `${say(Math.max(0, 42 - sun), 0)}° high` : 'below the ground'}`);
  const setSun = (v) => { sun = Math.round(limit(v, 0, 60)); }, setAt = (v) => { at = Math.round(limit(v, 92, 164)); };
  stage.handle({
    at: place, to: (x, y) => setSun(Math.atan2((EYE + 2 - y) / 122, Math.max(at - x, 0.01) / 74) * DEG),
    axes: [{ label: 'The height of the Sun', min: 0, max: 60, step: 1, get: () => sun, set: setSun, say: (v) => `${v} degrees` }],
  });
  stage.handle({
    at: () => [at, FLOOR - 8], way: 'sideways', to: (x) => setAt(x),
    axes: [{ label: 'Where the person stands', min: 92, max: 164, step: 4, get: () => at, set: setAt, say: (v) => `${Math.round((v - 92) / 72 * 100)}% of the way to the rain` }],
  });
  const solve = (s, a) => () => { setSun(s); setAt(a); stage.update(); };
  return {
    checks: { high: () => sun === 0 && !stage.held, gone: () => sun >= 43 && !stage.held, walk: () => Math.abs(sun - 20) <= 2 && at >= 150 && !stage.held },
    solve: { high: solve(0, 92), gone: solve(50, 92), walk: solve(20, 160) },
  };
});
