// A ring of air around the Earth, which the finger carries north or south. It keeps its angular momentum, so it gets ahead of the ground or falls behind.
// Its speed over the ground is Ωa (cos²φ0 − cos²φ) / cos φ, from a start at rest at φ0. A flat picture of the globe, seen from 18° above the equator.
visual('earth-air-ring', (stage) => {
  const W = 360, H = 284, C = [214, 148], R = 118, TILT = 18 / 360 * TAU, GROUND = 465.1, cos = (a) => Math.cos(a / 360 * TAU), sin = (a) => Math.sin(a / 360 * TAU);
  let from = 0, at = 10;

  // ---- The numbers ----
  const wind = () => GROUND * (cos(from) ** 2 - cos(at) ** 2) / cos(at), day = () => 24 * (cos(at) / cos(from)) ** 2; // m/s over the ground, and hours for once around

  const svg = stage.svg(W, H, 'The globe with a ring of air around it at one latitude. An arrow shows how the ring moves over the ground');
  svg.add('circle', { cx: C[0], cy: C[1], r: R, class: 'a area', style: 'fill-opacity:.2' });
  /** Where a place is seen: longitude 0 in front. The last number is how near it is. */
  const spot = (lat, lon, r = R) => { const x = cos(lat) * sin(lon), y = sin(lat), z = cos(lat) * cos(lon); return [C[0] + r * x, C[1] - r * (y * Math.cos(TILT) - z * Math.sin(TILT)), y * Math.sin(TILT) + z * Math.cos(TILT)]; };
  /** The part of a circle of latitude that is in front (or behind). */
  const arc = (lat, r = R, front = true, n = 72) => { let d = '', pen = 'M'; for (let i = 0; i <= n; i++) { const [x, y, z] = spot(lat, -180 + 360 * i / n + 0.01, r); if ((z > 0) !== front) { pen = 'M'; continue; } d += `${pen}${x.toFixed(1)} ${y.toFixed(1)}`; pen = 'L'; } return d; };
  for (const l of [0, 30, 60]) svg.add('path', { d: arc(l), style: `stroke:var(--muted);stroke-width:${l ? 1 : 1.8};stroke-opacity:.8` });
  const land = svg.add('path', { class: 'd', style: 'stroke-width:3.5;stroke-opacity:.75' });
  const axis = spot(90, 0);
  svg.add('path', { d: `M${axis[0]} ${axis[1]}v-16`, style: 'stroke:var(--text);stroke-width:3' });
  svg.add('path', { d: `M${axis[0] - 15} ${axis[1] - 15}q15 9 29 1m-7 -4l7 4l-4 7`, style: 'stroke:var(--text);stroke-width:2' });
  const origin = svg.add('path', { class: 'f dashed' });
  const back = svg.add('path', { class: 'e', style: 'stroke-opacity:.35;stroke-width:3' }), ring = svg.add('path', { class: 'e heavy' }), beads = svg.add('path', { class: 'e solid plain' });
  const gust = svg.arrow('c heavy'), halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The winds as they really are near the ground.
  svg.add('text', { x: 8, y: 16, style: 'fill:var(--text)' }, 'Real winds');
  for (const [l, s] of [[15, -1], [45, 1], [72, -1]]) { const y = spot(l, -90)[1], a = svg.arrow('f bold'); a.to(s > 0 ? 24 : 66, y, s > 0 ? 66 : 24, y); }
  for (const [l, t] of [[0, 'equator'], [30, '30°'], [60, '60°']]) svg.add('text', { x: spot(l, -90)[0] - 28, y: spot(l, -90)[1] + 4, class: 'end' }, t);

  const AIR = R + 7;
  const place = () => { const p = spot(at, 90, AIR); return [p[0], p[1]]; };
  let turned = 0, ahead = 0;
  function draw() {
    // Meridians in short pieces, so that the ground is seen to turn.
    let d = '';
    for (let k = 0; k < 12; k++) for (const l of [-45, -15, 15, 45]) { const a = spot(l - 7, k * 30 + turned), b = spot(l, k * 30 + turned), c = spot(l + 7, k * 30 + turned); if (a[2] > 0.05 && c[2] > 0.05) d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
    svg.set(land, { d });
    svg.set(origin, { d: Math.abs(from - at) > 2 ? arc(from, AIR) : '' });
    svg.set(back, { d: arc(at, AIR, false) });
    svg.set(ring, { d: arc(at, AIR) });
    let b = '';
    for (let k = 0; k < 12; k++) { const [x, y, z] = spot(at, k * 30 + 15 + turned + ahead, AIR); if (z > 0) b += `M${(x - 5).toFixed(1)} ${y.toFixed(1)}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z`; }
    svg.set(beads, { d: b });
    const u = wind(), long = Math.sign(u) * Math.min(90, Math.abs(u) ** 0.6 * 2.3), [, y] = spot(at, 0, AIR);
    gust.show(false);
    if (Math.abs(u) > 2) gust.to(C[0] - long / 2, y - 15, C[0] + long / 2, y - 15, 13);
    const [x, h] = place();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: h });
  }
  stage.drawn(draw);
  stage.motion((s) => { turned = (turned + s * 18) % 360; ahead = (ahead + s * 18 * (24 / day() - 1)) % 360; draw(); });
  const words = () => { const u = Math.round(wind()); return u > 0 ? `**${u} m/s** from the west` : u < 0 ? `**${-u} m/s** from the east` : '**none**'; };
  stage.numbers(() => `[e:Ring] at **${at}°**, around in **${say(day(), 1)} h** | [c:Wind]: ${words()}`);
  const set = (l) => { at = limit(Math.round(l), 0, 60); };
  stage.handle({
    at: place, way: 'upright', to: (_, y) => set(Math.asin(limit((C[1] - y) / AIR / Math.cos(TILT), 0, 0.95)) / TAU * 360),
    axes: [{ label: 'How far north the ring is', min: 0, max: 60, step: 1, get: () => at, set, say: (v) => `${v} degrees, ${words().replace(/\*/g, '')}` }],
  });
  stage.choice({ label: 'Where the ring was at rest', options: ['From the equator', 'From 30°'], get: () => (from ? 1 : 0), set: (i) => { from = i ? 30 : 0; } });
  const solve = (f, a) => () => { [from, at] = [f, a]; stage.update(); };
  return {
    checks: { thirty: () => !stage.held && !from && Math.abs(at - 30) <= 2, twice: () => !stage.held && !from && Math.abs(at - 45) <= 2, home: () => !stage.held && from === 30 && at <= 12 },
    solve: { thirty: solve(0, 30), twice: solve(0, 45), home: solve(30, 10) },
  };
});
