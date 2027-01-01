// A clock for small children: a hand is pulled, and it goes to the nearest full place when it is let go.
// 'first-clock' is the clock that moves, for all four lessons; 'first-clock-picture' draws pictures to choose from.
const { PAINT, MIX, SCENES, flat, line, mod, spot, piece, bow, clock, sun, moon, sky, number } = art;
/** The way from one hour to the next: 7, a round that fills, 8. The middle is at [x], [y]. */
function between(g, x, y, t) {
  const part = mod(t, 60) / 60, h = Math.floor(mod(t, 720) / 60) || 12, near = part > 0.5 ? 1 : 0, r = 25;
  [h, h % 12 + 1].forEach((n, i) => g.add('text', { x: x + (i ? 62 : -62), y: y + 14, class: 'middle', style: `font-size:${i === near ? 40 : 28}px;font-weight:600;stroke:none;fill:${i === near ? 'var(--accent)' : PAINT.pale}` }, n));
  g.add('circle', { cx: x, cy: y, r, style: `fill:${PAINT.face};stroke:var(--info);stroke-width:2.5` });
  g.add('path', { d: piece(x, y, r, part), style: flat('info') });
}

// { show: 'part', part: 0.25 } · { show: 'between', at: minutes } · { show: 'daynight' }
visual('first-clock-picture', (stage, o) => {
  const svg = stage.svg(...{ part: [160, 120], between: [200, 72], daynight: [260, 110] }[o.show]);
  if (o.show === 'part') {
    svg.add('circle', { cx: 80, cy: 60, r: 50, style: `fill:${PAINT.face};stroke:var(--info);stroke-width:3` });
    svg.add('path', { d: piece(80, 60, 50, o.part), style: flat('info') });
  } else if (o.show === 'between') between(svg, 100, 36, o.at);
  else {
    sky(svg, 0, 0, 126, 110, 660);
    sky(svg, 134, 0, 126, 110, 1380);
  }
});

