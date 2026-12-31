// The powers of a number, each joined to the next. Every triangle is the one before, turned and stretched by z, so they make a
// shell that grows, a shell that shrinks, or a wheel.
visual('math-complex-shell-of-powers', (stage) => {
  const W = 360, H = 316, U = 74, CX = 180, CY = 158, COUNT = 12, UP = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'];
  let r = 1.08, angle = 30; // z in its polar form
  /** z to the power k, by De Moivre: the length to the power, the angle k times. */
  const power = (k) => [r ** k * Math.cos(k * angle * TAU / 360), r ** k * Math.sin(k * angle * TAU / 360)];
  const see = ([x, y]) => [CX + x * U, CY - y * U];

  const svg = stage.svg(W, H, 'The powers of a number as a row of triangles about 0');
  const cut = svg.add('clipPath', { id: 'shell' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#shell)' });
  inside.add('path', { d: `M0 ${CY}H${W}M${CX} 0V${H}`, class: 'axis' });
  const leaves = Array.from({ length: COUNT }, (_, k) => inside.add('path', { class: `${k % 2 ? 'b' : 'e'} area` }));
  inside.add('circle', { cx: CX, cy: CY, r: U, class: 'f bold dashed' });
  const dots = Array.from({ length: COUNT - 1 }, () => inside.add('circle', { r: 4.5, class: 'b dot' }));
  svg.add('circle', { cx: CX + U, cy: CY, r: 5, class: 'dot' });
  const one = svg.add('text', { class: 'middle strong', style: '--c:var(--text)' }, '1');
  const arrow = svg.arrow('a bold'), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const names = Array.from({ length: 8 }, (_, k) => svg.add('text', { class: `${k ? 'b' : 'a'} strong middle` }, `z${UP[k + 1]}`));

  function draw() {
    const all = Array.from({ length: COUNT + 1 }, (_, k) => see(power(k)));
    leaves.forEach((e, k) => svg.set(e, { d: `M${CX} ${CY}L${all[k].map((v) => v.toFixed(1)).join(' ')}L${all[k + 1].map((v) => v.toFixed(1)).join(' ')}Z` }));
    dots.forEach((e, k) => svg.set(e, { cx: all[k + 2][0], cy: all[k + 2][1] }));
    arrow.to(CX, CY, ...all[1]);
    for (const e of [halo, grip]) svg.set(e, { cx: all[1][0], cy: all[1][1] });
    // Names outside the points, as many as have room: not on another one, not off the edge.
    const taken = [];
    const put = (e, [x, y], far, always) => {
      const l = Math.hypot(x - CX, y - CY) || 1, p = [x + (x - CX) / l * far, y + (y - CY) / l * far * 0.9 + 5];
      const free = always || (p[0] > 14 && p[0] < W - 14 && p[1] > 14 && p[1] < H - 4 && l > 20 && taken.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 24) && all.every(([a, b]) => Math.hypot(a - p[0], b - p[1] + 5) > 9));
      svg.show(e, free);
      svg.set(e, { x: p[0], y: p[1] });
      if (free) taken.push(p);
    };
    put(names[0], all[1], 25, true);
    // Close to z, the name of 1 stands inside the circle.
    put(one, all[0], Math.abs(angle) < 20 ? -18 : 16, true);
    names.slice(1).forEach((e, k) => put(e, all[k + 2], 18));
  }
  stage.drawn(draw);
  const turns = (k) => { const t = (k * angle) % 360; return t > 180 ? t - 360 : t <= -180 ? t + 360 : t; };
  stage.numbers(() => `[a:z:] length ${say(r)}, angle ${say(angle)}° | [b:z⁸:] length ${is(r ** 8).replace('= ', '')}, angle 8 · ${angle < 0 ? `(${say(angle)}°)` : `${say(angle)}°`} = ${say(8 * angle)}°${Math.abs(8 * angle) >= 360 ? `, the same as ${say(turns(8))}°` : ''}`);
  const setR = (v) => { r = limit(snap(v, 0.02), 0.7, 1.2); }, setAngle = (v) => { angle = v <= -180 ? v + 360 : v; };
  stage.handle({
    at: () => see(power(1)),
    to: (x, y) => { const l = Math.hypot(x - CX, y - CY) / U; if (l < 0.2) return; setR(Math.abs(l - 1) < 0.035 ? 1 : l); setAngle(snap(Math.atan2(CY - y, x - CX) * 360 / TAU, 5)); },
    axes: [{ label: 'Length of z', min: 0.7, max: 1.2, step: 0.02, get: () => r, set: setR }, { label: 'Angle of z', min: -175, max: 180, step: 5, get: () => angle, set: setAngle, say: (v) => `${say(v)}°` }],
  });
  const go = (l, t) => () => { [r, angle] = [l, t]; stage.update(); };
  return {
    checks: { inward: () => r <= 0.9 && Math.abs(angle) >= 15, wheel: () => r === 1 && Math.abs(angle) >= 15, eight: () => r === 1 && Math.abs(angle) % 90 === 45 },
    solve: { inward: go(0.86, 30), wheel: go(1, 40), eight: go(1, 45) },
  };
});
