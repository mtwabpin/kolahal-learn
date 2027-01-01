// Grain runs on a belt into a bin. The gate that lets it out obeys the level in the bin, but what it lets out arrives only after the way along the belt.
visual('engineering-feedback-belt', (stage) => {
  // level' = flow(t - late) - USED, flow = USED + gain (WANTED - level), and a gate can't open beyond 0 to 0.6. Meters and seconds.
  const USED = 0.3, WANTED = 1, LOW = 0.7, END = 50, STEP = 0.02, LIMIT = Math.PI / 2, MOST = 0.6;
  let late = 1.5, gain = 0.4, t = 9, sliding = false, levels = [], flows = [];
  /** The whole story after the level was 0.3 m too low. */
  function run() {
    let y = LOW;
    const n = Math.round(late / STEP), open = (v) => limit(USED + gain * (WANTED - v), 0, MOST);
    levels = [y];
    flows = [open(y)];
    for (let k = 0; k < END / STEP; k++) {
      y = limit(y + ((k >= n ? flows[k - n] : open(LOW)) - USED) * STEP, 0, 2);
      levels.push(y);
      flows.push(open(y));
    }
  }
  run();
  const level = (s = t) => levels[limit(Math.round(s / STEP), 0, levels.length - 1)], flow = (s) => flows[limit(Math.round(s / STEP), 0, flows.length - 1)];
  const sum = () => gain * late, ends = () => (sum() >= LIMIT ? 2 : sum() > 0.401 ? 1 : 0);

  const W = 360, H = 324, BELT = 74, BIN = [272, 346], FLOOR = 176, M = 34, PX = 36, svg = stage.svg(W, H, 'A gate lets grain onto a belt that carries it to a bin, and below it the level in the bin over time');
  const grain = svg.add('path', { class: 'b solid plain' }), fall = svg.add('path', { class: 'b', style: 'stroke-linecap:butt' });
  svg.add('path', { d: `M22 ${BELT}H282M22 ${BELT + 16}H282M22 ${BELT}a8 8 0 0 0 0 16M282 ${BELT}a8 8 0 0 1 0 16`, class: 'f bold' });
  const wheels = Array.from({ length: 6 }, (_, k) => svg.add('path', { class: 'f' }));
  const full = svg.add('path', { class: 'b area plain' }), top = svg.add('path', { class: 'a heavy' });
  svg.add('path', { d: `M${BIN[0]} ${FLOOR - 70}V${FLOOR}H${BIN[1]}V${FLOOR - 70}`, class: 'f heavy' });
  svg.add('path', { d: `M${BIN[0] + 3} ${FLOOR - M}H${BIN[1] - 3}`, class: 'd dashed' });
  const hopper = svg.add('path', { class: 'e area' }), halo = svg.add('circle', { cy: 30, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 30, r: 8, class: 'e grip' });
  const wire = svg.add('path', { class: 'a dashed' }), way = svg.arrow('f'), wait = svg.add('text', { y: 120, class: 'middle strong' });
  const plot = stage.plot({ svg, x: [0, END], y: [0.3, 1.7], box: [34, 212, 350, 308], xStep: 10, yStep: 0.5, numbers: false });
  svg.add('text', { x: 29, y: plot.Y(1) + 4, class: 'end' }, '1 m');
  svg.add('text', { x: 350, y: 322, class: 'end' }, '50 s');
  svg.add('text', { x: 34, y: 205, class: 'a' }, 'level in the bin');
  const verdict = svg.add('text', { x: 350, y: 205, class: 'end strong' });
  plot.inside.add('path', { d: `M34 ${plot.Y(1)}H350`, class: 'd dashed' });
  const curve = plot.points([], 'a bold'), dot = plot.inside.add('circle', { r: 5, class: 'a dot' });
  const gate = () => BIN[0] + 10 - late * PX;

  function draw() {
    const x = gate(), y = FLOOR - level() * M;
    // How thick the grain lies at a place of the belt is what the gate let out when it passed below.
    const list = Array.from({ length: 41 }, (_, k) => { const s = late * k / 40; return `L${round(x + s * PX, 1)} ${round(BELT - 1 - flow(Math.max(0, t - s)) * 38, 1)}`; });
    svg.set(grain, { d: `M${round(x, 1)} ${BELT - 1}${list.join('')}V${BELT - 1}Z` });
    const q = flow(Math.max(0, t - late));
    svg.show(fall, q > 0.01);
    svg.set(fall, { d: `M${BIN[0] + 16} ${BELT - 1}V${round(Math.max(BELT, y), 1)}`, style: `stroke-linecap:butt;stroke-width:${round(q * 30, 1)};stroke-opacity:.7` });
    wheels.forEach((w, k) => { const cx = 24 + k * 51, a = t * 3 + k; svg.set(w, { d: `M${cx - 6} ${BELT + 8}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M${cx} ${BELT + 8}l${round(6 * Math.cos(a), 1)} ${round(6 * Math.sin(a), 1)}` }); });
    svg.set(full, { d: `M${BIN[0]} ${round(y, 1)}H${BIN[1]}V${FLOOR}H${BIN[0]}Z` });
    svg.set(top, { d: `M${BIN[0] + 3} ${round(y, 1)}H${BIN[1] - 3}` });
    svg.set(hopper, { d: `M${x - 20} 12H${x + 20}L${x + 7} 48H${x - 7}Z` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(wire, { d: `M${BIN[1]} ${round(y, 1)}H354V6H${round(x + 20, 1)}` });
    way.to(x, 99, BIN[0] + 10, 99, 9);
    svg.set(wait, { x: limit((x + BIN[0]) / 2, 50, 226) }, `${say(late)} s late`);
    const e = ends();
    svg.set(verdict, { class: `${'dbc'[e]} end strong` }, ['no swing', 'the swings die away', 'it keeps swinging'][e]);
    curve.redo(levels.filter((_, k) => k % 15 === 0).map((v, k) => [k * 15 * STEP, v]));
    svg.set(dot, { cx: plot.X(t), cy: plot.Y(level()) });
  }
  stage.motion((s) => { t = t >= END ? 0 : Math.min(END, t + s * 4); draw(); });
  stage.drawn(draw);
  stage.numbers(() => `gain · delay = ${say(gain)} · ${say(late)} ${is(sum())}`);
  const move = (v) => { late = limit(snap(v, 0.25), 0.5, 6.5); run(); };
  stage.handle({ at: () => [gate(), 30], way: 'sideways', to: (x) => move((BIN[0] + 10 - x) / PX), axes: [{ label: 'How late the grain arrives', min: 0.5, max: 6.5, step: 0.25, get: () => late, set: move, say: (v) => `${say(v)} seconds` }] });
  stage.slider({ label: 'Gain of the gate', color: 'e', min: 0.05, max: 1, step: 0.05, get: () => gain, set: (v) => { gain = snap(v, 0.05); run(); }, say: (v) => `${say(v)} per second` });
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  const still = () => !stage.held && !sliding, solve = (l, g) => () => { late = l; gain = g; run(); stage.update(); };
  return {
    checks: { swings: () => still() && gain === 0.4 && ends() === 2, gentle: () => still() && late >= 3.9 && ends() === 0, near: () => still() && gain === 0.4 && ends() === 0 },
    solve: { swings: solve(4, 0.4), gentle: solve(4, 0.1), near: solve(1, 0.4) },
  };
});
