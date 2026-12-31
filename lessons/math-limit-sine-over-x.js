// Why sin x / x goes to 1. At the left a slice of the unit circle, which a finger makes thinner. At the right the same slice, enlarged so that its arc
// always has the same length: the arc straightens, and the upright line in it becomes as long. Below, the fraction between cos x and 1.
visual('math-limit-sine-over-x', (stage) => {
  const R = 118, OX = 14, FLOOR = 204, LENS = 296, LEAST = 0.05, LOW = 0.5, LINE = [24, 336], Y = 262;
  let x = 1;
  const ratio = () => Math.sin(x) / x, along = (v) => LINE[0] + (v - LOW) / (1 - LOW) * (LINE[1] - LINE[0]);

  const svg = stage.svg(360, 300, 'A slice of the unit circle with its height, its arc and its tangent, and the same slice enlarged');
  svg.add('path', { d: `M${OX} ${FLOOR - R}A${R} ${R} 0 0 1 ${OX + R} ${FLOOR}`, class: 'grid' });
  svg.add('line', { x1: OX, x2: OX + R + 20, y1: FLOOR, y2: FLOOR, class: 'axis' });
  svg.add('text', { x: OX + R / 2, y: FLOOR + 17, class: 'middle' }, '1');
  const slice = svg.group(), lens = svg.group(), line = svg.group();
  const larger = svg.add('text', { x: LENS - 10, y: FLOOR + 17, class: 'middle' });

  /** The slice with its right corner at (fx, FLOOR), where the radius is r. */
  function shape(g, fx, r, whole) {
    const [c, s, t] = [Math.cos(x), Math.sin(x), Math.tan(x)], px = fx - (1 - c) * r, py = FLOOR - s * r;
    if (whole) {
      g.add('path', { d: `M${fx - r} ${FLOOR}L${px} ${py}A${r} ${r} 0 0 1 ${fx} ${FLOOR}Z`, class: 'b area plain' });
      g.add('path', { d: `M${fx - r} ${FLOOR}L${fx} ${FLOOR - t * r}`, class: 'f' });
    } else {
      // Only the end of the slice is in the enlarged picture: a part of both radii.
      const back = Math.min(76, r - 1), at = (k) => [fx - (1 - k * c) * r, FLOOR - k * s * r], k = Math.max(0, 1 - 30 / r), [bx, by] = at(k);
      g.add('path', { d: `M${bx} ${by}L${fx} ${FLOOR - t * r}`, class: 'f' });
      g.add('line', { x1: fx - back, x2: fx + 20, y1: FLOOR, y2: FLOOR, class: 'axis' });
    }
    g.add('line', { x1: fx, x2: fx, y1: FLOOR, y2: FLOOR - t * r, class: 'c bold' });
    g.add('line', { x1: px, x2: px, y1: FLOOR, y2: py, class: 'a heavy' });
    g.add('path', { d: `M${px} ${py}A${r} ${r} 0 0 1 ${fx} ${FLOOR}`, class: 'b heavy' });
    return [px, py];
  }
  function draw() {
    slice.clear();
    lens.clear();
    line.clear();
    const [px, py] = shape(slice, OX + R, R, true);
    slice.add('circle', { cx: px, cy: py, r: 14, class: 'b halo' });
    slice.add('circle', { cx: px, cy: py, r: 8, class: 'b grip' });
    const [lx] = shape(lens, LENS, R / x, false);
    lens.add('text', { x: lx - 8, y: FLOOR - 34, class: 'a strong end' }, 'sin x');
    lens.add('text', { x: LENS + 8, y: FLOOR - 34, class: 'c strong' }, 'tan x');
    svg.set(larger, {}, x > 0.97 ? 'the same slice' : `${say(1 / x, 1)} times larger`);
    // The fraction is held between cos x and 1.
    const c = along(Math.cos(x)), m = along(ratio());
    line.add('line', { x1: LINE[0], x2: LINE[1], y1: Y, y2: Y, class: 'axis' });
    line.add('line', { x1: c, x2: LINE[1], y1: Y, y2: Y, class: 'e', style: 'stroke-width:8;stroke-opacity:.4' });
    for (const v of [c, LINE[1]]) line.add('line', { x1: v, x2: v, y1: Y - 9, y2: Y + 9, class: 'f bold' });
    line.add('circle', { cx: m, cy: Y, r: 6, class: 'e dot' });
    line.add('text', { x: Math.min(m, LINE[1] - 16), y: Y - 15, class: 'e strong middle' }, 'sin x / x');
    line.add('text', { x: Math.min(c, LINE[1] - 42), y: Y + 26, class: 'strong middle' }, 'cos x');
    line.add('text', { x: LINE[1], y: Y + 26, class: 'strong middle' }, '1');
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:sin x] ${is(Math.sin(x), 4)} | [b:arc x] ${is(x, 3)} | [e:sin x / x] ${is(ratio(), 4)}`);
  const turn = (v) => { x = limit(round(v, 3), LEAST, 1); };
  stage.handle({
    at: () => [OX + R * Math.cos(x), FLOOR - R * Math.sin(x)], to: (px, py) => turn(Math.atan2(FLOOR - py, Math.max(px - OX, 1))),
    axes: [{ label: 'x, the arc', min: LEAST, max: 1, step: 0.01, get: () => x, set: turn }],
  });
  const set = (v) => () => { x = v; stage.update(); };
  return {
    checks: { nine: () => Math.abs(ratio() - 0.9) < 0.01, near: () => ratio() > 0.995 },
    solve: { nine: set(0.785), near: set(0.12) },
  };
});
