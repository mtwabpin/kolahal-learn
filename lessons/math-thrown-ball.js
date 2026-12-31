// A ball thrown from a height of 2 m. The arrow is its speed at the start, pulled at its tip: how far up it goes says how long
// the ball flies, and how far sideways says where it lands by then.
visual('math-thrown-ball', (stage) => {
  const START = 2, G = 10, M = 24, X0 = 56, GROUND = 214, ARROW = 11, MAT = 10, HALF = 0.6, UP = 10, ALONG = 11;
  let along = 4, up = 5, time = null;
  const height = (t) => START + up * t - G / 2 * t * t;
  /** The two times at which the height is 0: before the throw, and at the landing. */
  const zeros = () => { const root = Math.sqrt(up * up + 2 * G * START); return [(up - root) / G, (up + root) / G]; };
  const lands = () => along * zeros()[1], top = () => START + up * up / (2 * G);
  const hit = () => Math.abs(lands() - MAT) <= HALF;

  const svg = stage.svg(360, 244, 'A person throws a ball in a curve toward a mat on the ground');
  const X = (m) => X0 + m * M, Y = (m) => GROUND - m * M;
  for (const m of [2, 4, 6, 8]) {
    svg.add('line', { x1: 24, x2: 352, y1: Y(m), y2: Y(m), class: 'grid' });
    svg.add('text', { x: 20, y: Y(m) + 4, class: 'end' }, m === 8 ? '8 m' : m);
  }
  svg.add('line', { x1: 6, x2: 354, y1: GROUND, y2: GROUND, class: 'axis' });
  for (const m of [0, 5, 10]) svg.add('text', { x: X(m), y: GROUND + 23, class: 'middle' }, m ? `${m} m` : 0);
  const mat = svg.add('rect', { x: X(MAT - HALF), y: GROUND, width: 2 * HALF * M, height: 8, rx: 2 });
  // The person, with an arm up to the ball.
  svg.add('circle', { cx: X(-0.5), cy: Y(1.62), r: 5, class: 'f solid plain' });
  svg.add('path', { d: `M${X(-0.5)} ${Y(1.4)}V${Y(0.75)}M${X(-0.75)} ${GROUND}L${X(-0.5)} ${Y(0.75)}L${X(-0.25)} ${GROUND}M${X(-0.5)} ${Y(1.25)}L${X(-0.12)} ${Y(1.8)}`, class: 'f heavy', style: 'fill:none;stroke-linecap:round' });
  const cut = svg.add('clipPath', { id: 'ball-sky' });
  cut.append(svg.add('rect', { x: 6, y: 0, width: 352, height: GROUND + 6 }));
  const sky = svg.group({ 'clip-path': 'url(#ball-sky)' });
  const before = sky.add('path', { class: 'f dashed' }), path = sky.add('path', { class: 'e bold' }), marks = sky.group();
  const parts = [svg.add('line', { class: 'a dashed bold' }), svg.add('line', { class: 'b dashed bold' })], arrow = svg.add('line', { class: 'e heavy' });
  const nameUp = svg.add('text', { class: 'b strong' }), nameAlong = svg.add('text', { class: 'a strong middle' });
  const ball = sky.add('circle', { r: 6, class: 'c dot' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });

  const tip = () => [X(0) + along * ARROW, Y(START) - up * ARROW];
  const trace = (from, to) => Array.from({ length: 41 }, (_, i) => from + (to - from) * i / 40).map((t, i) => `${i ? 'L' : 'M'}${X(along * t).toFixed(1)} ${Y(height(t)).toFixed(1)}`).join('');
  stage.drawn(() => {
    const [early, end] = zeros(), [x, y] = tip(), now = time ?? 0;
    svg.set(before, { d: trace(early, 0) });
    svg.set(path, { d: trace(0, end) });
    marks.clear();
    // Where the ball is after each fifth of a second, and at the landing.
    for (let t = 0.2; t < end - 0.05; t += 0.2) marks.add('circle', { cx: X(along * t), cy: Y(height(t)), r: 3, class: 'e solid plain' });
    marks.add('circle', { cx: X(along * end), cy: Y(0), r: 5, class: 'e dot' });
    svg.set(mat, { class: hit() ? 'd solid' : 'd area' });
    svg.set(parts[0], { x1: X(0), x2: x, y1: Y(START), y2: Y(START) });
    svg.set(parts[1], { x1: x, x2: x, y1: Y(START), y2: y });
    svg.set(arrow, { x1: X(0), y1: Y(START), x2: x, y2: y });
    svg.set(nameUp, { x: x + 21, y: Math.min(y + 5, Y(START) - 8) }, say(up));
    svg.set(nameAlong, { x: (X(0) + x) / 2, y: Y(START) + 18 }, say(along));
    svg.set(ball, { cx: X(along * now), cy: Y(height(now)) });
    svg.set(grip.root, { transform: `translate(${x} ${y})` });
  });
  const about = (n) => `${exact(n) ? '' : '≈ '}${say(n)}`;
  stage.numbers(() => `$h = ${START} ${up ? `+ \\b{${up}}t` : ''} - 5t^2$ | Highest: ${about(top())} m | Lands after ${about(zeros()[1])} s, ${about(lands())} m away`);
  const fly = stage.motion((passed) => {
    time += passed;
    // It stays where it landed until the next throw.
    if (time >= zeros()[1]) { time = zeros()[1]; fly.rest(); }
    stage.draw();
  }, { go: false });
  const setAlong = (v) => { along = limit(snap(v, 0.5), 1, ALONG); time = null; fly.rest(); }, setUp = (v) => { up = limit(snap(v, 0.5), 0, UP); time = null; fly.rest(); };
  stage.handle({
    at: tip, to: (x, y) => { setAlong((x - X(0)) / ARROW); setUp((Y(START) - y) / ARROW); },
    axes: [{ label: 'Speed sideways in m/s', min: 1, max: ALONG, step: 0.5, get: () => along, set: setAlong }, { label: 'Speed upward in m/s', min: 0, max: UP, step: 0.5, get: () => up, set: setUp }],
  });
  stage.buttons([['Throw', () => { if (stage.calm) time = zeros()[1]; else { time = 0; fly.go(); } }]]);
  const set = (...to) => () => { [along, up] = to; time = null; fly.rest(); stage.update(); };
  return {
    checks: { two: () => up === 9, mat: () => up === 9 && hit(), flat: () => hit() && top() <= 3 },
    solve: { two: set(4, 9), mat: set(5, 9), flat: set(8.5, 4) },
  };
});
