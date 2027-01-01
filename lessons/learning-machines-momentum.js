// A ball with momentum: a landscape of error over one weight, with a small hollow before the deep one. The ball is let go, and each step is the last one times
// the momentum, minus the slope times the step size.
visual('learning-machines-momentum', (stage) => {
  const W = 360, H = 296, TOP = 30, FLOOR = 236, STEPS = 150, SIZE = 0.05, PACE = 45, WIDE = 10;
  const DIPS = [[3, 1.1, 0.5], [7.4, 3.2, 1.6]]; // where, how deep, how wide
  const error = (w) => 4.2 + 0.09 * (w - 6) ** 2 - DIPS.reduce((s, [a, d, r]) => s + d * Math.exp(-((w - a) ** 2) / r), 0);
  const slope = (w) => 0.18 * (w - 6) + DIPS.reduce((s, [a, d, r]) => s + d * 2 * (w - a) / r * Math.exp(-((w - a) ** 2) / r), 0);
  let start = 1, keep = 0, path = [], shown = STEPS, mark = '';
  function roll() {
    let w = start, move = 0;
    path = [w];
    for (let k = 0; k < STEPS; k++) {
      move = keep * move - SIZE * slope(w);
      w += move;
      if (w < 0 || w > WIDE) { w = limit(w, 0, WIDE); move = 0; }
      path.push(w);
    }
  }
  roll();
  const last = () => path[STEPS], calm = () => { const l = path.slice(-15); return Math.max(...l) - Math.min(...l) < 0.06; }, done = () => !stage.held && shown >= STEPS;
  const inDip = (k) => Math.abs(last() - DIPS[k][0]) < 0.5;

  const svg = stage.svg(W, H, 'A hilly line: the error for each value of a weight, with a small hollow and a deep one, and a ball that rolls on it');
  const X = (w) => 12 + w * 33.6, Y = (e) => FLOOR - (e - 0.8) / 6.8 * (FLOOR - TOP);
  const hill = Array.from({ length: 81 }, (_, k) => `${k ? 'L' : 'M'}${round(X(k / 8), 1)} ${round(Y(error(k / 8)), 1)}`).join('');
  svg.add('path', { d: `${hill}V${FLOOR + 14}H${X(0)}Z`, class: 'a area plain' });
  svg.add('path', { d: hill, class: 'a bold' });
  svg.add('text', { x: X(3), y: Y(error(3)) + 32, class: 'a middle strong' }, 'small');
  svg.add('text', { x: X(7.4), y: Y(error(7.4)) + 27, class: 'a middle strong' }, 'deep');
  svg.add('text', { x: W - 10, y: 16, class: 'end' }, 'height = error');
  // Under the ground, where it has been after each step.
  const LOW = H - 27;
  svg.add('line', { x1: X(0), x2: X(WIDE), y1: LOW, y2: LOW, class: 'grid' });
  const trail = svg.add('path', { class: 'b', style: 'stroke-width:2;stroke-opacity:.75' });
  svg.add('text', { x: X(0), y: H - 2 }, 'the weight after each step');
  const ring = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ball = svg.add('circle', { r: 9, class: 'b dot' });
  const on = (w, r) => { const s = -slope(w) * (FLOOR - TOP) / 6.8 / 33.6, l = Math.hypot(s, 1); return [X(w) + s / l * -r, Y(error(w)) - r / l]; };
  stage.drawn(() => {
    const [x, y] = on(path[Math.min(STEPS, Math.floor(shown))], 9), [sx, sy] = on(start, 9);
    svg.set(ball, { cx: x, cy: y });
    svg.show(ball, !stage.held);
    for (const c of [ring, grip]) svg.set(c, { cx: sx, cy: sy });
    svg.set(trail, { d: path.slice(0, Math.floor(shown) + 1).map((w) => `M${round(X(w), 1)} ${LOW - 8}v16`).join('') });
  });
  const motion = stage.motion((passed) => {
    shown = Math.min(STEPS, shown + passed * PACE);
    if (shown >= STEPS) { motion.rest(); stage.update(); } else stage.draw();
  }, { go: false });
  /** Lets it go from the start again. With the phone's animations off it is there at once. */
  const loose = () => { roll(); shown = stage.calm ? STEPS : 0; if (!stage.calm) motion.go(); };
  const put = (v) => { start = limit(snap(v, 0.1), 0.3, 9.7); loose(); };
  stage.handle({ at: () => on(start, 9), way: 'sideways', to: (x) => put((x - 12) / 33.6), axes: [{ label: 'Where the ball is let go', min: 0.3, max: 9.7, step: 0.1, get: () => start, set: put }] });
  stage.slider({ label: 'momentum', color: 'b', min: 0, max: 0.99, step: 0.01, get: () => keep, set: (v) => { keep = snap(v, 0.01); loose(); } });
  stage.buttons([['Let it go again', loose]]);
  const go = (a, b) => () => { [start, keep] = [a, b]; loose(); stage.update(); };
  return {
    checks: { beyond: () => done() && keep === 0 && inDip(1) && calm(), through: () => done() && start <= 2.5 && inDip(1) && calm(), restless: () => done() && !calm() },
    solve: { beyond: go(5, 0), through: go(1, 0.9), restless: go(1, 0.98) },
  };
});
