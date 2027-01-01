// Why the sky is blue and the evening red: the Sun goes down, its light crosses more air, and a prism shows what is left of each color.
// The colors of light are the subject here, so they are fixed ones and don't follow the theme.
visual('physics-sun-path', (stage) => {
  const BANDS = [['red', 650, '#e5483f'], ['orange', 600, '#ee8a2f'], ['yellow', 575, '#e3c53a'], ['green', 530, '#4fae57'], ['blue', 450, '#4a7de0'], ['violet', 420, '#8a5bd0']];
  let up = 70, air = 0; // the Sun's height in degrees, and 0 with air, 1 without
  const sin = (d) => Math.sin(d / 360 * TAU), cos = (d) => Math.cos(d / 360 * TAU);
  /** How many times as much air as from straight above (Kasten and Young, 1989). */
  const way = () => 1 / (sin(up) + 0.50572 * (up + 6.07995) ** -1.6364);
  /** How much of a wavelength, in nm, clean air scatters on the way from straight above, and what is left of it now. */
  const depth = (nm) => 0.0088 * (nm / 1000) ** -4.05, left = (nm) => (air ? 1 : Math.exp(-depth(nm) * way()));
  const paint = (list) => `rgb(${list.map((v) => Math.round(255 * limit(v, 0, 1) ** (1 / 2.2))).join(' ')})`;
  const RGB = [650, 540, 450];
  const sunColor = () => { const l = RGB.map(left), most = Math.max(...l); return paint(l.map((v) => v / most)); };
  /** Overhead: what the air sends aside, darker when the Sun is low. An estimate. */
  const skyColor = () => (air ? 'rgb(8 8 12)' : paint(RGB.map((nm) => 3.6 * depth(nm) * Math.exp(-depth(nm) * Math.min(way(), 5) * 0.4) * (0.12 + 0.88 * Math.min(1, sin(up) * 1.6)))));

  const W = 360, H = 316, PX = 44, PY = 138, GROUND = 600, THICK = 44;
  const svg = stage.svg(W, H, 'A person on the Earth, the air above and the Sun. Below, a prism spreads the sunlight that arrives into its colors');
  const arc = (r) => { const y = (x) => PY + GROUND - Math.sqrt(r * r - (x - PX) ** 2); return [`${y(0)}`, `A${r} ${r} 0 0 1 ${W} ${y(W)}`, `${y(W)}`]; };
  const [a0, a1] = arc(GROUND + THICK), [g0, , g2] = arc(GROUND), FLOOR = 190;
  const cut = svg.add('clipPath', { id: 'sun-view' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: FLOOR, rx: 8 }));
  const scene = svg.group({ 'clip-path': 'url(#sun-view)' });
  const sky = scene.add('path', { d: `M0 ${a0}${a1}V${g2}A${GROUND} ${GROUND} 0 0 0 0 ${g0}Z`, style: 'stroke:none' });
  scene.add('path', { d: `M0 ${g0}A${GROUND} ${GROUND} 0 0 1 ${W} ${g2}V${FLOOR}H0Z`, class: 'f solid plain', style: 'fill-opacity:.55' });
  const beam = scene.add('path', { class: 'b bold' }), inAir = scene.add('path', { class: 'b', style: 'stroke-width:6;stroke-linecap:round' });
  scene.add('path', { d: `M${PX} ${PY}V${PY - 13}M${PX - 5} ${PY - 8}H${PX + 5}`, style: 'stroke:var(--text);stroke-width:3' });
  scene.add('circle', { cx: PX, cy: PY - 17, r: 4.5, style: 'fill:var(--text);stroke:none' });
  const sun = svg.add('circle', { r: 13, style: 'stroke:none' }), halo = svg.add('circle', { r: 18, class: 'b halo' });
  const airName = svg.add('text', { x: 4, y: 84 }, 'air');
  svg.add('text', { x: 4, y: FLOOR - 8, class: 'strong' }, 'Earth');

  // The colors that are seen, and the prism.
  const swatch = [['sky', 226], ['Sun', 282]].map(([name, y]) => { svg.add('text', { x: 44, y: y + 5 }, name); return svg.add('circle', { cx: 22, cy: y, r: 16, class: 'f' }); });
  const ROWS = 222, ROW = 16, WALL = 226, FULL = 86, MID = 246;
  svg.add('text', { x: WALL, y: 206, class: 'strong' }, 'what is left');
  svg.add('line', { x1: 82, x2: 131, y1: MID + 8, y2: MID, class: 'f', style: 'stroke-width:7' });
  const ray = svg.add('line', { x1: 82, x2: 131, y1: MID + 8, y2: MID, style: 'stroke-width:5' });
  const fan = BANDS.map(([, , color], i) => svg.add('path', { d: `M131 ${MID}L160 ${MID + i * 1.6}L${WALL - 2} ${ROWS + i * ROW - 7}V${ROWS + i * ROW + 7}L160 ${MID + 1.6 + i * 1.6}Z`, style: `fill:${color};stroke:none` }));
  svg.add('path', { d: `M146 ${MID - 28}L176 ${MID + 24}H116Z`, class: 'f area bold', style: 'fill-opacity:.15' });
  svg.add('text', { x: 146, y: MID + 44, class: 'middle' }, 'prism');
  const bars = BANDS.map(([, , color], i) => {
    svg.add('rect', { x: WALL, y: ROWS + i * ROW - 6, width: FULL, height: 12, rx: 3, style: 'fill:var(--tile);stroke:none' });
    return { bar: svg.add('rect', { x: WALL, y: ROWS + i * ROW - 6, height: 12, rx: 3, style: `fill:${color};stroke:none` }), words: svg.add('text', { x: W - 4, y: ROWS + i * ROW + 4, class: 'end' }) };
  });

  const place = () => { const r = ((cos(up) / 290) ** 4 + (sin(up) / 116) ** 4) ** -0.25; return [PX + r * cos(up), PY - r * sin(up)]; };
  function draw() {
    const [x, y] = place(), h = GROUND, c = cos(up), s = sin(up);
    // Where the light comes into the air: the same circle as the sky's edge.
    const inside = -h * s + Math.sqrt((h * s) ** 2 + (GROUND + THICK) ** 2 - h * h), far = Math.hypot(x - PX, y - PY);
    svg.set(beam, { d: `M${x} ${y}L${PX} ${PY - 4}` });
    svg.show(inAir, !air);
    svg.set(inAir, { d: `M${PX + Math.min(inside, far) * c} ${PY - 4 - Math.min(inside, far) * s}L${PX + 9 * c} ${PY - 4 - 9 * s}` });
    svg.show(airName, !air);
    svg.show(sky, !air);
    svg.set(sky, { style: `fill:${skyColor()};stroke:none` });
    svg.set(sun, { cx: x, cy: y, style: `fill:${sunColor()};stroke:var(--muted)` });
    svg.set(halo, { cx: x, cy: y });
    svg.set(swatch[0], { style: `fill:${skyColor()}` });
    svg.set(swatch[1], { style: `fill:${sunColor()}` });
    svg.set(ray, { style: `stroke-width:5;stroke:${sunColor()}` });
    BANDS.forEach(([, nm], i) => {
      const part = left(nm), p = part * 100;
      svg.set(fan[i], { 'fill-opacity': round(part * 0.9, 3) });
      svg.set(bars[i].bar, { width: FULL * part });
      svg.set(bars[i].words, {}, p >= 99.5 ? '100%' : p < 1 ? '< 1%' : `${Math.round(p)}%`);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Sun] ${up}° above the horizon | ${air ? 'No air at all' : `${is(way(), way() < 10 ? 1 : 0).replace('= ', '')} times the air overhead`}`);
  const put = (d) => { up = Math.round(limit(d, 0, 90)); };
  stage.handle({
    at: place, to: (x, y) => put(Math.atan2(PY - y, Math.max(x - PX, 0.001)) / TAU * 360),
    axes: [{ label: 'The height of the Sun', min: 0, max: 90, step: 1, get: () => up, set: put, say: (n) => `${n} degrees` }],
  });
  stage.choice({ label: 'The air', options: ['With air', 'Without air'], get: () => air, set: (i) => { air = i; } });
  const solve = (d, n) => () => { put(d); air = n; stage.update(); };
  return {
    checks: { half: () => !air && left(450) < 0.5, red: () => !air && left(530) < 0.1, none: () => !!air && up >= 20 },
    solve: { half: solve(15, 0), red: solve(0, 0), none: solve(50, 1) },
  };
});
