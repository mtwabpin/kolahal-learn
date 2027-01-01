// Divergence: a box in an electric field. What goes out through its four sides less what comes in is what the box holds of the two clouds of charge.
visual('engineering-physics-divergence-box', (stage) => {
  const W = 360, H = 270, CM = 20, IN = 54; // 20 units are 1 cm
  const CLOUDS = [{ x: 6, y: 6.75, r: 2.5, made: 0.5, color: 'c' }, { x: 13.1, y: 6.75, r: 2, made: -0.5, color: 'a' }];
  const box = { x: 8.3, y: 5, w: 1.2, h: 1.1 }; // the middle, and half of its width and height, in cm

  // ---- The numbers ----
  /** The field at a place. Each square centimeter of a cloud makes as much as `made`, and it spreads to all sides. */
  const field = (px, py) => CLOUDS.reduce(([ex, ey], c) => {
    const dx = px - c.x, dy = py - c.y, r2 = dx * dx + dy * dy, k = c.made / 2 * (r2 < c.r * c.r ? 1 : c.r * c.r / r2);
    return [ex + k * dx, ey + k * dy];
  }, [0, 0]);
  /** What goes out through each side: right, top, left, bottom. y goes down, as in the drawing. */
  function sides() {
    const N = 60, out = [0, 0, 0, 0], { x, y, w, h } = box;
    for (let i = 0; i < N; i++) {
      const s = (i + 0.5) / N * 2 - 1;
      out[0] += field(x + w, y + s * h)[0] * 2 * h / N;
      out[1] -= field(x + s * w, y - h)[1] * 2 * w / N;
      out[2] -= field(x - w, y + s * h)[0] * 2 * h / N;
      out[3] += field(x + s * w, y + h)[1] * 2 * w / N;
    }
    return out;
  }
  const area = () => 4 * box.w * box.h;
  const inside = (c) => Math.hypot(Math.abs(box.x - c.x) + box.w, Math.abs(box.y - c.y) + box.h) <= c.r + 1e-9;
  const holds = (c) => Math.abs(box.x - c.x) + c.r <= box.w + 1e-9 && Math.abs(box.y - c.y) + c.r <= box.h + 1e-9;
  const clear = (c) => Math.hypot(Math.max(0, Math.abs(box.x - c.x) - box.w), Math.max(0, Math.abs(box.y - c.y) - box.h)) >= c.r;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Field arrows that come out of a positive cloud and go into a negative one, and a box with an arrow for each side');
  for (const c of CLOUDS) svg.add('circle', { cx: c.x * CM, cy: c.y * CM, r: c.r * CM, class: `${c.color} area plain` });
  let d = '';
  for (let px = 15; px < W; px += 30) for (let py = 15; py < H; py += 30) {
    const [ex, ey] = field(px / CM, py / CM), e = Math.hypot(ex, ey), l = Math.min(26, 5 + e * 32);
    if (e < 0.02) continue;
    const [ux, uy] = [ex / e, ey / e], [tx, ty] = [px + ux * l / 2, py + uy * l / 2], head = Math.min(5, l * 0.4);
    d += `M${round(px - ux * l / 2, 1)} ${round(py - uy * l / 2, 1)}L${round(tx, 1)} ${round(ty, 1)}M${round(tx - ux * head - uy * head * 0.6, 1)} ${round(ty - uy * head + ux * head * 0.6, 1)}L${round(tx, 1)} ${round(ty, 1)}L${round(tx - ux * head + uy * head * 0.6, 1)} ${round(ty - uy * head - ux * head * 0.6, 1)}`;
  }
  svg.add('path', { d, class: 'f', style: 'stroke-opacity:.6' });
  for (const c of CLOUDS) svg.add('text', { x: c.x * CM, y: 12, class: `${c.color} strong middle` }, c.made > 0 ? 'positive' : 'negative');
  const frame = svg.add('rect', { rx: 2, class: 'e bold' }), stalk = svg.add('path', { class: 'e' });
  const arrows = [0, 1, 2, 3].map(() => ({ out: svg.arrow('c heavy'), in: svg.arrow('a heavy'), text: svg.add('text', { class: 'strong middle' }) }));
  const mid = svg.add('circle', { r: 8, class: 'e grip' }), midHalo = svg.add('circle', { r: 14, class: 'e halo' });
  const edge = svg.add('circle', { r: 8, class: 'e grip' }), edgeHalo = svg.add('circle', { r: 14, class: 'e halo' });
  const corner = () => [(box.x + box.w) * CM + 26, (box.y + box.h) * CM + 26];
  function draw() {
    const { x, y, w, h } = box, flow = sides(), [cx, cy] = corner();
    svg.set(frame, { x: (x - w) * CM, y: (y - h) * CM, width: 2 * w * CM, height: 2 * h * CM });
    svg.set(stalk, { d: `M${cx - 26} ${cy - 26}L${cx} ${cy}` });
    for (const c of [mid, midHalo]) svg.set(c, { cx: x * CM, cy: y * CM });
    for (const c of [edge, edgeHalo]) svg.set(c, { cx, cy });
    [[1, 0], [0, -1], [-1, 0], [0, 1]].forEach(([ux, uy], i) => {
      const a = arrows[i], f = flow[i], sx = (x + ux * w) * CM, sy = (y + uy * h) * CM, l = Math.min(24, 14 + Math.abs(f) * 5), seen = Math.abs(f) >= 0.05;
      if (seen && f > 0) a.out.to(sx, sy, sx + ux * l, sy + uy * l); else a.out.show(false);
      if (seen && f < 0) a.in.to(sx + ux * l, sy + uy * l, sx, sy); else a.in.show(false);
      svg.show(a.text, seen);
      // Beyond the arrow.
      svg.set(a.text, { class: `${f > 0 ? 'c' : 'a'} strong middle`, x: sx + ux * (l + 17), y: sy + uy * (l + 10) + 5 }, `${f > 0 ? '+' : ''}${say(f, 1)}`);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const sum = round(sides().reduce((a, b) => a + b, 0)), sign = (n) => `${n > 0 ? '+' : ''}${say(n)}`;
    return `**Out − in** ${Math.abs(sum) < 0.011 ? '= 0' : `≈ ${sign(sum)}`} | Area ${is(area(), 1)} cm² | For each cm² ${Math.abs(sum) < 0.011 ? '0' : sign(round(sum / area()))}`;
  });
  const LOW = IN / CM, RIGHT = (W - IN) / CM, LOWEST = (H - IN) / CM;
  const move = (px, py) => { box.x = limit(px, LOW + box.w, RIGHT - box.w); box.y = limit(py, LOW + box.h, LOWEST - box.h); };
  /** A new size. The corner at the upper left stays where it is. */
  const size = (w, h) => {
    const left = box.x - box.w, top = box.y - box.h;
    box.w = limit(w, 0.5, (RIGHT - left) / 2);
    box.h = limit(h, 0.5, (LOWEST - top) / 2);
    [box.x, box.y] = [left + box.w, top + box.h];
  };
  stage.handle({
    at: () => [box.x * CM, box.y * CM], to: (px, py) => move(snap(px / CM, 0.05), snap(py / CM, 0.05)),
    axes: [
      { label: 'The box, across', min: 2.8, max: 15.2, step: 0.1, get: () => box.x, set: (v) => move(v, box.y) },
      { label: 'The box, down', min: 2.8, max: 10.7, step: 0.1, get: () => box.y, set: (v) => move(box.x, v) },
    ],
  });
  stage.handle({
    at: corner, to: (px, py) => size(snap(((px - 26) / CM - box.x + box.w) / 2, 0.05), snap(((py - 26) / CM - box.y + box.h) / 2, 0.05)),
    axes: [
      { label: 'Half of the width of the box', min: 0.5, max: 6.3, step: 0.1, get: () => box.w, set: (v) => size(v, box.h) },
      { label: 'Half of the height of the box', min: 0.5, max: 4, step: 0.1, get: () => box.h, set: (v) => size(box.w, v) },
    ],
  });
  const set = (x, y, w, h) => () => { Object.assign(box, { x, y, w, h }); stage.update(); };
  const [plus, minus] = CLOUDS;
  return {
    checks: {
      source: () => !stage.held && inside(plus),
      small: () => !stage.held && inside(plus) && area() <= 1.5,
      through: () => !stage.held && CLOUDS.every(clear),
      both: () => !stage.held && holds(plus) && holds(minus),
    },
    solve: { source: set(6, 6.7, 1.2, 1.1), small: set(5.3, 6.1, 0.5, 0.5), through: set(9.8, 6.7, 0.5, 0.5), both: set(9.3, 6.7, 6, 3) },
    film: {
      small: async (film) => { await film.set(1, 0.5, 0.5); },
      both: async (film) => { await film.set(0, 3.8, 4.2); await film.set(1, 6, 3); },
    },
  };
});
