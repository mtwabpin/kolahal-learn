// A bag, and red and blue balls that a finger puts in and takes out. A mark on a line from impossible to certain says how likely it is to draw a red one.
visual('primary-chance-bag', (stage) => {
  const LEFT = 40, RIGHT = 320, LINE = 48, R = 21;
  const WORDS = [['impossible', 8, ''], ['unlikely', 104, 'middle'], ['half and half', 180, 'middle'], ['likely', 259, 'middle'], ['certain', 352, 'end']];
  /** Each ball has a place beside the bag and one in it. The places in the bag are mixed, as the balls in a bag are. */
  const balls = [[120, 236], [180, 176], [240, 236]].map((bag, i) => ({ color: 'c', name: `Red ball ${i + 1}`, out: [36, 126 + i * 60], bag, inside: false }))
    .concat([[180, 236], [120, 176], [240, 176]].map((bag, i) => ({ color: 'a', name: `Blue ball ${i + 1}`, out: [324, 126 + i * 60], bag, inside: true })));
  let carried = null; // the ball that a finger holds: { ball, x, y }
  const count = (color) => balls.filter((b) => b.inside && b.color === color).length, red = () => count('c'), blue = () => count('a');
  const word = () => { const r = red(), all = r + blue(); return !all ? -1 : !r ? 0 : r === all ? 4 : Math.sign(r - blue()) + 2; };

  const svg = stage.svg(360, 284, 'A bag with balls, and above it a line from impossible to certain');
  svg.add('path', { d: `M${LEFT} ${LINE}H${RIGHT}`, class: 'f heavy' });
  for (let i = 0; i < 5; i++) svg.add('path', { d: `M${LEFT + i * 70} ${LINE - 5}v10`, class: 'f bold' });
  const words = WORDS.map(([w, x, side]) => svg.add('text', { x, y: LINE + 23, class: side }, w));
  const mark = svg.group();
  mark.add('path', { d: 'M0 0L-10 -16H10Z', class: 'c solid' });
  const name = svg.add('text', { y: 23, class: 'c strong middle' }, 'red');
  svg.add('path', { d: 'M104 128Q84 150 82 206Q80 274 110 276H250Q280 274 278 206Q276 150 256 128', class: 'b area bold' });
  svg.add('path', { d: 'M98 128H262', class: 'b heavy' });
  for (const b of balls) svg.add('circle', { cx: b.out[0], cy: b.out[1], r: R, class: 'f dashed' });
  const shapes = balls.map((b) => {
    const g = svg.group();
    g.add('circle', { r: R, class: `${b.color} solid`, style: 'stroke:var(--card);stroke-width:2' });
    g.add('path', { d: 'M-11 -7Q-7 -14 1 -14', style: 'stroke:var(--card);stroke-width:3' });
    return g;
  });
  const at = (b) => (carried?.ball === b ? [carried.x, carried.y] : b.inside ? b.bag : b.out);
  stage.drawn(() => {
    // A ball that was let go falls into the bag, or goes back to its place.
    if (carried && !stage.held) { carried.ball.inside = carried.x > 78 && carried.x < 282; carried = null; }
    shapes.forEach((g, i) => svg.set(g.root, { transform: `translate(${at(balls[i]).join(' ')})` }));
    const all = red() + blue(), x = LEFT + (all ? red() / all : 0) * (RIGHT - LEFT);
    for (const e of [mark, name]) svg.show(e, all > 0);
    svg.set(mark.root, { transform: `translate(${x} ${LINE - 4})` });
    svg.set(name, { x });
    words.forEach((w, i) => svg.set(w, { style: i === word() ? 'font-weight:700;fill:var(--text)' : '' }));
  });
  stage.numbers(() => { const all = red() + blue(); return all ? `In the bag: **${red()} [c:red]** of ${all} ${all === 1 ? 'ball' : 'balls'}` : 'The bag is empty'; });
  for (const b of balls) {
    stage.handle({
      at: () => at(b), to: (x, y) => { carried = { ball: b, x: limit(x, R, 360 - R), y: limit(y, 100, 262) }; },
      axes: [{ label: b.name, min: 0, max: 1, step: 1, get: () => +b.inside, set: (v) => { b.inside = v > 0.5; }, say: (v) => (v ? 'in the bag' : 'beside the bag') }],
    });
  }
  /** The balls that have to move, so that r red and b blue ones are in the bag. */
  const moves = (r, b) => [['c', r], ['a', b]].flatMap(([color, want]) => {
    const all = balls.filter((x) => x.color === color), now = count(color);
    return now < want ? all.filter((x) => !x.inside).slice(0, want - now) : all.filter((x) => x.inside).slice(0, now - want);
  });
  const GOALS = { one: [1, 3], even: [3, 3], certain: [3, 0] };
  const solve = (name_) => () => { for (const b of moves(...GOALS[name_])) b.inside = !b.inside; stage.update(); };
  const film = (name_) => async (f) => { for (const b of moves(...GOALS[name_])) await f.move(at(b), b.inside ? b.out : b.bag, 0.7); };
  const still = (test) => () => !carried && test();
  return {
    checks: { one: still(() => red() === 1 && blue() > 1), even: still(() => red() > 0 && red() === blue()), certain: still(() => red() > 0 && !blue()) },
    solve: { one: solve('one'), even: solve('even'), certain: solve('certain') },
    film: { one: film('one'), even: film('even'), certain: film('certain') },
  };
});
