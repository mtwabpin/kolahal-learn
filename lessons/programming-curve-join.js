// Two curves that meet. The handle of the right one turns and gets longer, and teeth on both curves show how much they bend: a jump at the joint is seen at once.
visual('programming-curve-join', (stage) => {
  const W = 360, H = 242, J = [176, 122], D = [0.96, -0.28], DOWN = [0.28, 0.96], LEFT = 60, TEETH = 5000, MOST = 128;
  let turn = 25, long = 72; // the right handle: degrees off the line of the left one, and its length
  const from = (along, side) => J.map((v, i) => v + D[i] * along + DOWN[i] * side);
  const one = [[26, 224], from(-130, 36), from(-LEFT, 0), J];
  const handle = () => from(long * Math.cos(turn * Math.PI / 180), long * Math.sin(turn * Math.PI / 180));
  const two = () => [J, handle(), from(110, 81), [336, 224]];
  const at = (p, t) => [0, 1].map((i) => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]);
  const first = (p, t) => [0, 1].map((i) => 3 * ((1 - t) ** 2 * (p[1][i] - p[0][i]) + 2 * (1 - t) * t * (p[2][i] - p[1][i]) + t * t * (p[3][i] - p[2][i])));
  const second = (p, t) => [0, 1].map((i) => 6 * ((1 - t) * (p[2][i] - 2 * p[1][i] + p[0][i]) + t * (p[3][i] - 2 * p[2][i] + p[1][i])));
  /** How much a curve bends: 1 divided by the radius of the circle that fits there. Above 0 when it turns clockwise on the screen. */
  const bend = (p, t) => { const [a, b] = first(p, t), [c, d] = second(p, t); return (a * d - b * c) / Math.hypot(a, b) ** 3; };
  const radius = (p, t) => 1 / bend(p, t);

  const svg = stage.svg(W, H, 'Two curves that meet at a point, each with teeth that are long where it bends much');
  const combs = ['a', 'b'].map((k) => [svg.add('path', { class: k, style: 'stroke-opacity:.6;stroke-width:1.2' }), svg.add('path', { class: k })]);
  svg.add('path', { d: `M${from(-LEFT, 0)}L${J}`, class: 'f' });
  const line = svg.add('path', { d: `M${J}L${from(MOST, 0)}`, class: 'f dashed' }), arm = svg.add('path', { class: 'f bold' });
  const curves = ['a', 'b'].map((k) => svg.add('path', { class: `${k} heavy` }));
  svg.add('circle', { cx: from(-LEFT, 0)[0], cy: from(-LEFT, 0)[1], r: 5, class: 'f dot' });
  svg.add('circle', { cx: J[0], cy: J[1], r: 6, class: 'dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    [one, two()].forEach((p, i) => {
      svg.set(curves[i], { d: `M${p[0]}C${p[1]} ${p[2]} ${p[3]}` });
      const tips = [];
      let d = '';
      for (let k = 0; k <= 16; k++) {
        const t = k / 16, [x, y] = at(p, t), [a, b] = first(p, t), l = Math.hypot(a, b), h = limit(bend(p, t) * TEETH, -92, 92), tip = [x + b / l * h, y - a / l * h].map((v) => round(v, 1));
        d += `M${round(x, 1)} ${round(y, 1)}L${tip}`;
        tips.push(tip);
      }
      svg.set(combs[i][0], { d });
      svg.set(combs[i][1], { d: `M${tips.join('L')}` });
    });
    const [x, y] = handle();
    svg.set(arm, { d: `M${J}L${x} ${y}` });
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const near = (v, goals, by) => goals.find((g) => Math.abs(v - g) <= by) ?? v;
  const put = (x, y) => {
    const a = x - J[0], b = y - J[1], along = a * D[0] + b * D[1], side = a * DOWN[0] + b * DOWN[1];
    turn = near(limit(Math.round(Math.atan2(side, along) * 180 / Math.PI), -45, 30), [0], 3);
    long = near(limit(Math.round(Math.hypot(a, b)), 54, MOST), [60, 90], 3);
  };
  stage.handle({ at: handle, to: put, axes: [
    { label: 'How far the handle is turned off the line', min: -45, max: 30, step: 5, get: () => turn, set: (v) => { turn = v; }, say: (v) => `${say(v)}°` },
    { label: 'The length of the handle', min: 54, max: MOST, step: 1, get: () => long, set: (v) => { long = v; } }] });
  stage.numbers(() => (turn ? `A corner of ${Math.abs(turn)}°` : 'No corner') + ` | Handles: [a:${LEFT}] and [b:${long}]`);
  stage.numbers(() => `Radius at the joint: [a:${Math.round(radius(one, 1))}] and [b:${Math.round(radius(two(), 0))}]`);
  const go = (v) => () => { turn = 0; long = v; stage.update(); };
  return {
    checks: { line: () => !stage.held && turn === 0, same: () => !stage.held && turn === 0 && long === 60, bend: () => !stage.held && turn === 0 && long === 90 },
    solve: { line: go(72), same: go(60), bend: go(90) },
  };
});
