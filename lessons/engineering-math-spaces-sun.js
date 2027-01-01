// A matrix that flattens space: sunlight takes each point of a sheet to the floor. What lies along the light ends in one point.
visual('engineering-math-spaces-sun', (stage) => {
  const W = 360, H = 296, U = 35.5, CX = 185, CY = 250, FLAT = 0.42, TALL = 0.9, TURN = -50 * TAU / 360, HIGH = 4;
  const SHEET = [[0, 0, 0], [0, 2, 0], [2, 2, 2], [2, 0, 2]], ROD = SHEET[2];
  let p = 0, q = 0, line = 0;
  /** What the matrix makes of a point: along the light to the floor, and for the second one also onto the x axis. */
  const image = ([x, y, z]) => [x - p * z, line ? 0 : y - q * z, 0];
  const see = ([x, y, z]) => [CX + (x * Math.cos(TURN) + y * Math.sin(TURN)) * U, CY - ((y * Math.cos(TURN) - x * Math.sin(TURN)) * FLAT + z * TALL) * U];
  const path = (list, end = '') => `M${list.map((v) => see(v).map((n) => n.toFixed(1)).join(' ')).join('L')}${end}`;

  const svg = stage.svg(W, H, 'A slanted sheet with a rod across it, the sun, and the shadow on the floor');
  let d = '';
  for (let k = -1; k <= 3; k++) d += path([[k, -3, 0], [k, 3, 0]]);
  for (let k = -3; k <= 3; k++) d += path([[-1, k, 0], [3, k, 0]]);
  svg.add('path', { d, class: 'grid' });
  svg.add('path', { d: path([[-1, 0, 0], [3.2, 0, 0]]) + path([[0, -3, 0], [0, 3.2, 0]]) + path([[0, 0, 0], [0, 0, 2.3]]), class: 'axis' });
  for (const [name, at] of [['x', [3.5, 0, -0.1]], ['y', [0, 3.5, -0.1]], ['z', [0.35, 0, 2.3]]]) { const [x, y] = see(at); svg.add('text', { x, y: y + 4, class: 'middle' }, name); }
  const shadow = svg.add('path', { class: 'd area bold' }), dark = svg.add('path', { class: 'c bold', style: 'stroke-width:6;stroke-opacity:.55' }), dot = svg.add('circle', { r: 7, class: 'd solid' });
  const push = svg.add('path', { class: 'f dashed' }), rays = svg.add('path', { class: 'b dashed' });
  svg.add('path', { d: path(SHEET, 'Z'), class: 'a area bold' });
  svg.add('path', { d: path([SHEET[0], ROD]), class: 'c heavy' });
  const beam = svg.add('path', { class: 'b', style: 'stroke-opacity:.6' });
  const sun = svg.group();
  sun.add('circle', { r: 14, class: 'b halo' });
  sun.add('circle', { r: 9, class: 'b grip' });
  sun.add('path', { d: Array.from({ length: 8 }, (_, k) => { const a = k * TAU / 8 + TAU / 16; return `M${(18 * Math.cos(a)).toFixed(1)} ${(18 * Math.sin(a)).toFixed(1)}L${(23 * Math.cos(a)).toFixed(1)} ${(23 * Math.sin(a)).toFixed(1)}`; }).join(''), class: 'b bold' });
  const place = () => [p * HIGH, q * HIGH, HIGH];
  const point = () => { const all = SHEET.map(image); return all.every((v) => Math.hypot(v[0] - all[0][0], v[1] - all[0][1]) < 1e-9); };
  function draw() {
    const all = SHEET.map(image), [sx, sy] = see(place());
    svg.set(shadow, { d: path(all, 'Z') });
    svg.set(dark, { d: path([image(SHEET[0]), image(ROD)]) });
    svg.show(dot, point());
    svg.set(dot, { cx: see([0, 0, 0])[0], cy: see([0, 0, 0])[1] });
    svg.set(rays, { d: SHEET.slice(2).map((v) => path([v, [v[0] - p * v[2], v[1] - q * v[2], 0]])).join('') });
    svg.set(push, { d: line ? SHEET.map((v) => path([[v[0] - p * v[2], v[1] - q * v[2], 0], image(v)])).join('') : '' });
    svg.set(beam, { d: path([place(), [0, 0, 0]]) });
    sun.set(sun.root, { transform: `translate(${sx.toFixed(1)} ${sy.toFixed(1)})` });
  }
  stage.drawn(draw);
  const minus = (v) => say(v ? -v : 0).replace('−', '-');
  stage.numbers(() => {
    const [x, y] = image(ROD);
    return `$A = \\matrix{1 & 0 & ${minus(p)} \\\\ 0 & ${line ? '0 & 0' : `1 & ${minus(q)}`}}$ | [c:(2, 2, 2)] → [c:(${say(x)}, ${say(y)})]`;
  });
  const fix = (v) => limit(snap(v, 0.25), -0.25, 1.25), set = (a, b) => { [p, q] = [fix(a), fix(b)]; };
  stage.handle({
    at: () => see(place()),
    to: (x, y) => { const u = (x - CX) / U, v = ((CY - y) / U - HIGH * TALL) / FLAT, c = Math.cos(TURN), s = Math.sin(TURN); set((u * c - v * s) / HIGH, (u * s + v * c) / HIGH); },
    axes: [['The sun, to the right', () => p, (v) => set(v, q)], ['The sun, to the back', () => q, (v) => set(p, v)]].map(([label, get, to]) => ({ label, min: -0.25, max: 1.25, step: 0.25, get, set: to })),
  });
  stage.choice({ label: 'The matrix', options: ['Onto the floor', 'Onto the x axis'], get: () => line, set: (v) => { if (v !== line) [line, p, q] = [v, 0, 0]; } });
  const go = (a, b, c) => () => { [p, q, line] = [a, b, c]; stage.update(); };
  return {
    checks: { edge: () => !stage.held && !line && p === 1, rod: () => !stage.held && !line && p === 1 && q === 1, all: () => !stage.held && line === 1 && p === 1 },
    solve: { edge: go(1, 0.25, 0), rod: go(1, 1, 0), all: go(1, 0.5, 1) },
  };
});
