// Why there are seasons: the finger carries the Earth around the Sun, with its axis always leaning the same way. Below is what
// people see at one place: the way of the Sun over the sky on that day.
visual('physics-tilted-year', (stage) => {
  const RAD = TAU / 360, TILT = 23.44, MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const PLACES = [{ name: '40° N', lat: 40 }, { name: '40° S', lat: -40 }, { name: '70° N', lat: 70 }];
  let day = 55, place = 0, upright = false; // day: 0 is 1 January
  let from = null, away = 0; // the day on which the axis was put upright, and the farthest from it since

  // ---- The numbers ----
  /** The angle from perihelion, where the Earth is nearest to the Sun, on about 4 January. */
  const anomaly = (d) => { const m = (d - 3) / 365.25 * TAU; return m + 0.0334 * Math.sin(m); };
  const distance = (d) => 149.6 * (1 - 0.0167 * Math.cos(anomaly(d)));
  /** Where the Earth is on its way, counterclockwise. At 0 the axis leans away from the Sun (December), at half a turn to it. */
  const angle = (d) => anomaly(d) + 12.9 * RAD;
  const tilt = () => (upright ? 0 : TILT * RAD);
  /** How far north of the equator the Sun is overhead. */
  const north = () => Math.asin(-Math.sin(tilt()) * Math.cos(angle(day)));
  const lat = () => PLACES[place].lat * RAD;
  const noon = () => 90 - Math.abs(lat() - north()) / RAD;
  function hours() {
    const c = -Math.tan(lat()) * Math.tan(north());
    return c >= 1 ? 0 : c <= -1 ? 24 : Math.acos(c) / TAU * 48;
  }
  function date(d) { let k = 0, n = Math.round(d); while (n >= MONTHS[k]) n -= MONTHS[k++]; return `${n + 1} ${NAMES[k]}`; }
  const apart = (a, b) => { const n = Math.abs(a - b) % 365; return Math.min(n, 365 - n); };

  // ---- The Earth on its way ----
  const W = 360, H = 318, X = 180, Y = 94, RX = 132, RY = 45, R = 36, SINE = RY / RX, COSINE = Math.sqrt(1 - SINE * SINE);
  const svg = stage.svg(W, H, 'The Earth on its way around the Sun, with a tilted axis, and below it the way of the Sun over the sky');
  svg.add('ellipse', { cx: X, cy: Y, rx: RX, ry: RY, class: 'f dashed' });
  svg.add('circle', { cx: X, cy: Y, r: 20, class: 'b area plain' });
  svg.add('circle', { cx: X, cy: Y, r: 13, class: 'b solid' });
  svg.add('text', { x: X, y: Y + 36, class: 'b middle' }, 'Sun');
  svg.add('text', { x: X - RX + R + 12, y: Y + 14 }, 'June');
  svg.add('text', { x: X + RX - R - 12, y: Y + 14, class: 'end' }, 'December');
  const axis = svg.add('path', { class: 'e bold' });
  const globe = svg.add('circle', { r: R, style: 'fill:#16213d;stroke:none' }), lit = svg.add('path', { class: 'a solid plain' });
  const night = svg.add('path', { style: 'stroke:#8d93ad;stroke-width:2' }), daytime = svg.add('path', { class: 'b heavy' });
  const top = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: R + 5, class: 'e halo' });
  /** From space, x to the right, y away from us, z to the north, to the picture. The third is how near it is to us. */
  const seen = ([x, y, z]) => [x, -(y * SINE + z * COSINE), z * SINE - y * COSINE];
  const at = () => { const a = angle(day); return [X + RX * Math.cos(a), Y - RY * Math.sin(a)]; };

  // ---- The sky over one place ----
  const LEFT = 16, WIDE = 328, LAND = 284, DEG = WIDE / 360;
  svg.add('rect', { x: LEFT, y: 196, width: WIDE, height: LAND - 196, rx: 10, class: 'a area plain', style: 'fill-opacity:.16' });
  svg.add('rect', { x: LEFT, y: LAND, width: WIDE, height: 26, rx: 6, class: 'd area plain' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: LAND, y2: LAND, class: 'd bold' });
  const marks = [0, 1, 2, 3, 4].map((k) => svg.add('text', { x: limit(LEFT + k * WIDE / 4, LEFT + 10, LEFT + WIDE - 10), y: LAND + 18, class: 'middle', style: 'stroke:none;fill:var(--text)' }));
  const way = svg.add('path', { class: 'b bold' }), sun = svg.add('circle', { r: 9, class: 'b solid' }), none = svg.add('text', { x: X, y: 246, class: 'strong middle' }, 'The Sun stays down');
  const height = svg.add('path', { class: 'b dashed' });
  /** Where the Sun is at the hour angle h (0 at noon): how far to the right of the middle, and how high, in degrees. */
  function sky(h) {
    const p = lat(), d = north(), up = Math.asin(limit(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h), -1, 1));
    const a = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(h) * Math.sin(p)) / RAD; // 0 is north, 90 east
    return [p > 0 ? (a + 360) % 360 - 180 : a, up / RAD];
  }

  function draw() {
    const [x, y] = at(), a = angle(day), t = tilt(), s = [-Math.cos(a), -Math.sin(a), 0], pole = [Math.sin(t), 0, Math.cos(t)];
    const [lx, ly, near] = seen(s), turn = Math.atan2(ly, lx) / RAD;
    for (const e of [globe, halo]) svg.set(e, { cx: x, cy: y });
    // The lit half: half of the disc on the Sun's side, and the edge of the night, which is half an ellipse.
    svg.set(lit, { d: `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${Math.abs(near) * R} ${R} 0 0 ${near > 0 ? 1 : 0} 0 ${-R}Z`, transform: `translate(${x} ${y}) rotate(${turn})` });
    const [px, py] = seen(pole);
    svg.set(axis, { d: `M${x - px * (R + 11)} ${y - py * (R + 11)}L${x - px * R * 0.95} ${y - py * R * 0.95}` });
    svg.set(top, { d: `M${x + px * R * 0.95} ${y + py * R * 0.95}L${x + px * (R + 11)} ${y + py * (R + 11)}` });
    // The circle on which the place goes round in a day: yellow where it is day.
    const p = lat(), parts = { day: '', night: '' };
    let last = null;
    for (let k = 0; k <= 72; k++) {
      const h = k / 72 * TAU, c = Math.cos(p) * Math.cos(h), w = Math.cos(p) * Math.sin(h), n = Math.sin(p);
      const v = [c * Math.cos(t) + n * Math.sin(t), w, n * Math.cos(t) - c * Math.sin(t)], [vx, vy, front] = seen(v);
      const kind = front < 0 ? null : v[0] * s[0] + v[1] * s[1] > 0 ? 'day' : 'night', spot = `${(x + vx * R).toFixed(1)} ${(y + vy * R).toFixed(1)}`;
      if (kind) parts[kind] += `${kind === last ? 'L' : 'M'}${spot}`;
      last = kind;
    }
    svg.set(daytime, { d: parts.day });
    svg.set(night, { d: parts.night });

    ['N', 'E', 'S', 'W', 'N'].forEach((n, k) => svg.set(marks[k], {}, p > 0 ? n : ['S', 'W', 'N', 'E', 'S'][k]));
    const half = hours() / 48 * TAU;
    let d = '';
    for (let k = 0; k <= 96 && half; k++) { const [sx, up] = sky(-half + 2 * half * k / 96); d += `${k ? 'L' : 'M'}${(X + limit(sx, -180, 180) * DEG).toFixed(1)} ${(LAND - up * DEG).toFixed(1)}`; }
    svg.set(way, { d });
    svg.show(sun, half > 0);
    svg.show(height, half > 0);
    svg.show(none, !half);
    svg.set(sun, { cx: X, cy: LAND - noon() * DEG });
    svg.set(height, { d: `M${X} ${LAND}V${LAND - noon() * DEG + 9}` });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const h = hours();
    return `**${date(day)}** | Sun ≈ ${say(distance(day), 0)} million km away | [b:daylight] ${is(h, 1).replace('= ', '')} h${h ? ` | Sun at noon ≈ ${say(noon(), 0)}° high` : ''}`;
  });
  function go(d) {
    day = (Math.round(d) % 365 + 365) % 365;
    if (from !== null) away = Math.max(away, apart(day, from));
  }
  function stand(on) { upright = on; [from, away] = [on ? day : null, 0]; }
  stage.handle({
    at,
    // The day whose place is nearest to the finger's direction from the Sun.
    to: (x, y) => {
      const a = Math.atan2((Y - y) / RY, (x - X) / RX);
      let best = 0, least = 9;
      for (let d = 0; d < 365; d++) { const off = Math.abs(Math.atan2(Math.sin(angle(d) - a), Math.cos(angle(d) - a))); if (off < least) [best, least] = [d, off]; }
      go(best);
    },
    axes: [{ label: 'The Earth on its way: the day of the year', min: 0, max: 364, step: 1, get: () => day, set: go, say: date }],
  });
  stage.choice({ label: 'The place you look from', options: PLACES.map((p) => p.name), get: () => place, set: (i) => { place = i; } });
  stage.choice({ label: 'The axis of the Earth', options: ['Axis tilted', 'Axis upright'], get: () => (upright ? 1 : 0), set: (i) => { if (!!i !== upright) stand(!!i); } });
  const june = () => apart(day, 171) <= 8;
  return {
    checks: {
      longest: () => !upright && place === 0 && june(),
      south: () => !upright && place === 1 && june(),
      dark: () => !upright && place === 2 && hours() === 0,
      upright: () => upright && away >= 150,
    },
    solve: {
      longest: () => { go(171); stage.update(); },
      south: () => { place = 1; go(171); stage.update(); },
      dark: () => { place = 2; go(354); stage.update(); },
      upright: () => { if (!upright) stand(true); go(171); stage.update(); },
    },
    // First the axis, then half a year: the other way round the year wouldn't count.
    film: { upright: async (film) => { await film.press('Axis upright'); await film.set(0, day > 182 ? day - 180 : day + 180); await film.wait(0.6); } },
  };
});
