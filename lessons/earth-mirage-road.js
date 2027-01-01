// A mirage on the road: hot air over the asphalt bends light up. The finger aims a line of sight at the road, and flat ones never get there: they end in the sky.
// Heights are drawn about 90 times too large, for the angles are a fraction of a degree. The air's temperature falls off with height as in a simple model.
visual('earth-mirage-road', (stage) => {
  const FAR = 400, DEPTH = 0.12, DEG = 360 / TAU; // the road in the picture in m, and the height in m over which the heat falls to a third
  let aim = 120, hot = 25, eye = 1.2; // where the straight line would meet the road, in m; how much warmer the air at the road is, in °C; the height of the eye
  /** How much less the air at the road bends light than the air at the eye (refractivity of air at 30 °C and sea level: 0.00026). */
  const thin = () => 2.62e-4 * hot / (303 + hot), steepest = () => Math.sqrt(2 * thin()), starts = () => (hot ? eye / steepest() : Infinity);
  /** The line of sight, from the eye on: points [distance, height] in m, and whether it ends on the road. */
  function sight(angle) {
    const list = [[0, eye]], dn = thin();
    let h = eye, slope = -angle;
    for (let x = 0; x < FAR + 60; x += 0.5) {
      slope += 0.5 * dn / DEPTH * Math.exp(-h / DEPTH);
      h += slope * 0.5;
      if (h <= 0) { list.push([x + 0.5, 0]); return { list, road: true }; }
      if (Math.round(x * 2) % 6 === 0) list.push([x + 0.5, h]);
    }
    return { list, road: false };
  }

  const W = 360, ROAD = 196, X0 = 26, X = (m) => X0 + m * (W - X0) / FAR, Y = (h) => ROAD - h * 74, VIEW = 222, TALL = 102, EDGE = VIEW + 30, TILT = 5200; // TILT: units for an angle of 1
  const svg = stage.svg(W, VIEW + TALL, 'From the side: a person, a hot road and a line of sight. Below, the road as the person sees it');
  const clip = (id, y, h) => { const c = svg.add('clipPath', { id }); c.append(svg.add('rect', { x: 0, y, width: W, height: h, rx: 12 })); return svg.group({ 'clip-path': `url(#${id})` }); };
  const top = clip('mirage-side', 0, ROAD + 16), low = clip('mirage-view', VIEW, TALL);
  top.add('rect', { x: 0, y: 0, width: W, height: ROAD, style: 'fill:#8fbfe6;stroke:none' });
  const layers = Array.from({ length: 12 }, (_, k) => top.add('rect', { x: 0, width: W, y: Y((k + 1) * 0.03), height: 2.4, style: 'fill:#ff8a3c;stroke:none' }));
  top.add('rect', { x: 0, y: ROAD, width: W, height: 20, style: 'fill:#4a4a52;stroke:none' });
  const straight = top.add('path', { style: 'stroke:#1d2a44;stroke-dasharray:3 5' }), line = top.add('path', { style: 'stroke:#1d2a44;stroke-width:3;stroke-linejoin:round' });
  const spot = top.add('circle', { r: 6, style: 'fill:#fff;stroke:#1d2a44;stroke-width:2' });
  const body = top.add('path', { style: 'stroke:#1d2a44;stroke-width:4;stroke-linecap:round' }), head = top.add('circle', { cx: 16, r: 8, style: 'fill:#1d2a44;stroke:none' });
  const aimAt = [top.add('circle', { r: 14, class: 'grip', style: 'fill:none;stroke:#ffd75e;stroke-width:1.5' }), top.add('circle', { r: 8, style: 'fill:#ffd75e;stroke:#1d2a44;stroke-width:3' })];
  top.add('text', { x: W / 2 + 40, y: 20, class: 'middle', style: 'stroke:none;fill:#1d2a44' }, 'sky');
  for (const m of [100, 200, 300]) top.add('text', { x: X(m), y: ROAD + 13, class: 'middle', style: 'stroke:none;fill:#fff;font-size:12px' }, `${m} m`);

  // ---- What is seen: the road is as wide as its distance makes it ----
  low.add('rect', { x: 0, y: VIEW, width: W, height: 30, style: 'fill:#8fbfe6;stroke:none' });
  low.add('rect', { x: 0, y: EDGE, width: W, height: TALL, style: 'fill:#b39a63;stroke:none' });
  const road = low.add('path', { style: 'fill:#4a4a52;stroke:none' }), pool = low.add('path', { style: 'fill:#8fbfe6;stroke:none' }), shore = low.add('path', { style: 'stroke:#dfeefa;stroke-width:1.5' });
  low.add('path', { d: `M0 ${EDGE}H${W}`, style: 'stroke:#6d6a4c;stroke-width:1.5' });
  const mark = low.add('circle', { cx: W / 2, r: 6, style: 'fill:#fff;stroke:#1d2a44;stroke-width:2' });
  low.add('text', { x: 10, y: VIEW + 19, style: 'stroke:none;fill:#1d2a44' }, 'what one sees');

  const HX = 52, // near enough that the handle stays above the road, also for the nearest place
     angle = () => eye / aim, hand = () => [X0 + HX, Y(eye) + HX / (W - X0) * FAR * angle() * 74];
  function draw() {
    const a = angle(), { list, road: hit } = sight(a), ey = Y(eye), [hx, hy] = hand();
    layers.forEach((l, k) => svg.set(l, { 'fill-opacity': round(Math.exp(-(k + 0.5) * 0.03 / DEPTH) * hot / 30 * 0.75, 3) }));
    svg.set(straight, { d: `M${X0} ${ey}L${X(Math.min(aim, FAR))} ${Y(eye - a * Math.min(aim, FAR))}` });
    svg.set(line, { d: `M${list.map(([x, h]) => `${X(x).toFixed(1)} ${Y(h).toFixed(1)}`).join('L')}` });
    svg.show(spot, hit);
    svg.set(spot, { cx: X(list.at(-1)[0]), cy: ROAD });
    for (const e of [head]) svg.set(e, { cy: ey });
    svg.set(body, { d: `M16 ${ey + 8}V${ROAD - 2}` });
    for (const e of aimAt) svg.set(e, { cx: hx, cy: hy });
    const wide = 3.5 / eye * TILT, t = steepest() * TILT, bottom = VIEW + TALL - EDGE, half = (down) => down / TILT * wide;
    svg.set(road, { d: `M${W / 2} ${EDGE}L${W / 2 + half(bottom)} ${EDGE + bottom}H${W / 2 - half(bottom)}Z` });
    svg.set(pool, { d: hot ? `M${W / 2} ${EDGE}L${W / 2 + half(t)} ${EDGE + t}H${W / 2 - half(t)}Z` : '' });
    svg.set(shore, { d: hot ? `M${W / 2 - half(t)} ${EDGE + t}H${W / 2 + half(t)}` : '' });
    svg.set(mark, { cy: EDGE + Math.min(a * TILT, bottom - 8) });
  }
  stage.drawn(draw);
  stage.numbers(() => `looks at the road ${say(aim, 0)} m away | sees ${sight(angle()).road ? 'the road' : 'the sky'} | angle ${say(angle() * DEG, 2)}°`);
  const setAim = (v) => { aim = Math.round(limit(v, 80, 380) / 5) * 5; }, setEye = (v) => { eye = snap(limit(v, 0.6, 1.8), 0.1); };
  stage.handle({
    at: hand, way: 'upright', to: (x, y) => setAim(eye / limit((y - Y(eye)) / 74 / (HX / (W - X0) * FAR), eye / 380, eye / 80)),
    axes: [{ label: 'Where the person looks', min: 80, max: 380, step: 5, get: () => aim, set: setAim, say: (v) => `${v} meters away` }],
  });
  stage.slider({ label: 'The air at the road is warmer by', color: 'c', min: 0, max: 30, step: 5, get: () => hot, set: (v) => { hot = v; }, say: (v) => `${v} °C` });
  stage.slider({ label: 'Height of the eye', color: 'f', min: 0.6, max: 1.8, step: 0.1, get: () => eye, set: setEye, say: (v) => `${say(v, 1)} m` });
  const solve = (a, h, e) => () => { setAim(a); hot = h; setEye(e); stage.update(); };
  const sky = () => !sight(angle()).road;
  return {
    checks: { sky: () => sky() && hot >= 20 && !stage.held, cool: () => aim >= 190 && hot === 0 && !stage.held, near: () => hot >= 20 && starts() < 110 && !stage.held },
    solve: { sky: solve(240, 25, 1.2), cool: solve(240, 0, 1.2), near: solve(105, 30, 0.6) },
  };
});
