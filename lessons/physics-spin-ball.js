// The ball of a qubit: each state of a two-level system is a point on a ball. The height of the point along an axis gives the share of "up" when one asks along this axis.
visual('physics-spin-ball', (stage) => {
  const W = 360, H = 250, CX = 118, CY = 138, R = 98, rad = (d) => d * TAU / 360, NEAR = 7;
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // How the ball is seen: from a little above, between the axes x and y.
  const up = rad(22), side = rad(38), EYE = [Math.cos(up) * Math.cos(side), Math.cos(up) * Math.sin(side), Math.sin(up)], RIGHT = [-Math.sin(side), Math.cos(side), 0], UP = cross(EYE, RIGHT);
  const see = (p) => [CX + R * dot(p, RIGHT), CY - R * dot(p, UP)], behind = (p) => dot(p, EYE) < -1e-9;
  let theta = 50, phi = 100;
  // ---- The numbers ----
  const point = (t = theta, f = phi) => [Math.sin(rad(t)) * Math.cos(rad(f)), Math.sin(rad(t)) * Math.sin(rad(f)), Math.cos(rad(t))];
  const share = (i) => (1 + point()[i]) / 2;
  const POLES = [[0, 0], [180, 0], [90, 0], [90, 180], [90, 90], [90, -90]];
  function put(t, f, near = NEAR) {
    theta = limit(Math.round(t), 0, 180); phi = Math.round(f); while (phi > 180) phi -= 360; while (phi <= -180) phi += 360;
    if (near === NEAR && Math.abs(theta - 90) <= 3) theta = 90;
    for (const [a, b] of POLES) if (dot(point(), point(a, b)) > Math.cos(rad(near))) [theta, phi] = [a, a % 180 ? b : phi];
  }
  const svg = stage.svg(W, H, 'A ball with three axes and a point on it, and three bars for the shares of up along each axis');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area', style: 'fill-opacity:.12' });
  const ring = (a, b, front) => { let d = '', pen = false; for (let k = 0; k <= 90; k++) { const c = Math.cos(k / 90 * TAU), s = Math.sin(k / 90 * TAU), p = a.map((v, i) => v * c + b[i] * s), on = behind(p) !== front; if (on) d += `${pen ? 'L' : 'M'}${see(p).map((v) => v.toFixed(1)).join(' ')}`; pen = on; } return d; };
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  svg.add('path', { class: 'f dashed', style: 'stroke-opacity:.5', d: ring(X, Y, false) }); svg.add('path', { class: 'f', d: ring(X, Y, true) });
  const AXES = [[Z, 'd', 'z'], [X, 'b', 'x'], [Y, 'e', 'y']];
  for (const [p, c] of AXES) { const [a, b] = see(p), [u, v] = see(p.map((n) => -n)); svg.add('path', { class: `${c}`, d: `M${u} ${v}L${a} ${b}` }); svg.add('circle', { cx: a, cy: b, r: 4.5, class: `${c} dot` }); }
  // The letters stand outside the ball, where the point never is.
  for (const [p, c, t] of AXES) { const [a, b] = see(p), l = Math.hypot(a - CX, b - CY), [u, v] = [(a - CX) / l, (b - CY) / l]; svg.add('path', { class: `${c} dashed`, d: `M${a} ${b}L${CX + u * (R + 6)} ${CY + v * (R + 6)}` }); svg.add('text', { x: CX + u * (R + 17), y: CY + v * (R + 17) + 5, class: `${c} strong middle` }, t); }
  const foot = svg.add('path', { class: 'd dashed' }), feet = svg.add('circle', { r: 4, class: 'd dot' }), arrow = svg.arrow('a heavy'), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const bars = AXES.map(([, c, n], i) => { const y = 54 + i * 66; svg.add('text', { x: 250, y: y - 10, class: `strong ${c}` }, `asked along ${n}`.replace('asked ', '')); svg.add('rect', { x: 250, y, width: 100, height: 14, rx: 5, class: 'f area plain', style: 'fill-opacity:.2' }); return [svg.add('rect', { x: 250, y, height: 14, rx: 4, class: `${c} solid plain` }), svg.add('text', { x: 350, y: y - 10, class: 'end strong' })]; });
  svg.add('text', { x: 250, y: 18 }, 'share of "up"');
  stage.drawn(() => {
    const p = point(), [x, y] = see(p), back = behind(p), f = see([0, 0, p[2]]);
    arrow.to(CX, CY, x, y, 12);
    for (const e of [arrow.line, arrow.head]) e.style.opacity = back ? 0.45 : 1;
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(grip, { style: back ? 'fill-opacity:.35' : null });
    svg.set(foot, { d: `M${x} ${y}L${f[0]} ${f[1]}` }); svg.set(feet, { cx: f[0], cy: f[1] });
    bars.forEach(([b, t], i) => { const q = share([2, 0, 1][i]); svg.set(b, { width: Math.max(0.01, q * 100) }); svg.set(t, {}, `${Math.round(q * 100)}%`); });
  });
  stage.numbers(() => `θ = ${theta}°, φ = ${theta % 180 ? `${say(phi)}°` : 'any'} | ${behind(point()) ? 'on the far side' : 'on the near side'}`);
  const from = (x, y) => { let [a, b] = [(x - CX) / R, (CY - y) / R]; const l = Math.hypot(a, b); if (l > 1) [a, b] = [a / l, b / l]; const c = Math.sqrt(Math.max(0, 1 - a * a - b * b)) * (behind(point()) ? -1 : 1), p = [0, 1, 2].map((i) => a * RIGHT[i] + b * UP[i] + c * EYE[i]); return [Math.acos(limit(p[2], -1, 1)) * 360 / TAU, Math.atan2(p[1], p[0]) * 360 / TAU]; };
  stage.handle({ at: () => see(point()), to: (x, y) => put(...from(x, y)), axes: [
    { label: 'Angle from the top, in degrees', min: 0, max: 180, step: 5, get: () => theta, set: (v) => put(v, phi, 2), say: (v) => `${v} degrees` }, { label: 'Angle around, in degrees', min: -180, max: 180, step: 5, get: () => phi, set: (v) => put(theta, v, 2), say: (v) => `${say(v)} degrees` }] });
  stage.buttons([[() => (behind(point()) ? 'To the near side' : 'To the far side'), () => { const p = point(), k = 2 * dot(p, EYE), q = p.map((v, i) => v - k * EYE[i]); put(Math.acos(limit(q[2], -1, 1)) * 360 / TAU, Math.atan2(q[1], q[0]) * 360 / TAU, 1); }]]);
  const go = (t, f) => () => { put(t, f); stage.update(); };
  return {
    checks: { even: () => !stage.held && theta === 90, sure: () => !stage.held && share(0) === 1, three: () => !stage.held && [0, 1, 2].every((i) => share(i) >= 0.745) },
    solve: { even: go(90, 60), sure: go(90, 0), three: go(55, 45) },
  };
});
