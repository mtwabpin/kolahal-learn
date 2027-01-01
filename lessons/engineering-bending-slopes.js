// A beam with a load on its left half. Two edges mark a strip of it: the load in the strip is the drop of V, and the area under V is the change of M.
visual('engineering-bending-slopes', (stage) => {
  // Meters, kN and kN·m. V is positive when the forces left of the cut add up to one that points up, M when it stretches the lower side.
  const LONG = 8, Q = 6, TO = 4, LEFT = Q * TO * (LONG - TO / 2) / LONG;
  const shear = (x) => LEFT - Q * Math.min(x, TO), moment = (x) => LEFT * x - (x <= TO ? Q * x * x / 2 : Q * TO * (x - TO / 2));
  let from = 0.5, to = 2;

  const W = 360, H = 330, X = 42, M = 37.5, svg = stage.svg(W, H, 'A beam with a load on its left half, and below it the shear force and the bending moment along the beam, with a strip marked in all three');
  const px = (v) => X + v * M;
  const strip = svg.add('rect', { y: 34, height: 268, class: 'e area plain', style: 'fill-opacity:.13' });
  svg.add('rect', { x: X, y: 46, width: LONG * M, height: 12, rx: 2, class: 'f area' });
  for (const v of [0, LONG]) svg.add('path', { d: `M${px(v)} 58l-9 12h18Z`, class: 'f' });
  for (let k = 0; k <= 8; k++) svg.arrow('a').to(px(k / 2), 24, px(k / 2), 45, 7);
  svg.add('path', { d: `M${X} 24H${px(TO)}`, class: 'a bold' });
  svg.add('text', { x: px(TO) + 10, y: 28, class: 'a strong' }, '6 kN on each meter');
  const held = svg.add('rect', { y: 24, height: 21, class: 'a area plain' });
  const plotV = stage.plot({ svg, x: [0, LONG], y: [-9, 20], box: [X, 110, px(LONG), 182], xStep: 1, yStep: 10, numbers: false });
  const plotM = stage.plot({ svg, x: [0, LONG], y: [0, 30], box: [X, 212, px(LONG), 288], xStep: 1, yStep: 10, numbers: false });
  for (const [p, y, words] of [[plotV, 18, '18'], [plotV, 0, '0'], [plotV, -6, '−6'], [plotM, 27, '27'], [plotM, 0, '0']]) svg.add('text', { x: X - 6, y: p.Y(y) + 4, class: 'end' }, words);
  svg.add('text', { x: 4, y: plotV.Y(9) + 4, class: 'b strong' }, 'V');
  svg.add('text', { x: 4, y: plotM.Y(13.5) + 4, class: 'b strong' }, 'M');
  const plus = plotV.points([[0, 0]], 'd area plain'), minus = plotV.points([[0, 0]], 'c area plain');
  plotV.points([[0, LEFT], [TO, shear(TO)], [LONG, shear(LONG)]], 'b bold');
  plotM.curve(moment, 'b bold');
  const guide = svg.add('path', { class: 'f dashed' }), gain = svg.arrow('e heavy'), dots = [0, 1].map(() => svg.add('circle', { r: 5, class: 'b dot' }));
  const edges = svg.add('path', { class: 'e' }), grip = [0, 1].map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);
  const AT = [84, 306]; // the left edge is held at the top, the right one at the bottom: so a finger tells them apart
  function draw() {
    const [a, b] = [from, to], zero = LEFT / Q, mid = limit(zero, a, b);
    svg.set(strip, { x: px(a), width: (b - a) * M });
    svg.set(edges, { d: `M${px(a)} 34V302M${px(b)} 34V302` });
    const on = Math.max(0, Math.min(b, TO) - a);
    svg.set(held, { x: px(a), width: on * M });
    plus.redo(mid > a ? [[a, 0], [a, shear(a)], [mid, shear(mid)], [mid, 0]] : []);
    const bend = limit(TO, mid, b);
    minus.redo(b > mid ? [[mid, 0], [mid, shear(mid)], [bend, shear(bend)], [b, shear(b)], [b, 0]] : []);
    svg.set(guide, { d: `M${px(a)} ${plotM.Y(moment(a))}H${px(b)}` });
    gain.to(px(b), plotM.Y(moment(a)), px(b), plotM.Y(moment(b)), 10);
    [a, b].forEach((v, i) => { svg.set(dots[i], { cx: px(v), cy: plotM.Y(moment(v)) }); for (const e of grip[i]) svg.set(e, { cx: px(v), cy: AT[i] }); });
  }
  stage.drawn(draw);
  const change = (v, unit, up, down) => (Math.abs(v) < 0.01 ? 'stays the same' : `${v > 0 ? up : down} by ${say(Math.abs(v), 1)} ${unit}`);
  stage.numbers(() => `[a:Load] ${say(shear(from) - shear(to), 1)} kN: [b:V] ${change(shear(to) - shear(from), 'kN', 'grows', 'falls')} | [e:Area] ${say(moment(to) - moment(from), 1)} kN·m: [b:M] ${change(moment(to) - moment(from), 'kN·m', 'grows', 'falls')}`);
  // One edge pushes the other on, so that the strip is never empty.
  const LEAST = 0.5, put = (i, v) => { if (i) { to = limit(snap(v, 0.25), LEAST, LONG); from = Math.min(from, to - LEAST); } else { from = limit(snap(v, 0.25), 0, LONG - LEAST); to = Math.max(to, from + LEAST); } };
  ['Left edge of the strip', 'Right edge of the strip'].forEach((label, i) => stage.handle({
    at: () => [px(i ? to : from), AT[i]], way: 'sideways', to: (x) => put(i, (x - X) / M),
    axes: [{ label, min: i ? LEAST : 0, max: i ? LONG : LONG - LEAST, step: 0.25, get: () => (i ? to : from), set: (v) => put(i, v), say: (v) => `${say(v)} m` }],
  }));
  const solve = (a, b) => () => { [from, to] = [a, b]; stage.update(); };
  return {
    checks: { top: () => !stage.held && from === 0 && to === 3, even: () => !stage.held && Math.abs(moment(to) - moment(from)) < 0.01, free: () => !stage.held && from >= TO },
    solve: { top: solve(0, 3), even: solve(2, 4), free: solve(4.5, 7.5) },
  };
});
