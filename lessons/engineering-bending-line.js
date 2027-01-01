// The bent line of a beam, built from its bending moment. A finger chooses the slope at the start, until the line fits the supports.
visual('engineering-bending-line', (stage) => {
  // Meters, kN, kN·m. Slopes in mm for each meter, heights in mm, up is positive. EI y'' = M, with M positive when it stretches the lower side.
  const LONG = 6, LOAD = 9, EI = 4000, CASES = [{ at: 4, least: -6, most: 0, y: 190 }, { at: 2, least: -2, most: 4, y: 156 }];
  let wall = 0, start = -1, probe = 5;
  const place = () => CASES[wall].at, push = LOAD * (LONG - CASES[0].at) / LONG;
  const moment = (x) => (wall ? -LOAD * Math.max(0, place() - x) : push * x - LOAD * Math.max(0, x - place()));
  /** M added up once and twice from the left end, exactly. */
  const slope = (x) => { const r = Math.max(0, x - place()); return start + 1000 / EI * (wall ? -LOAD * (place() * x - x * x / 2 + r * r / 2) : push * x * x / 2 - LOAD * r * r / 2); };
  const height = (x) => { const r = Math.max(0, x - place()); return start * x + 1000 / EI * (wall ? -LOAD * (place() * x * x / 2 - x ** 3 / 6 + r ** 3 / 6) : push * x ** 3 / 6 - LOAD * r ** 3 / 6); };
  const fits = () => (wall ? start === 0 : Math.abs(height(LONG)) < 0.01);

  const W = 360, H = 326, X = 44, M = 46, K = 3, LEVER = 3, svg = stage.svg(W, H, 'The bending moment of a beam, and below it the bent line that it makes, with the slope at its left end');
  const px = (v) => X + v * M, py = (mm) => CASES[wall].y - mm * K;
  const plot = stage.plot({ svg, x: [0, LONG], y: [-20, 14], box: [X, 20, px(LONG), 86], xStep: 1, yStep: 10, grid: false, numbers: false });
  svg.add('text', { x: px(LONG), y: 14, class: 'b end' }, 'M in kN·m');
  const tops = [12, -18].map((v) => svg.add('text', { x: X - 6, y: plot.Y(v) + 4, class: 'end' }, say(v)));
  svg.add('text', { x: X - 6, y: plot.Y(0) + 4, class: 'end' }, '0');
  const area = plot.points([[0, 0]], 'b area plain'), curve = plot.points([[0, 0]], 'b bold');
  const flat = svg.add('path', { class: 'f dashed' }), left = svg.add('path', { class: 'f' }), rightOne = svg.add('path'), held = svg.add('path', { class: 'f heavy' });
  const tangent = svg.add('path', { class: 'd dashed' }), line = svg.add('path', { class: 'd', style: 'stroke-width:7;stroke-linecap:round;stroke-opacity:.75' });
  const load = svg.arrow('a heavy'), loadText = svg.add('text', { class: 'a strong middle' }), cut = svg.add('path', { class: 'e dashed' }), ruler = svg.add('path', { class: 'e bold' }), dots = [0, 1].map(() => svg.add('circle', { r: 5, class: 'e dot' }));
  const grip = ['d', 'e'].map((c) => [svg.add('circle', { r: 8, class: `${c} grip` }), svg.add('circle', { r: 14, class: `${c} halo` })]);
  const LOW = 304;
  function draw() {
    const P = place(), y0 = py(0), ends = wall ? [[0, moment(0)], [P, 0], [LONG, 0]] : [[0, 0], [P, moment(P)], [LONG, 0]];
    curve.redo(ends);
    area.redo([[0, 0], ...ends]);
    svg.show(tops[0], !wall);
    svg.show(tops[1], wall);
    svg.set(flat, { d: `M${X} ${y0}H${px(LONG)}` });
    svg.show(left, !wall);
    svg.set(left, { d: `M${X} ${y0 + 4}l-9 13h18Z` });
    svg.show(rightOne, !wall);
    svg.set(rightOne, { class: fits() ? 'd area' : 'c area', d: `M${px(LONG)} ${y0 + 4}l-9 13h18Z` });
    svg.show(held, wall);
    svg.set(held, { d: `M${X - 3} ${y0 - 34}v68` });
    svg.set(line, { d: `M${Array.from({ length: 31 }, (_, k) => { const x = k * LONG / 30; return `${round(px(x), 1)} ${round(py(height(x)), 1)}`; }).join('L')}` });
    const tip = [px(LEVER), py(start * LEVER)];
    svg.set(tangent, { d: `M${X} ${y0}L${tip[0]} ${round(tip[1], 1)}` });
    const yl = py(height(P));
    load.to(px(P), yl - 38, px(P), yl - 5, 12);
    svg.set(loadText, { x: px(P), y: yl - 44 }, '9 kN');
    const [x, y] = [px(probe), py(height(probe))], d = 26, s = slope(probe) * K / M; // the slope in units of the drawing
    svg.set(cut, { d: `M${x} ${round(plot.Y(moment(probe)), 1)}V92M${x} ${round(y, 1)}V${LOW}` });
    svg.set(ruler, { d: `M${x - d} ${round(y + s * d, 1)}L${x + d} ${round(y - s * d, 1)}` });
    svg.set(dots[0], { cx: x, cy: plot.Y(moment(probe)) });
    svg.set(dots[1], { cx: x, cy: y });
    for (const e of grip[0]) svg.set(e, { cx: tip[0], cy: tip[1] });
    for (const e of grip[1]) svg.set(e, { cx: x, cy: LOW });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:Start] ${say(start, 2)} mm/m | [e:At ${say(probe, 1)} m] slope ${say(slope(probe), 2)} mm/m | height ${say(height(probe), 1)} mm`);
  const turn = (v) => { start = limit(snap(v, 0.25), CASES[wall].least, CASES[wall].most); }, go = (v) => { probe = limit(snap(v, 0.1), 0.2, 5.8); };
  stage.handle({ at: () => [px(LEVER), py(start * LEVER)], way: 'upright', to: (x, y) => turn((CASES[wall].y - y) / K / LEVER), axes: [{ label: 'Slope at the left end', min: -6, max: 4, step: 0.25, get: () => start, set: turn, say: (v) => `${say(v, 2)} mm on each meter` }] });
  stage.handle({ at: () => [px(probe), LOW], way: 'sideways', to: (x) => go((x - X) / M), axes: [{ label: 'Place where the slope is measured', min: 0.2, max: 5.8, step: 0.1, get: () => probe, set: go, say: (v) => `${say(v, 1)} m` }] });
  stage.choice({ label: 'How the beam is held', options: ['On two supports', 'In a wall'], get: () => wall, set: (i) => { wall = i; turn(start); } });
  const solve = (w, s, p) => () => { wall = w; start = s; if (p) probe = p; stage.update(); };
  return {
    checks: { land: () => !stage.held && !wall && fits(), low: () => !stage.held && !wall && fits() && Math.abs(probe - 3.27) < 0.08, wall: () => !stage.held && wall === 1 && fits() },
    solve: { land: solve(0, -4), low: solve(0, -4, 3.3), wall: solve(1, 0) },
  };
});
