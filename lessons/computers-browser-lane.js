// A fifth of a second on the browser's one lane. A finger puts a tap somewhere, cuts a long script into pieces, or moves it to a second lane.
visual('computers-browser-lane', (stage) => {
  const END = 200, FRAME = 1000 / 60, FROM = 20, WORK = 120, TAP = 5, DRAW = 3; // milliseconds: the times for the work are chosen
  let tap = 165, pieces = 1, beside = false;
  /** What runs when: after each piece of work the browser looks what waits. A tap comes first, then a picture that is due, then the script. */
  function run(at = tap, n = pieces, second = beside) {
    const out = [];
    let t = 0, drawn = -1, left = second ? 1 : n, tapped = false;
    while (t < END) {
      const slot = Math.floor(t / FRAME + 1e-9), job = second ? { kind: 'back', long: 4, when: FROM + WORK } : { kind: 'script', long: WORK / n, when: FROM };
      const add = (kind, long) => { out.push({ kind, from: t, to: t + long }); t += long; };
      if (!tapped && at <= t) { tapped = true; add('tap', TAP); }
      else if (slot > drawn) { drawn = slot; add('draw', DRAW); }
      else if (left && job.when <= t) { left--; add(job.kind, job.long); }
      else t = Math.min(END, (slot + 1) * FRAME, tapped ? END : at, left ? job.when : END);
    }
    return out;
  }
  const wait = (...a) => run(...a).find((j) => j.kind === 'tap').from - (a[0] ?? tap);
  const worst = () => Math.max(...Array.from({ length: 181 }, (_, i) => wait(i)));

  const X = (t) => 16 + t * 1.64, LANE = 112, SECOND = 176, svg = stage.svg(360, 292, 'The browser\'s lane over 200 milliseconds: what runs on it, when a tap comes, and which pictures are drawn');
  svg.add('text', { x: 16, y: LANE + 56 }, 'the page\'s lane');
  svg.add('rect', { x: X(0), y: LANE, width: X(END) - X(0), height: 40, rx: 6, class: 'f' });
  const other = svg.group();
  other.add('text', { x: 16, y: SECOND + 17 }, 'second lane');
  other.add('rect', { x: X(FROM), y: SECOND + 24, width: WORK * 1.64, height: 24, rx: 5, class: 'a area bold' });
  other.add('text', { x: X(FROM + WORK / 2), y: SECOND + 41, class: 'middle a strong', style: 'stroke:none' }, 'script');
  const jobs = svg.group(), frames = svg.group();
  svg.add('path', { d: `M${X(0)} 270H${X(END)}${[0, 50, 100, 150, 200].map((t) => `M${X(t)} 266v8`).join('')}`, class: 'axis' });
  for (const t of [0, 50, 100, 150]) svg.add('text', { x: X(t), y: 288, class: 'middle' }, t);
  svg.add('text', { x: X(END) + 8, y: 288, class: 'end' }, '200 ms');
  const fall = svg.arrow('d bold'), late = svg.add('rect', { y: 58, height: 12, rx: 3, class: 'c area bold' });
  const halo = svg.add('circle', { r: 14, class: 'd halo', cy: 28 }), grip = svg.add('circle', { r: 8, class: 'd grip', cy: 28 }), word = svg.add('text', { y: 33, class: 'd strong' }, 'tap');
  stage.drawn(() => {
    const list = run(), start = list.find((j) => j.kind === 'tap').from;
    jobs.clear(); frames.clear();
    for (const j of list) {
      const c = { script: 'a', tap: 'd', draw: 'b', back: 'a' }[j.kind], a = X(j.from), w = X(Math.min(j.to, END)) - a;
      jobs.add('rect', { x: a + 0.5, y: LANE + 3, width: Math.max(1, w - 1), height: 34, rx: Math.min(5, w / 3), class: `${c} ${j.kind === 'script' ? 'area' : 'solid plain'}` });
    }
    if (!beside && pieces === 1) { const s = list.find((j) => j.kind === 'script'); jobs.add('text', { x: X((s.from + s.to) / 2), y: LANE + 25, class: 'middle a strong', style: 'stroke:none' }, 'script'); }
    const has = new Set(list.filter((j) => j.kind === 'draw').map((j) => Math.floor(j.from / FRAME + 1e-9)));
    for (let k = 0; k < 12; k++) {
      const a = X(k * FRAME) + 3;
      frames.add('rect', { x: a, y: 234, width: 21, height: 24, rx: 4, class: has.has(k) ? 'b area' : 'c dashed' });
      if (!has.has(k)) frames.add('path', { d: `M${a + 6} 241l9 10m0 -10l-9 10`, class: 'c bold' });
    }
    svg.show(other, beside);
    const x = X(tap), left = tap > 150;
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(word, { x: x + (left ? -20 : 20), class: `d strong ${left ? 'end' : ''}` });
    svg.set(late, { x, width: Math.max(0.1, X(start) - x) });
    svg.show(late, start - tap > 0.5);
    fall.to(X(start) + 2, 72, X(start) + 2, LANE - 1, 9);
  });
  const missing = () => 12 - new Set(run().filter((j) => j.kind === 'draw').map((j) => Math.floor(j.from / FRAME + 1e-9))).size;
  stage.handle({ at: () => [X(tap), 28], way: 'sideways', to: (x) => { tap = limit(Math.round((x - 16) / 1.64), 0, 180); }, axes: [{ label: 'When the tap comes, in milliseconds', min: 0, max: 180, step: 1, get: () => tap, set: (v) => { tap = v; } }] });
  stage.numbers(() => `the tap waits [c:${Math.round(wait())} ms] | at worst ${Math.round(worst())} ms | [b:pictures] left out: ${missing()}`);
  stage.choice({ label: 'Where the script runs', options: ['On the page\'s lane', 'On a second lane'], get: () => Number(beside), set: (i) => { beside = i === 1; } });
  const cuts = stage.stepper({ label: 'Pieces of the script', color: 'a', min: 1, max: 8, get: () => pieces, set: (v) => { pieces = v; } });
  stage.again.push(() => cuts.show(!beside));
  const put = (t, n, b) => () => { tap = t; pieces = n; beside = b; stage.update(); };
  return {
    checks: {
      long: () => !stage.held && !beside && wait() >= 100, cut: () => !stage.held && !beside && worst() <= 30,
      beside: () => !stage.held && beside && tap >= 30 && tap <= 130,
    },
    solve: { long: put(26, 1, false), cut: put(26, 5, false), beside: put(60, 5, true) },
    test: { run, wait, worst, missing, put: (t, n, b) => { tap = t; pieces = n; beside = b; } },
  };
});
