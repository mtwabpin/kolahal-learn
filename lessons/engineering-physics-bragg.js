// X-rays at a crystal: the source is turned, and the detector turns with it. Where the way to the second plane is a whole number of waves longer, much
// comes back. The curve below is recorded while the source moves, as such a machine does it.
visual('engineering-physics-bragg', (stage) => {
  const W = 360, H = 322, X = 180, Y = 142, FAR = 146, NM = 200, WAVE = 0.154, DEG = Math.PI / 180, LOW = 8, HIGH = 60, FINE = 4;
  const CRYSTALS = [['Salt, NaCl', 0.282], ['Lithium fluoride, LiF', 0.201]];
  let angle = 10, crystal = 0;
  const gap = () => CRYSTALS[crystal][1];
  /** How many waves longer the way by the second plane is: 2 d sin θ ÷ λ. */
  const longer = (a = angle) => 2 * gap() * Math.sin(a * DEG) / WAVE;
  /** What a dozen planes throw back together. It gets less at large angles. */
  const bright = (a) => { const s = Math.sin(Math.PI * longer(a)), n = Math.abs(s) < 1e-5 ? 1 : (Math.sin(12 * Math.PI * longer(a)) / (12 * s)) ** 2; return n * Math.exp(-2.2 * Math.sin(a * DEG) ** 2); };
  const count = (HIGH - LOW) * FINE + 1, been = [new Uint8Array(count), new Uint8Array(count)];
  been[0].fill(1, 0, (angle - LOW) * FINE + 1);

  const svg = stage.svg(W, H, 'Two X-rays fall on a crystal at the same angle. One is thrown back by the first plane of atoms and one by the second. Below is the brightness for each angle');
  const atoms = svg.group(), extra = svg.add('path', { class: 'b', style: 'stroke-width:9;stroke-opacity:.45;stroke-linecap:butt' }), square = svg.add('path', { class: 'f dashed' });
  const waves = ['a', 'd'].map((c) => svg.add('path', { class: `${c} bold` })), ends = ['e', 'f'].map((c) => svg.add('line', { class: `${c}`, style: 'stroke-width:9' }));
  const glow = svg.add('circle', { r: 11, class: 'b' });
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const arc = svg.add('path', { class: 'e bold' });
  svg.add('text', { x: X - 42, y: Y + 17, class: 'e strong middle' }, 'θ');
  const plot = stage.plot({ svg, x: [0, HIGH], y: [0, 1], box: [14, 246, 346, 302], xStep: 10, yStep: 2, grid: false, xSay: (v) => `${v}°` });
  const trace = plot.points([], 'b bold'), now = svg.add('line', { y1: 246, y2: 302, class: 'e dashed' });

  let made = -1;
  function lattice() {
    if (made === crystal) return;
    made = crystal;
    atoms.clear();
    const d = gap() * NM;
    for (let j = 0; Y + j * d < 226; j++) {
      atoms.add('line', { x1: 14, x2: 346, y1: Y + j * d, y2: Y + j * d, class: 'grid' });
      for (let i = -Math.floor(164 / d); i * d <= 164; i++) atoms.add('circle', { cx: X + i * d, cy: Y + j * d, r: (i + j) % 2 ? 7 : 4.5, class: 'f dot' });
    }
  }
  /** A wave along a straight way from p to q, which is [phase] waves old at p. */
  const wave = (p, q, phase) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.ceil(l / 2.5);
    let d = '';
    for (let i = 0; i <= n; i++) { const s = l * i / n, h = 5 * Math.sin(TAU * (phase + s / (WAVE * NM))); d += `${i ? 'L' : 'M'}${round(p[0] + u[0] * s + u[1] * h, 1)} ${round(p[1] + u[1] * s - u[0] * h, 1)}`; }
    return d;
  };
  const from = () => [X - FAR * Math.cos(angle * DEG), Y - FAR * Math.sin(angle * DEG)];
  stage.drawn(() => {
    lattice();
    const c = Math.cos(angle * DEG), s = Math.sin(angle * DEG), d = gap() * NM, more = d * s, at = [Y, Y + d];
    const start = at.map((y, i) => [X - (FAR + i * more) * c, y - (FAR + i * more) * s]), end = start.map(([x, y]) => [2 * X - x, y]);
    waves.forEach((w, i) => svg.set(w, { d: wave(start[i], [X, at[i]], 0) + wave([X, at[i]], end[i], (FAR + i * more) / (WAVE * NM)) }));
    svg.set(extra, { d: `M${round(X - more * c, 1)} ${round(at[1] - more * s, 1)}L${X} ${at[1]}L${round(X + more * c, 1)} ${round(at[1] - more * s, 1)}` });
    svg.set(square, { d: `M${round(X - more * c, 1)} ${round(at[1] - more * s, 1)}L${X} ${Y}L${round(X + more * c, 1)} ${round(at[1] - more * s, 1)}` });
    svg.set(arc, { d: `M${X - 42} ${Y}A42 42 0 0 1 ${round(X - 42 * c, 1)} ${round(Y - 42 * s, 1)}` });
    ends.forEach((e, i) => { const [p, q] = i ? end : start; svg.set(e, { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }); });
    const b = bright(angle), mid = [(end[0][0] + end[1][0]) / 2 + 15 * c, (end[0][1] + end[1][1]) / 2 - 15 * s];
    svg.set(glow, { cx: mid[0], cy: mid[1], style: `fill:var(--c);fill-opacity:${round(Math.min(1, b * 1.3))}` });
    for (const e of grip) svg.set(e, { cx: start[0][0], cy: start[0][1] });
    // The record, with gaps where nobody has looked yet.
    let path = '';
    been[crystal].forEach((v, i) => { const a = LOW + i / FINE; if (v) path += `${i && been[crystal][i - 1] ? 'L' : 'M'}${round(plot.X(a), 1)} ${round(plot.Y(bright(a) * 0.95), 1)}`; });
    svg.set(trace.e, { d: path });
    svg.set(now, { x1: plot.X(angle), x2: plot.X(angle) });
  });
  stage.numbers(() => `$\\theta$ = **${say(angle, 1)}°** | The [b:longer way]: **${say(longer(), 2)} λ**`);
  const mark = (a, b) => { for (let i = Math.round((Math.min(a, b) - LOW) * FINE); i <= Math.round((Math.max(a, b) - LOW) * FINE); i++) been[crystal][i] = 1; };
  const turn = (a) => { const old = angle; angle = limit(snap(a, 0.1), LOW, HIGH); mark(old, angle); };
  /** With a finger the last half degree goes by itself. */
  const swing = (x, y) => {
    let a = Math.atan2(Y - y, Math.max(1, X - x)) / DEG;
    for (const m of [1, 2, 3]) { const b = Math.asin(m * WAVE / 2 / gap()) / DEG; if (Math.abs(a - b) < 0.8) a = b; }
    turn(a);
  };
  stage.handle({
    at: from, to: swing,
    axes: [{ label: 'The angle between the ray and the planes, in degrees', min: LOW, max: HIGH, step: 0.1, get: () => angle, set: turn }],
  });
  stage.choice({ label: 'The crystal', options: CRYSTALS.map(([n]) => n), get: () => crystal, set: (i) => { crystal = i; mark(angle, angle); } });
  const there = (i, m) => () => !stage.held && crystal === i && Math.abs(longer() - m) < 0.025;
  const go = (i, m) => () => { crystal = i; turn(Math.asin(m * WAVE / 2 / gap()) / DEG); stage.update(); };
  return { checks: { first: there(0, 1), second: there(0, 2), other: there(1, 1) }, solve: { first: go(0, 1), second: go(0, 2), other: go(1, 1) } };
});
