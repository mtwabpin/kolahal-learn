// A box on a floor in front of a wall, and a lamp. The shadow is calculated: a ray goes from the lamp past each upper corner, and a line on the floor from the foot of the lamp past the corner below it.
visual('pictures-shade-foot', (stage) => {
  const W = 360, H = 308, EYE = 2.2, F = 330, HOR = 40, WALL = 7, NEAR = 2.72; // meters: the height of the eye, and how far away the wall and the front edge of the floor are
  const BOX = { x: [-0.9, -0.2], y: [4.3, 4.95], z: 0.85 }, POST = [-0.35, 4.6], TALL = 1, FIXED = { x: 0.55, y: 5.55, z: 2.1 };
  const PAPER = '#efe9dd', INK = '#2a2635';
  let mode = 0, L = { x: 1, y: 4.2, z: 2.1 }, tip = [-0.9, 3.6], lines = false;
  const P = ([x, y, z = 0]) => [W / 2 + F * x / y, HOR + F * (EYE - z) / y], n = (p) => p.map((v) => round(v, 1)).join(' ');
  const lamp = () => (mode ? FIXED : L), path = (list) => (list.length ? `M${list.map((p) => n(P(p))).join('L')}Z` : '');
  /** Where the shadow of a point falls on the floor, if the floor went on behind the wall. */
  const cast = ([x, y, z]) => { const l = lamp(), k = l.z / (l.z - z); return [l.x + (x - l.x) * k, l.y + (y - l.y) * k]; };
  const corners = (z) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, k]) => [BOX.x[i], BOX.y[k], z]);
  /** The outline around points of a plane. */
  function hull(points) {
    const list = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]), turn = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    const half = (all) => { const out = []; for (const p of all) { while (out.length > 1 && turn(out.at(-2), out.at(-1), p) <= 1e-9) out.pop(); out.push(p); } return out.slice(0, -1); };
    return [...half(list), ...half(list.reverse())];
  }
  /** The part of an outline where sign · (y - at) is 0 or more. */
  const cut = (list, at, sign) => list.flatMap((p, i) => {
    const q = list[(i + 1) % list.length], a = sign * (p[1] - at), b = sign * (q[1] - at), out = a >= 0 ? [p] : [];
    if (a * b < 0) out.push([p[0] + (q[0] - p[0]) * a / (a - b), at]);
    return out;
  });
  /** From the floor behind the wall up to the wall itself: where the ray from the lamp comes through. */
  const onWall = ([x, y]) => { const l = lamp(), k = (WALL - l.y) / (y - l.y); return [l.x + (x - l.x) * k, WALL, l.z * (1 - k)]; };
  const shadow = () => hull([...corners(0).map(([x, y]) => [x, y]), ...corners(BOX.z).map(cast)]), climbs = () => Math.max(...shadow().map((p) => p[1])) - WALL;
  /** How high up the wall the shadow goes, in meters. */
  const rise = () => Math.max(0, ...shadow().filter((p) => p[1] > WALL).map((p) => onWall(p)[2]));
  const tone = (normal, middle) => { const l = lamp(), d = [l.x - middle[0], l.y - middle[1], l.z - middle[2]], k = Math.max(0, d.reduce((t, v, i) => t + v * normal[i], 0) / Math.hypot(...d)); return `color-mix(in srgb, ${PAPER} ${Math.round(24 + 74 * Math.sqrt(k))}%, ${INK})`; };

  const svg = stage.svg(W, H, 'A room with a floor and a wall, a thing that stands on the floor, a lamp on a stand, and the shadow');
  const view = svg.add('clipPath', { id: 'shade-foot' });
  view.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 14 }));
  const room = svg.group({ 'clip-path': 'url(#shade-foot)' }), baseY = P([0, WALL])[1];
  room.add('rect', { x: 0, y: 0, width: W, height: baseY, style: 'fill:#d9d1c6;stroke:none' });
  room.add('rect', { x: 0, y: baseY, width: W, height: H - baseY, style: 'fill:#efe9dd;stroke:none' });
  const dark = room.add('path', { style: 'fill:#6d6678;stroke:none' }), wall = room.add('path', { style: 'fill:#625b70;stroke:none' });
  room.add('line', { x1: 0, x2: W, y1: baseY, y2: baseY, style: 'stroke:#a59c96' });
  const guide = 'stroke-dasharray:5 5;stroke-width:2', ground = room.add('path', { style: `${guide};stroke:#a3364f` }), back = room.add('path', { style: `${guide};stroke:#9a5a00` });
  const box = room.group(), sides = ['left', 'right', 'front', 'top'].map(() => box.add('path', { style: 'stroke:none' }));
  const post = room.add('line', { style: `stroke:${INK};stroke-width:7` });
  const stand = svg.add('line', { style: 'stroke:#4b4457;stroke-width:3' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), foot = svg.add('ellipse', { rx: 12, ry: 6, style: 'fill:#a3364f;stroke:#fff' });
  const glow = svg.add('circle', { r: 17, style: 'fill:#ffc861;fill-opacity:.35;stroke:none' }), bulb = svg.add('circle', { r: 10, style: 'fill:#ffc861;stroke:#5b3d05' });
  const tipHalo = svg.add('circle', { r: 15, style: 'fill:#30687f;fill-opacity:.25;stroke:none' }), grip = svg.add('circle', { r: 8, style: 'fill:#30687f;stroke:#fff' }), mine = room.add('line', { style: 'stroke:#30687f;stroke-width:7;stroke-opacity:.55' });
  const TOP = [...POST, TALL], aim = () => cast(TOP), right = () => Math.hypot(tip[0] - aim()[0], tip[1] - aim()[1]) < 0.17;
  function draw() {
    const l = lamp(), f = P([l.x, l.y]), b = P([l.x, l.y, l.z]), on = !mode;
    svg.show(box, on); svg.show(dark, on); svg.show(wall, on);
    for (const e of [post, mine, tipHalo, grip]) svg.show(e, !on);
    svg.show(halo, on);
    const help = on || lines || (right() && !stage.held);
    svg.show(ground, help); svg.show(back, help);
    if (on) {
      const all = shadow(), low = corners(0), high = corners(BOX.z), c = high.map(cast);
      svg.set(dark, { d: path(cut(cut(all, WALL, -1), 1.2, 1)) });
      const up = cut(all, WALL, 1);
      svg.set(wall, { d: up.length > 2 ? path(up.map(onWall)) : '' });
      // The corner farthest to each side of the shadow, as seen from the foot: the lines that one would draw.
      const way = (p) => Math.atan2(p[1] - l.y, p[0] - l.x), to = way([(BOX.x[0] + BOX.x[1]) / 2, (BOX.y[0] + BOX.y[1]) / 2]), off = (p) => { const d = way(p) - to; return Math.atan2(Math.sin(d), Math.cos(d)); };
      const order = [0, 1, 2, 3].sort((i, k) => off(low[i]) - off(low[k])), ends = [order[0], order[3]];
      // Each line goes to the end of the shadow: at the wall it turns upright.
      const seen = (p) => (p[1] > WALL ? onWall(p) : p[1] < 1.2 ? [l.x + (p[0] - l.x) * (1.2 - l.y) / (p[1] - l.y), 1.2] : [...p, 0]);
      svg.set(ground, { d: ends.map((i) => { const e = seen(c[i]); return `M${n(f)}L${n(P([e[0], e[1]]))}${e[2] ? `L${n(P(e))}` : ''}`; }).join('') });
      svg.set(back, { d: ends.map((i) => `M${n(b)}L${n(P(high[i]))}${c[i][1] < 1.2 ? '' : `L${n(P(seen(c[i])))}`}`).join('') });
      const [x0, x1] = BOX.x, [y0, y1] = BOX.y, z = BOX.z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const faces = [[[low[0], low[3], high[3], high[0]], [-1, 0, 0], [x0, my, z / 2], x0 > 0], [[low[1], low[2], high[2], high[1]], [1, 0, 0], [x1, my, z / 2], x1 < 0], [[low[0], low[1], high[1], high[0]], [0, -1, 0], [mx, y0, z / 2], true], [high, [0, 0, 1], [mx, my, z], true]];
      faces.forEach(([list, normal, middle, seen], i) => { svg.set(sides[i], { d: seen ? path(list) : '', style: `stroke:none;fill:${tone(normal, middle)}` }); });
    } else {
      const s = P(POST), t = P(TOP), e = P(aim()), m = P(tip);
      svg.set(post, { x1: s[0], y1: s[1], x2: t[0], y2: t[1] });
      svg.set(mine, { x1: s[0], y1: s[1], x2: m[0], y2: m[1] });
      svg.set(ground, { d: `M${n(f)}L${n(e)}` });
      svg.set(back, { d: `M${n(b)}L${n(e)}` });
      for (const g of [tipHalo, grip]) svg.set(g, { cx: m[0], cy: m[1] });
    }
    svg.set(stand, { x1: f[0], y1: f[1], x2: b[0], y2: b[1] });
    for (const e of [halo, foot]) svg.set(e, { cx: f[0], cy: f[1] });
    for (const e of [glow, bulb]) svg.set(e, { cx: b[0], cy: b[1] });
  }
  stage.drawn(draw);
  const AREA = { x: [-1.5, 1.7], y: [3.35, 6.1] }, high = () => [1.15, Math.min(2.25, EYE + 0.05)];
  function put(x, y) {
    x = limit(snap(x, 0.05), ...AREA.x); y = limit(snap(y, 0.05), ...AREA.y);
    x = limit(x, -0.5 * y, 0.5 * y);
    // The stand can't be inside the box: then it is beside it, at the nearest side.
    const [a, b, c, d] = [BOX.x[0] - 0.15, BOX.x[1] + 0.15, BOX.y[0] - 0.15, BOX.y[1] + 0.15];
    if (x > a && x < b && y > c && y < d) { const side = [[x - a, () => { x = a; }], [b - x, () => { x = b; }], [y - c, () => { y = c; }], [d - y, () => { y = d; }]].sort((p, q) => p[0] - q[0])[0]; side[1](); }
    Object.assign(L, { x: round(x, 3), y: round(y, 3) });
  }
  const floor = (px, py) => { const y = F * EYE / Math.max(py - HOR, 20); return [(px - W / 2) * y / F, y]; };
  const lift = (v) => { L.z = limit(snap(v, 0.05), ...high()); };
  const h1 = stage.handle({ at: () => P([L.x, L.y]), to: (x, y) => put(...floor(x, y)), axes: [
    { label: 'The foot of the lamp, from left to right', min: AREA.x[0], max: AREA.x[1], step: 0.05, get: () => L.x, set: (v) => put(v, L.y), say: (v) => `${say(v)} meters` },
    { label: 'The foot of the lamp, away from you', min: AREA.y[0], max: AREA.y[1], step: 0.05, get: () => L.y, set: (v) => put(L.x, v), say: (v) => `${say(v)} meters` }] });
  const h2 = stage.handle({ at: () => P([L.x, L.y, L.z]), way: 'upright', to: (_, y) => lift(EYE - (y - HOR) * L.y / F), axes: [{ label: 'The height of the lamp', min: 1.15, max: 2.25, step: 0.05, get: () => L.z, set: lift, say: (v) => `${say(v)} meters` }] });
  const place = (x, y) => { tip = [limit(snap(x, 0.05), -2, 1.7), limit(snap(y, 0.05), 2.9, 6.6)]; tip[0] = limit(tip[0], -0.5 * tip[1], 0.5 * tip[1]); };
  const h3 = stage.handle({ at: () => P(tip), to: (x, y) => place(...floor(x, y)), axes: [
    { label: 'The end of the shadow, from left to right', min: -2, max: 1.7, step: 0.05, get: () => tip[0], set: (v) => place(v, tip[1]) },
    { label: 'The end of the shadow, away from you', min: 2.9, max: 6.6, step: 0.05, get: () => tip[1], set: (v) => place(tip[0], v) }] });
  stage.choice({ label: 'What to do', options: ['Move the lamp', 'Place a shadow'], get: () => mode, set: (v) => { mode = v; } });
  const row = stage.buttons([[() => (lines ? 'Hide the two lines' : 'Show the two lines'), () => { lines = !lines; }]]);
  const sort = () => { for (const h of [h1, h2]) h.show(!mode); h3.show(mode === 1); row.show(mode === 1); };
  stage.again.push(sort);
  sort();
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: {
      toward: () => !stage.held && !mode && Math.min(...shadow().map((p) => p[1])) < BOX.y[0] - 0.5 && climbs() < 0,
      wall: () => !stage.held && !mode && rise() > 0.15,
      place: () => !stage.held && mode === 1 && right(),
    },
    solve: { toward: go(() => { mode = 0; put(0.1, 5.8); L.z = 1.75; }), wall: go(() => { mode = 0; put(-0.1, 3.5); L.z = 1.25; }), place: go(() => { mode = 1; tip = aim().map((v) => snap(v, 0.05)); }) },
  };
});
