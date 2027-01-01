// A load hangs on 1 to 4 strands of one rope. The finger pulls the end of the rope down: each strand carries an equal part, and the load rises by that part of the way.
visual('physics-pulley-strands', (stage) => {
  const LOAD = 1200, MOST = 4; // newtons, strands. The load goes up by 1 m at most
  let strands = 1, pulled = 0;
  const force = () => LOAD / strands, rise = () => pulled / strands;

  const W = 360, H = 312, M = 48, GAP = 44, R = GAP / 2, HX = 280, CEIL = 14, TY = 48, FLOOR = 280, START = 82;
  const X = (k) => HX - k * GAP; // the strands from the hand on: 1, 2, 3, 4
  const svg = stage.svg(W, H, 'A load that hangs on a rope over pulleys, and a hand that pulls at its end');
  svg.add('rect', { x: 84, y: CEIL - 8, width: 210, height: 8, rx: 2, class: 'f solid plain' });
  svg.add('path', { d: `M8 ${FLOOR}H262`, class: 'axis' });
  svg.add('path', { d: `M30 ${FLOOR}V${FLOOR - M}M24 ${FLOOR - M}H36`, class: 'd bold' });
  svg.add('path', { d: `M42 ${FLOOR - M}H262`, class: 'd dashed' });
  svg.add('text', { x: 30, y: FLOOR - M - 8, class: 'd strong middle' }, '1 m');
  const wheels = svg.group(), rope = svg.add('path', { class: 'a', style: 'stroke-width:3' }), block = svg.group();
  const labels = Array.from({ length: MOST }, (_, k) => svg.add('text', { x: X(k + 1), y: 112, class: 'c middle' }));
  const arrow = svg.arrow('c heavy'), mine = svg.add('text', { x: HX + 21, class: 'c strong' });
  const halo = svg.add('circle', { cx: HX, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: HX, r: 8, class: 'a grip' });
  const hand = () => START + pulled * M;

  /** A pulley with a spoke, turned by [turn] radians to the right. */
  function wheel(x, y, turn) {
    wheels.add('circle', { cx: x, cy: y, r: R - 1, class: 'f area' });
    const [c, s] = [Math.cos(turn) * (R - 6), Math.sin(turn) * (R - 6)];
    wheels.add('path', { d: `M${x - c} ${y - s}L${x + c} ${y + s}`, class: 'f bold' });
    wheels.add('circle', { cx: x, cy: y, r: 3.5, class: 'f solid' });
  }
  function draw() {
    const n = strands, bottom = FLOOR - rise() * M, beam = bottom - 52, low = beam - 10, middle = (X(1) + X(n)) / 2;
    wheels.clear();
    block.clear();
    // From the hand up, over a pulley, down, around one that hangs in the rope, and so on.
    let d = `M${HX} ${hand()}V${TY}`;
    for (let k = 1; k <= n; k++) {
      const top = k % 2 === 1, speed = pulled * M / R * (1 - (k - 1) / n);
      const x = (X(k - 1) + X(k)) / 2;
      if (top) {
        wheels.add('path', { d: `M${x} ${CEIL}V${TY}`, class: 'f bold' });
        wheel(x, TY, speed);
        d += `A${R} ${R} 0 0 0 ${X(k)} ${TY}V${k === n ? beam : low}`;
      } else {
        wheel(x, low, -speed);
        d += `A${R} ${R} 0 0 1 ${X(k)} ${low}V${k === n ? CEIL : TY}`;
      }
    }
    svg.set(rope, { d });
    if (n > 1) {
      block.add('path', { d: `M${n === 2 ? middle : X(1) - R} ${beam}H${n === 3 ? X(3) : n === 4 ? X(4) + R : middle}`, class: 'f heavy' });
      for (let k = 2; k <= n; k += 2) block.add('path', { d: `M${(X(k - 1) + X(k)) / 2} ${low}V${beam}`, class: 'f bold' });
    }
    block.add('path', { d: `M${middle} ${beam}V${bottom - 40}`, class: 'f heavy' });
    block.add('rect', { x: middle - 38, y: bottom - 40, width: 76, height: 40, rx: 4, class: 'b area' });
    block.add('text', { x: middle, y: bottom - 15, class: 'b strong middle' }, `${LOAD} N`);
    labels.forEach((t, k) => { svg.show(t, k < n); svg.set(t, {}, `${force()} N`); });
    for (const e of [halo, grip]) svg.set(e, { cy: hand() });
    arrow.to(HX, hand() + 16, HX, hand() + 16 + 10 + force() * 0.03);
    svg.set(mine, { y: hand() + 5 }, `${force()} N`);
  }
  const setPull = (v) => { pulled = v > strands - 0.05 ? strands : limit(v, 0, strands); };
  const setStrands = (n) => { if (n !== strands) { strands = n; pulled = 0; } };
  stage.drawn(draw);
  stage.numbers(() => `[a:Rope pulled] ${is(pulled, 1)} m | [d:Load up] ${is(rise(), 2)} m`);
  stage.handle({
    at: () => [HX, hand()], way: 'upright', to: (x, y) => setPull((y - START) / M),
    axes: [{ label: 'End of the rope, pulled down', min: 0, max: 1, step: 0.05, get: () => pulled / strands, set: (v) => setPull(v * strands), say: () => `${say(pulled, 1)} m` }],
  });
  stage.stepper({ label: 'Strands that carry', color: 'a', min: 1, max: MOST, get: () => strands, set: setStrands });
  const top = (n) => () => strands === n && pulled === n, solve = (n) => () => { setStrands(n); pulled = n; stage.update(); };
  const film = (n) => async (f) => { if (strands !== n) await f.set(1, n); await f.set(0, 1); };
  return { checks: { one: top(1), two: top(2), four: top(4) }, solve: { one: solve(1), two: solve(2), four: solve(4) }, film: { one: film(1), two: film(2), four: film(4) } };
});
