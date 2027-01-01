// A jug is tilted over a paper filter. What runs out is worked out from the tilt. A round window shows the paper close up:
// holes that are smaller than sand, and far larger than what is left of dissolved salt.
visual('primary-separating-filter', (stage) => {
  const KINDS = [{ sand: true }, { salt: true }, { sand: true, salt: true }];
  const PIVOT = [112, 84], BODY = [-70, 0, 0, 92], TILT = 92, CONE = { x: 158, top: 118, bottom: 200, half: 46 }, GLASS = { x: 158, top: 212, bottom: 302, half: 42 };
  const LOUPE = { x: 288, y: 140, r: 66 };
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  let kind = 0, tilt = 0, left = 1, flow = 0, drip = 0;

  // ---- How much stays in a jug that is tilted: the part of it that lies below its spout ----

  const turned = ([x, y], a) => [PIVOT[0] + x * Math.cos(a) - y * Math.sin(a), PIVOT[1] + x * Math.sin(a) + y * Math.cos(a)];
  const corners = (a) => [[BODY[0], BODY[1]], [BODY[2], BODY[1]], [BODY[2], BODY[3]], [BODY[0], BODY[3]]].map((p) => turned(p, a));
  /** The part of a shape that is below the height y. */
  function below(shape, y) {
    const out = [];
    shape.forEach((p, i) => {
      const q = shape[(i + 1) % shape.length];
      if (p[1] >= y) out.push(p);
      if ((p[1] >= y) !== (q[1] >= y)) { const k = (y - p[1]) / (q[1] - p[1]); out.push([p[0] + (q[0] - p[0]) * k, y]); }
    });
    return out;
  }
  const area = (shape) => Math.abs(shape.reduce((s, p, i) => { const q = shape[(i + 1) % shape.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const ALL = (BODY[2] - BODY[0]) * (BODY[3] - BODY[1]), FULL = 0.8;
  const angle = (deg) => deg * Math.PI / 180;
  const holds = (deg) => (deg >= 89 ? 0 : Math.min(1, area(below(corners(angle(deg)), PIVOT[1])) / ALL / FULL));
  /** The water that is left in the jug, with a level surface. */
  function inJug() {
    const shape = corners(angle(tilt));
    let [low, high] = [Math.min(...shape.map((p) => p[1])), Math.max(...shape.map((p) => p[1]))];
    for (let i = 0; i < 24; i++) { const y = (low + high) / 2; if (area(below(shape, y)) > left * FULL * ALL) low = y; else high = y; }
    return below(shape, high);
  }

  // ---- The picture ----

  const svg = stage.svg(360, 312, 'A jug, a paper filter over a glass, and the paper seen close up');
  const line = (points, close = true) => points.map((p, i) => `${i ? 'L' : 'M'}${round(p[0], 1)} ${round(p[1], 1)}`).join('') + (close ? 'Z' : '');
  const water = svg.add('path', { class: 'a plain' }), specks = svg.group(), jug = svg.add('path', { style: 'stroke:var(--text);stroke-width:3.5' }), ear = svg.add('path', { style: 'stroke:var(--text);stroke-width:5' });
  const beam = svg.add('path', { class: 'a', style: 'stroke-width:6' });
  const { x: CX, top, bottom, half } = CONE;
  svg.add('path', { d: `M${CX - half} ${top}L${CX} ${bottom}L${CX + half} ${top}Z`, style: 'fill:var(--tile);stroke:var(--text);stroke-width:3;stroke-dasharray:5 4' });
  const cake = svg.group(), drops = svg.group();
  const low = svg.add('rect', { x: GLASS.x - GLASS.half + 2, width: 2 * GLASS.half - 4, class: 'a plain', style: fill('info', 34) });
  svg.add('path', { d: `M${GLASS.x - GLASS.half} ${GLASS.top}V${GLASS.bottom}H${GLASS.x + GLASS.half}V${GLASS.top}`, style: 'stroke:var(--text);stroke-width:3.5' });
  const grip = [svg.add('circle', { r: 15, class: 'e halo' }), svg.add('circle', { r: 9, class: 'e grip' })];
  // The window: fibers of paper with holes between them.
  svg.add('path', { d: `M${CX + 20} 166L${LOUPE.x - 58} ${LOUPE.y - 30}M${CX + 14} 176L${LOUPE.x - 46} ${LOUPE.y + 47}`, class: 'f dashed' });
  svg.add('circle', { cx: LOUPE.x, cy: LOUPE.y, r: LOUPE.r, style: 'fill:var(--card);stroke:var(--text);stroke-width:3' });
  const close = svg.group();
  for (const x of [-52, -26, 0, 26, 52]) close.add('ellipse', { cx: LOUPE.x + x, cy: LOUPE.y + 12 + (x % 4), rx: 8.5, ry: 6, class: 'f', style: fill('muted', 45) });
  const boulders = svg.group(), passing = svg.group();
  for (const [x, y, r] of [[-33, -8, 15], [1, -10, 17], [36, -8, 15], [-15, -36, 15], [18, -38, 14]]) boulders.add('circle', { cx: LOUPE.x + x, cy: LOUPE.y + y, r, class: 'b', style: fill('warn', 60) });
  svg.add('text', { x: LOUPE.x, y: LOUPE.y - LOUPE.r - 12, class: 'middle strong' }, 'paper, close up');
  const key = svg.group();

  const handleAt = () => turned([BODY[0] - 2, 30], angle(tilt));
  function draw() {
    const a = angle(tilt), now = KINDS[kind], poured = 1 - left;
    svg.set(water, { d: left > 0.002 ? line(inJug()) : '', style: now.sand ? 'fill:color-mix(in srgb, color-mix(in srgb, var(--warn) 55%, var(--info)) 50%, var(--card))' : fill('info', 34) });
    svg.set(jug, { d: line([[BODY[0], BODY[1]], [BODY[0], BODY[3]], [BODY[2], BODY[3]], [BODY[2], BODY[1]], [8, -6]].map((p) => turned(p, a)), false) });
    svg.set(ear, { d: line([[BODY[0], 14], [BODY[0] - 16, 20], [BODY[0] - 16, 52], [BODY[0], 58]].map((p) => turned(p, a)), false) });
    specks.clear();
    if (now.sand && left > 0.02) {
      const shape = inJug(), c = [0, 1].map((k) => shape.reduce((s, p) => s + p[k], 0) / shape.length);
      for (let i = 0; i < 26; i++) {
        // Points inside the water, each on a line from its middle to its edge.
        const k = i * 0.618 % 1 * shape.length, j = Math.floor(k), p = shape[j], q = shape[(j + 1) % shape.length], f = 0.25 + 0.65 * (i * 0.37 % 1);
        specks.add('circle', { cx: c[0] + (p[0] + (q[0] - p[0]) * (k - j) - c[0]) * f, cy: c[1] + (p[1] + (q[1] - p[1]) * (k - j) - c[1]) * f, r: 1.8, class: 'b solid plain' });
      }
    }
    const lip = turned([8, -6], a);
    svg.show(beam, flow > 0);
    svg.set(beam, { d: `M${round(lip[0], 1)} ${round(lip[1], 1)}Q${CX - 12} ${round(lip[1], 1)} ${CX - 8} ${bottom - 34}` });
    cake.clear();
    if (now.sand && poured > 0.02) {
      const h = 46 * Math.sqrt(poured), w = half * h / (bottom - top);
      cake.add('path', { d: `M${CX - w} ${bottom - h}Q${CX} ${bottom - h - 7} ${CX + w} ${bottom - h}L${CX} ${bottom - 2}Z`, class: 'b', style: fill('warn', 60) });
    }
    const y = GLASS.bottom - 3 - 70 * poured;
    svg.set(low, { y, height: GLASS.bottom - 3 - y });
    drops.clear();
    if (flow > 0) for (const n of [0, 1]) drops.add('circle', { cx: CX, cy: bottom + 4 + ((drip + n / 2) % 1) * Math.max(6, y - bottom - 4), r: 3.5, class: 'a solid plain' });
    svg.show(boulders, now.sand && poured > 0.1);
    passing.clear();
    if (poured > 0.05) {
      [-39, -13, 13, 39].forEach((x, i) => {
        const p = (drip * 0.5 + i * 0.31) % 1, end = 50 - Math.abs(x) * 0.5, yy = LOUPE.y + 12 + p * (end - 14);
        passing.add('path', { d: `M${LOUPE.x + x} ${yy - 7}q-7 11 0 11q7 0 0 -11Z`, class: 'a solid plain' });
        if (now.salt) for (const [dx, dy] of [[-7, 9], [6, 12]]) passing.add('rect', { x: LOUPE.x + x + dx - 2, y: yy + dy - 2, width: 4, height: 4, class: 'e solid plain' });
      });
    }
    key.clear();
    const rows = [now.sand && ['b', 'sand'], ['a', 'water'], now.salt && ['e', 'salt']].filter(Boolean);
    rows.forEach(([c, name], i) => {
      const yy = 232 + i * 23;
      if (c === 'e') key.add('rect', { x: 242, y: yy - 9, width: 8, height: 8, class: 'e solid plain' });
      else key.add('circle', { cx: 246, cy: yy - 5, r: 6, class: `${c} solid plain` });
      key.add('text', { x: 260, y: yy, class: `${c} strong` }, name);
    });
    const at = handleAt();
    for (const e of grip) svg.set(e, { cx: at[0], cy: at[1] });
  }

  // ---- What a finger does ----

  function lean(deg) {
    tilt = limit(deg, 0, TILT);
    const most = holds(tilt);
    if (most < left - 1e-6) { left = most; if (!stage.calm) { flow = 0.5; motion.go(); } }
  }
  const motion = stage.motion((s) => {
    flow = Math.max(0, flow - s);
    drip += s * 1.6;
    draw();
    if (flow <= 0) motion.rest();
  }, { go: false, held: false });
  const fillUp = () => { [tilt, left, flow] = [0, 1, 0]; };
  stage.drawn(draw);
  stage.numbers(() => {
    const now = KINDS[kind], poured = 1 - left;
    return poured < 0.02 ? 'In the jug: **water' + (now.sand ? ', sand' : '') + (now.salt ? ', salt' : '') + '**'
      : `In the paper: **${now.sand ? 'sand' : 'nothing'}** | In the glass: **water${now.salt ? ' and salt' : ''}**`;
  });
  stage.handle({
    at: handleAt,
    to: (x, y) => { lean((Math.atan2(y - PIVOT[1], x - PIVOT[0]) - Math.atan2(30, BODY[0] - 2)) * 180 / Math.PI + (Math.atan2(y - PIVOT[1], x - PIVOT[0]) < 0 ? 360 : 0)); },
    axes: [{ label: 'How far the jug is tilted', min: 0, max: TILT, step: 4, get: () => tilt, set: lean, say: (v) => `${say(v, 0)}°` }],
  });
  stage.choice({ label: 'What is in the water', options: ['Sand', 'Salt', 'Sand and salt'], get: () => kind, set: (i) => { kind = i; fillUp(); } });
  stage.buttons([['Fill the jug again', fillUp]]);
  const pour = (i) => () => { kind = i; fillUp(); lean(TILT); stage.update(); };
  return {
    checks: { sand: () => kind === 0 && left < 0.02, salt: () => kind === 1 && left < 0.02, both: () => kind === 2 && left < 0.02 },
    solve: { sand: pour(0), salt: pour(1), both: pour(2) },
  };
});
