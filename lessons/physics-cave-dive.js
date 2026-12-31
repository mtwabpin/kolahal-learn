// Pressure in water: a soft ball is taken down a shaft and into a flooded cave. The arrows on it, from all sides, depend only on the depth
// of the place where they push: so those below are a little longer than those above.
visual('physics-cave-dive', (stage) => {
  const AIR = 100, R = 0.5; // the air's pressure in kPa, and the ball's radius in meters
  // The water, as boxes [left, top, right, bottom] in meters: the shaft, the way through, and the cave with rock above it.
  const ROOMS = [[1.2, 0, 5, 10.7], [4, 6.6, 9, 8.8], [7.8, 3, 12.4, 8.8]];
  let at = [3.1, 1.5];
  const water = (depth) => 10 * depth; // kPa: each m² carries 1000 kg more for every meter
  /** Whether the whole ball is in the water there: its middle is in one of the rooms, made smaller by its radius. */
  const fits = (x, y) => ROOMS.some(([l, t, r, b]) => x >= l + R - 1e-6 && x <= r - R + 1e-6 && y >= t + R - 1e-6 && y <= b - R + 1e-6);
  /** Toward a place in small steps, along the rock where it is in the way. */
  function go(x, y) {
    for (let i = 0; i < 400; i++) {
      const dx = limit(x - at[0], -0.05, 0.05), dy = limit(y - at[1], -0.05, 0.05), old = [...at];
      if (fits(at[0] + dx, at[1])) at[0] += dx;
      if (fits(at[0], at[1] + dy)) at[1] += dy;
      if (Math.hypot(at[0] - old[0], at[1] - old[1]) < 1e-6) break;
    }
  }
  const depth = () => snap(at[1], 0.1);

  const W = 360, H = 330, M = 24.5, Y = (d) => 34 + d * M, X = (x) => 24 + x * M;
  const svg = stage.svg(W, H, 'A shaft full of water with a flooded cave beside it, and a soft ball in the water with arrows pushing on it from all sides');
  const rooms = (g) => ROOMS.map(([l, t, r, b]) => g.add('rect', { x: X(l), y: Y(t), width: (r - l) * M, height: (b - t) * M }));
  svg.add('rect', { x: 40, y: Y(0), width: W - 42, height: H - Y(0) - 2, rx: 6, class: 'f area plain' });
  // First with an outline, then the card's color and the water over it, so that only the outer edge stays.
  for (const e of rooms(svg)) svg.set(e, { class: 'f', style: 'stroke-width:4' });
  for (const e of rooms(svg)) svg.set(e, { style: 'fill:var(--card);stroke:none' });
  const blue = svg.group({ style: 'opacity:.22' });
  for (const e of rooms(blue)) svg.set(e, { class: 'a solid', style: 'stroke:none' });
  svg.add('path', { d: `M${X(1.2)} ${Y(0)}H${X(5)}`, class: 'a bold' });
  for (let d = 0; d <= 10; d += 2) {
    svg.add('path', { d: `M40 ${Y(d)}H${W - 2}`, class: 'grid' });
    svg.add('text', { x: 34, y: Y(d) + 4, class: 'end' }, d ? d : '0 m');
  }
  svg.add('text', { x: X(10.7), y: Y(1), class: 'middle strong' }, 'rock');
  svg.add('text', { x: X(3.1), y: Y(0) - 10, class: 'middle' }, 'air');
  const level = svg.add('path', { class: 'c dashed' });
  const arrows = Array.from({ length: 8 }, () => svg.arrow('c bold'));
  const halo = svg.add('circle', { r: R * M + 5, class: 'e halo' }), ball = svg.add('circle', { r: R * M, class: 'e grip' });
  function draw() {
    const [x, y] = [X(at[0]), Y(at[1])];
    arrows.forEach((a, i) => {
      const c = Math.cos(i * TAU / 8), s = Math.sin(i * TAU / 8), near = R * M + 2, long = 5 + water(at[1] + s * R) * 0.24;
      a.to(x + c * (near + long), y + s * (near + long), x + c * near, y + s * near, 9);
    });
    svg.set(level, { d: `M40 ${y}H${W - 2}` });
    for (const e of [halo, ball]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:h] = ${say(depth())} m | [c:Water] ${say(water(depth()))} kPa | with the air ${say(AIR + water(depth()))} kPa`);
  stage.handle({
    at: () => [X(at[0]), Y(at[1])], to: (x, y) => go((x - 24) / M, snap((y - 34) / M, 0.2)),
    axes: [
      { label: 'Sideways', min: 1.7, max: 11.9, step: 0.1, get: () => at[0], set: (v) => go(v, at[1]), say: (v) => `${say(v, 1)} m from the left` },
      { label: 'Depth', min: 0.6, max: 10.2, step: 0.2, get: () => at[1], set: (v) => go(at[0], v), say: (v) => `${say(v, 1)} m deep` },
    ],
  });
  const set = (x, y) => () => { at = [x, y]; stage.update(); };
  const swim = (...places) => async (film) => { for (const p of places) await film.set(0, p); };
  return {
    checks: {
      forty: () => at[0] < 4.6 && Math.abs(at[1] - 4) < 0.04,
      cave: () => at[0] > 8.2 && Math.abs(at[1] - 4) < 0.04,
      twice: () => Math.abs(at[1] - 10) < 0.04,
    },
    solve: { forty: set(3.1, 4), cave: set(11, 4), twice: set(3.1, 10) },
    film: { cave: swim([3.1, 7.6], [10, 7.6], [11, 4]), twice: swim([10, 7.6], [3.1, 7.6], [3.1, 10]) },
  };
});
