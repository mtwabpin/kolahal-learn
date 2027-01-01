// Latitude from a star: a person is carried along the Earth from south to north, and the height of the Pole Star over the horizon changes with the place.
visual('earth-where-star', (stage) => {
  const W = 360, H = 300, CX = 100, CY = 186, R = 84, SKY = 104, OX = 238, OY = 200;
  const rad = (d) => d * TAU / 360, far = (d) => Math.round(Math.abs(d) * 1000 / 90) * 10; // km from the equator: 10 000 to the pole, so 111 for each degree
  let lat = 25; // degrees, south is less than 0. It is also the height of the star: the way to it runs along the axis of the Earth.

  const svg = stage.svg(W, H, 'The Earth from the side with a person on it, and beside it the sky as this person sees it');
  // The star is so far away that the ways to it are parallel, wherever one stands.
  const star = (r) => `M${Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU - TAU / 4, q = i % 2 ? r * 0.42 : r; return `${round(q * Math.cos(a), 1)} ${round(q * Math.sin(a), 1)}`; }).join('L')}Z`;
  for (const x of [CX - 84, CX - 42, CX]) svg.add('path', { d: `M${x} ${CY - Math.sqrt(R * R - (x - CX) ** 2) - 6}V34m-4 6l4 -6l4 6`, class: 'b', style: 'stroke-opacity:.45' });
  svg.add('text', { x: CX - 88, y: 20 }, 'to the Pole Star');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'd area plain', style: 'fill-opacity:.2' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  svg.add('path', { d: `M${CX - R} ${CY}H${CX + R}`, class: 'f dashed' });
  svg.add('text', { x: CX - 42, y: CY + 17, class: 'middle' }, 'equator');
  svg.add('path', { d: `M${CX} ${CY - R}V${CY + R + 10}`, class: 'f', style: 'stroke-opacity:.5' });
  const radius = svg.add('path', { class: 'e bold' }), inner = svg.add('path', { class: 'e area' });
  const ground = svg.add('path', { class: 'd bold' }), sight = svg.arrow('b bold'), angle = svg.add('path', { class: 'b area' });
  const man = svg.group();
  man.add('circle', { cx: 0, cy: -27, r: 4.5, class: 'solid plain', style: 'fill:var(--text)' });
  man.add('path', { d: 'M0 -22V-12', style: 'stroke:var(--text);stroke-width:4' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  // The same place from close by: level ground, and north to the right.
  svg.add('rect', { x: 222, y: 60, width: 138, height: OY - 60, rx: 10, class: 'a area plain', style: 'fill-opacity:.12' });
  svg.add('rect', { x: 222, y: OY, width: 138, height: 40, class: 'd area plain', style: 'fill-opacity:.2' });
  svg.add('path', { d: `M222 ${OY}H360`, class: 'd bold' });
  svg.add('text', { x: 291, y: 48, class: 'middle' }, 'The sky there');
  svg.add('text', { x: 356, y: OY + 58, class: 'end' }, 'north →');
  svg.add('path', { d: `M${OX} ${OY - SKY}A${SKY} ${SKY} 0 0 1 ${OX + SKY} ${OY}`, class: 'f dashed' });
  const line = svg.add('path', { class: 'b bold' }), high = svg.add('path', { class: 'b area' }), says = svg.add('text', { class: 'b strong middle' }), spot = svg.add('path', { d: star(11), class: 'b' });
  svg.add('circle', { cx: OX, cy: OY - 20, r: 4.5, style: 'fill:var(--text);stroke:none' });
  svg.add('path', { d: `M${OX} ${OY - 15}V${OY - 3}`, style: 'stroke:var(--text);stroke-width:4' });

  /** A slice of a circle around (x, y), from one direction to another, in degrees from the right, up. */
  const slice = (x, y, r, from, to) => {
    const p = (d) => `${round(x + r * Math.cos(rad(d)), 1)} ${round(y - r * Math.sin(rad(d)), 1)}`;
    return Math.abs(to - from) < 1 ? '' : `M${x} ${y}L${p(from)}A${r} ${r} 0 0 ${to > from ? 0 : 1} ${p(to)}Z`;
  };
  function draw() {
    const a = rad(lat), x = CX + R * Math.cos(a), y = CY - R * Math.sin(a), ex = -Math.sin(a), ey = -Math.cos(a); // (ex, ey): along the ground, to the north
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(man.root, { transform: `translate(${round(x)} ${round(y)}) rotate(${round(90 - lat)})` });
    svg.set(radius, { d: `M${CX} ${CY}L${x} ${y}` });
    svg.set(inner, { d: slice(CX, CY, 30, 0, lat) });
    svg.set(ground, { d: `M${x - ex * 40} ${y - ey * 40}L${x + ex * 56} ${y + ey * 56}` });
    sight.to(x, y, x, y - 70);
    svg.set(angle, { d: slice(x, y, 34, 90, 90 + lat) });
    const up = lat >= 0, sx = OX + SKY * Math.cos(a), sy = OY - SKY * Math.sin(a), low = lat < -18;
    svg.set(line, { d: up ? `M${OX} ${OY}L${sx} ${sy}` : '' });
    svg.set(high, { d: up ? slice(OX, OY, 40, 0, lat) : '' });
    svg.set(spot, { transform: `translate(${round(sx)} ${round(low ? OY + 30 : sy)})`, class: up ? 'b solid' : 'b dashed', style: low ? 'display:none' : 'display:inline' });
    // The number stands in the middle of its angle, or over it while that is narrow.
    const m = rad(lat < 24 ? lat + 13 : lat / 2), d = 62;
    svg.set(says, { x: up ? OX + d * Math.cos(m) : 304, y: up ? OY - d * Math.sin(m) + 5 : OY - 12 }, up ? `${lat}°` : 'hidden');
  }
  stage.drawn(draw);
  stage.numbers(() => (lat ? `[e:Latitude] ${Math.abs(lat)}° ${lat > 0 ? 'north' : 'south'} | ≈ ${String(far(lat)).replace(/^(\d\d)(\d{3})$/, '$1\u00a0$2')} km from the equator` : '[e:Latitude] 0°: on the equator'));
  const set = (v) => { const d = Math.round(v); lat = limit(d > 87 ? 90 : Math.abs(d) < 2 ? 0 : d, -40, 90); };
  stage.handle({
    at: () => [CX + R * Math.cos(rad(lat)), CY - R * Math.sin(rad(lat))],
    to: (x, y) => { const d = Math.atan2(CY - y, x - CX) * 360 / TAU; set(d < -130 ? 90 : d); },
    axes: [{ label: 'Where the person is, from south to north', min: -40, max: 90, step: 1, get: () => lat, set: (v) => { lat = limit(Math.round(v), -40, 90); }, say: (v) => `latitude ${Math.abs(v)}° ${v < 0 ? 'south' : 'north'}` }],
  });
  const go = (v) => () => { lat = v; stage.update(); };
  return {
    checks: { overhead: () => lat === 90, level: () => lat === 0, forty: () => Math.abs(lat - 40) <= 1, gone: () => lat <= -10 },
    solve: { overhead: go(90), level: go(0), forty: go(40), gone: go(-20) },
  };
});
