// Two forces: the pressure that builds while one is awake, and the clock. The finger pulls the hour of going to bed along the day. The pressure falls while
// asleep, and waking comes where it meets the lower line, which the inner clock moves up and down. So the same person sleeps long or short by the hour alone.
visual('biology-sleep-two-forces', (stage) => {
  const W = 360, H = 286, WAKE = 7, UP = 18.2, DOWN = 4.2, LOW = 0.17, SWING = 0.08, HIGH = 17;
  let bed = 20, nap = false;

  // ---- The two processes (the two-process model, with its usual time constants) ----

  /** The lower line: where sleep ends. It is lowest in the early morning, so sleep then lasts longest. */
  const line = (t) => LOW + SWING * Math.cos((t - HIGH) / 24 * TAU);
  const start = 0.095; // the pressure left at waking, on a night like the one before
  const awake = (t) => 1 - (1 - start) * Math.exp(-(t - WAKE) / UP);
  const asleep = (t, from) => awake(from) * Math.exp(-(t - from) / DOWN);
  /** When the sleeper wakes: where the falling pressure meets the line. */
  function until(from) {
    for (let t = from + 0.02; t < from + 16; t += 0.02) if (asleep(t, from) <= line(t)) return t;
    return from + 16;
  }
  const when = () => (nap ? bed : Math.max(bed, WAKE + 0.5));
  const slept = () => until(when()) - when();

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A curve of sleep pressure through a day and a night, with the hour of going to bed');
  const FROM = WAKE, TO = WAKE + 34, LAST = WAKE + 28; // so that waking is seen for the latest bedtime too
  const plot = stage.plot({ svg, x: [FROM, TO], y: [0, 1.05], box: [34, 26, W - 14, H - 54], xStep: 6, yStep: 0.25, numbers: false, xName: '', yName: '' });
  for (let t = Math.ceil(FROM / 6) * 6; t <= TO; t += 6) plot.over.add('text', { x: plot.X(t), y: plot.bottom + 17, class: 'middle' }, `${((t % 24) + 24) % 24}:00`);
  plot.over.add('text', { x: 34, y: 18, style: 'fill:var(--text)' }, 'sleep pressure');
  const night = plot.inside.add('rect', { class: 'a area plain' });
  plot.curve(line, 'd bold');
  const up = plot.curve(awake, 'e bold'), down = plot.curve((t) => asleep(t, when()), 'e bold');
  const after = plot.curve((t) => 1 - (1 - line(until(when()))) * Math.exp(-(t - until(when())) / UP), 'e bold');
  plot.over.add('text', { x: plot.X(TO) - 4, y: plot.Y(line(TO)) - 8, class: 'd end strong' }, 'the clock\'s line');
  const words = plot.over.add('text', { class: 'middle strong' });
  const halo = plot.over.add('circle', { r: 14, class: 'e halo' }), grip = plot.over.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    const b = when(), e = until(b);
    up.redo(awake, FROM, b);
    down.redo((t) => asleep(t, b), b, e);
    after.redo((t) => 1 - (1 - line(e)) * Math.exp(-(t - e) / UP), e, TO);
    svg.set(night, { x: plot.X(b), y: plot.top, width: Math.max(1, plot.X(e) - plot.X(b)), height: plot.bottom - plot.top });
    svg.set(halo, { cx: plot.X(b), cy: plot.Y(awake(b)) });
    svg.set(grip, { cx: plot.X(b), cy: plot.Y(awake(b)) });
    svg.set(words, { x: limit((plot.X(b) + plot.X(e)) / 2, plot.left + 34, plot.right - 34), y: plot.top + 16 }, `${say(slept(), 1)} h`);
  }
  stage.drawn(draw);
  const clock = (t) => { const m = Math.round(((t % 24) + 24) % 24 * 60 / 10) * 10; return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
  stage.numbers(() => `To bed at **${clock(when())}**, awake ${say(when() - WAKE, 1)} h before | sleeps **${say(slept(), 1)} h**, up at **${clock(until(when()))}**`);
  const put = (t) => { bed = limit(Math.round(t * 2) / 2, nap ? WAKE + 2 : WAKE + 8, LAST); };
  stage.handle({ at: () => [plot.X(when()), plot.Y(awake(when()))], way: 'sideways', to: (x) => put(plot.xAt(x)), axes: [{ label: 'Hour of going to bed', min: WAKE + 2, max: LAST, step: 0.5, get: () => when(), set: put, say: clock }] });
  stage.choice({ label: 'When it may begin', options: ['From the evening on', 'Any hour'], get: () => (nap ? 1 : 0), set: (i) => { nap = Boolean(i); if (!nap) bed = Math.max(bed, WAKE + 8); } });
  const go = (t, any) => () => { nap = any; bed = t; stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: {
      evening: still(() => when() >= 21 && when() <= 24 && slept() >= 7),
      morning: still(() => when() >= WAKE + 22 && when() <= WAKE + 28 && slept() < 6.5),
      late: still(() => nap && when() <= WAKE + 6 && slept() < 4),
    },
    solve: { evening: go(23, false), morning: go(WAKE + 24, false), late: go(WAKE + 5, true) },
  };
});
