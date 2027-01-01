// Why lots are drawn: who takes a medicine can hang on how fit people are to begin with. Above, the people of one study in their two groups;
// below, what 200 such studies measure, beside what the medicine really does. Everything is invented and drawn with a fixed start.
visual('statistics-cause-drawing-lots', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const STUDIES = 200, TRUE = 4, FIT = 10, LUCK = 5, SIZES = [40, 400], SHOWN = 40;
  let lean = 0, size = 0; // lean: how much the fit ones are those who take it, from -1 to 1. At 0 it is as good as a lot.
  /** For each person of all studies: how fit, a number that decides the rest, and luck. Made when it is first needed. */
  const made = SIZES.map(() => null);
  const people = () => (made[size] ??= (() => {
    const random = draws(7 + size), list = new Float32Array(STUDIES * SIZES[size] * 3);
    for (let i = 0; i < list.length; i++) list[i] = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
    return list;
  })());
  const takes = (fit, other) => lean * fit + Math.sqrt(1 - lean * lean) * other > 0;
  /** What each study measures: the mean of those who took it, less the mean of the others. */
  let known = '', results = [];
  function measured() {
    if (known === `${lean} ${size}`) return results;
    known = `${lean} ${size}`;
    const list = people(), n = SIZES[size];
    results = Array.from({ length: STUDIES }, (_, s) => {
      const sum = [0, 0], count = [0, 0];
      for (let i = s * n; i < (s + 1) * n; i++) {
        const fit = list[3 * i], t = takes(fit, list[3 * i + 1]) ? 1 : 0;
        sum[t] += FIT * fit + LUCK * list[3 * i + 2] + TRUE * t;
        count[t]++;
      }
      return sum[1] / count[1] - sum[0] / count[0];
    });
    return results;
  }
  const middle = () => measured().reduce((s, v) => s + v, 0) / STUDIES;

  const svg = stage.svg(360, 330, 'Above, two groups of people by how fit they are. Below, a heap of what 200 studies measured, and the true effect');
  const SIDES = [96, 264], HEIGHT = (fit) => 86 - limit(fit, -2.5, 2.5) * 21;
  svg.add('text', { x: SIDES[0], y: 13, class: 'a strong middle' }, 'take it');
  svg.add('text', { x: SIDES[1], y: 13, class: 'b strong middle' }, 'don\'t');
  svg.arrow('f').to(180, 132, 180, 34, 9);
  svg.add('text', { x: 180, y: 26, class: 'middle' }, 'fitter');
  const groups = ['a', 'b'].map((c) => svg.add('path', { class: c, style: 'stroke-width:8;stroke-opacity:.6' })), means = [0, 1].map(() => svg.add('line', { style: '--c:var(--text);stroke-width:4' }));
  // The rail: who takes it.
  const RAIL = 158, MID = 180, FAR = 116;
  svg.add('line', { x1: MID - FAR, x2: MID + FAR, y1: RAIL, y2: RAIL, class: 'e heavy', style: 'stroke-opacity:.35' });
  svg.add('line', { x1: MID, x2: MID, y1: RAIL - 7, y2: RAIL + 7, class: 'e bold' });
  svg.add('text', { x: 4, y: 187 }, 'the weak take it');
  svg.add('text', { x: MID, y: 187, class: 'middle strong' }, 'by lot');
  svg.add('text', { x: 356, y: 187, class: 'end' }, 'the fit take it');
  const LOW = -16, HIGH = 24, X = (v) => 20 + (v - LOW) * 8, FLOOR = 296;
  const bars = svg.add('path', { class: 'd area' });
  svg.add('line', { x1: 14, x2: 346, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (let v = -10; v <= 20; v += 10) svg.add('text', { x: X(v), y: FLOOR + 15, class: 'middle' }, say(v));
  svg.add('text', { x: 180, y: 327, class: 'middle' }, 'difference that 200 studies measure');
  svg.add('line', { x1: X(TRUE), x2: X(TRUE), y1: 206, y2: FLOOR, class: 'c bold' });
  const truth = svg.add('text', { y: 212, class: 'c strong' }, `true: ${TRUE}`);
  const halo = svg.add('circle', { cy: RAIL, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: RAIL, r: 8, class: 'e grip' });

  function draw() {
    const list = people(), rows = [[], []], count = Array(HIGH - LOW).fill(0);
    for (let i = 0; i < SHOWN; i++) rows[takes(list[3 * i], list[3 * i + 1]) ? 0 : 1].push([list[3 * i], list[3 * i + 2]]);
    rows.forEach((row, i) => {
      svg.set(groups[i], { d: row.map(([fit], k) => `M${round(SIDES[i] + ((k * 5) % 11 - 5) * 11, 1)} ${round(HEIGHT(fit), 1)}h0`).join('') });
      svg.show(means[i], row.length > 0);
      const y = HEIGHT(row.reduce((s, [fit]) => s + fit, 0) / (row.length || 1));
      svg.set(means[i], { x1: SIDES[i] - 66, x2: SIDES[i] + 66, y1: y, y2: y });
    });
    for (const v of measured()) count[limit(Math.floor(v - LOW), 0, HIGH - LOW - 1)]++;
    svg.set(bars, { d: count.map((n, i) => (n ? `M${X(LOW + i)} ${FLOOR}v${-round(n * 0.95, 1)}h8V${FLOOR}Z` : '')).join('') });
    const right = middle() <= TRUE + 0.5;
    svg.set(truth, { x: X(TRUE) + (right ? 8 : -8), class: `c strong${right ? '' : ' end'}` });
    for (const e of [halo, grip]) svg.set(e, { cx: MID + lean / 0.9 * FAR });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:measured] on average ≈ ${say(middle(), 1)} | [c:true] = ${TRUE}`);
  const set = (v) => { lean = limit(snap(v, 0.1), -0.9, 0.9); };
  stage.handle({ at: () => [MID + lean / 0.9 * FAR, RAIL], way: 'sideways', to: (x) => set((x - MID) / FAR * 0.9), axes: [{ label: 'Who takes the medicine', min: -0.9, max: 0.9, step: 0.1, get: () => lean, set, say: (v) => (Math.abs(v) < 0.05 ? 'by lot' : v > 0 ? `the fit take it, ${say(v, 1)}` : `the weak take it, ${say(-v, 1)}`) }] });
  stage.choice({ label: 'People in each study', options: SIZES.map((n) => `${n} people each`), get: () => size, set: (v) => { size = v; } });
  return {
    checks: { fit: () => middle() >= 10, many: () => size === 1 && middle() >= 10, lot: () => size === 1 && Math.abs(lean) < 0.05 },
    solve: { fit: () => { lean = 0.6; stage.update(); }, many: () => { size = 1; stage.update(); }, lot: () => { [lean, size] = [0, 1]; stage.update(); } },
  };
});
