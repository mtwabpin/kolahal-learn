// One column of a matrix stays, the other is pulled over a map: on each line of it the area is the same. Behind the line of
// the first arrow the sheet lies on its other side, and its letter is mirrored.
visual('math-matrix-area-map', (stage) => {
  const W = 360, H = 304, U = 36, CX = 142, CY = 186, a = [2, 1];
  const F = [[0.3, 0.15], [0.44, 0.15], [0.44, 0.45], [0.66, 0.45], [0.66, 0.58], [0.44, 0.58], [0.44, 0.74], [0.74, 0.74], [0.74, 0.87], [0.3, 0.87]];
  let b = [0, 2];
  const det = () => a[0] * b[1] - a[1] * b[0];
  const see = ([x, y]) => [CX + x * U, CY - y * U];
  const path = (points, end = '') => `M${points.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;

  const svg = stage.svg(W, H, 'A parallelogram between two arrows, on a map of lines with the same area');
  const cut = svg.add('clipPath', { id: 'map' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const map = svg.group({ 'clip-path': 'url(#map)' });
  const along = (k) => [[-9, (k - 9) / 2], [9, (k + 9) / 2]]; // the places where det is k: 2y - x = k
  map.add('path', { d: `${path([...along(0), [9, -20], [-9, -20]], 'Z')}`, class: 'c plain', style: 'fill:color-mix(in srgb, var(--c) 9%, transparent)' });
  for (let k = -8; k <= 10; k += 2) {
    map.add('path', { d: path(along(k)), class: k ? 'f' : 'f bold', style: `stroke-opacity:${k ? 0.5 : 0.9}` });
    const left = k >= 0, x = left ? 6 : W - 6, y = CY - ((x - CX) / U + k) / 2 * U;
    if (y > 20 && y < H - 4) map.add('text', { x, y: y - (left ? 5 : 1), class: left ? '' : 'end' }, say(k));
  }
  svg.add('path', { d: path([[0, 0], [1, 0], [1, 1], [0, 1]], 'Z'), class: 'f dashed' });
  const shown = svg.group({ 'clip-path': 'url(#map)' }), sheet = shown.add('path', {}), letter = shown.add('path', {}), first = svg.arrow('a bold'), second = svg.arrow('b bold');
  first.to(CX, CY, ...see(a));
  svg.add('text', { x: see(a)[0] + 14, y: see(a)[1] + 14, class: 'a strong middle' }, 'a');
  const halo = svg.add('circle', { r: 14, class: 'b area', style: 'stroke-opacity:.5' }), name = svg.add('text', { class: 'b strong middle' }, 'b');

  function draw() {
    const c = det() < 0 ? 'c' : 'd', move = ([x, y]) => [x * a[0] + y * b[0], x * a[1] + y * b[1]], [x, y] = see(b), l = Math.hypot(...b) || 1;
    svg.set(sheet, { d: path([[0, 0], a, [a[0] + b[0], a[1] + b[1]], b], 'Z'), class: `${c} area bold` });
    svg.set(letter, { d: path(F.map(move), 'Z'), class: `${c} solid plain` });
    second.to(CX, CY, x, y);
    svg.set(halo, { cx: x, cy: y });
    svg.set(name, { x: x + b[0] / l * 24, y: Math.max(14, y - b[1] / l * 22 + 5) });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = det(), low = b[0] < 0 ? `(${b[0]})` : b[0], up = b[1] < 0 ? `(${b[1]})` : b[1];
    return `$\\grid{\\a{2} & \\b{${b[0]}} \\\\ \\a{1} & \\b{${b[1]}}} = \\a{2} \\cdot \\b{${up}} - \\a{1} \\cdot \\b{${low}} = ${n}$ | ${n > 0 ? '[d:Front side]' : n < 0 ? '[c:Back side]' : 'Flat'}, area ${say(Math.abs(n))}`;
  });
  const set = ([x, y]) => { b = [limit(snap(x, 0.5), -3, 5), limit(snap(y, 0.5), -2.5, 4.5)]; };
  stage.handle({
    at: () => see(b), to: (x, y) => set([(x - CX) / U, (CY - y) / U]),
    axes: ['x', 'y'].map((way, i) => ({ label: `Arrow b, ${way}`, min: [-3, -2.5][i], max: [5, 4.5][i], step: 0.5, get: () => b[i], set: (v) => { const p = [...b]; p[i] = v; set(p); } })),
  });
  const go = (...v) => () => { b = v; stage.update(); };
  return {
    checks: { six: () => det() === 6, flat: () => det() === 0 && Math.hypot(...b) > 0, back: () => det() === -4 },
    solve: { six: go(-1, 2.5), flat: go(-2, -1), back: go(2, -1) },
  };
});
