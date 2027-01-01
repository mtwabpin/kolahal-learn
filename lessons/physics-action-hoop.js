// A bead on a hoop that turns about its upright axis. One angle says where it is. Beside the hoop is the energy that this angle feels, and the bead moves in it as on a hill.
visual('physics-action-hoop', (stage) => {
  const W = 360, H = 290, CX = 100, CY = 122, R = 88, G = 10, RAD = 0.2, MOST = 150, BOX = [218, 34, 350, 236], SPAN = [-2.9, 1.3]; // RAD: the hoop's radius in m. Energies are counted in m g R
  let spin = 4, start = 90, now = 90, speed = 0, clock = 0;
  const rad = (d) => d * TAU / 360;
  // ---- The numbers ----
  const ratio = () => spin * spin * RAD / G;
  const level = (d) => -Math.cos(rad(d)) - ratio() * Math.sin(rad(d)) ** 2 / 2;
  const push = (d) => -Math.sin(rad(d)) + ratio() * Math.sin(rad(d)) * Math.cos(rad(d)); // times g / R: how fast the angle's speed grows
  const rest = () => (ratio() > 1 ? Math.acos(1 / ratio()) * 360 / TAU : 0);
  const quiet = () => Math.abs(Math.abs(start) - rest()) < 0.01;
  const put = (d) => { start = limit(Math.round(d), -MOST, MOST); if (Math.abs(Math.abs(start) - rest()) < 4) start = (start < 0 ? -1 : 1) * rest(); now = start; speed = 0; };
  function move(s) {
    if (Math.abs(push(start)) < 1e-6) return;
    for (let k = 0; k < 8; k++) { const h = s / 8 * 0.5; speed += push(now) * G / RAD * h; now += speed * h * 360 / TAU; }
    if (Math.abs(now) > 179) { now = start; speed = 0; }
  }
  const svg = stage.svg(W, H, 'A bead on a hoop that turns about an upright axis, and beside it a curve of the energy for each angle of the bead');
  svg.add('path', { d: `M${CX} 14V${CY + R + 18}`, class: 'f dashed' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f', style: 'stroke-width:5;stroke-opacity:.5' });
  const sweep = svg.add('path', { class: 'b', d: '' }), wedge = svg.add('path', { class: 'b area plain' }), spoke = svg.add('path', { class: 'b' }), angle = svg.add('text', { class: 'middle b strong' });
  const TY = CY + R + 34;
  svg.add('ellipse', { cx: CX, cy: TY, rx: 54, ry: 11, class: 'c area' });
  const mark = svg.add('circle', { r: 5, class: 'c dot' });
  svg.add('text', { x: CX, y: TY + 32, class: 'middle c' }, 'it turns');
  svg.add('text', { x: 284, y: 16, class: 'middle' }, 'energy for each angle');
  const X = (d) => (BOX[0] + BOX[2]) / 2 + d / MOST * (BOX[2] - BOX[0]) / 2, Y = (v) => BOX[3] - (v - SPAN[0]) / (SPAN[1] - SPAN[0]) * (BOX[3] - BOX[1]);
  svg.add('path', { class: 'axis', d: `M${BOX[0]} ${BOX[3]}H${BOX[2]}` }); svg.add('path', { class: 'grid', d: `M${X(0)} ${BOX[1]}V${BOX[3]}M${X(-90)} ${BOX[1]}V${BOX[3]}M${X(90)} ${BOX[1]}V${BOX[3]}` });
  for (const d of [-90, 0, 90]) svg.add('text', { x: X(d), y: BOX[3] + 18, class: 'middle' }, `${say(d)}°`);
  svg.add('text', { x: 284, y: BOX[3] + 38, class: 'middle b' }, 'angle of the bead');
  const hill = svg.add('path', { class: 'd bold' }), low = [0, 1].map(() => svg.add('circle', { r: 9, class: 'd' })), rider = svg.add('circle', { r: 6, class: 'a dot' });
  const bead = svg.add('circle', { r: 9, class: 'a dot' }), halo = svg.add('circle', { r: 15, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const at = (d, r = R) => [CX + Math.sin(rad(d)) * r, CY + Math.cos(rad(d)) * r];
  stage.drawn(() => {
    const [gx, gy] = at(start), [bx, by] = at(now), [tx, ty] = at(start / 2, 40), [ex, ey] = at(start, 24);
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
    svg.set(grip, { style: Math.abs(now - start) > 1 ? 'fill-opacity:.35' : null });
    svg.set(bead, { cx: bx, cy: by }); svg.show(bead, Math.abs(now - start) > 1);
    svg.set(spoke, { d: `M${CX} ${CY}L${gx} ${gy}M${CX} ${CY}V${CY + R}` }); void sweep;
    svg.set(wedge, { d: `M${CX} ${CY}V${CY + 24}A24 24 0 0 ${start < 0 ? 1 : 0} ${ex.toFixed(1)} ${ey.toFixed(1)}Z` });
    svg.show(angle, Math.abs(start) >= 30);
    svg.set(angle, { x: tx, y: ty + 5 }, 'θ');
    svg.set(mark, { cx: CX + 54 * Math.cos(clock), cy: TY + 11 * Math.sin(clock) });
    svg.set(hill, { d: `M${Array.from({ length: 61 }, (_, k) => { const d = -MOST + k * MOST / 30; return `${X(d).toFixed(1)} ${Y(level(d)).toFixed(1)}`; }).join('L')}` });
    const r = rest();
    low.forEach((e, i) => { const d = i ? -r : r; svg.show(e, !i || r > 0); svg.set(e, { cx: X(d), cy: Y(level(d)) }); });
    svg.set(rider, { cx: X(now), cy: Y(level(now)) });
  });
  stage.numbers(() => `[b:θ] = **${say(Math.abs(start) < 0.5 ? 0 : start, 0)}°** | ${quiet() ? 'the bead stays here' : Math.abs(push(start)) < 1e-6 ? 'on a hilltop: the least touch moves it' : 'it swings from here'}`);
  stage.handle({ at: () => at(start), to: (x, y) => put(Math.atan2(x - CX, y - CY) * 360 / TAU), axes: [{ label: 'Angle of the bead from the bottom, in degrees', min: -MOST, max: MOST, step: 1, get: () => start, set: put, say: (v) => `${say(v, 0)} degrees` }] });
  stage.slider({ letter: 'Ω', label: 'turning of the hoop', color: 'c', min: 0, max: 16, step: 0.5, get: () => spin, set: (v) => { spin = v; now = start; speed = 0; }, say: (v) => `${say(v, 1)} rad/s` });
  stage.motion((s) => { clock += s * spin / 2; move(s); stage.draw(); });
  const go = (v, d) => () => { spin = v; put(d); stage.update(); };
  return {
    checks: { sixty: () => !stage.held && spin === 10 && quiet(), high: () => !stage.held && quiet() && rest() >= 70, last: () => !stage.held && spin === 7 && quiet() },
    solve: { sixty: go(10, 60), high: go(13, 73), last: go(7, 0) },
  };
});
