// A crate is pulled up a ramp onto a truck. The ramp's foot can be moved: a longer ramp needs less force over a longer way.
// Below, force times distance is an area, which stays as large.
visual('physics-truck-ramp', (stage) => {
  const WEIGHT = 600, HIGH = 1, SHORT = 2, LONG = 6; // newtons, meters
  let ramp = SHORT, way = 0;
  /** Without friction: the weight times height by length. */
  const pull = () => WEIGHT * HIGH / ramp, work = () => pull() * way;

  const W = 360, H = 318, M = 48, TOP = 306, GROUND = 112, X = 52, BASE = 296, N = 0.16;
  const svg = stage.svg(W, H, 'A crate on a ramp that leads up to a truck. Below, force times distance as an area');
  svg.add('path', { d: `M4 ${GROUND}H${W - 4}`, class: 'axis' });
  svg.add('rect', { x: TOP, y: GROUND - HIGH * M, width: 50, height: 34, rx: 3, class: 'f area' });
  for (const x of [16, 38]) svg.add('circle', { cx: TOP + x, cy: GROUND - 8, r: 8, class: 'f dot' });
  svg.add('text', { x: TOP + 25, y: GROUND - 24, class: 'middle' }, '1 m');
  const board = svg.add('path', { class: 'a heavy', style: 'stroke-linecap:round' }), crate = svg.group();
  crate.add('rect', { x: -15, y: -15, width: 30, height: 30, rx: 3, class: 'b area' });
  const arrow = svg.arrow('c heavy');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const post = svg.add('path', { class: 'a dashed' }), footHalo = svg.add('circle', { cy: GROUND + 34, r: 14, class: 'a halo' }), foot = svg.add('circle', { cy: GROUND + 34, r: 8, class: 'a grip' });
  const length = svg.add('text', { y: GROUND + 39, class: 'a strong' });
  // The areas: lifted straight up, the whole way up the ramp, and what is done of it.
  svg.add('rect', { x: X, y: BASE - WEIGHT * N, width: HIGH * M, height: WEIGHT * N, class: 'f dashed', style: 'fill:none' });
  svg.add('text', { x: X + HIGH * M + 8, y: BASE - WEIGHT * N + 12 }, 'lifted straight up');
  const whole = svg.add('rect', { x: X, class: 'e dashed', style: 'fill:none' }), done = svg.add('rect', { x: X, class: 'e area' }), sum = svg.add('text', { class: 'e strong middle' });
  svg.add('path', { d: `M${X} ${BASE - WEIGHT * N - 8}V${BASE}H${X + LONG * M + 12}`, class: 'axis' });
  for (let m = 1; m <= LONG; m++) svg.add('text', { x: X + m * M, y: BASE + 16, class: 'middle' }, m < LONG ? m : '6 m');
  svg.add('text', { x: X - 6, y: BASE - WEIGHT * N + 5, class: 'end' }, '600 N');
  const force = svg.add('text', { x: X - 6, class: 'c end' });

  const flat = () => Math.sqrt(ramp ** 2 - HIGH ** 2), footX = () => TOP - flat() * M;
  /** The middle of the crate, and the direction up the ramp. */
  const place = () => {
    const ux = flat() / ramp, uy = -HIGH / ramp;
    return { x: footX() + ux * way * M + uy * 17, y: GROUND + uy * way * M - ux * 17, ux, uy };
  };
  function draw() {
    const { x, y, ux, uy } = place(), high = pull() * N;
    svg.set(board, { d: `M${footX()} ${GROUND}L${TOP} ${GROUND - HIGH * M}` });
    svg.set(crate.root, { transform: `translate(${round(x)} ${round(y)}) rotate(${round(Math.atan2(uy, ux) * 360 / TAU)})` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    const l = 10 + pull() * 0.1;
    arrow.to(x + ux * 17, y + uy * 17, x + ux * (17 + l), y + uy * (17 + l));
    svg.set(post, { d: `M${footX()} ${GROUND + 2}V${GROUND + 20}` });
    for (const e of [footHalo, foot]) svg.set(e, { cx: footX() });
    svg.set(length, { x: footX() + 22 }, `ramp: ${say(ramp)} m`);
    svg.set(whole, { y: BASE - high, width: ramp * M, height: high });
    svg.set(done, { y: BASE - high, width: way * M, height: high });
    svg.set(force, { y: BASE - high + 5 }, `${is(pull(), 0).replace('= ', '')} N`);
    const full = way >= ramp - 1e-6;
    svg.show(sum, full);
    if (full) svg.set(sum, { x: X + ramp * M / 2, y: high < 20 ? BASE - high - 7 : BASE - high / 2 + 5 }, '600 J');
  }
  const setRamp = (v) => { v = limit(snap(v, 0.5), SHORT, LONG); if (v !== ramp) { ramp = v; way = 0; } };
  // It catches at the top, so that the whole way is done.
  const setWay = (v) => { way = v > ramp - 0.06 ? ramp : limit(v, 0, ramp); };
  stage.drawn(draw);
  stage.numbers(() => `[c:Pull] ${is(pull(), 0)} N | Distance ${is(way, 1)} m | [e:Work] ${is(work(), 0)} J`);
  stage.handle({
    at: () => { const p = place(); return [p.x, p.y]; },
    to: (x, y) => { const p = place(); setWay(way + ((x - p.x) * p.ux + (y - p.y) * p.uy) / M); },
    axes: [{ label: 'Crate, up the ramp', min: 0, max: 1, step: 0.05, get: () => way / ramp, set: (v) => setWay(v * ramp), say: (v) => `${say(v * ramp, 1)} m of ${say(ramp)} m` }],
  });
  stage.handle({
    at: () => [footX(), GROUND + 34], way: 'sideways', to: (x) => setRamp(Math.hypot((TOP - x) / M, HIGH) * (x < TOP ? 1 : 0)),
    axes: [{ label: 'Length of the ramp', min: SHORT, max: LONG, step: 0.5, get: () => ramp, set: setRamp, say: (v) => `${say(v)} m` }],
  });
  const up = (m) => () => ramp === m && way === ramp, solve = (m) => () => { setRamp(m); way = ramp; stage.update(); };
  const film = (m) => async (f) => { if (ramp !== m) await f.set(1, m); await f.set(0, 1); };
  return { checks: { up: up(2), half: up(4), least: up(6) }, solve: { up: solve(2), half: solve(4), least: solve(6) }, film: { up: film(2), half: film(4), least: film(6) } };
});
