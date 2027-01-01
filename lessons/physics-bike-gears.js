// The back wheel of a bicycle, its chain and two gears. A finger turns the pedals once around: how far does the bicycle get, and how hard does the wheel push?
visual('physics-bike-gears', (stage) => {
  const FRONT = [20, 40], BACK = [10, 20, 40], FOOT = 200, CRANK = 0.16, WHEEL = 0.32, AROUND = 2; // teeth, newtons, meters; the wheel is 2 m around
  let front = 1, back = 2, turn = 0;
  const ratio = () => FRONT[front] / BACK[back]; // turns of the wheel for one of the pedals
  /** The torque at the pedals gets smaller by the ratio at the wheel, which pushes at the distance of its rim. */
  const push = () => FOOT * CRANK / ratio() / WHEEL, way = () => turn * ratio() * AROUND;

  const W = 360, H = 284, CY = 98, BX = 98, FX = 236, RIM = 84, ARM = 42, TOOTH = 0.85, ROAD = CY + RIM, N = 0.35, X0 = 22, M = 39.5, LINE = 252;
  const svg = stage.svg(W, H, 'The back wheel of a bicycle with a gear, a chain, and the pedals with another gear. Below, how far it goes');
  const road = svg.add('path', { class: 'f' });
  svg.add('path', { d: `M4 ${ROAD}H${W - 4}`, class: 'axis' });
  const wheel = svg.group();
  wheel.add('circle', { r: RIM - 3, class: 'f', style: 'stroke-width:5' });
  for (let k = 0; k < 8; k++) wheel.add('path', { d: `M0 0L${round((RIM - 6) * Math.cos(k * TAU / 8))} ${round((RIM - 6) * Math.sin(k * TAU / 8))}`, class: k ? 'f' : 'd heavy', style: k ? 'stroke-opacity:.5' : '' });
  svg.add('path', { d: `M${BX} ${CY}H${FX}`, class: 'f heavy', style: 'stroke-opacity:.5' });
  const gears = ['d', 'a'].map((c) => { const g = svg.group(); return { g, body: g.add('path', { class: `${c} area` }) }; });
  const chain = svg.add('path', { class: 'f', style: 'stroke-width:4;stroke-dasharray:5 3' });
  const arm = svg.add('path', { class: 'a heavy' }), foot = svg.arrow('c bold'), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  svg.add('circle', { cx: FX, cy: CY, r: 4, class: 'a solid' });
  svg.add('text', { x: FX + 62, y: 24, class: 'c middle' }, `foot ${FOOT} N`);
  const drive = svg.arrow('c heavy'), driveText = svg.add('text', { y: ROAD + 21, class: 'c strong' });
  // How far it goes, on a line of 8 m.
  svg.add('path', { d: `M${X0} ${LINE}H${X0 + 8 * M}`, class: 'axis' });
  for (let m = 0; m <= 8; m++) {
    svg.add('path', { d: `M${X0 + m * M} ${LINE - 4}v8`, class: 'axis' });
    svg.add('text', { x: X0 + m * M, y: LINE + 21, class: 'middle' }, m < 8 ? m : '8 m');
  }
  const gone = svg.add('path', { class: 'd heavy', style: 'stroke-width:6' }), dot = svg.add('circle', { cy: LINE, r: 7, class: 'd dot' });

  /** A gear's outline around 0. */
  function outline(n) {
    const r = n * TOOTH, part = TAU / n, p = (k, a) => `${round(k * Math.cos(a))} ${round(k * Math.sin(a))}`;
    return `M${Array.from({ length: n }, (_, i) => [[r - 2.5, -0.3], [r + 2.5, -0.12], [r + 2.5, 0.12], [r - 2.5, 0.3]].map(([k, off]) => p(k, (i + off) * part)).join('L')).join('L')}Z`;
  }
  const angle = () => turn * TAU - TAU / 4, pedal = () => [FX + ARM * Math.cos(angle()), CY + ARM * Math.sin(angle())];
  function draw() {
    const [b, f] = [BACK[back], FRONT[front]], [rb, rf] = [b * TOOTH, f * TOOTH], degrees = turn * 360;
    svg.set(gears[0].body, { d: outline(b) });
    svg.set(gears[1].body, { d: outline(f) });
    svg.set(gears[0].g.root, { transform: `translate(${BX} ${CY}) rotate(${round(degrees * ratio())})` });
    svg.set(gears[1].g.root, { transform: `translate(${FX} ${CY}) rotate(${round(degrees)})` });
    svg.set(wheel.root, { transform: `translate(${BX} ${CY}) rotate(${round(degrees * ratio() - 90)})` });
    // The chain touches both gears: its upper and lower runs are the two lines that lie on both circles.
    const nx = (rb - rf) / (FX - BX), ny = Math.sqrt(1 - nx * nx), at = (x, r, side) => `${round(x + r * nx)} ${round(CY + side * r * ny)}`;
    svg.set(chain, { d: `M${at(BX, rb, -1)}L${at(FX, rf, -1)}A${rf} ${rf} 0 ${rf > rb ? 1 : 0} 1 ${at(FX, rf, 1)}L${at(BX, rb, 1)}A${rb} ${rb} 0 ${rb > rf ? 1 : 0} 1 ${at(BX, rb, -1)}`, 'stroke-dashoffset': -(turn * TAU * rf) % 8 });
    const [px, py] = pedal(), a = angle();
    svg.set(arm, { d: `M${FX} ${CY}L${px} ${py}` });
    for (const e of [halo, grip]) svg.set(e, { cx: px, cy: py });
    foot.to(px - Math.sin(a) * 15, py + Math.cos(a) * 15, px - Math.sin(a) * (15 + FOOT * N * 0.6), py + Math.cos(a) * (15 + FOOT * N * 0.6));
    const l = 12 + push() * N;
    drive.to(BX, ROAD + 16, BX + l, ROAD + 16);
    svg.set(driveText, { x: BX + l + 8 }, `${push()} N`);
    // Marks on the road go by.
    const shift = (way() * RIM / WHEEL) % 40;
    svg.set(road, { d: Array.from({ length: 10 }, (_, k) => k * 40 - shift).filter((x) => x > 4 && x < W - 12).map((x) => `M${round(x)} ${ROAD}l-6 7`).join('') });
    svg.set(gone, { d: `M${X0} ${LINE}H${X0 + way() * M}` });
    svg.set(dot, { cx: X0 + way() * M });
  }
  const setTurn = (v) => { turn = v > 0.985 ? 1 : limit(v, 0, 1); };
  stage.drawn(draw);
  stage.numbers(() => `Turns: [a:pedals] ${say(turn)}, [d:wheel] ${say(turn * ratio())} | [d:Distance] ${say(way(), 1)} m`);
  stage.handle({
    at: pedal,
    to: (x, y) => { let by = Math.atan2(y - CY, x - FX) - angle(); by -= Math.round(by / TAU) * TAU; setTurn(turn + by / TAU); },
    axes: [{ label: 'Pedals', min: 0, max: 1, step: 0.05, get: () => turn, set: setTurn, say: (v) => `${say(v)} turns` }],
  });
  stage.stepper({ label: 'Teeth at the pedals', color: 'a', min: 0, max: 1, get: () => front, set: (i) => { if (i !== front) { front = i; turn = 0; } }, say: (i) => `${FRONT[i]}` });
  stage.stepper({ label: 'Teeth at the wheel', color: 'd', min: 0, max: 2, get: () => back, set: (i) => { if (i !== back) { back = i; turn = 0; } }, say: (i) => `${BACK[i]}` });
  const done = (r) => () => ratio() === r && turn === 1, solve = (f, b) => () => { [front, back, turn] = [f, b, 1]; stage.update(); };
  const film = (f, b) => async (m) => { if (front !== f) await m.set(1, f); if (back !== b) await m.set(2, b); await m.set(0, 1); };
  return {
    checks: { far: done(4), hill: done(0.5), four: done(2) },
    solve: { far: solve(1, 0), hill: solve(0, 2), four: solve(1, 1) },
    film: { far: film(1, 0), hill: film(0, 2), four: film(1, 1) },
  };
});
