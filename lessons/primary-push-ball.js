// A ball rolls in from the left and gets one push where the arrow is. The circles show the ball again and again, after equal times:
// the push is added to the way it rolled, so its way and its steps change at once.
visual('primary-push-ball', (stage) => {
  const W = 360, H = 296, HIT = [134, 176], STEP = 30, GRID = 10, MOST = 120, GOAL = { x: 238, y: 20, half: 32 };
  // The push, as its arrow is drawn. Two units of the arrow change a step of the ball by one.
  let push = [0, 0], run = 99;
  const out = () => [STEP + push[0] / 2, push[1] / 2], speed = () => Math.hypot(...out());
  const inside = ([x, y]) => x > 12 && x < W - 12 && y > 12 && y < H - 12;
  /** Where the ball is after `n` steps: before the push for a negative n. */
  const at = (n) => (n < 0 ? [HIT[0] + n * STEP, HIT[1]] : [HIT[0] + n * out()[0], HIT[1] + n * out()[1]]);
  const scores = () => { const [x, y] = out(); return y < 0 && Math.abs(HIT[0] + (GOAL.y + 8 - HIT[1]) * x / y - GOAL.x) < GOAL.half - 9; };
  const word = () => {
    const [x, y] = out(), s = speed();
    if (!push[0] && !push[1]) return 'No push: it rolls on as before';
    if (s < 1) return 'The ball stops';
    const fast = s > STEP + 1 ? 'faster' : s < STEP - 1 ? 'slower' : 'as fast as before';
    return `The ball ${Math.abs(y) < 1 ? (x > 0 ? 'rolls straight on' : 'rolls back') : 'turns'} | ${fast}`;
  };

  const svg = stage.svg(W, H, 'A ball rolls from left to right over a field. An arrow shows a push, and circles show where the ball goes after it');
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 18, class: 'd area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M${GOAL.x - GOAL.half} 40V14H${GOAL.x + GOAL.half}V40`, class: 'f', style: 'stroke-width:6' });
  svg.add('text', { x: GOAL.x + GOAL.half + 10, y: 33 }, 'goal');
  const straight = svg.add('path', { d: `M${HIT[0]} ${HIT[1]}H${W - 8}`, class: 'f dashed' });
  const before = [1, 2, 3, 4].map((n) => svg.add('circle', { cx: at(-n)[0], cy: HIT[1], r: 9, class: 'f area' }));
  svg.add('text', { x: 14, y: HIT[1] - 20 }, 'before');
  const after = Array.from({ length: 14 }, () => svg.add('circle', { r: 9, class: 'b area' }));
  const ball = svg.add('circle', { r: 11, class: 'b dot', style: 'stroke:var(--text);stroke-width:2' });
  const arrow = svg.arrow('e heavy'), grip = [svg.add('circle', { r: 20, class: 'e halo' }), svg.add('circle', { r: 12, class: 'e grip' })];
  const name = svg.add('text', { class: 'e strong middle' }, 'push');

  function draw() {
    const end = [HIT[0] + push[0], HIT[1] + push[1]], big = Math.hypot(...push);
    after.forEach((c, i) => { const p = at(i + 1), on = inside(p) && speed() >= 1; svg.show(c, on); if (on) svg.set(c, { cx: p[0], cy: p[1] }); });
    svg.show(straight, Math.abs(out()[1]) >= 1 || out()[0] < 1);
    const n = run - 4.3, p = at(speed() < 1 ? Math.min(n, 0) : n), seen = inside(p) && run < 30;
    svg.set(ball, { cx: seen ? p[0] : HIT[0], cy: seen ? p[1] : HIT[1] });
    if (big > 14) arrow.to(...HIT, HIT[0] + push[0] * (big - 11) / big, HIT[1] + push[1] * (big - 11) / big, 16); else arrow.show(false);
    for (const g of grip) svg.set(g, { cx: end[0], cy: end[1] });
    // Its name stands on the side where the ball doesn't go: above or below, and beside it at the lower edge.
    const up = push[1] < 0 && end[1] > 46, low = !up && end[1] + 36 > H - 10;
    svg.set(name, low ? { x: end[0] > 70 ? end[0] - 44 : end[0] + 44, y: end[1] + 5 } : { x: limit(end[0], 26, W - 26), y: end[1] + (up ? -26 : 36) });
  }
  // After each change the ball rolls through the picture once, then it rests.
  const motion = stage.motion((s) => { run += s * 3.2; if (run > 30 || (run > 4.3 && !inside(at(run - 4.3)))) { run = 99; motion.rest(); } draw(); }, { go: false });
  function shove(x, y) {
    let p = [snap(x, GRID), snap(y, GRID)];
    const big = Math.hypot(...p);
    if (big > MOST) p = p.map((v) => Math.trunc(v / big * MOST / GRID) * GRID);
    p = [limit(p[0], 24 - HIT[0], W - 24 - HIT[0]), limit(p[1], 30 - HIT[1], H - 26 - HIT[1])].map((v) => snap(v, GRID));
    // To stop a ball the push has to fit: near that place the arrow falls into it.
    if (Math.hypot(p[0] + 2 * STEP, p[1]) <= 10) p = [-2 * STEP, 0];
    if (p[0] === push[0] && p[1] === push[1]) return;
    push = p;
    run = 0;
    if (!stage.calm) motion.go(); else run = 99;
  }
  stage.drawn(draw);
  stage.numbers(word);
  const way = (v, a, b) => (v ? `${Math.abs(v)} ${v > 0 ? a : b}` : 'none');
  stage.handle({
    at: () => [HIT[0] + push[0], HIT[1] + push[1]], to: (x, y) => shove(x - HIT[0], y - HIT[1]),
    axes: [
      { label: 'Push, left and right', min: -110, max: 120, step: GRID, get: () => push[0], set: (v) => shove(Math.abs(v + 60) === GRID && push[0] === -60 ? v + Math.sign(v + 60) * GRID : v, push[1]), say: (v) => way(v, 'to the right', 'to the left') },
      { label: 'Push, up and down', min: -120, max: 90, step: GRID, get: () => push[1], set: (v) => shove(push[0], Math.abs(v) === GRID && push[0] === -60 && !push[1] ? 2 * v : v), say: (v) => way(v, 'down', 'up') },
    ],
  });
  const set = (x, y) => () => { shove(x, y); stage.update(); };
  return {
    checks: { faster: () => out()[0] >= STEP + 15 && Math.abs(out()[1]) <= 5, stop: () => speed() < 1, goal: scores },
    solve: { faster: set(60, 0), stop: set(-60, 0), goal: set(0, -90) },
    film: {
      faster: async (film) => { await film.move(HIT, [HIT[0] + 60, HIT[1]], 1, (x, y) => shove(x - HIT[0], y - HIT[1])); await film.wait(2.4); },
      stop: async (film) => { await film.move([HIT[0] + 60, HIT[1]], [HIT[0] - 60, HIT[1]], 1.2, (x, y) => shove(x - HIT[0], y - HIT[1])); await film.wait(2); },
      goal: async (film) => { await film.move([HIT[0] - 60, HIT[1]], [HIT[0], HIT[1] - 90], 1.2, (x, y) => shove(x - HIT[0], y - HIT[1])); await film.wait(2.6); },
    },
  };
});
