// A name inside a function and the same name outside: a finger carries the value of one box into the function and the result out again. Only a line that keeps it changes the box outside.
visual('programming-scope-room', (stage) => {
  const W = 360, H = 318, ROOF = 24, FLOOR = 158, IN = [298, 96], OUT = [298, 254], ADD = 10;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  let points = 5, inside = null, keeps = 0, hand = null, got = null; // inside: the value in the box of the function, or null. got: what the last call gave back

  const svg = stage.svg(W, H, 'The room of a function with its own box, and a box of the same name outside');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`, shapes = svg.group(), rest = () => (inside === null ? OUT : IN);
  const box = ([x, y], value, c, name) => {
    shapes.add('rect', { x: x - 44, y: y - 28, width: 88, height: 56, rx: 12, class: c, style: `${value === null ? 'fill:none;stroke-dasharray:3 5' : mix(26)};stroke-width:2.5` });
    shapes.add('text', { x, y: y - 36, class: `${c} middle strong` }, name);
    if (value !== null) shapes.add('text', { x, y: y + 9, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:25px;font-weight:600' }, value);
  };
  stage.drawn(() => {
    // Let go inside, the call has begun: the function works with a box of its own. Let go outside, the call is over, and that box is gone.
    if (hand && !stage.held) {
      if (inside === null && hand[1] < FLOOR) [inside, got] = [points + ADD, null];
      else if (inside !== null && hand[1] > FLOOR) { got = inside; if (keeps) points = inside; inside = null; }
      hand = null;
    }
    shapes.clear();
    const on = inside !== null;
    shapes.add('text', { x: 6, y: 15, style: 'fill:var(--text)' }, 'Inside the function');
    shapes.add('rect', { x: 3, y: ROOF, width: W - 6, height: FLOOR - ROOF, rx: 16, class: on ? 'b' : 'f', style: `${mix(on ? 14 : 7)};stroke-width:${on ? 3 : 1.5}` });
    ['def bonus(points):', `    points = points + ${ADD}`, '    return points'].forEach((code, i) => shapes.add('text', { x: 14, y: 66 + i * 28, style: MONO }, code));
    box(IN, inside, on ? 'b' : 'f', 'points');
    shapes.add('text', { x: 6, y: FLOOR + 23, style: 'fill:var(--text)' }, 'Outside');
    shapes.add('text', { x: 14, y: OUT[1] - 8, style: MONO }, keeps ? 'points = bonus(points)' : 'bonus(points)');
    shapes.add('text', { x: 14, y: OUT[1] + 20, style: MONO }, 'print(points)');
    box(OUT, points, 'a', 'points');
    // What the finger carries: a copy of the value.
    const [x, y] = hand ?? rest(), c = on ? 'b' : 'a';
    if (hand) {
      shapes.add('circle', { cx: x, cy: y, r: 21, class: c, style: `${mix(60)};stroke-width:2.5` });
      shapes.add('text', { x, y: y + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:17px;font-weight:600' }, on ? inside : points);
    } else shapes.add('path', { d: on ? `M${x} ${y + 36}v20m-7 -7l7 7l7 -7` : `M${x} ${y - 54}v-26m-7 7l7 -7l7 7`, class: `${c} bold` });
    shapes.add('text', { x: 14, y: 310, class: got !== null && !keeps ? 'c' : '', style: 'font-size:14px' }, got === null ? '' : keeps ? `${got} came back, and points keeps it` : `${got} came back, but no name keeps it`);
  });
  stage.numbers(() => (inside === null ? `[a:points] outside: **${points}**` : `[a:points] outside: **${points}** | [b:points] inside: **${inside}**`));
  stage.handle({
    at: () => hand ?? rest(), to: (x, y) => { hand = [limit(x, 24, W - 24), limit(y, 44, H - 34)]; },
    axes: [{ label: 'The value: 1 is inside the function, 0 outside', min: 0, max: 1, step: 1, get: () => (inside === null ? 0 : 1), set: (v) => { hand = v ? [...IN] : [...OUT]; }, say: (v) => (v ? 'inside' : 'outside') }],
  });
  const fresh = () => { [inside, hand, got] = [null, null, null]; };
  stage.choice({ label: 'The line outside', options: ['`bonus(points)`', '`points = bonus(points)`'], get: () => keeps, set: (i) => { keeps = i; fresh(); } });
  for (const b of stage.controls.lastElementChild.children) { b.style.cssText = 'padding:0 8px;font-size:14px'; for (const c of b.querySelectorAll('code')) c.style.cssText = 'background:none;padding:0'; }
  stage.buttons([['Start again', () => { points = 5; fresh(); }]]);
  const go = (k, p, i, g) => () => { [keeps, points, inside, got, hand] = [k, p, i, g, null]; stage.update(); };
  const call = async (film, t) => { await film.move(OUT, IN, t); await film.wait(0.2); await film.move(IN, OUT, t); };
  return {
    checks: { inside: () => inside !== null, lost: () => !keeps && got !== null, kept: () => keeps === 1 && got !== null && points === 15, twice: () => keeps === 1 && inside === null && points === 35 },
    solve: { inside: go(0, 5, 15, null), lost: go(0, 5, null, 15), kept: go(1, 15, null, 15), twice: go(1, 35, null, 35) },
    film: {
      inside: (film) => film.move(OUT, IN, 1.3), lost: (film) => film.move(IN, OUT, 1.3),
      kept: async (film) => { await film.press('points = bonus(points)', 0.3); await call(film, 0.9); },
      twice: async (film) => { await call(film, 0.6); await call(film, 0.6); },
    },
  };
});
