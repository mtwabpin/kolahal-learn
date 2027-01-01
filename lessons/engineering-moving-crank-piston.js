// A crank that a finger turns, and the piston that its rod moves to and fro. Below are the speed and the acceleration of the piston over one turn.
visual('engineering-moving-crank-piston', (stage) => {
  // Millimeters. The crank turns evenly, 3000 times a minute. 0° is where the piston is farthest out.
  const R = 50, W0 = 3000 / 60 * TAU;
  let deg = 30, rod = 150;
  const rad = (d) => d * TAU / 360;
  /** How far the piston is from the center of the crank: the crank's part along the line, and the rod's. */
  const reach = (d, l = rod) => R * Math.cos(rad(d)) + Math.sqrt(l * l - (R * Math.sin(rad(d))) ** 2);
  const way = (d, l = rod) => R + l - reach(d, l);
  /** Speed toward the crank in m/s, and acceleration in m/s²: the first and second derivative of the way. */
  function speed(d, l = rod) { const s = R * Math.sin(rad(d)), c = R * Math.cos(rad(d)); return W0 * (s + s * c / Math.sqrt(l * l - s * s)) / 1000; }
  function push(d, l = rod) { const s = R * Math.sin(rad(d)), c = R * Math.cos(rad(d)), q = Math.sqrt(l * l - s * s); return W0 ** 2 * (c + (c * c - s * s) / q + (s * c) ** 2 / q ** 3) / 1000; }
  const fastest = (l = rod) => { let best = 0; for (let d = 0; d <= 180; d++) if (speed(d, l) > speed(best, l)) best = d; return best; };

  const W = 360, H = 326, X = 62, Y = 62, K = 0.8, svg = stage.svg(W, H, 'A crank, a rod and a piston, and below them the speed and the acceleration of the piston over one turn');
  svg.add('circle', { cx: X, cy: Y, r: R * K, class: 'f dashed' });
  svg.add('path', { d: `M${X + 60 * K + 30} ${Y - 25}H352M${X + 60 * K + 30} ${Y + 25}H352`, class: 'f bold' });
  const ends = svg.add('path', { class: 'f dashed' }), piston = svg.add('rect', { y: Y - 22, width: 34, height: 44, rx: 4, class: 'f area' });
  const bar = svg.add('path', { class: 'f', style: 'stroke-width:7' }), crank = svg.add('path', { class: 'e', style: 'stroke-width:7' });
  svg.add('circle', { cx: X, cy: Y, r: 6, class: 'f dot' });
  const pin = svg.add('circle', { cy: Y, r: 5, class: 'f dot' }), arrow = svg.arrow('a heavy');
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const turnSay = (v) => `${v}°`;
  const P = stage.plot({ svg, x: [0, 360], y: [-20, 20], box: [44, 142, 348, 214], xStep: 90, yStep: 10, xSay: () => '', ySay: (v) => (v % 20 ? '' : say(v)) });
  const Q = stage.plot({ svg, x: [0, 360], y: [-8, 8], box: [44, 238, 348, 306], xStep: 90, yStep: 4, numbers: false });
  for (const v of [-8, 0, 8]) svg.add('text', { x: 38, y: Q.Y(v) + 4, class: 'end' }, say(v));
  svg.add('text', { x: 38, y: P.Y(0) + 4, class: 'end' }, '0');
  for (const v of [0, 90, 180, 270, 360]) svg.add('text', { x: Q.X(v), y: 322, class: 'middle' }, turnSay(v));
  svg.add('text', { x: 348, y: 136, class: 'a end' }, 'speed in m/s');
  svg.add('text', { x: 348, y: 232, class: 'c end' }, 'acceleration in km/s²');
  const v = P.curve(() => 0, 'a bold'), a = Q.curve(() => 0, 'c bold'), line = svg.add('path', { class: 'e dashed' }), dots = ['a', 'c'].map((c) => svg.add('circle', { r: 5, class: `${c} dot` }));

  function draw() {
    const t = rad(deg), p = [X + R * K * Math.cos(t), Y - R * K * Math.sin(t)], x = X + reach(deg) * K;
    svg.set(crank, { d: `M${X} ${Y}L${p.map((q) => round(q, 1)).join(' ')}` });
    svg.set(bar, { d: `M${p.map((q) => round(q, 1)).join(' ')}L${round(x, 1)} ${Y}` });
    svg.set(piston, { x: x - 12 });
    svg.set(pin, { cx: x });
    for (const e of grip) svg.set(e, { cx: p[0], cy: p[1] });
    svg.set(ends, { d: [R + rod, rod - R].map((q) => `M${round(X + q * K + 22, 1)} ${Y - 34}V${Y + 34}`).join('') });
    const s = speed(deg);
    arrow.to(x, Y + 38, x - s * 3.2, Y + 38, 11);
    v.redo((d) => speed(d));
    a.redo((d) => push(d) / 1000);
    svg.set(line, { d: `M${P.X(deg)} 142V214M${P.X(deg)} 238V306` });
    svg.set(dots[0], { cx: P.X(deg), cy: P.Y(s) });
    svg.set(dots[1], { cx: Q.X(deg), cy: Q.Y(push(deg) / 1000) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Crank ${deg}° | way ${is(way(deg), 0)} mm of 100 | [a:speed] ${is(Math.abs(speed(deg)), 1)} m/s`);
  stage.handle({
    at: () => [X + R * K * Math.cos(rad(deg)), Y - R * K * Math.sin(rad(deg))],
    to: (x, y) => { deg = (Math.round(Math.atan2(Y - y, x - X) * 360 / TAU) + 360) % 360; },
    axes: [{ label: 'Angle of the crank', min: 0, max: 360, step: 1, get: () => deg, set: (d) => { deg = Math.round(d); }, say: turnSay }],
  });
  stage.slider({ label: 'Length of the rod', color: 'f', min: 100, max: 250, step: 10, get: () => rod, set: (l) => { rod = l; }, say: (l) => `${l} mm` });
  const best = () => { const d = deg > 180 ? 360 - deg : deg; return Math.abs(d - fastest()) <= 2; }, solve = (d, l) => () => { deg = d ?? fastest(l); rod = l; stage.update(); };
  return {
    checks: { quarter: () => rod === 150 && Math.abs(deg - 90) <= 1, fastest: () => rod === 150 && best(), long: () => rod === 250 && best() },
    solve: { quarter: solve(90, 150), fastest: solve(null, 150), long: solve(null, 250) },
  };
});
