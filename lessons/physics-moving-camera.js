// Two trains and a camera that moves along beside them. In its picture everything has the camera's velocity taken away: pull the camera to
// the speed of a train, and that train stands still while the trees run backward.
visual('physics-moving-camera', (stage) => {
  const A = 20, MOST = 30, PER = 5, MID = 180, AXIS = 244, SCALE = 2.8, CAR = 4.2; // units for each m/s on the line below, on the arrows, and for a meter of train
  let cam = 0, b = -10;
  const at = { a: 20, b: 112, ground: 0 }; // where things are in the picture

  const svg = stage.svg(360, 312, 'A picture from a moving camera with two trains and trees, and under it a line with the speeds of all of them');
  const clip = `cut${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: 2, y: 2, width: 356, height: 184, rx: 12 }));
  const film = svg.group({ 'clip-path': `url(#${clip})` });
  film.add('rect', { x: 0, y: 0, width: 360, height: 190, class: 'f area plain', style: 'fill-opacity:.07' });
  /** A train of two cars, 236 units long, with its name on it. */
  function train(name, y, letter) {
    const g = film.group();
    for (const x of [0, 120]) {
      g.add('rect', { x, y, width: 114, height: 30, rx: 7, class: `${name} area`, style: 'fill-opacity:.45' });
      for (const w of [10, 32, 54, 76]) g.add('rect', { x: x + w, y: y + 6, width: 14, height: 11, rx: 2, style: 'fill:var(--card);stroke:none' });
      for (const w of [20, 92]) g.add('circle', { cx: x + w, cy: y + 31, r: 4.5, class: `${name} dot`, style: 'stroke-width:1' });
      g.add('text', { x: x + 102, y: y + 17, class: `${name} strong middle` }, letter);
    }
    film.add('line', { x1: 0, x2: 360, y1: y + 36, y2: y + 36, class: 'axis' });
    return g;
  }
  const trains = { b: train('b', 28, 'B'), a: train('a', 92, 'A') }, trees = film.group();
  for (let i = -1; i < 6; i++) { const x = i * 90 + 30; trees.add('path', { d: `M${x} 184v-14`, class: 'f bold' }); trees.add('circle', { cx: x, cy: 163, r: 10, class: 'd area' }); trees.add('circle', { cx: x + 34, cy: 180, r: 6, class: 'd area' }); }
  const signs = [['b', 17, 'B'], ['a', 81, 'A'], ['f', 145, 'ground']].map(([c, y, name]) => ({ y, name, arrow: svg.arrow(`${c} heavy`), text: svg.add('text', { y: y + 5, class: `${c} strong` }) }));
  svg.add('rect', { x: 2, y: 2, width: 356, height: 184, rx: 12, class: 'e', style: 'stroke-width:2' });
  // The line of speeds, seen from the ground.
  const X = (v) => MID + v * PER;
  const beam = svg.add('path', { class: 'e', style: 'stroke-width:2;stroke-dasharray:4 4' });
  svg.add('line', { x1: X(-MOST) - 12, x2: X(MOST) + 12, y1: AXIS, y2: AXIS, class: 'axis' });
  for (let v = -MOST; v <= MOST; v += 10) { svg.add('line', { x1: X(v), x2: X(v), y1: AXIS - 4, y2: AXIS + 4, class: 'axis' }); svg.add('text', { x: X(v), y: AXIS + 18, class: 'middle' }, say(v)); }
  svg.add('circle', { cx: X(A), cy: AXIS, r: 6, class: 'a dot' });
  svg.add('text', { x: X(A) + 13, y: AXIS - 8, class: 'a strong middle' }, 'A');
  const gripB = ['b halo', 'b grip'].map((c, i) => svg.add('circle', { cy: AXIS - 34, r: i ? 8 : 14, class: c })), stemB = svg.add('path', { class: 'b bold' }), nameB = svg.add('text', { y: AXIS - 29, class: 'b strong' }, 'B');
  const gripC = ['e halo', 'e grip'].map((c, i) => svg.add('circle', { cy: AXIS + 40, r: i ? 8 : 14, class: c })), nameC = svg.add('text', { y: AXIS + 65, class: 'e strong middle' }, 'camera');

  const wrap = (x, low, length) => ((x - low) % length + length) % length + low;
  function things() {
    for (const k of ['a', 'b']) svg.set(trains[k].root, { transform: `translate(${round(at[k], 1)} 0)` });
    svg.set(trees.root, { transform: `translate(${round(at.ground, 1)} 0)` });
  }
  function draw() {
    [b, A, 0].forEach((v, i) => {
      const s = signs[i], rel = v - cam;
      s.arrow.to(MID, s.y, MID + rel * SCALE, s.y, 13);
      svg.set(s.text, { x: rel > 0 ? MID - 8 : rel < 0 ? MID + 8 : MID, 'text-anchor': rel > 0 ? 'end' : rel < 0 ? 'start' : 'middle' }, rel ? `${s.name}: ${say(Math.abs(rel))} m/s` : `${s.name} stands still`);
    });
    for (const e of gripB) svg.set(e, { cx: X(b) });
    for (const e of gripC) svg.set(e, { cx: X(cam) });
    svg.set(stemB, { d: `M${X(b)} ${AXIS - 26}V${AXIS}` });
    svg.set(nameB, { x: X(b) + 19 });
    svg.set(nameC, { x: limit(X(cam), 30, 330) });
    svg.set(beam, { d: `M${X(cam)} ${AXIS + 32}V190` });
    things();
  }
  stage.drawn(draw);
  const snap5 = (v) => limit(snap(v, 5), -MOST, MOST), speed = (v) => `${say(v)} m/s`;
  const setB = (v) => { b = snap5(v); }, setC = (v) => { cam = snap5(v); };
  stage.handle({ at: () => [X(cam), AXIS + 40], to: (x) => setC((x - MID) / PER), way: 'sideways', axes: [{ label: 'Speed of the camera', min: -MOST, max: MOST, step: 5, get: () => cam, set: setC, say: speed }] });
  stage.handle({ at: () => [X(b), AXIS - 34], to: (x) => setB((x - MID) / PER), way: 'sideways', axes: [{ label: 'Speed of train B', min: -MOST, max: MOST, step: 5, get: () => b, set: setB, say: speed }] });
  stage.motion((s) => {
    at.a = wrap(at.a + (A - cam) * CAR * s, -240, 610);
    at.b = wrap(at.b + (b - cam) * CAR * s, -240, 610);
    at.ground = wrap(at.ground - cam * CAR * s, 0, 90);
    things();
  }, { held: false });
  const are = (c, v) => cam === c && b === v && !stage.held, go = (c, v) => () => { [cam, b] = [c, v]; stage.update(); };
  return {
    checks: { ride: () => cam === A && !stage.held, same: () => are(A, A), meet: () => are(A, -30), even: () => b === -30 && are(-5, b) },
    solve: { ride: go(A, -10), same: go(A, A), meet: go(A, -30), even: go(-5, -30) },
  };
});
