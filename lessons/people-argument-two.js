// "Either we play, or we tidy the room." An evening of four hours is a point: how long one tidies, how long one plays. The sentence knows two of them.
visual('people-argument-two', (stage) => {
  const HOURS = 4, UNIT = 57, LEFT = 50, FLOOR = 276, X = (v) => LEFT + v * UNIT, Y = (v) => FLOOR - v * UNIT, NEED = { tidy: 1, play: 2 };
  let tidy = 0, play = HOURS;
  const left = () => HOURS - tidy - play, both = () => tidy >= NEED.tidy && play >= NEED.play;
  const svg = stage.svg(360, 322, 'A triangle of all evenings: tidying to the right, playing upward, and a point to move');
  svg.add('text', { x: 180, y: 18, class: 'strong middle' }, '"Either we play, or we tidy the room."');
  svg.add('path', { d: `M${X(0)} ${Y(0)}V${Y(HOURS)}L${X(HOURS)} ${Y(0)}Z`, class: 'f area plain' });
  svg.add('path', { d: `M${X(NEED.tidy)} ${Y(NEED.play)}V${Y(HOURS - NEED.tidy)}L${X(HOURS - NEED.play)} ${Y(NEED.play)}Z`, class: 'd area bold' });
  svg.add('path', { d: `M${X(NEED.tidy)} ${Y(0)}V${Y(NEED.play)}M${X(0)} ${Y(NEED.play)}H${X(NEED.tidy)}`, class: 'd dashed' });
  svg.add('path', { d: `M${X(0)} ${Y(HOURS) - 12}V${Y(0)}H${X(HOURS) + 16}`, class: 'axis' });
  for (let h = 0; h <= HOURS; h++) {
    svg.add('path', { d: `M${X(h)} ${FLOOR}v5M${LEFT} ${Y(h)}h-5`, class: 'axis' });
    svg.add('text', { x: X(h), y: FLOOR + (h === HOURS ? 25 : 20), class: 'middle' }, h);
    if (h) svg.add('text', { x: LEFT - (h === HOURS ? 17 : 11), y: Y(h) + 5, class: 'end' }, h);
  }
  svg.add('text', { x: X(2), y: FLOOR + 39, class: 'a strong middle' }, 'hours of tidying');
  svg.add('text', { transform: `translate(15 ${Y(2)}) rotate(-90)`, class: 'b strong middle' }, 'hours of playing');
  for (const [x, y] of [[0, HOURS], [HOURS, 0]]) svg.add('circle', { cx: X(x), cy: Y(y), r: 11, class: 'c area bold' });
  svg.add('text', { x: X(0) + 20, y: Y(HOURS) + 1, class: 'c strong' }, 'only play');
  svg.add('text', { x: X(HOURS) + 12, y: Y(0) - 20, class: 'c strong middle' }, 'only tidy');
  svg.add('text', { x: 352, y: Y(3.1), class: 'd strong end' }, 'The room is tidy, and');
  svg.add('text', { x: 352, y: Y(3.1) + 18, class: 'd strong end' }, 'the game is finished');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => { for (const e of [halo, grip]) svg.set(e, { cx: X(tidy), cy: Y(play) }); });
  const time = (v) => `${say(v)} h`;
  stage.numbers(() => `Tidying: **${time(tidy)}** | Playing: **${time(play)}** | Left over: **${time(left())}**`);
  function put(x, y) {
    let [a, b] = [Math.max(0, x), Math.max(0, y)];
    const over = a + b - HOURS;
    if (over > 0) { a -= over / 2; b -= over / 2; if (a < 0) [a, b] = [0, HOURS]; if (b < 0) [a, b] = [HOURS, 0]; }
    tidy = snap(a, 0.25);
    play = Math.min(snap(b, 0.25), HOURS - tidy);
  }
  stage.handle({
    at: () => [X(tidy), Y(play)], to: (x, y) => put((x - LEFT) / UNIT, (FLOOR - y) / UNIT),
    axes: [{ label: 'Hours of tidying', min: 0, max: HOURS, step: 0.25, get: () => tidy, set: (v) => { tidy = v; play = Math.min(play, HOURS - v); } }, { label: 'Hours of playing', min: 0, max: HOURS, step: 0.25, get: () => play, set: (v) => { play = v; tidy = Math.min(tidy, HOURS - v); } }],
  });
  const set = (a, b) => () => { [tidy, play] = [a, b]; stage.update(); };
  return {
    checks: { some: () => !stage.held && tidy >= 0.5 && play >= 0.5, none: () => !stage.held && !tidy && !play, both: () => !stage.held && both(), spare: () => !stage.held && both() && left() === HOURS - NEED.tidy - NEED.play },
    solve: { some: set(3, 0.5), none: set(0, 0), both: set(1.5, 2.5), spare: set(NEED.tidy, NEED.play) },
  };
});
