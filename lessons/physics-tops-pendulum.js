// A long pendulum on the turning Earth, seen from above: its swing turns against the floor, by as much as the floor turns around its own upright line. A finger carries it from pole to pole.
visual('physics-tops-pendulum', (stage) => {
  const DAY = 23.934, W = 360, H = 264, GX = 88, GY = 156, GR = 76, PX = 268, PY = 156, PR = 76, PINS = 24; // hours for a turn of the Earth against the stars
  let lat = 50, hours = 6, swing = 0;
  const sin = () => Math.sin(lat / 360 * TAU), rate = () => 360 / DAY * sin(), turned = (h = hours) => rate() * h; // degrees in an hour: clockwise from above is more than 0
  const svg = stage.svg(W, H, 'The Earth with a pendulum at a place on it, and beside it the same pendulum from above, with the lines of its swing');
  svg.add('text', { x: GX, y: 18, class: 'middle strong' }, 'Where it hangs'); svg.add('text', { x: PX, y: 18, class: 'middle strong' }, 'From above');
  svg.add('circle', { cx: GX, cy: GY, r: GR, class: 'a area', style: 'fill-opacity:.18' });
  svg.add('path', { d: `M${GX} ${GY - GR - 20}V${GY + GR + 20}`, class: 'f dashed' });
  for (const l of [-60, -30, 0, 30, 60]) { const r = GR * Math.cos(l / 360 * TAU), y = GY - GR * Math.sin(l / 360 * TAU); svg.add('path', { d: `M${GX - r} ${y}A${r} ${r * 0.16} 0 0 0 ${GX + r} ${y}`, class: l ? 'grid' : 'a' }); }
  svg.add('path', { d: `M${GX - 16} ${GY - GR - 14}A16 5 0 0 0 ${GX + 15} ${GY - GR - 13}`, class: 'f bold' }); svg.add('path', { d: `M${GX + 20} ${GY - GR - 19}l-10 1l7 8Z`, class: 'f solid plain' });
  const whole = svg.arrow('f bold'), share = svg.arrow('e heavy'), help = svg.add('path', { class: 'f dashed' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  svg.add('circle', { cx: PX, cy: PY, r: PR, class: 'f area', style: 'fill-opacity:.1' });
  const pins = Array.from({ length: PINS }, () => svg.add('circle', { r: 2.6 }));
  const wedge = svg.add('path', { class: 'e area plain' }), old = svg.add('path', { class: 'c', style: 'stroke-opacity:.4;stroke-width:1.2' }), first = svg.add('path', { d: `M${PX} ${PY - PR}V${PY + PR}`, class: 'f dashed', style: 'stroke-width:2' }), line = svg.add('path', { class: 'c heavy' }), bob = svg.add('circle', { r: 7, class: 'c dot' });
  svg.add('text', { x: PX, y: 64, class: 'middle' }, 'start');
  const spot = (r, a) => [PX + r * Math.sin(a / 360 * TAU), PY - r * Math.cos(a / 360 * TAU)], text = (q) => q.map((v) => v.toFixed(1)).join(' ');
  const place = (k = 1) => [GX + GR * k * Math.cos(lat / 360 * TAU), GY - GR * k * Math.sin(lat / 360 * TAU)];
  stage.drawn(() => {
    const [x, y] = place(), a = turned(), s = sin();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    // The Earth's turning as an arrow along its axis, and the part of it that is upright at this place.
    const LONG = 42, ux = Math.cos(lat / 360 * TAU), uy = -s;
    whole.to(x, y, x, y - LONG, 9); share.to(x, y, x + ux * LONG * s, y + uy * LONG * s, 10);
    svg.set(help, { d: `M${x} ${y - LONG}L${x + ux * LONG * s} ${y + uy * LONG * s}` });
    let d = '';
    for (let h = 1; h < hours; h++) d += `M${text(spot(PR, turned(h)))}L${text(spot(PR, turned(h) + 180))}`;
    svg.set(old, { d });
    svg.set(line, { d: `M${text(spot(PR, a))}L${text(spot(PR, a + 180))}` });
    const part = Math.abs(a) >= 359.9 ? 359.9 * Math.sign(a) : a;
    svg.set(wedge, { d: Math.abs(a) < 0.5 ? '' : `M${PX} ${PY}L${text(spot(34, 0))}A34 34 0 ${Math.abs(part) > 180 ? 1 : 0} ${a > 0 ? 1 : 0} ${text(spot(34, part))}Z` });
    const [bx, by] = spot(PR * 0.94 * Math.cos(swing), a); svg.set(bob, { cx: bx, cy: by });
    // A pin on the rim has fallen when one end of the line has passed it.
    pins.forEach((p, i) => { const at = (i + 0.5) * 360 / PINS, gone = [0, 180].some((o) => { const w = a > 0 ? (at - o + 360) % 360 : (o - at + 360) % 360; return w <= Math.abs(a); }), [px, py] = spot(PR + (gone ? 11 : 7), at); svg.set(p, { cx: px, cy: py, class: gone ? 'c' : 'd solid plain' }); });
  });
  const where = () => lat === 0 ? 'equator' : `${Math.abs(lat)}° ${lat > 0 ? 'north' : 'south'}`;
  stage.numbers(() => `[c:${where()}] | turned by **${say(Math.abs(turned()), 0)}°**${Math.abs(turned()) < 0.5 ? '' : turned() > 0 ? ' clockwise' : ' counterclockwise'} | [e:${say(Math.abs(rate()), 1)}° in an hour]`);
  const set = (v) => { v = Math.round(v); lat = Math.abs(v) <= 2 ? 0 : Math.abs(v) >= 87 ? 90 * Math.sign(v) : v; };
  stage.handle({ at: place, to: (x, y) => set(limit(Math.atan2(GY - y, Math.max(0, x - GX)) * 360 / TAU, -90, 90)), axes: [{ label: 'Latitude, north of the equator is more than 0', min: -90, max: 90, step: 1, get: () => lat, set, say: () => where() }] });
  stage.slider({ label: 'Time', color: 'f', min: 0, max: 48, step: 1, get: () => hours, set: (v) => { hours = v; }, say: (v) => `${v} h` });
  stage.motion((s) => { swing += s * 2; stage.draw(); });
  const go = (l, h) => () => { lat = l; hours = h; stage.update(); }, still = () => !stage.held;
  return {
    checks: { pole: () => still() && lat === 90 && hours === 6, equator: () => still() && lat === 0 && hours >= 24, south: () => still() && lat <= -20 && hours >= 3 && Math.abs(turned()) >= 10, half: () => still() && hours === 48 && Math.abs(Math.abs(turned()) - 360) <= 13 },
    solve: { pole: go(90, 6), equator: go(0, 24), south: go(-50, 24), half: go(30, 48) },
  };
});
