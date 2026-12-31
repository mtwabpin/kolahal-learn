// Power: a finger takes someone up the stairs, slowly or fast. Each run is a rectangle: its width the time, its height the power.
visual('physics-stairs-power', (stage) => {
  const G = 10, HIGH = 3, LAST = 12, STRONG = 1200, STEPS = 8;
  let load = 0, up = 0, t = 0, done = false;
  // The last run and the one before it: how long, with which work, and whether the person here made it.
  let runs = [{ t: 4, work: 1200 }];
  const mass = () => (load ? 60 : 40), work = () => mass() * G * HIGH, power = (r) => r.work / r.t;

  const W = 360, H = 310, X0 = 46, X1 = 300, Y0 = 150, Y1 = 60;
  const svg = stage.svg(W, H, 'Stairs with a person on them, and below them the power over the time of each run');
  let d = `M4 ${Y0}H${X0 + 10}`;
  for (let i = 1; i <= STEPS; i++) d += `V${Y0 - (Y0 - Y1) * i / STEPS}H${i < STEPS ? X0 + 10 + (X1 - X0 - 24) * i / STEPS : 352}`;
  svg.add('path', { d: `${d}V${Y0 + 1}H4Z`, class: 'f area plain', style: 'fill-opacity:.16' });
  svg.add('path', { d, class: 'f bold' });
  svg.add('path', { d: `M340 ${Y1 + 6}V${Y0 - 3}M336 ${Y1 + 11}l4 -6l4 6M336 ${Y0 - 8}l4 6l4 -6`, class: 'b bold' });
  svg.add('text', { x: 331, y: (Y0 + Y1) / 2 + 12, class: 'b strong end' }, '3 m');
  const person = svg.group();
  person.add('path', { d: 'M0 -24V-13M0 -13L-6 0M0 -13L7 -2M0 -21L8 -15M0 -21L-7 -14', class: 'a heavy' });
  person.add('circle', { cy: -31, r: 6, class: 'a solid plain' });
  const pack = person.add('rect', { x: -12, y: -26, width: 9, height: 13, rx: 3, class: 'b solid plain' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, STRONG], box: [44, 190, 350, 288], xStep: 2, yStep: 300, xSay: (v) => (v ? `${v} s` : 0), ySay: (v) => (v % 600 ? '' : v) });
  svg.add('text', { x: 44, y: 182 }, 'power in W');
  const boxes = ['f area dashed', 'd area bold'].map((c) => plot.inside.add('rect', { x: plot.X(0), class: c }));
  const clock = plot.inside.add('line', { y1: plot.top, y2: plot.bottom, class: 'a bold' }), words = svg.add('text', { class: 'd strong' });
  const at = () => [X0 + (X1 - X0) * up, Y0 - (Y0 - Y1) * limit(up * 1.09 - 0.02, 0, 1)];

  function draw() {
    const [x, y] = at(), last = runs.at(-1);
    svg.set(person.root, { transform: `translate(${x} ${y - 2})` });
    svg.show(pack, load === 1);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y - 18 });
    boxes.forEach((b, i) => {
      const r = runs[runs.length - 2 + i];
      svg.show(b, !!r);
      if (r) svg.set(b, { width: plot.X(r.t) - plot.X(0), y: plot.Y(power(r)), height: plot.bottom - plot.Y(power(r)) });
    });
    const wide = plot.X(Math.min(last.t, LAST)), low = plot.Y(Math.min(power(last), STRONG));
    svg.set(words, { x: Math.min(wide + 8, 296), y: limit(wide > 288 ? low - 7 : low + 14, plot.top + 14, plot.bottom - 6) }, `${say(power(last), 0)} W`);
    svg.show(clock, t > 0 && !done);
    svg.set(clock, { x1: plot.X(t), x2: plot.X(t) });
  }
  const watch = stage.motion((s) => { t += s; stage.update(); }, { go: false, held: false });
  /** The clock runs from the first step until the top. At the bottom it is set back. */
  function climb(to) {
    up = limit(to, 0, 1);
    if (up === 0) { [t, done] = [0, false]; watch.rest(); } else if (!done && !watch.on) watch.go();
    if (up >= 0.995 && !done) {
      up = 1;
      done = true;
      watch.rest();
      t = Math.max(t, 0.1);
      runs = [runs.at(-1), { t, work: work(), load, own: true }];
    }
  }
  const down = () => { [up, t, done] = [0, 0, false]; watch.rest(); };
  stage.drawn(draw);
  stage.numbers(() => `Work [b:${work()} J] | ${done || t ? `Time ${say(t, 1)} s` : 'Ready at the bottom'}${done ? ` | Power [d:${say(power(runs.at(-1)), 0)} W]` : ''}`);
  stage.handle({
    at: () => { const [x, y] = at(); return [x, y - 18]; }, way: 'sideways', to: (x) => climb((x - X0) / (X1 - X0)),
    axes: [{ label: 'How far up the stairs', min: 0, max: 1, step: 0.125, get: () => up, set: climb, say: (v) => `${say(v * HIGH, 1)} m high` }],
  });
  stage.choice({ label: 'Load', options: ['40 kg', '60 kg, with a backpack'], get: () => load, set: (i) => { load = i; down(); } });
  stage.buttons([['Back to the bottom', down]]);
  const shown = (r) => Math.round(power(r)); // as it is written, so that the number and the task agree
  const mine = (test) => () => { const r = runs.at(-1); return !!r.own && done && test(r); };
  /** Up the stairs in the film, in [show] seconds, while the clock says [seconds]. The finger starts and ends slowly, the clock doesn't. */
  const go = (film, seconds, show) => film.move([X0, Y0 - 18], [X1, Y1 - 18], show, (x) => {
    const u = (x - X0) / (X1 - X0), even = u < 0.5 ? Math.cbrt(u / 4) : 1 - Math.cbrt((1 - u) * 2) / 2;
    if (!done) t = even * seconds;
    climb(u);
    watch.rest();
  });
  const put = (i, seconds) => () => { watch.rest(); [load, up, done, t] = [i, 1, true, seconds]; runs = [runs.at(-1), { t, work: work(), load, own: true }]; stage.update(); };
  return {
    checks: { slow: mine((r) => !r.load && shown(r) < 200), fast: mine((r) => !r.load && shown(r) > 600), pack: mine((r) => r.load === 1 && Math.abs(shown(r) - 300) <= 60) },
    solve: { slow: put(0, 8), fast: put(0, 1.5), pack: put(1, 6) },
    film: { slow: (film) => go(film, 8, 3), pack: async (film) => { await film.set(1, 1); await go(film, 6, 2.4); } },
  };
});
