// The Earth as a magnet: a compass that can also tip up and down is carried around it. Beside it, how the needle lies over the ground.
visual('physics-earth-dip', (stage) => {
  const TILT = 10, R = 82, CX = 122, CY = 158, W = 360, H = 316, EDGE = 240, IX = 300, IY = 104, IR = 50;
  const rad = (d) => d * TAU / 360;
  let at = 35; // where on the circle, in degrees from the right, up
  /** The latitude as the magnet has it: 90° at the place where the needle points straight down. */
  const magnetic = () => Math.asin(limit(Math.cos(rad(at - (90 - TILT))), -1, 1)) * 360 / TAU;
  /** How far the red tip is under the level. tan(dip) is twice the tangent of the magnetic latitude. */
  const dip = () => { const m = rad(magnetic()); return Math.atan2(2 * Math.sin(m), Math.cos(m)) * 360 / TAU; };
  const north = () => Math.asin(Math.sin(rad(at))) * 360 / TAU;
  // The axis of the magnet, from its S end to its N end. S is in the north, tilted to the right.
  const axis = [-Math.sin(rad(TILT)), -Math.cos(rad(TILT))];
  /** The direction of the field at a place on the circle, right and up. */
  function field() {
    const r = [Math.cos(rad(at)), Math.sin(rad(at))], k = 3 * (axis[0] * r[0] + axis[1] * r[1]);
    return Math.atan2(k * r[1] - axis[1], k * r[0] - axis[0]);
  }

  const svg = stage.svg(W, H, 'The Earth with the lines of its magnetic field, and a compass on the ground');
  const clip = svg.add('clipPath', { id: 'earth-dip' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: EDGE, height: H }));
  const cut = svg.group({ 'clip-path': 'url(#earth-dip)' }), turned = cut.group({ transform: `translate(${CX} ${CY}) rotate(${TILT})` });
  // A line of the field: its distance is the largest one times the square of the cosine of the latitude.
  for (const far of [1.2, 1.55, 2.3, 4.6, 14]) for (const side of [-1, 1]) {
    const end = Math.acos(Math.sqrt(1 / far)), place = (m) => { const d = R * far * Math.cos(m) ** 2; return [round(side * d * Math.cos(m), 1), round(-d * Math.sin(m), 1)]; };
    turned.add('path', { d: `M${Array.from({ length: 33 }, (_, k) => place(end * (k / 16 - 1)).join(' ')).join('L')}`, class: 'e', style: 'stroke-opacity:.7' });
    // Outside the Earth it goes from south to north.
    if (far < 2) turned.add('path', { d: 'M0 -7L4.5 4H-4.5Z', class: 'e solid plain', transform: `translate(${place(0).join(' ')})` });
  }
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'd area plain', style: 'fill-opacity:.18' });
  svg.add('path', { d: `M${CX} ${CY - R}v-12M${CX} ${CY + R}v12`, class: 'f bold' });
  svg.add('path', { d: `M${CX - R} ${CY}H${CX + R}`, class: 'f dashed' });
  svg.add('text', { x: CX, y: CY - 5, class: 'middle' }, 'equator');
  const inner = (k, c, name) => svg.add('text', { x: CX + k * Math.sin(rad(TILT)) * 56, y: CY - k * Math.cos(rad(TILT)) * 56 + 5, class: `${c} strong middle` }, name);
  inner(1, 'a', 'S');
  inner(-1, 'c', 'N');
  svg.add('path', { d: `M76 20L${CX - 3} ${CY - R - 12}`, class: 'f', style: 'stroke-opacity:.6' });
  svg.add('text', { x: 4, y: 16 }, 'North Pole');
  const needle = (g, l, w) => {
    g.add('path', { d: `M0 ${-w}L${l} 0L0 ${w}Z`, class: 'c solid plain' });
    g.add('path', { d: `M0 ${-w}L${-l} 0L0 ${w}Z`, class: 'f solid plain', style: 'fill-opacity:.5' });
  };
  const ray = svg.add('path', { class: 'f dashed' }), compass = svg.group();
  compass.add('circle', { r: 16, class: 'bold', style: 'fill:var(--card);stroke:var(--text)' });
  const small = compass.group();
  needle(small, 13, 4);
  // The same place from close by, with the ground level.
  svg.add('text', { x: IX, y: IY - IR - 26, class: 'middle' }, 'Close by, with');
  svg.add('text', { x: IX, y: IY - IR - 10, class: 'middle' }, 'level ground');
  svg.add('circle', { cx: IX, cy: IY, r: IR, class: 'bold', style: 'fill:var(--card);stroke:var(--text)' });
  svg.add('path', { d: `M${IX - IR} ${IY}A${IR} ${IR} 0 0 0 ${IX + IR} ${IY}Z`, class: 'd area plain', style: 'fill-opacity:.18' });
  svg.add('path', { d: `M${IX - IR} ${IY}H${IX + IR}`, class: 'd' });
  const large = svg.group();
  needle(large, 40, 7);
  svg.add('path', { d: `M${IX - 26} ${IY + IR + 18}H${IX + 24}m-7 -4l7 4l-7 4`, class: 'f' });
  svg.add('text', { x: IX, y: IY + IR + 38, class: 'middle' }, 'to the north');

  function draw() {
    const x = CX + R * Math.cos(rad(at)), y = CY - R * Math.sin(rad(at));
    svg.set(compass.root, { transform: `translate(${round(x)} ${round(y)})` });
    svg.set(small.root, { transform: `rotate(${round(-field() * 360 / TAU)})` });
    svg.set(large.root, { transform: `translate(${IX} ${IY}) rotate(${round(dip())})` });
    svg.set(ray, { d: `M${round(x + 18)} ${round(y)}L${IX - IR - 3} ${IY}` });
    svg.show(ray, x > CX);
  }
  const wrap = (d) => ((d % 360) + 360) % 360;
  stage.drawn(draw);
  const where = () => { const n = Math.round(north()); return n ? `${Math.abs(n)}° ${n > 0 ? 'north' : 'south'}` : 'on the equator'; };
  const lies = () => { const d = Math.round(dip()); return d ? `${Math.abs(d)}° ${d > 0 ? 'down' : 'up'}` : 'level'; };
  stage.numbers(() => `Place: ${where()} | [c:Red tip:] ${lies()}`);
  stage.handle({
    at: () => [CX + R * Math.cos(rad(at)), CY - R * Math.sin(rad(at))],
    to: (x, y) => {
      const a = wrap(Math.round(Math.atan2(CY - y, x - CX) * 360 / TAU));
      // It catches where the needle is level or upright.
      at = [80, 170, 260, 350].find((s) => Math.abs(s - a) < 3) ?? a;
    },
    axes: [{ label: 'Place on the Earth', min: 0, max: 359, step: 1, get: () => at, set: (v) => { at = wrap(v); }, say: () => `${where()}, the tip ${lies()}` }],
  });
  const set = (d) => () => { at = d; stage.update(); };
  // Over the right side, the short way: 350° is a little under 0°.
  const film = (to) => async (f) => { const p = (d) => [CX + R * Math.cos(rad(d)), CY - R * Math.sin(rad(d))], from = at, by = ((to - from + 540) % 360) - 180; for (let k = 1; k <= 4; k++) await f.move(p(from + by * (k - 1) / 4), p(from + by * k / 4), 0.35); };
  return {
    checks: { level: () => Math.abs(dip()) < 1.5, down: () => dip() > 88, up: () => dip() < -88 },
    solve: { level: set(350), down: set(80), up: set(260) },
    film: { level: film(350), down: film(80), up: film(260) },
  };
});
