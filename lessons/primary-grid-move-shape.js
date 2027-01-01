// Move a shape: a finger pulls a sail over the grid. From each corner of its old place the same way leads to the new one: so many steps across, so many up.
visual('primary-grid-move-shape', (stage) => {
  const S = 31, LEFT = 32, BASE = 266, WIDE = 10, HIGH = 8, SAIL = [[2, 2], [5, 2], [2, 4]], PLACE = [4, 3];
  const LOW = [-2, -2], MOST = [5, 4];
  let by = [1, 1];
  const X = (v) => LEFT + v * S, Y = (v) => BASE - v * S, at = (q = by) => SAIL.map(([x, y]) => [x + q[0], y + q[1]]);
  const path = (list) => `M${list.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}Z`;
  const svg = stage.svg(360, 292, 'A grid with a sail, its old place, and the way of each corner');
  let lines = '';
  for (let v = 0; v <= WIDE; v++) lines += `M${X(v)} ${Y(0)}V${Y(HIGH)}`;
  for (let v = 0; v <= HIGH; v++) lines += `M${X(0)} ${Y(v)}H${X(WIDE)}`;
  svg.add('path', { d: lines, class: 'grid', style: 'stroke-width:1.5' });
  svg.add('path', { d: `M${X(0)} ${Y(HIGH) - 4}V${BASE}H${X(WIDE) + 6}`, class: 'axis bold' });
  for (let v = 0; v <= WIDE; v++) svg.add('text', { x: X(v), y: BASE + 19, class: 'middle' }, v);
  for (let v = 1; v <= HIGH; v++) svg.add('text', { x: LEFT - 9, y: Y(v) + 5, class: 'end' }, v);
  const goal = svg.add('path', { d: path(at(PLACE)), class: 'd dashed heavy' });
  svg.add('path', { d: path(SAIL), class: 'f area dashed bold', style: 'fill-opacity:.16' });
  const sail = svg.add('path', { class: 'e area bold', style: 'stroke-linejoin:round' });
  const ways = SAIL.map(() => [svg.arrow('a bold'), svg.arrow('b bold')]);
  const names = ['A', 'B', 'C'].map((n) => svg.add('text', { class: 'middle', style: 'font-size:17px;font-weight:600;fill:var(--text);paint-order:stroke;stroke:var(--card);stroke-width:5' }, n));
  const grip = svg.group(), middle = () => [X(SAIL[0][0] + by[0] + 0.9), Y(SAIL[0][1] + by[1] + 0.7)];
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const same = (q) => by[0] === q[0] && by[1] === q[1];
  stage.drawn(() => {
    const now = at();
    svg.show(goal, !same(PLACE));
    svg.set(sail, { d: path(now) });
    SAIL.forEach(([x, y], i) => {
      ways[i][0].to(X(x), Y(y), X(x + by[0]), Y(y), 11);
      ways[i][1].to(X(x + by[0]), Y(y), X(x + by[0]), Y(y + by[1]), 11);
      // Beside the corner, on the outside, and inside where the numbers of the axes are.
      const out = now[i][0] ? -12 : 13, low = now[i][1] ? 15 : -7, [dx, dy] = [[out, low], [14, low], [out, -7]][i];
      svg.set(names[i], { x: X(now[i][0]) + dx, y: Y(now[i][1]) + dy });
    });
    svg.set(grip.root, { transform: `translate(${middle().map((v) => round(v, 1)).join(' ')})` });
  });
  const steps = (v, more, less) => (v ? `${Math.abs(v)} ${v > 0 ? more : less}` : null);
  stage.numbers(() => {
    const words = [steps(by[0], 'right', 'left'), steps(by[1], 'up', 'down')], [x, y] = words;
    return `${x ? `[a:${x}]` : ''}${x && y ? ', ' : ''}${y ? `[b:${y}]` : ''}${x || y ? '' : 'In its old place'} | ${at().map(([a, b], i) => `**${'ABC'[i]}** (${a}, ${b})`).join(' | ')}`;
  });
  const put = (i, v) => { by[i] = limit(Math.round(v), LOW[i], MOST[i]); };
  stage.handle({
    at: middle, to: (x, y) => { put(0, (x - LEFT) / S - SAIL[0][0] - 0.9); put(1, (BASE - y) / S - SAIL[0][1] - 0.7); },
    axes: [['to the right', 0], ['up', 1]].map(([name, i]) => ({ label: `The sail, steps ${name} from its old place`, min: LOW[i], max: MOST[i], step: 1, get: () => by[i], set: (v) => put(i, v) })),
  });
  const set = (x, y) => () => { by = [x, y]; stage.update(); };
  return {
    checks: { place: () => same(PLACE), across: () => same([5, 0]), back: () => same([-2, -1]) },
    solve: { place: set(...PLACE), across: set(5, 0), back: set(-2, -1) },
  };
});
