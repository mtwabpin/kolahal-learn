// The long way round is faster: a ship sails from West Africa home to Portugal and out again, over a turning point that a finger pulls. Each piece of the way is timed
// by the wind there: trade winds from the northeast, a calm belt, and west winds. The winds and the speeds are chosen, steady values.
visual('people-sea-winds', (stage) => {
  const W = 360, H = 326, rad = (d) => d * TAU / 360, MID = Math.cos(rad(27));
  const WEST = -43, NORTH = 43.5, K = 9.6, X = (lon) => (lon - WEST) * K * MID, Y = (lat) => (NORTH - lat) * K, lonAt = (x) => x / K / MID + WEST, latAt = (y) => NORTH - y / K;
  const SOUTH_PORT = [-18.3, 14.7], HOME = [-9.8, 38.6];
  // The coast, coarse: longitude and latitude of a few capes and bays.
  const AFRICA = [[-16.7, 9], [-16.9, 12.5], [-17.5, 14.7], [-16.5, 16], [-16.2, 19], [-17, 21], [-16, 23.7], [-14.5, 26.2], [-12.9, 27.9], [-10.2, 29.4], [-9.7, 31], [-8.5, 33.2], [-6.3, 35.4], [-5.5, 35.9], [2, 35.5], [2, 9]];
  const IBERIA = [[2, 37], [-4.5, 36.7], [-5.8, 36.1], [-6.4, 37], [-8.9, 37], [-8.8, 38.4], [-9.4, 38.8], [-8.8, 41], [-9.1, 43.2], [-7.8, 43.8], [2, 43.8]];
  const ISLES = [[-25.5, 37.8, 4], [-28.4, 38.5, 4], [-17, 32.7, 4], [-15.6, 28, 4], [-17.9, 28.5, 3], [-24, 15.5, 4], [-23, 16.4, 3]];
  /** The wind at a latitude: where it comes from in degrees from north, and how much of the ship's best speed it gives. */
  const wind = (lat) => {
    const mix = (a, b, k) => a + (b - a) * k;
    if (lat <= 29) return [45, 1];
    if (lat < 31) return [45, mix(1, 0.5, (lat - 29) / 2)];
    if (lat < 33) return [mix(45, -90, (lat - 31) / 2), 0.5];
    return [-90, mix(0.5, 1, limit((lat - 33) / 2, 0, 1))];
  };
  /** Sea miles in a day on a course [off] degrees from where the wind comes: 67° is as near to it as the ship gets, and nearer it has to go in a zigzag. */
  const LIMIT = 67, speed = (off) => (off < LIMIT ? 96 * Math.cos(rad(LIMIT)) / Math.cos(rad(off)) : off < 110 ? 96 + (off - LIMIT) / 43 * 54 : 150 - Math.max(0, off - 150) * 0.5);
  let out = 0, turn = [-17.9, 25.5]; // out: 1 for the way from home. turn: the turning point
  const ends = () => (out ? [HOME, SOUTH_PORT] : [SOUTH_PORT, HOME]);
  /** The pieces of the way: [lon, lat, sea miles, days, whether it zigzags]. */
  const pieces = (mid = turn, [a, b] = ends()) => [[a, mid], [mid, b]].flatMap(([p, q]) => {
    const n = 24;
    return Array.from({ length: n }, (_, i) => {
      const lat = p[1] + (q[1] - p[1]) * (i + 0.5) / n, lon = p[0] + (q[0] - p[0]) * (i + 0.5) / n, dx = (q[0] - p[0]) * Math.cos(rad(lat)) / n, dy = (q[1] - p[1]) / n, miles = Math.hypot(dx, dy) * 60;
      const [w, strong] = wind(lat), off = Math.abs(((Math.atan2(dx, dy) * 360 / TAU - w) % 360 + 540) % 360 - 180);
      return [lon, lat, miles, miles / (speed(off) * strong), off < LIMIT];
    });
  });
  const sum = (list, k) => list.reduce((s, p) => s + p[k], 0), days = (mid) => sum(pieces(mid), 3);
  const inside = ([x, y], shape) => { let on = false; shape.forEach(([ax, ay], i) => { const [bx, by] = shape[(i || shape.length) - 1]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) on = !on; }); return on; };
  const dry = (mid) => pieces(mid).some(([lon, lat]) => inside([lon, lat], AFRICA) || inside([lon, lat], IBERIA));
  /** The turning point goes where the finger is, or as far west of it as the land asks for. */
  const place = (lon, lat) => { const l = limit(lat, 17, 41); let x = limit(lon, -40.5, -12); while (dry([x, l]) && x > -40) x -= 0.25; turn = [x, l]; };

  const svg = stage.svg(W, H, 'A map of the Atlantic between Portugal, West Africa and the Azores, with arrows for the winds and a ship\'s way with a turning point');
  const clip = svg.add('clipPath', { id: 'sea-winds' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  const sea = svg.group({ 'clip-path': 'url(#sea-winds)' });
  sea.add('rect', { x: 0, y: 0, width: W, height: H, class: 'a area plain', style: 'fill-opacity:.1' });
  for (let lat = 12; lat <= 42; lat += 5) for (let lon = -40; lon <= -12; lon += 6) {
    const [w, strong] = wind(lat), l = 9 * strong + 1, x = X(lon), y = Y(lat), a = rad(w);
    if (!inside([lon + 2, lat], AFRICA) && !inside([lon + 1, lat], IBERIA)) sea.arrow('a').to(x + l * Math.sin(a), y - l * Math.cos(a), x - l * Math.sin(a), y + l * Math.cos(a), 6);
  }
  for (const shape of [AFRICA, IBERIA]) sea.add('path', { d: `M${shape.map(([a, b]) => `${round(X(a), 1)} ${round(Y(b), 1)}`).join('L')}Z`, style: 'fill:var(--line);stroke:var(--muted);stroke-width:1.5' });
  for (const [a, b, r] of ISLES) sea.add('circle', { cx: X(a), cy: Y(b), r, style: 'fill:var(--line);stroke:var(--muted);stroke-width:1.5' });
  svg.add('text', { x: 348, y: Y(39.6), class: 'end' }, 'Portugal');
  svg.add('text', { x: 348, y: Y(20), class: 'end' }, 'West Africa');
  const way = svg.add('path', { class: 'e bold' });
  const ports = [SOUTH_PORT, HOME].map(([a, b]) => svg.add('circle', { cx: X(a), cy: Y(b), r: 6, class: 'd dot' }));
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 10, class: 'e grip' }), head = svg.arrow('e bold');
  function draw() {
    let side = 1;
    const [a, b] = ends(), list = pieces(), pts = [`${round(X(a[0]), 1)} ${round(Y(a[1]), 1)}`];
    const legs = [[a, turn], [turn, b]];
    list.forEach(([lon, lat, , , zig], i) => {
      const [p, q] = legs[i < 24 ? 0 : 1], dx = X(q[0]) - X(p[0]), dy = Y(q[1]) - Y(p[1]), l = Math.hypot(dx, dy) || 1, k = zig && l > 40 && i % 2 ? 5 * (side = -side) : 0;
      if (zig ? i % 2 : true) pts.push(`${round(X(lon) - dy / l * k, 1)} ${round(Y(lat) + dx / l * k, 1)}`);
      if (i === 23) pts.push(`${round(X(turn[0]), 1)} ${round(Y(turn[1]), 1)}`);
    });
    pts.push(`${round(X(b[0]), 1)} ${round(Y(b[1]), 1)}`);
    svg.set(way, { d: `M${pts.join('L')}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(turn[0]), cy: Y(turn[1]) });
    const p = legs[1], dx = X(p[1][0]) - X(p[0][0]), dy = Y(p[1][1]) - Y(p[0][1]), l = Math.hypot(dx, dy) || 1, ex = X(b[0]) - dx / l * 8, ey = Y(b[1]) - dy / l * 8;
    head.to(ex - dx / l * 12, ey - dy / l * 12, ex, ey, 11);
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:distance] ${Math.round(sum(pieces(), 2) / 50) * 50} sea miles | **${Math.round(days())} days**`);
  const START = [[-17.9, 25.5], [-36, 30]];
  stage.choice({ label: 'The voyage', options: ['Home', 'Out to Africa'], get: () => out, set: (v) => { if (v !== out) { out = v; turn = [...START[v]]; } } });
  stage.handle({
    at: () => [X(turn[0]), Y(turn[1])], to: (x, y) => place(lonAt(x), latAt(y)),
    axes: [
      { label: 'Turning point, west to east', min: -40, max: -12, step: 0.5, get: () => turn[0], set: (v) => place(v, turn[1]), say: (v) => `${say(-v)}° west` },
      { label: 'Turning point, south to north', min: 17, max: 41, step: 0.5, get: () => turn[1], set: (v) => place(turn[0], v), say: (v) => `${say(v)}° north` },
    ],
  });
  const under = (v, n) => () => !stage.held && out === v && Math.round(days()) <= n, go = (v, p) => () => { out = v; turn = [...p]; stage.update(); };
  return { checks: { less: under(0, 27), best: under(0, 23), out: under(1, 16) }, solve: { less: go(0, [-23, 30]), best: go(0, [-28, 32]), out: go(1, [-17.5, 28]) } };
});
