// Why cells stay small: a cube that a finger makes larger and that can be cut up, with its surface and its volume counted.
visual('biology-surface-volume', (stage) => {
  const W = 360, H = 306, X = 176, MIDDLE = 132, UNIT = 17, GAP = 9, C = Math.cos(Math.PI / 6);
  let edge = 2, cuts = 1; // the whole cube's edge in micrometers, and into how many parts each edge is cut
  const volume = () => edge ** 3, surface = () => 6 * edge ** 2 * cuts, each = () => surface() / volume();

  const svg = stage.svg(W, H, 'A cube, and below it how much surface there is for each unit of its volume');
  const cube = svg.group(), row = svg.group();
  /** A place in space, from the corner at the front: a to the right and back, b to the left and back, h up. */
  const at = (a, b, h) => [X + (a - b) * C, MIDDLE + whole() - (a + b) / 2 - h];
  const face = (points, light) => cube.add('path', { d: `M${points.map((p) => at(...p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`, class: 'a', style: `fill:color-mix(in srgb, var(--c) ${light}%, var(--card));stroke-width:1.6` });
  const whole = () => edge * UNIT + (cuts - 1) * GAP;
  function draw() {
    cube.clear();
    row.clear();
    const part = edge / cuts, s = part * UNIT, step = s + GAP;
    // The marks of the units on a piece, counted from the edge of the whole cube.
    const marks = (i) => Array.from({ length: edge }, (_, k) => k).filter((k) => k > i * part + 1e-6 && k < (i + 1) * part - 1e-6).map((k) => (k - i * part) * UNIT);
    // From the back to the front, so that the near ones cover the others.
    for (let i = cuts - 1; i >= 0; i--) {
      for (let j = cuts - 1; j >= 0; j--) {
        for (let k = 0; k < cuts; k++) {
          const a = i * step, b = j * step, h = k * step;
          face([[a, b, h + s], [a + s, b, h + s], [a + s, b + s, h + s], [a, b + s, h + s]], 22);
          face([[a, b, h], [a + s, b, h], [a + s, b, h + s], [a, b, h + s]], 38);
          face([[a, b, h], [a, b + s, h], [a, b + s, h + s], [a, b, h + s]], 56);
          const lines = [...marks(i).flatMap((m) => [[[a + m, b, h], [a + m, b, h + s]], [[a + m, b, h + s], [a + m, b + s, h + s]]]),
            ...marks(j).flatMap((m) => [[[a, b + m, h], [a, b + m, h + s]], [[a, b + m, h + s], [a + s, b + m, h + s]]]),
            ...marks(k).flatMap((m) => [[[a, b, h + m], [a + s, b, h + m]], [[a, b, h + m], [a, b + s, h + m]]])];
          if (lines.length) cube.add('path', { d: lines.map(([p, q]) => `M${at(...p).map((v) => v.toFixed(1)).join(' ')}L${at(...q).map((v) => v.toFixed(1)).join(' ')}`).join(''), class: 'a', style: 'stroke-opacity:.45;stroke-width:1' });
        }
      }
    }
    // The edge along the bottom right, with its length.
    const [x1, y1] = at(0, 0, 0), [x2, y2] = at(whole(), 0, 0);
    cube.add('path', { d: `M${x1 + 5} ${y1 + 9}L${x2 + 5} ${y2 + 9}`, style: 'stroke:var(--text);stroke-width:2' });
    cube.add('text', { x: (x1 + x2) / 2 + 14, y: (y1 + y2) / 2 + 24, class: 'strong' }, `${edge} µm`);
    const [gx, gy] = grip();
    cube.add('circle', { cx: gx, cy: gy, r: 14, class: 'e halo' });
    cube.add('circle', { cx: gx, cy: gy, r: 8, class: 'e grip' });
    // For each cube of volume, its share of the surface as squares.
    const count = each(), size = 10, y = 287;
    row.add('text', { x: 8, y: y + 10, class: 'b' }, '1 µm³ has');
    for (let i = 0; i < count - 1e-9; i++) row.add('rect', { x: 78 + i * (size + 2), y, width: size * Math.min(1, count - i), height: size, class: 'a', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card))' });
    row.add('text', { x: 78 + Math.ceil(count - 1e-9) * (size + 2) + 6, y: y + 10, class: 'a' }, `${say(count)} µm²`);
  }
  const grip = () => at(whole(), 0, whole());
  stage.drawn(draw);
  stage.numbers(() => `[a:Surface] **${surface()} µm²** | [b:Volume] **${volume()} µm³**`);
  // The middle of the cube stays, so the corner goes right by C and up by a half for each unit of the edge.
  const pull = (x, y) => { edge = limit(Math.round(((x - X) * C + (MIDDLE - y) / 2 - (cuts - 1) * GAP) / UNIT), 1, 6); };
  stage.handle({ at: grip, to: pull, axes: [{ label: 'Edge of the cube', min: 1, max: 6, step: 1, get: () => edge, set: (v) => { edge = v; }, say: (v) => `${v} µm` }] });
  stage.choice({ label: 'Cut it up', options: ['Whole', '8 pieces', '27 pieces'], get: () => cuts - 1, set: (i) => { cuts = i + 1; } });
  const set = (e, c) => () => { [edge, cuts] = [e, c]; stage.update(); };
  return {
    checks: { double: () => edge === 4 && cuts === 1, cut: () => edge === 4 && each() >= 3, six: () => edge === 6 && each() >= 3 },
    solve: { double: set(4, 1), cut: set(4, 2), six: set(6, 3) },
  };
});
