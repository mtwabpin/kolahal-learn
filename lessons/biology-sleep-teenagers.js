// Why teenagers are late. Thirty students of a class, each a dot: where the middle of its night falls on free days, drawn from the measured spread for that age.
// The finger pulls the line of the school start. For each student the drawing shows how much of its own night is left when the alarm goes off.
visual('biology-sleep-teenagers', (stage) => {
  const W = 360, H = 306, N = 30, TRAVEL = 1, NIGHT = 9;
  let age = 16, start = 9, seed = 11;
  // Middle of the night on free days by age, in straight pieces between what the survey (Fischer 2017) gives: 3:09 at 10 years, latest near 19, 3:58 after 25, 2:58 before 65, 2:49 at 70.
  const AGES = [[10, 3.15], [14, 3.95], [17, 4.45], [19, 4.55], [21, 4.45], [27, 3.97], [40, 3.45], [62, 2.97], [70, 2.82]];
  const middle = (a) => { const k = Math.max(1, AGES.findIndex(([y]) => y >= a)), [[p, u], [q, v]] = [AGES[k - 1], AGES[k]]; return u + (v - u) * (a - p) / (q - p); };
  const spread = (a) => 0.98 + 0.35 * Math.exp(0 - ((a - 21) / 8) ** 2); // hours, chosen narrower than the survey's 2, which has nights in it that were late by chance

  // ---- The class ----

  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  /** Three even draws make one of a bell shape, one hour wide before it is stretched. */
  const bell = () => (chance() + chance() + chance() - 1.5) * 2;
  let draws = Array.from({ length: N }, bell);
  const midOf = (i) => middle(age) + draws[i] * spread(age);
  const asleepAt = (i) => midOf(i) - NIGHT / 2; // falling asleep, if the night lasts NIGHT hours when nothing wakes them
  const upAt = () => start - TRAVEL;
  const slept = (i) => limit(upAt() - asleepAt(i), 0, NIGHT);
  const short = (hours) => Array.from({ length: N }, (_, i) => slept(i)).filter((h) => h < hours).length;

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Thirty students as dots, by the middle of their night, and the line of the school start');
  const ink = 'fill:var(--text)';
  const FROM = -4, TO = 12, LEFT = 22, RIGHT = W - 16, X = (t) => LEFT + (t - FROM) / (TO - FROM) * (RIGHT - LEFT), TOP = 74, ROW = 6.6;
  const clock = (t) => { const m = Math.round(((t % 24) + 24) % 24 * 60 / 15) * 15; return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
  svg.add('text', { x: LEFT, y: 18, style: ink }, 'each line is one student');
  svg.add('text', { x: LEFT, y: 34, class: 'a' }, 'its own night');
  svg.add('text', { x: RIGHT, y: 34, class: 'c end' }, 'cut off by the alarm');
  const BASE = TOP + N * ROW + 12;
  for (let t = FROM; t <= TO; t += 2) { svg.add('path', { d: `M${X(t)} ${TOP - 10}V${BASE}`, class: 'grid' }); svg.add('text', { x: X(t), y: BASE + 18, class: 'middle' }, clock(t)); }
  const bars = svg.group(), cuts = svg.group();
  const alarm = svg.add('path', { class: 'c heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const label = svg.add('text', { class: 'c strong middle' });

  function draw() {
    bars.clear();
    cuts.clear();
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => midOf(a) - midOf(b));
    order.forEach((i, k) => {
      const y = TOP + k * ROW, from = X(asleepAt(i)), to = X(asleepAt(i) + NIGHT), cut = X(upAt());
      bars.add('path', { d: `M${Math.max(LEFT, from).toFixed(1)} ${y}H${limit(Math.min(to, cut), Math.max(LEFT, from), RIGHT).toFixed(1)}`, class: 'a bold' });
      if (cut < to) cuts.add('path', { d: `M${Math.max(cut, from).toFixed(1)} ${y}H${Math.min(to, RIGHT).toFixed(1)}`, class: 'c', style: 'stroke-dasharray:2 3' });
    });
    svg.set(alarm, { d: `M${X(upAt())} ${TOP - 16}V${BASE}` });
    svg.set(label, { x: limit(X(upAt()), LEFT + 28, RIGHT - 28), y: TOP - 22 }, `up at ${clock(upAt())}`);
    for (const e of [halo, grip]) svg.set(e, { cx: X(upAt()), cy: TOP + N * ROW / 2 });
  }
  stage.drawn(draw);
  stage.numbers(() => `Age **${age}**: middle of the night **${clock(middle(age))}** on free days | **${short(7)} of ${N}** get less than 7 h`);
  const put = (t) => { start = limit(Math.round((t + TRAVEL) * 4) / 4, 6, 10); };
  stage.handle({ at: () => [X(upAt()), TOP + N * ROW / 2], way: 'sideways', to: (x) => put(FROM + (x - LEFT) / (RIGHT - LEFT) * (TO - FROM)), axes: [{ label: 'When school starts', min: 6, max: 10, step: 0.25, get: () => start, set: (v) => { start = v; }, say: clock }] });
  stage.slider({ label: 'Age of the class', color: 'd', min: 10, max: 60, step: 1, get: () => age, set: (v) => { age = v; }, say: (v) => `${v} years` });
  stage.buttons([['Another class', () => { draws = Array.from({ length: N }, bell); }]]);
  const go = (a, s) => () => { [age, start] = [a, s]; stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: {
      many: still(() => age >= 16 && age <= 21 && start <= 8 && short(7) >= 12),
      later: still(() => age >= 16 && age <= 21 && start >= 9.5 && short(7) <= 4),
      older: still(() => age >= 40 && start === 8),
    },
    solve: { many: go(17, 8), later: go(17, 10), older: go(45, 8) },
  };
});
