// Why the stick of a sundial leans: the same hour in June, March and December. Only if the stick is parallel to the Earth's axis do the three shadows fall on one line.
visual('earth-time-sundial', (stage) => {
  const W = 360, H = 296, CX = 142, CY = 190, PLATE = 132, STICK = 146, RAD = TAU / 360;
  // We look west and down by 35 degrees: north is to the right, east is toward us.
  const FLAT = Math.sin(35 * RAD), TALL = Math.cos(35 * RAD), PLACES = [30, 40, 50];
  const SEASONS = [{ name: 'in December', sun: -23.44, color: 'a', width: 9 }, { name: 'in March', sun: 0, color: 'b', width: 5.5 }, { name: 'in June', sun: 23.44, color: 'c', width: 2.5 }];
  let tilt = 90, hour = 15, place = 1;
  const seen = (n, e, z = 0) => [CX + n, CY + e * FLAT - z * TALL], p = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  /** Where the Sun is: toward the north, toward the east, and up. lat and sun (how far north of the equator it stands) in degrees. */
  function light(lat, sun, h) {
    const a = lat * RAD, d = sun * RAD, t = (h - 12) * 15 * RAD;
    return [Math.cos(a) * Math.sin(d) - Math.sin(a) * Math.cos(d) * Math.cos(t), -Math.cos(d) * Math.sin(t), Math.sin(a) * Math.sin(d) + Math.cos(a) * Math.cos(d) * Math.cos(t)];
  }
  /** Where the shadow of the tip falls on the plate: [north, east]. */
  function shadow(sun) {
    const [n, e, up] = light(PLACES[place], sun, hour), z = STICK * Math.sin(tilt * RAD);
    return [STICK * Math.cos(tilt * RAD) - n * z / up, -e * z / up];
  }
  const ways = () => SEASONS.map((s) => { const [n, e] = shadow(s.sun); return Math.atan2(e, n) / RAD; });
  const spread = () => { const w = ways(); return Math.max(...w) - Math.min(...w); };

  const svg = stage.svg(W, H, 'A round sundial with a stick, and the shadows of the stick at the same hour in June, March and December');
  svg.add('ellipse', { cx: CX, cy: CY + 9, rx: PLATE, ry: PLATE * FLAT, style: 'fill:var(--line);stroke:none' });
  svg.add('ellipse', { cx: CX, cy: CY, rx: PLATE, ry: PLATE * FLAT, style: 'fill:var(--card);stroke:var(--muted)' });
  svg.add('ellipse', { cx: CX, cy: CY, rx: PLATE, ry: PLATE * FLAT, class: 'f area plain', style: 'fill-opacity:.12' });
  const marks = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' }), HOURS = [9, 10, 11, 12, 13, 14, 15];
  const numbers = HOURS.map((h) => svg.add('text', { class: 'middle' }, h % 3 ? '' : h));
  svg.add('text', { x: 346, y: CY + 30, class: 'end' }, 'north');
  const falls = SEASONS.map((s) => svg.add('path', { class: s.color, style: `stroke-width:${s.width}` }));
  const aim = svg.add('path', { class: 'f dashed' }), star = svg.add('path', { d: 'M0 -9L2.2 -2.2L9 0L2.2 2.2L0 9L-2.2 2.2L-9 0L-2.2 -2.2Z', style: 'fill:var(--text);stroke:none' });
  const name = svg.add('text', { class: 'middle' }, 'Pole Star');
  const arc = svg.add('path', { class: 'e' }), stick = svg.add('path', { class: 'e', style: 'stroke-width:6' });
  const angle = svg.add('text', { class: 'e strong' });
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'e solid plain' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  svg.add('text', { x: 10, y: 18 }, 'Shadow');
  SEASONS.slice().reverse().forEach((s, i) => {
    svg.add('path', { d: `M12 ${34 + i * 19}h16`, class: s.color, style: `stroke-width:${s.width}` });
    svg.add('text', { x: 36, y: 38 + i * 19, class: s.color }, s.name);
  });

  function draw() {
    const lat = PLACES[place];
    // The lines of a dial that is made for this place: tan(line) = sin(latitude) · tan(hours · 15°).
    let d = '';
    HOURS.forEach((h, i) => {
      const a = Math.atan(Math.sin(lat * RAD) * Math.tan((h - 12) * 15 * RAD)), at = (r) => seen(r * Math.cos(a), r * Math.sin(a));
      d += `M${p(at(14))}L${p(at(PLATE))}`;
      const [x, y] = at(PLATE + 13);
      svg.set(numbers[i], { x: x + 2, y: y + 5 });
    });
    svg.set(marks, { d });
    SEASONS.forEach((s, i) => {
      const [n, e] = shadow(s.sun), k = Math.min(1, (PLATE - 4) / Math.hypot(n, e));
      svg.set(falls[i], { d: `M${CX} ${CY}L${p(seen(n * k, e * k))}` });
    });
    const tip = seen(STICK * Math.cos(tilt * RAD), 0, STICK * Math.sin(tilt * RAD)), far = (r, a = lat) => seen(r * Math.cos(a * RAD), 0, r * Math.sin(a * RAD));
    const [sx, sy] = far(206);
    svg.set(aim, { d: `M${CX} ${CY}L${p(far(192))}` });
    svg.set(star, { transform: `translate(${round(sx)} ${round(sy)})` });
    svg.set(name, { x: Math.min(sx, 326), y: sy - 15 });
    svg.set(stick, { d: `M${CX} ${CY}L${p(tip)}` });
    svg.set(arc, { d: Array.from({ length: 13 }, (_, k) => `${k ? 'L' : 'M'}${p(far(40, tilt * k / 12))}`).join('') });
    const [ax, ay] = far(60, tilt / 2);
    svg.set(angle, { x: ax - 8, y: ay + 5 }, `${tilt}°`);
    for (const c of [halo, grip]) svg.set(c, { cx: tip[0], cy: tip[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Stick] ${tilt}° | ${spread() < 0.2 ? '[d:The shadows fall on one line]' : `The shadows are ${say(spread(), 0)}° apart`}`);
  stage.handle({
    at: () => seen(STICK * Math.cos(tilt * RAD), 0, STICK * Math.sin(tilt * RAD)),
    to: (x, y) => { tilt = limit(snap(Math.atan2((CY - y) / TALL, x - CX) / RAD, 5), 15, 90); },
    axes: [{ label: 'How steep the stick is', min: 15, max: 90, step: 5, get: () => tilt, set: (v) => { tilt = v; }, say: (v) => `${v} degrees` }],
  });
  stage.slider({ label: 'Time by the Sun', min: 9, max: 15, step: 1, get: () => hour, set: (v) => { hour = v; }, say: (v) => `${v}:00` });
  stage.choice({ label: 'How far north the dial stands', options: PLACES.map((l) => `${l}° N`), get: () => place, set: (i) => { place = i; } });
  const go = (t, h, l) => () => { [tilt, hour, place] = [t, h, l]; stage.update(); };
  return {
    checks: { noon: () => tilt === 90 && hour === 12 && spread() < 0.2, lean: () => place === 1 && tilt === 40 && hour === 15, north: () => place === 2 && tilt === 50 && hour === 15 },
    solve: { noon: go(90, 12, 1), lean: go(40, 15, 1), north: go(50, 15, 2) },
  };
});