// hand: 'short' for full hours, 'long' (the short one follows), or 'day' (the short one, twice round with the sun and the moon).
// goals: { <check>: { at, from, mark, show, once } }: the time in minutes to reach, the time it starts from, whether the place is marked from
// the start, a picture of what one does then (who: one of art.PEOPLE), or once round from where it is. Without goals it moves and shows the time.
visual('first-clock', (stage, { hand = 'short', step = 60, start = 0, goals = {}, who = 0 }) => {
  const long = hand === 'long', day = hand === 'day', round_ = long ? 60 : 720, all = day ? 1440 : 720;
  const [X, Y, R] = day ? [180, 104, 102] : [180, 125, 123], tip = R * (long ? 0.48 : 0.4);
  let t = start, goal = null, from = start, asked = false, moved = false, help = false;
  const svg = stage.svg(360, 346, 'A clock. One hand can be pulled.'), under = svg.group(), c = clock(svg, X, Y, R, long ? { part: true, short: 0.36 } : { hot: 'short' });
  const halo = svg.add('circle', { r: 22, class: 'halo' }), grip = svg.add('circle', { r: long ? 13 : 15, class: 'grip' });
  for (const s of [halo, grip]) svg.set(s, { class: `${s === halo ? 'halo' : 'grip'} ${long ? 'a' : 'e'}` });
  /** Let go, a hand is at a full place. */
  const settle = () => {
    if (stage.held) return;
    t = Math.round(t / step) * step;
    // Pulled the other way round, a hand can be at the right number in the wrong hour: it goes back, and an arrow shows the way.
    if (!asked && goal && !goal.once && !reached(goal) && mod(t - goal.at, round_) === 0) again();
    // Once round begins again, when the hand went back.
    if (goal?.once && moved && t <= goal.from) again();
  };
  const again = () => { t = from; help = true; moved = false; };
  const reached = (g) => !stage.held && (g.once ? mod(t, 60) === 0 && t >= g.from + 60 : mod(t - g.at, all) === 0);
  /** To the place of the hand that is nearest to where a finger is, the shorter way round. */
  const pull = (x, y) => {
    if (Math.hypot(x - X, y - Y) < 10) return;
    const to = Math.atan2(x - X, Y - y) / TAU * round_;
    let by = mod(to - t, round_);
    if (by > round_ / 2 + 0.5) by -= round_;
    t += by;
    moved = true;
  };
  stage.drawn(() => {
    settle();
    const yes = goal && reached(goal), at = mod(t, round_) / round_, [x, y] = spot(X, Y, tip, at);
    c.put(t, !long);
    for (const s of [halo, grip]) svg.set(s, { cx: x, cy: y });
    halo.classList.toggle('here', !moved);
    c.marks.clear();
    c.over.clear();
    under.clear();
    if (goal && !goal.once && (goal.mark || help || yes)) {
      const to = mod(goal.at, round_) / round_, [mx, my] = spot(X, Y, R * 0.8, to);
      c.marks.add('circle', { cx: mx, cy: my, r: R * 0.145, style: yes ? flat('ground') : `stroke:var(--${long ? 'info' : 'accent'});stroke-width:3;stroke-dasharray:5 5;fill:var(--card)` });
      if (help && !yes) { const [hx, hy] = spot(X, Y, R * (long ? 0.6 : 0.4), to); c.marks.add('line', { x1: X, y1: Y, x2: hx, y2: hy, style: `${line(long ? 'info' : 'accent', 9)};stroke-dasharray:2 13` }); }
      if (!moved && (goal.mark || help) && mod(to - at, 1) > 0.15) bow(c.over, X, Y, tip, at + 30 / tip / TAU, at + mod(to - at, 1) - 0.02, `${line(long ? 'info' : 'accent', 4)};stroke-dasharray:1 9`);
    }
    if (goal?.once && !moved) bow(c.over, X, Y, tip, 0.07, 0.96, `${line('info', 4)};stroke-dasharray:1 9`);
    if (day) {
      sky(under, 8, 218, 344, 124, t);
      // Two rounds make a day: the first one fills, then the second.
      [0, 1].forEach((i) => {
        const part = limit(mod(t, 1440) / 720 - i, 0, 1), cx = i ? 326 : 34;
        under.add('circle', { cx, cy: 36, r: 26, style: `fill:${PAINT.face};stroke:${PAINT.pale};stroke-width:2.5` });
        under.add('path', { d: piece(cx, 36, 26, part), style: flat('cloth') });
      });
      if (goal && !yes) { // the sun or the moon belongs to the hour
        const [bx, by] = spot(X, Y, R + 27, mod(goal.at, 720) / 720), noon = mod(goal.at, 720) === 0, up = mod(goal.at, 1440), [px, py] = noon ? [X + 52, 14] : [bx, by];
        under.add('circle', { cx: noon ? X + 76 : px, cy: noon ? 20 : py, r: 20, style: flat(up >= 360 && up <= 1080 ? 'day' : 'night') });
        (up >= 360 && up <= 1080 ? sun : moon)(under, noon ? X + 76 : px, noon ? 20 : py, 9);
      }
      return;
    }
    const now = goal && !goal.once ? goal.at : t;
    const wide = long ? 210 : goal?.show ? 216 : 116;
    under.add('rect', { x: X - wide / 2, y: 258, width: wide, height: 84, rx: 18, style: `fill:${yes ? MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : goal && !goal.once ? 'var(--accent)' : PAINT.soft};stroke-width:2.5${goal && !goal.once && !yes ? ';stroke-dasharray:6 6' : ''}` });
    if (long) between(under, X, 300, now);
    else {
      number(under, goal?.show ? X + 56 : X, 300, mod(now, 720) / 60 > 0.99 ? Math.round(mod(now, 720) / 60) : 12, 56);
      if (goal?.show) SCENES[goal.show](under.group({ transform: `translate(${X - 102} 264) scale(.6)` }), who);
    }
  });
  stage.handle({
    at: () => spot(X, Y, tip, mod(t, round_) / round_), to: pull,
    axes: [{ label: long ? 'The long hand' : 'The short hand', min: 0, max: 2880, step, get: () => t, set: (v) => { t = v; moved = true; }, say: () => `${Math.floor(mod(t, 720) / 60) || 12}:${String(Math.round(mod(t, 60))).padStart(2, '0')}` }],
  });
  stage.tap((x, y) => { if (Math.hypot(x - X, y - Y) < R) { pull(x, y); stage.update(); } });
  const names = Object.keys(goals), each = (make) => Object.fromEntries(names.map((n) => [n, make(goals[n])]));
  return {
    begin(name) { goal = goals[name] ?? null; if (goal?.from !== undefined) t = goal.from; from = t; asked = name === 'right'; moved = help = false; stage.update(); },
    show() { again(); stage.update(); },
    checks: each((g) => () => reached(g)),
    solve: each((g) => () => { t = g.once ? g.from + 60 : g.at; moved = true; stage.update(); }),
  };
});
