// Lives as bars on a line of time. A finger carries a story through them: along a bar as long as that person lives, and to another bar only in a year in which both are alive.
visual('people-ago-lives', (stage) => {
  const W = 360, H = 306, L = 14, FROM = 1560, K = 0.8, TOP = 24, ROW = 33;
  const PEOPLE = [['Galileo', 1564, 1642], ['Huygens', 1629, 1695], ['Merian', 1647, 1717], ['Euler', 1707, 1783], ['Wang Zhenyi', 1768, 1797], ['Somerville', 1780, 1872], ['Curie', 1867, 1934], ['Raman', 1888, 1970]];
  const X = (y) => L + (y - FROM) * K, Y = (i) => TOP + i * ROW, lives = (i, y) => y >= PEOPLE[i][1] && y <= PEOPLE[i][2];
  let way = [{ who: 0, from: 1600 }], t = 1600; // who has had the story, and since when
  const has = () => way.at(-1);
  /** Goes to a year as far as the one who has the story lives. Back in time the story goes back too. */
  function move(y) {
    y = Math.round(y);
    while (way.length > 1 && y < has().from) way.pop();
    t = limit(y, way.length > 1 ? has().from : PEOPLE[0][1], PEOPLE[has().who][2]);
  }
  function give(who) {
    if (who === has().who || !lives(who, t)) return;
    if (way.at(-2)?.who === who && has().from === t) way.pop();
    else way.push({ who, from: t });
  }

  const svg = stage.svg(W, H, 'The lives of eight people from 1564 to 1970 as bars, and the way of a story from one to the next');
  for (const y of [1600, 1700, 1800, 1900]) { svg.add('path', { d: `M${X(y)} 10V${H - 20}`, class: 'grid' }); svg.add('text', { x: X(y), y: H - 5, class: 'middle' }, y); }
  const bars = PEOPLE.map(([name, a, b], i) => {
    const bar = svg.add('path', { d: `M${X(a)} ${Y(i)}H${X(b)}`, style: 'stroke-width:13;stroke-linecap:butt' }), left = X(a) > 158;
    svg.add('text', { x: left ? X(a) - 20 : X(b) + 20, y: Y(i) + 5, class: left ? 'end' : '', style: 'fill:var(--text)' }, `${name} ${a}–${b}`);
    return bar;
  });
  const line = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });

  function draw() {
    bars.forEach((bar, i) => svg.set(bar, { class: lives(i, t) ? 'd' : 'f', style: `stroke-width:13;stroke-linecap:butt;stroke-opacity:${lives(i, t) ? 0.85 : 0.35}` }));
    svg.set(line, { d: way.map(({ who, from }, i) => `${i ? `V${Y(who)}` : `M${X(from)} ${Y(who)}`}H${X(way[i + 1]?.from ?? t)}`).join('') });
    for (const e of [halo, grip]) svg.set(e, { cx: X(t), cy: Y(has().who) });
  }
  stage.drawn(draw);
  stage.numbers(() => `${t} | [d:alive:] ${PEOPLE.filter((_, i) => lives(i, t)).map(([n]) => n).join(', ')} | handed on ${way.length - 1} ${way.length === 2 ? 'time' : 'times'}`);
  stage.handle({
    at: () => [X(t), Y(has().who)], to: (x, y) => { move(FROM + (x - L) / K); give(limit(Math.round((y - TOP) / ROW), 0, PEOPLE.length - 1)); },
    axes: [
      { label: 'Year', min: 1564, max: 1970, step: 1, get: () => t, set: move },
      { label: 'Who has the story', min: 0, max: PEOPLE.length - 1, step: 1, get: () => has().who, set: (v) => give(Math.round(v)), say: (v) => PEOPLE[v][0] },
    ],
  });
  stage.buttons([['Start again', () => { way = [{ who: 0, from: 1600 }]; t = 1600; }]]);
  const at = (who) => () => !stage.held && has().who === who, CHAIN = [[0, 1600], [1, 1640], [2, 1690], [3, 1715], [5, 1782], [6, 1870], [7, 1925]];
  const go = (n) => () => { way = CHAIN.slice(0, n + 1).map(([who, from]) => ({ who, from })); t = CHAIN[n][1]; stage.update(); };
  const show = (a, b) => async (film) => { for (let i = a; i <= b; i++) { await film.set(0, CHAIN[i][1], CHAIN[i - 1][0]); await film.set(0, CHAIN[i][1], CHAIN[i][0]); } };
  return { checks: { one: at(1), euler: at(3), last: at(7) }, solve: { one: go(1), euler: go(3), last: go(6) }, film: { one: show(1, 1), euler: show(2, 3), last: show(4, 6) } };
});
