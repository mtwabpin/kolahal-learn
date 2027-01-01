// A fair sample from a stream: five things come one after another, and a hand can keep one. For each newcomer a finger sets the chance that it takes
// the place of the one in the hand. Below, 10 000 real runs say how often each of the five is there at the end.
visual('programming-maybe-sample', (stage) => {
  const W = 360, H = 322, N = 5, RUNS = 10000, HIGH = 112, UPPER = 142, LOWER = 300, X = (i) => 31 + i * 67, COLOR = ['a', 'b', 'c', 'd', 'e'], START = [100, 10, 10, 10, 10];
  const chance = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const next = chance(11), draws = Float32Array.from({ length: RUNS * N }, () => next()); // the same chances for every setting
  let take = [...START]; // in percent; the first one is always taken
  /** How many percent of the runs each thing was in the hand at the end. */
  function counted() {
    const ends = Array(N).fill(0);
    for (let r = 0; r < RUNS; r++) { let hand = 0; for (let i = 1; i < N; i++) if (draws[r * N + i] * 100 < take[i]) hand = i; ends[hand]++; }
    return ends.map((n) => n / RUNS * 100);
  }
  /** The same worked out: taken, and then not replaced by any later one. */
  const exact = () => take.map((p, i) => take.slice(i + 1).reduce((s, q) => s * (1 - q / 100), p / 100) * 100);
  const svg = stage.svg(W, H, 'Five things in the order in which they come, the chance for each to be taken, and how often each is in the hand at the end'), shapes = svg.group();
  const top = (v) => UPPER - v / 100 * HIGH, low = (v) => LOWER - v / 100 * HIGH;
  stage.drawn(() => {
    shapes.clear();
    shapes.add('text', { x: 4, y: 13 }, 'chance to take it when it comes');
    shapes.add('text', { x: 4, y: 180 }, 'in the hand at the end');
    shapes.add('line', { x1: 4, x2: W - 4, y1: UPPER, y2: UPPER, class: 'axis' });
    shapes.add('line', { x1: 4, x2: W - 4, y1: LOWER, y2: LOWER, class: 'axis' });
    shapes.add('line', { x1: 4, x2: W - 4, y1: low(20), y2: low(20), class: 'f dashed' });
    const ends = counted();
    COLOR.forEach((c, i) => {
      const x = X(i), y = top(take[i]), e = low(ends[i]);
      shapes.add('rect', { x: x - 17, y, width: 34, height: UPPER - y, rx: 3, class: `${c} area plain` });
      if (i) { shapes.add('line', { x1: x - 17, x2: x + 17, y1: y, y2: y, class: `${c} heavy` }); shapes.add('circle', { cx: x, cy: y, r: 9, class: `${c} grip` }); }
      else shapes.add('line', { x1: x - 17, x2: x + 17, y1: y, y2: y, class: `${c} bold` });
      shapes.add('text', { x: x + (i ? 15 : 0), y: i && take[i] < 88 ? y - 7 : y + 20, class: i ? 'strong' : 'strong middle' }, `${take[i]}%`);
      shapes.add('text', { x, y: UPPER + 16, class: 'middle' }, ['first', 'second', 'third', 'fourth', 'fifth'][i]);
      shapes.add('rect', { x: x - 17, y: e, width: 34, height: LOWER - e, rx: 3, class: `${c} solid plain` });
      shapes.add('text', { x, y: e - 6, class: 'middle strong' }, `${say(ends[i], 0)}%`);
    });
    shapes.add('text', { x: W - 4, y: LOWER + 17, class: 'end' }, 'dashed: 20%, the same for all');
  });
  for (let i = 1; i < N; i++) stage.handle({
    at: () => [X(i), top(take[i])], way: 'upright',
    to: (x, y) => { take[i] = limit(Math.round((UPPER - y) / HIGH * 100), 0, 100); },
    axes: [{ label: `Chance to take number ${i + 1}, in percent`, min: 0, max: 100, step: 1, get: () => take[i], set: (v) => { take[i] = v; } }],
  });
  stage.numbers(() => { const e = counted(); return `10\u00a0000 runs | most often [e:${say(Math.max(...e), 0)}%], least often [c:${say(Math.min(...e), 0)}%]`; });
  stage.buttons([['Start again', () => { take = [...START]; }]]);
  const near = (i, v, by = 2) => Math.abs(take[i] - v) <= by, FAIR = [100, 50, 33, 25, 20];
  const set = (list) => () => { take = [...list]; stage.update(); };
  return {
    checks: {
      pair: () => !stage.held && near(1, 50),
      fair: () => { const e = exact(); return !stage.held && Math.max(...e) - Math.min(...e) <= 3; },
      late: () => !stage.held && near(1, 50) && near(2, 33, 3) && near(3, 25, 3) && take[4] >= 58,
    },
    solve: { pair: set([100, 50, 10, 10, 10]), fair: set(FAIR), late: set([100, 50, 33, 25, 60]) },
  };
});
