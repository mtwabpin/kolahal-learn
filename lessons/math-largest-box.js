// The largest and the smallest: a sheet of 12 cm by 12 cm with its corners cut off, the open box it folds to, and how much that holds.
visual('math-largest-box', (stage) => {
  const W = 360, H = 326, SIDE = 12;
  const volume = (x) => x * (SIDE - 2 * x) ** 2, slope = (x) => (SIDE - 2 * x) * (SIDE - 6 * x);
  let x = 0.7;

  const svg = stage.svg(W, H, 'A square sheet with its corners cut off, the box it makes, and a curve of what the box holds');
  // The sheet, 11.5 units for each cm.
  const S = 11.5, LEFT = 8, TOP = 8, all = SIDE * S;
  svg.add('rect', { x: LEFT, y: TOP, width: all, height: all, class: 'f dashed' });
  const sheet = svg.add('path', { class: 'a area' }), folds = svg.add('rect', { class: 'a dashed' }), cut = svg.add('rect', { class: 'c area' }), cutName = svg.add('text', { class: 'c strong middle', style: 'stroke:none' }, 'x');
  // The box.
  const B = 11, BX = 226, BY = 146, walls = Array.from({ length: 5 }, () => svg.add('polygon', { class: 'a area', style: 'fill-opacity:.2' }));
  const plot = stage.plot({ svg, x: [0, 6], y: [0, 140], box: [36, 178, 346, 304], yName: 'V (cm³)', xStep: 1, yStep: 50 });
  plot.curve(volume, 'd bold');
  svg.add('text', { x: 346, y: 287, class: 'end' }, 'x (cm)'); // not where the kit puts it, on the curve
  const tangent = plot.inside.add('line', { class: 'b heavy' });
  const dots = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);

  const onSheet = () => [LEFT + x * S, TOP + x * S], onCurve = () => [plot.X(x), plot.Y(volume(x))];
  function draw() {
    const c = x * S, w = SIDE - 2 * x, m = w * S;
    svg.set(sheet, { d: `M${LEFT + c} ${TOP}h${m}v${c}h${c}v${m}h${-c}v${c}h${-m}v${-c}h${-c}v${-m}h${c}Z` });
    svg.set(folds, { x: LEFT + c, y: TOP + c, width: m, height: m });
    svg.set(cut, { x: LEFT, y: TOP, width: c, height: c });
    svg.show(cutName, c > 30);
    svg.set(cutName, { x: LEFT + c / 2 - 3, y: TOP + c / 2 + 2 });
    // Seen from the front and a little from above: the depth goes up to the right.
    const p = (a, b, h) => `${(BX + (a - w / 2) * B + b * B * 0.45).toFixed(1)},${(BY - b * B * 0.45 - h * B).toFixed(1)}`;
    const face = (...list) => list.map((q) => p(...q)).join(' ');
    [
      face([0, 0, 0], [w, 0, 0], [w, w, 0], [0, w, 0]), face([0, w, 0], [w, w, 0], [w, w, x], [0, w, x]), face([0, 0, 0], [0, w, 0], [0, w, x], [0, 0, x]),
      face([w, 0, 0], [w, w, 0], [w, w, x], [w, 0, x]), face([0, 0, 0], [w, 0, 0], [w, 0, x], [0, 0, x]),
    ].forEach((points, i) => svg.set(walls[i], { points }));
    // The tangent, as long everywhere.
    const [tx, ty] = onCurve(), tilt = Math.atan2(slope(x) * (plot.Y(0) - plot.Y(1)), plot.X(1) - plot.X(0)), [dx, dy] = [38 * Math.cos(tilt), 38 * Math.sin(tilt)];
    svg.set(tangent, { x1: tx - dx, y1: ty + dy, x2: tx + dx, y2: ty - dy });
    [onSheet(), onCurve()].forEach(([cx, cy], i) => { for (const e of dots[i]) svg.set(e, { cx, cy }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:x] = ${say(x)} cm | [d:V] ${is(volume(x), 1)} cm³ | [b:slope] ${is(slope(x), 1)}`);
  const set = (v) => { x = limit(snap(v, 0.1), 0, 6); };
  const axis = (label) => [{ label, min: 0, max: 6, step: 0.1, get: () => x, set, say: (v) => `${say(v)} cm` }];
  stage.handle({ at: onSheet, to: (px, py) => set((px - LEFT + py - TOP) / 2 / S), axes: axis('Side of the cut corners') });
  stage.handle({ at: onCurve, to: (px) => set(plot.xAt(px)), way: 'sideways', axes: axis('Place on the curve') });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { largest: () => volume(x) > 127.7, falls: () => Math.abs(x - 4) < 0.15, flat: () => x === 6 },
    solve: { largest: go(2), falls: go(4), flat: go(6) },
  };
});
