// A sextant: two mirrors, one of them on an arm. Turning the arm by an angle lowers the picture of the Sun by twice that angle. When it stands on the sea,
// the arm shows how high the Sun is, and with the date that gives the latitude. The mirrors are drawn where the law of reflection wants them.
visual('people-sea-sextant', (stage) => {
  const W = 360, H = 300, rad = (d) => d * TAU / 360;
  // One harbor at 40° north, on three days: how far north of the equator the Sun stands overhead, to a whole degree.
  const DAYS = [['20 March', 0], ['21 June', 23], ['21 Dec', -23]], PLACE = 40;
  let day = 0, read = 0; // read: what the arm shows, twice its own angle
  const sun = () => 90 - PLACE + DAYS[day][1], met = () => read === sun();
  const turn = (v) => { const r = limit(Math.round(v), 0, 100); read = Math.abs(r - sun()) <= 3 ? sun() : r; };

  const svg = stage.svg(W, H, 'A sextant with a movable arm and two mirrors, and beside it the round view through its telescope: the sea and the picture of the Sun');
  const IX = 138, IY = 128, MX = 78, MY = 178, R = 132, ZERO = 26; // the arm hangs 26° to the right at 0
  const arm = (r) => rad(ZERO - r / 2), onArc = (r, k = R) => [IX + k * Math.sin(arm(r)), IY + k * Math.cos(arm(r))];
  const p = ([a, b]) => `${round(a, 1)} ${round(b, 1)}`;
  // Sky and sea far away
  svg.add('path', { d: `M4 ${MY}H${MX - 8}`, class: 'a dashed' });
  svg.add('text', { x: 4, y: MY + 17, class: 'a' }, 'horizon');
  // The frame
  svg.add('path', { d: `M${p(onArc(0))}A${R} ${R} 0 0 1 ${p(onArc(110))}L${p(onArc(110, R - 16))}A${R - 16} ${R - 16} 0 0 0 ${p(onArc(0, R - 16))}Z`, class: 'f area' });
  for (const r of [0, 110]) svg.add('path', { d: `M${p(onArc(r, 14))}L${p(onArc(r, R - 16))}`, class: 'f' });
  let marks = '';
  for (let r = 0; r <= 110; r += 10) marks += `M${p(onArc(r, R))}L${p(onArc(r, R - (r % 50 ? 7 : 13)))}`;
  svg.add('path', { d: marks, class: 'f' });
  for (const r of [0, 50, 100]) { const [a, b] = onArc(r, R + 17); svg.add('text', { x: a, y: b + 5, class: 'middle' }, `${r}°`); }
  // The telescope
  svg.add('path', { d: `M168 ${MY - 8}H206V${MY - 11}H226V${MY + 11}H206V${MY + 8}H168Z`, class: 'f area' });
  const look = svg.add('path', { class: 'b bold' }), down = svg.add('path', { class: 'b bold' }), into = svg.add('path', { d: `M${MX} ${MY}H166`, class: 'b bold' }), wish = svg.add('path', { class: 'b dashed' });
  const wide = svg.add('path', { class: 'b' }), high = svg.add('text', { class: 'b strong middle' });
  const disc = svg.add('circle', { r: 12, class: 'b solid' });
  const lever = svg.add('path', { class: 'e heavy' });
  // A mirror lies across the middle between the way a ray comes and the way it goes.
  const inX = MX - IX, inY = MY - IY, l = Math.hypot(inX, inY), nx = 1 - inX / l, ny = -inY / l, n = Math.hypot(nx, ny), base = Math.atan2(nx / n, -ny / n);
  const mirror = (e, cx, cy, a, k) => svg.set(e, { d: `M${round(cx - k * Math.cos(a), 1)} ${round(cy - k * Math.sin(a), 1)}L${round(cx + k * Math.cos(a), 1)} ${round(cy + k * Math.sin(a), 1)}` });
  const still = svg.add('path', { class: 'd heavy' }), turned = svg.add('path', { class: 'd heavy' });
  mirror(still, MX, MY, base, 15);
  const grip = svg.add('circle', { r: 10, class: 'e grip' }), halo = svg.add('circle', { r: 16, class: 'e halo' });
  // The view
  const VX = 292, VY = 72, VR = 58, UP = 3.2;
  const clip = svg.add('clipPath', { id: 'sea-sextant' });
  clip.append(svg.add('circle', { cx: VX, cy: VY, r: VR }));
  const view = svg.group({ 'clip-path': 'url(#sea-sextant)' });
  view.add('rect', { x: VX - VR, y: VY - VR, width: 2 * VR, height: 2 * VR, class: 'a area plain', style: 'fill-opacity:.12' });
  const ball = view.add('circle', { r: 15, class: 'b solid' });
  const far = view.add('path', { class: 'a', style: 'stroke-opacity:.7' });
  view.add('rect', { x: VX - VR, y: VY, width: VR, height: VR, class: 'a area plain', style: 'fill-opacity:.55' });
  const sea = view.add('rect', { x: VX, width: VR, class: 'a area plain', style: 'fill-opacity:.35' });
  view.add('path', { d: `M${VX - VR} ${VY}H${VX + VR}`, class: 'a bold' });
  view.add('path', { d: `M${VX} ${VY - VR}V${VY + VR}`, class: 'f dashed' });
  svg.add('circle', { cx: VX, cy: VY, r: VR, class: 'f heavy' });
  svg.add('text', { x: VX, y: VY + VR + 20, class: 'middle' }, 'what you see');
  const shown = svg.add('text', { x: VX, y: 252, class: 'e middle', style: 'font-size:30px;font-weight:600' });
  svg.add('text', { x: VX, y: 272, class: 'middle' }, 'the arm shows');

  function draw() {
    const s = rad(sun()), a = rad(read), out = 98, to = (ang, k) => [IX - k * Math.cos(ang), IY - k * Math.sin(ang)];
    const [sx, sy] = to(s, out), [lx, ly] = to(a, out - 14);
    svg.set(disc, { cx: sx, cy: sy });
    svg.set(wish, { d: met() ? '' : `M${p(to(s, out - 14))}L${IX} ${IY}` });
    svg.set(look, { d: `M${IX} ${IY}L${round(lx, 1)} ${round(ly, 1)}` });
    svg.set(down, { d: `M${IX} ${IY}L${MX} ${MY}` });
    svg.set(wide, { d: read > 6 ? `M${IX - 36} ${IY}A36 36 0 0 1 ${p(to(a, 36))}` : '' });
    svg.show(high, read > 24);
    const [hx, hy] = to(a / 2, 58);
    svg.set(high, { x: hx, y: hy + 5 }, `${read}°`);
    mirror(turned, IX, IY, base + a / 2, 15);
    svg.set(lever, { d: `M${IX} ${IY}L${p(onArc(read, R - 6))}` });
    const [gx, gy] = onArc(read, R - 8);
    for (const e of [grip, halo]) svg.set(e, { cx: gx, cy: gy });
    // The picture in the mirror: its own horizon sinks, and the Sun comes down from above.
    const drop = Math.min(read * UP, 2 * VR);
    svg.set(sea, { y: VY + drop, height: 2 * VR });
    svg.set(far, { d: `M${VX} ${VY + drop}H${VX + VR}` });
    svg.set(ball, { cx: VX + 8, cy: VY - 15 - (sun() - read) * UP });
    svg.set(shown, {}, `${read}°`);
  }
  stage.drawn(draw);
  const d = () => DAYS[day][1];
  stage.numbers(() => (met() ? `[e:90° − ${read}°${d() ? ` ${d() > 0 ? '+' : '−'} ${Math.abs(d())}°` : ''}] = **${PLACE}° north**` : `the Sun is ${read < sun() ? 'still over the sea' : 'already under the sea line'}`));
  stage.choice({ label: 'The day', options: DAYS.map(([name]) => name), get: () => day, set: (v) => { if (v !== day) { day = v; read = 0; } } });
  stage.handle({
    at: () => onArc(read, R - 8), to: (x, y) => turn(2 * (ZERO - Math.atan2(x - IX, y - IY) * 360 / TAU)),
    axes: [{ label: 'The arm of the sextant', min: 0, max: 100, step: 1, get: () => read, set: (v) => { read = Math.round(v); }, say: (v) => `${v}°` }],
  });
  const on = (i) => () => !stage.held && day === i && met(), go = (i) => () => { day = i; read = sun(); stage.update(); };
  return { checks: { march: on(0), june: on(1), december: on(2) }, solve: { march: go(0), june: go(1), december: go(2) } };
});
