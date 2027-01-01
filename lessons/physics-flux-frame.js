// Flux: how much of a field goes through a frame. A finger turns the frame in an even field, seen at a slant. The lines are a picture, the number is calculated.
visual('physics-flux-frame', (stage) => {
  const E = 400, DEG = Math.PI / 180, GAP = 0.125; // V/m, and meters between the lines
  let angle = 0, area = 0.25; // degrees between the field and what stands upright on the frame, and m²
  const flux = () => round(E * area * Math.cos(angle * DEG), 6);

  // ---- From space to the drawing: x goes along the field, y away from the eye, z up. The eye looks from above and a little from the side. ----
  const W = 360, H = 300, CX = 180, CY = 150, K = 215, TURN = 18 * DEG, TILT = 30 * DEG, LONG = 0.56, FAR = 0.72;
  const [ca, sa, ce, se] = [Math.cos(TURN), Math.sin(TURN), Math.cos(TILT), Math.sin(TILT)];
  const at = (x, y, z) => [CX + K * (x * ca + y * sa), CY - K * (z * ce + (y * ca - x * sa) * se)];
  const p = (...v) => at(...v).map((n) => round(n, 1)).join(' ');

  const svg = stage.svg(W, H, 'Field lines from left to right, and a square frame that can be turned in them');
  const faint = svg.add('path', { class: 'f', style: 'stroke-opacity:.4' }), behind = svg.add('path', { class: 'b bold' }), stalk = svg.arrow('e bold');
  const face = svg.add('path', { class: 'e area', style: 'stroke-width:4' }), ahead = svg.add('path', { class: 'b bold' }), heads = svg.add('path', { class: 'b solid plain' }), holes = svg.add('path', { class: 'b', style: 'stroke-width:7' });
  const front = svg.arrow('e bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('text', { x: 8, y: 18, class: 'b' }, 'field, 400 V/m');
  const tip = () => at(LONG * Math.cos(angle * DEG), LONG * Math.sin(angle * DEG), 0);

  function draw() {
    const c = Math.cos(angle * DEG), s = Math.sin(angle * DEG), h = Math.sqrt(area) / 2, seen = s * -ca + c * sa; // above 0: the arrow on the frame points to the eye
    svg.set(face, { d: `M${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => p(-s * h * a, c * h * a, h * b)).join('L')}Z` });
    let gray = '', under = '', over = '', dots = '', ends = '';
    for (let i = -2.5; i <= 2.5; i++) for (let j = -2.5; j <= 2.5; j++) {
      const y = i * GAP, z = j * GAP;
      if (Math.abs(z) >= h || Math.abs(y) >= h * Math.abs(c) - 1e-9) { gray += `M${p(-FAR, y, z)}L${p(FAR, y, z)}`; continue; }
      const x = -s / c * y, before = `M${p(-FAR, y, z)}L${p(x, y, z)}`, after = `M${p(x, y, z)}L${p(FAR, y, z)}`;
      // What lies on the far side of the frame is drawn before it.
      const later = (c > 0) === (seen > 0);
      if (later) { under += before; over += after; } else { under += after; over += before; }
      dots += `M${p(x, y, z)}h.1`;
      const [ex, ey] = at(FAR, y, z), [bx, by] = at(FAR - 0.045, y, z), l = Math.hypot(ex - bx, ey - by), u = (ex - bx) / l, v = (ey - by) / l;
      ends += `M${round(ex, 1)} ${round(ey, 1)}L${round(ex - u * 9 - v * 4, 1)} ${round(ey - v * 9 + u * 4, 1)}L${round(ex - u * 9 + v * 4, 1)} ${round(ey - v * 9 - u * 4, 1)}Z`;
    }
    svg.set(faint, { d: gray });
    svg.set(behind, { d: under });
    svg.set(ahead, { d: over });
    svg.set(holes, { d: dots });
    svg.set(heads, { d: ends });
    const [x, y] = tip(), a = seen > 0 ? front : stalk, l = Math.hypot(x - CX, y - CY), k = Math.max(0, l - 13) / (l || 1);
    (seen > 0 ? stalk : front).show(false);
    a.to(CX, CY, CX + (x - CX) * k, CY + (y - CY) * k);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `Angle ${say(Math.abs(angle))}° | [b:Flux] ${is(flux(), 0)} V m`);
  const turn = (a) => { angle = snap(((a + 180) % 360 + 360) % 360 - 180, 5); if (angle === -180) angle = 180; };
  stage.handle({
    at: tip,
    to: (x, y) => { const u = (x - CX) / K, v = (CY - y) / K / se; if (Math.hypot(u, v) > 0.05) turn(Math.atan2(v, u) / DEG + 18); },
    axes: [{ label: 'The angle between the field and the arrow on the frame', min: -180, max: 180, step: 5, get: () => angle, set: turn, say: (a) => `${say(a)} degrees` }],
  });
  stage.slider({ label: 'Area of the frame', color: 'e', min: 0.1, max: 0.5, step: 0.05, get: () => area, set: (v) => { area = round(v, 2); }, say: (v) => `${say(v, 2)} m²` });
  const is50 = () => Math.abs(flux() - 50) < 0.5, set = (a, m) => () => { angle = a; area = m ?? area; stage.update(); };
  return {
    checks: { half: () => !stage.held && is50() && area === 0.25, larger: () => !stage.held && Math.abs(angle) === 60 && Math.abs(flux() - 100) < 0.5, none: () => !stage.held && Math.abs(angle) === 90, back: () => !stage.held && flux() <= -50 },
    solve: { half: set(-60, 0.25), larger: set(-60, 0.5), none: set(-90), back: set(-120, 0.5) },
  };
});
