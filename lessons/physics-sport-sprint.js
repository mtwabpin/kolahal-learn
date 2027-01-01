// The speed in a real 100 m race, and a runner whose curve a finger bends at three places. The area under each curve is the way, and the race ends at 100 m.
visual('physics-sport-sprint', (stage) => {
  // Fitted to the times at 20, 40, 60, 80 and 100 m of the winner of the final in Berlin, 2009: all within 0.02 s. Times are from the first move, 0.146 s after the gun.
  const REAL = { top: 12.34, rise: 1.3, hold: 0.97 }, FULL = 7, LAST = 9.434, AT = [1.5, 5.3, 9.3]; // m/s, s, share of the top speed that is left at the end
  const mine = { ...REAL };
  const speed = (t, r) => r.top * (1 - Math.exp(-t / r.rise)) * (t < FULL ? 1 : Math.max(0.3, 1 - (1 - r.hold) * (t - FULL) / (LAST - FULL)));
  /** Runs until [stop]: a time, or 100 m. Gives the time and how far it was. */
  function run(r, stop = Infinity) {
    let t = 0, x = 0;
    for (const dt = 0.01; t < stop - 1e-9 && t < 20; t += dt) {
      const d = (speed(t, r) + speed(t + dt, r)) / 2 * dt;
      if (stop === Infinity && x + d >= 100) return { t: t + (100 - x) / d * dt, x: 100 };
      x += d;
    }
    return { t, x };
  }
  const end = (r) => run(r).t, TRUE = end(REAL);
  const time = (r) => end(r) - TRUE + 9.58; // what the clock shows

  const W = 360, H = 330, LINE = 322, ZOOM = 29;
  const svg = stage.svg(W, H, 'The last ten meters of a race of two runners, and below it their speed over the time');
  svg.add('rect', { x: 4, y: 24, width: W - 8, height: 64, rx: 6, class: 'c area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M4 56H${W - 4}`, class: 'f' });
  for (const m of [2, 4, 6, 8, 10]) svg.add('path', { d: `M${LINE - m * ZOOM} 24v64`, class: 'f', style: 'stroke-opacity:.35' });
  svg.add('path', { d: `M${LINE} 24v64`, style: 'stroke:var(--text);stroke-width:4' });
  const scene = svg.add('text', { x: 6, y: 13 }), gapText = svg.add('text', { x: W - 6, y: 13, class: 'e strong end' });
  const person = (c) => { const g = svg.group(); g.add('path', { d: 'M-2 -15L-8 -7M-8 -7L-15 -6M-2 -15L5 -10L2 -2M0 -25L-9 -20M0 -25L8 -20', class: c, style: 'stroke-width:4;stroke-linecap:round' }); g.add('path', { d: 'M1 -26L-2 -15', class: c, style: 'stroke-width:7;stroke-linecap:round' }); g.add('circle', { cx: 4, cy: -32 + 2, r: 4.5, class: `${c} solid` }); return g; };
  const pair = [person('f'), person('e')];
  const plot = stage.plot({ svg, x: [0, 10.5], y: [0, 14], box: [30, 114, 350, 297], xStep: 2, yStep: 4, yName: 'speed, m/s' });
  svg.add('text', { x: 350, y: H - 1, class: 'end' }, 'seconds after the first step');
  const under = plot.inside.add('path', { class: 'e area plain', style: 'fill-opacity:.16' });
  const lines = ['f dashed bold', 'e heavy'].map((c) => plot.inside.add('path', { class: c }));
  const goals = ['f dashed', 'e'].map((c) => plot.inside.add('path', { class: c }));
  const grips = AT.map(() => ({ halo: svg.add('circle', { r: 14, class: 'e halo' }), dot: svg.add('circle', { r: 8, class: 'e grip' }) }));
  const names = ['start', 'top', 'end'].map((n) => svg.add('text', { class: 'e strong middle' }, n));
  const path = (r, until) => { let d = ''; for (let k = 0; k <= 60; k++) { const t = until * k / 60; d += `${k ? 'L' : 'M'}${round(plot.X(t), 1)} ${round(plot.Y(speed(t, r)), 1)}`; } return d; };
  const spot = (i) => [plot.X(AT[i]), plot.Y(speed(AT[i], mine))];
  function draw() {
    const ends = [REAL, mine].map(end), first = Math.min(...ends);
    [REAL, mine].forEach((r, i) => {
      const left = 100 - run(r, first).x, x = LINE - Math.min(left, 10.4) * ZOOM;
      svg.set(pair[i].root, { transform: `translate(${round(x - 5, 1)} ${i ? 87 : 55})` });
      svg.set(lines[i], { d: path(r, ends[i]) });
      svg.set(goals[i], { d: `M${round(plot.X(ends[i]), 1)} ${plot.bottom}V${round(plot.Y(speed(ends[i], r)), 1)}` });
    });
    svg.set(under, { d: `${path(mine, ends[1])}V${plot.bottom}H${plot.left}Z` });
    const d = ends[1] - ends[0], behind = 100 - run(d < 0 ? REAL : mine, first).x;
    svg.set(scene, {}, 'the last 10 m, when the first arrives');
    svg.set(gapText, {}, behind < 0.05 ? 'side by side' : `${say(behind, 1)} m ${d < 0 ? 'ahead' : 'behind'}`);
    grips.forEach((g, i) => { const [x, y] = spot(i); for (const e of [g.halo, g.dot]) svg.set(e, { cx: round(x, 1), cy: round(y, 1) }); svg.set(names[i], { x: round(x + (i ? 0 : 20), 1), y: round(y + 32, 1) }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `The real one: **9.58 s** | [e:Yours]: **${time(mine).toFixed(2)} s**`);
  const tidy = (v) => round(v, 5), low = [6.5, 11, 9], high = [10, 13.4, 13.4];
  /** Each point moves one thing: how soon the runner is fast, how fast they get, and how much of it is left. */
  const put = [
    (v) => { mine.rise = tidy(-AT[0] / Math.log(1 - limit(v, low[0], Math.min(high[0], mine.top * 0.78)) / mine.top)); },
    (v) => { const s = speed(AT[0], mine); mine.top = tidy(limit(snap(v, 0.05), low[1], high[1]) / (1 - Math.exp(-AT[1] / mine.rise))); put[0](s); },
    (v) => { const f = limit(v / (mine.top * (1 - Math.exp(-AT[2] / mine.rise))), 0.8, 1); mine.hold = tidy(1 - (1 - f) * (LAST - FULL) / (AT[2] - FULL)); },
  ];
  ['Speed after the start', 'Top speed', 'Speed at the end'].forEach((label, i) => stage.handle({
    at: () => spot(i), way: 'upright', to: (_, y) => put[i](plot.yAt(y)),
    axes: [{ label, min: low[i], max: high[i], step: 0.05, get: () => speed(AT[i], mine), set: (v) => put[i](v), say: (v) => `${say(v, 1)} m/s` }],
  }));
  stage.buttons([['Like the real one again', () => Object.assign(mine, REAL)]]);
  const same = (i) => Math.abs(speed(AT[i], mine) - speed(AT[i], REAL)) < 0.13, go = (r) => () => { Object.assign(mine, REAL, r); stage.update(); };
  const wins = () => time(mine) < 9.575;
  return {
    checks: {
      win: () => !stage.held && wins(),
      late: () => !stage.held && wins() && speed(AT[0], mine) < speed(AT[0], REAL) - 0.3,
      hold: () => !stage.held && mine.hold > 0.995 && same(0) && same(1),
    },
    solve: { win: go({ top: 12.8, rise: 1.3 }), late: go({ top: 13.3, rise: 1.6 }), hold: go({ hold: 1 }) },
    film: { hold: async (film) => { await film.press('Like the real one again'); await film.set(2, speed(AT[2], { ...REAL, hold: 1 })); } },
  };
});
