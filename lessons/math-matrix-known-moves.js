// Four kinds of moves, each with one thing to pull: the arm of a turn, the line of a mirror, a corner to stretch, the top
// edge to shear. The columns of the matrix are drawn as arrows all the time.
visual('math-matrix-known-moves', (stage) => {
  const W = 360, H = 304, U = 44, CX = 180, CY = 152, ARM = 3, FRAME = [2, 1.5]; // the frame around the truck
  const rad = (d) => d * TAU / 360, ring = (x, y, r) => Array.from({ length: 24 }, (_, k) => [x + r * Math.cos(k * TAU / 24), y + r * Math.sin(k * TAU / 24)]);
  const BODY = [[[0.1, 0.3], [1.25, 0.3], [1.25, 1.35], [0.1, 1.35]], [[1.35, 0.3], [1.95, 0.3], [1.95, 0.7], [1.7, 1.1], [1.35, 1.1]]];
  const WHEELS = [ring(0.45, 0.22, 0.2), ring(1.6, 0.22, 0.2)];
  let kind = 0, angle = 30, line = 60, wide = 1.5, high = 1.5, push = 0.5;
  const MATRIX = [
    () => [Math.cos(rad(angle)), -Math.sin(rad(angle)), Math.sin(rad(angle)), Math.cos(rad(angle))],
    () => [Math.cos(rad(2 * line)), Math.sin(rad(2 * line)), Math.sin(rad(2 * line)), -Math.cos(rad(2 * line))],
    () => [wide, 0, 0, high],
    () => [1, push, 0, 1],
  ];
  const matrix = () => MATRIX[kind]().map((v) => round(v, 9));
  const see = ([x, y]) => [CX + x * U, CY - y * U];
  const path = (points, end = 'Z') => `M${points.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;

  const svg = stage.svg(W, H, 'A truck before and after a move, and the point that sets the move');
  let d = '';
  for (let k = -4; k <= 4; k++) d += path([[k, -3.4], [k, 3.4]], '') + (Math.abs(k) < 4 ? path([[-4.05, k], [4.05, k]], '') : '');
  svg.add('path', { d, class: 'grid' });
  svg.add('path', { d: path([[-4.05, 0], [4.05, 0]], '') + path([[0, -3.4], [0, 3.4]], ''), class: 'axis' });
  svg.add('path', { d: [...BODY, ...WHEELS].map((s) => path(s)).join(''), class: 'f dashed' });
  const cut = svg.add('clipPath', { id: 'truck-sheet' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#truck-sheet)' }), guide = inside.add('path', { class: 'e dashed bold' });
  const body = inside.add('path', { class: 'd area bold' }), wheels = inside.add('path', { class: 'd solid' });
  const arrows = ['a', 'b'].map((c) => svg.arrow(`${c} heavy`)), names = ['a', 'b'].map((c) => svg.add('text', { class: `${c} strong middle` }, c));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const PLACE = [
    () => [ARM * Math.cos(rad(angle)), ARM * Math.sin(rad(angle))], () => [ARM * Math.cos(rad(line)), ARM * Math.sin(rad(line))],
    () => [FRAME[0] * wide, FRAME[1] * high], () => [FRAME[1] * push, FRAME[1]],
  ];
  function draw() {
    const [p, q, r, s] = matrix(), move = ([x, y]) => [p * x + q * y, r * x + s * y], at = PLACE[kind]();
    svg.set(body, { d: BODY.map((s) => path(s.map(move))).join('') });
    svg.set(wheels, { d: WHEELS.map((s) => path(s.map(move))).join('') });
    const frame = [[0, 0], [FRAME[0], 0], FRAME, [0, FRAME[1]]].map(move);
    svg.set(guide, { d: kind === 0 ? path([[0, 0], at], '') : kind === 1 ? path([at, at.map((v) => -v)], '') : path(frame) });
    [[p, r], [q, s]].forEach((v, k) => {
      arrows[k].to(CX, CY, ...see(v));
      // Beside the tip, a on the right of its arrow and b on the left of it.
      const [x, y] = see(v), l = Math.hypot(...v), side = k ? -14 : 14;
      svg.set(names[k], { x: x + side * v[1] / l, y: y + side * v[0] / l + 5 });
    });
    const [x, y] = see(at);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const cell = (v) => (exact(v) ? '' : '\\approx ') + round(v);
  stage.numbers(() => {
    const [p, q, r, s] = matrix();
    const what = [`Turned by ${say(angle)}°`, `Mirror line at ${say(line)}°`, `${say(wide)} times as wide, ${say(high)} times as high`, `${say(push)} to the side for each 1 up`][kind];
    return `$\\matrix{\\a{${cell(p)}} & \\b{${cell(q)}} \\\\ \\a{${cell(r)}} & \\b{${cell(s)}}}$ | ${what}`;
  });
  stage.choice({ label: 'The move', options: ['Turn', 'Mirror', 'Stretch', 'Shear'], get: () => kind, set: (v) => { kind = v; } });
  const degrees = (px, py) => snap(Math.atan2(CY - py, px - CX) * 360 / TAU, 5);
  const setAngle = (v) => { angle = v <= -180 ? v + 360 : v; }, setLine = (v) => { line = v; };
  const setWide = (v) => { wide = limit(snap(v, 0.25), 0.5, 2); }, setHigh = (v) => { high = limit(snap(v, 0.25), 0.5, 2); }, setPush = (v) => { push = limit(snap(v, 0.25), -2, 2); };
  const grips = [
    { to: (x, y) => setAngle(degrees(x, y)), axes: [{ label: 'Angle of the turn', min: -175, max: 180, step: 5, get: () => angle, set: setAngle }] },
    { to: (x, y) => setLine(degrees(x, y)), axes: [{ label: 'Angle of the mirror line', min: -180, max: 180, step: 5, get: () => line, set: setLine }] },
    {
      to: (x, y) => { setWide((x - CX) / U / FRAME[0]); setHigh((CY - y) / U / FRAME[1]); },
      axes: [{ label: 'Width', min: 0.5, max: 2, step: 0.25, get: () => wide, set: setWide }, { label: 'Height', min: 0.5, max: 2, step: 0.25, get: () => high, set: setHigh }],
    },
    { to: (x) => setPush((x - CX) / U / FRAME[1]), way: 'sideways', axes: [{ label: 'To the side for each 1 up', min: -2, max: 2, step: 0.25, get: () => push, set: setPush }] },
  ].map((g, k) => stage.handle({ at: () => see(PLACE[k]()), ...g }));
  // Only the point of the chosen move can be pulled.
  const again = () => grips.forEach((g, k) => g.show(k === kind));
  stage.again.push(again);
  again();
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: {
      turn: () => kind === 0 && angle === 90, mirror: () => kind === 1 && Math.abs(line) === 90,
      stretch: () => kind === 2 && wide === 2 && high === 0.5, shear: () => kind === 3 && push === 1,
    },
    solve: {
      turn: go(() => { kind = 0; angle = 90; }), mirror: go(() => { kind = 1; line = 90; }),
      stretch: go(() => { kind = 2; [wide, high] = [2, 0.5]; }), shear: go(() => { kind = 3; push = 1; }),
    },
  };
});
