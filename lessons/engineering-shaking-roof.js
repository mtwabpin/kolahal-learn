// A house with one heavy roof on four columns: a mass on a spring. A finger pulls the roof aside and lets go, and the trace shows how long a swing takes.
visual('engineering-shaking-roof', (stage) => {
  // Four square columns of concrete, 3 m high and held stiffly at both ends: each pushes back with 12 E I / h³. [size] is how far the roof was pulled, in cm.
  const E = 30e9, HIGH = 3, LOSS = 0.02, END = 3, MOST = 3;
  let mass = 40, thick = 20, pull = 0, size = 2, time = END, freed = false, dragged = false;
  const stiff = () => 4 * 12 * E * (thick / 100) ** 4 / 12 / HIGH ** 3, beat = () => Math.sqrt(stiff() / (mass * 1000)), period = () => TAU / beat();
  const swing = (t) => size * Math.exp(-LOSS * beat() * t) * Math.cos(beat() * t);

  const svg = stage.svg(360, 236, 'A house with a heavy roof on columns, pulled aside, and the trace of its swing over three seconds');
  const X = 92, HALF = 52, GROUND = 224, UNDER = 98, PX = 11;
  svg.add('path', { d: `M6 ${GROUND}H178`, class: 'f heavy' });
  const still = svg.add('path', { d: `M${X - HALF} ${GROUND}V${UNDER}H${X + HALF}V${GROUND}`, class: 'f dashed' });
  const columns = [-1, 1].map(() => svg.add('path', { class: 'b', style: 'stroke-linecap:butt' })), roof = svg.add('rect', { width: 2 * HALF + 18, rx: 3, class: 'a area' });
  const weight = svg.add('text', { class: 'a strong middle' }), spring = svg.arrow('c heavy');
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const plot = stage.plot({ svg, x: [0, END], y: [-3.4, 3.4], box: [214, 36, 350, 192], xStep: 1, yStep: 1, numbers: false });
  for (const v of [0, 1, 2, 3]) svg.add('text', { x: plot.X(v) - (v === 3 ? 6 : 0), y: 210, class: 'middle' }, v === 3 ? '3 s' : String(v));
  for (const v of [-3, 0, 3]) svg.add('text', { x: 208, y: plot.Y(v) + 5, class: 'end' }, v === 3 ? '3 cm' : say(v));
  const trace = plot.curve(swing, 'e', 0, END), dot = svg.add('circle', { r: 5, class: 'e dot' });
  const span = svg.add('path', { class: 'd bold' }), name = svg.add('text', { class: 'd strong' });
  const now = () => (freed && time < END ? swing(time) : pull);
  function draw() {
    if (dragged && !stage.held) { dragged = false; if (Math.abs(pull) >= 0.5) letGo(); else pull = 0; }
    const u = now(), x = X + u * PX, high = 14 + mass * 0.2;
    columns.forEach((c, i) => { const b = X + (i ? HALF : -HALF); svg.set(c, { d: `M${b} ${GROUND}C${b} ${GROUND - 62} ${b + u * PX} ${UNDER + 62} ${b + u * PX} ${UNDER}`, style: `stroke-linecap:butt;stroke-width:${thick * 0.45}` }); });
    svg.set(roof, { x: x - HALF - 9, y: UNDER - high, height: high });
    svg.set(weight, { x, y: UNDER - high / 2 + 5 }, `${say(mass)} t`);
    svg.show(still, Math.abs(u) > 0.3);
    const f = stiff() * u / 1e5; // in kN
    spring.to(x, UNDER + 22, x - Math.sign(f) * Math.min(95, Math.abs(f) * 0.12 + 8) * (Math.abs(f) > 2 ? 1 : 0), UNDER + 22, 12);
    for (const e of grip) svg.set(e, { cx: x, cy: 28 });
    trace.redo(swing, 0, END);
    svg.show(dot, freed && time < END);
    svg.set(dot, { cx: plot.X(time), cy: plot.Y(swing(time)) });
    const T = period(), end = plot.X(T), s = Math.sign(size) || 1, y = 18;
    svg.set(span, { d: `M${plot.X(0)} ${y - 6}v12M${plot.X(0)} ${y}H${end}M${end} ${y - 6}v12` });
    svg.set(name, { x: end + 8, y: y + 5 }, `T = ${T.toFixed(2)} s`);
  }
  const motion = stage.motion((s) => { time += s; if (time >= END) { time = END; motion.rest(); } stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `1 cm aside takes [c:${say(stiff() / 1e5, 0)} kN] | One swing ${period().toFixed(2)} s`);
  const lean = (v) => { motion.rest(); [pull, freed, time] = [limit(snap(v, 0.25), -MOST, MOST), false, END]; };
  function letGo() {
    if (Math.abs(pull) < 0.5) pull = size;
    [size, pull, freed, time] = [pull, 0, true, 0];
    if (stage.calm) time = END; else motion.go();
  }
  stage.handle({ at: () => [X + now() * PX, 28], way: 'sideways', to: (x) => { lean((x - X) / PX); dragged = true; }, axes: [{ label: 'How far the roof is pulled aside', min: -MOST, max: MOST, step: 0.5, get: () => pull, set: lean, say: (v) => `${say(v, 1)} cm` }] });
  // A finger lets go by itself. The button is for a pull with the keyboard.
  const release = stage.buttons([['Let go', letGo]]), look = () => release.show(Math.abs(pull) >= 0.5 && !stage.held);
  stage.again.push(look);
  look();
  stage.slider({ label: 'Roof', color: 'a', min: 40, max: 160, step: 10, get: () => mass, set: (v) => { mass = v; }, say: (v) => `${say(v)} t` });
  stage.slider({ label: 'Columns', color: 'b', min: 15, max: 30, step: 1, get: () => thick, set: (v) => { thick = v; }, say: (v) => `${say(v)} cm thick` });
  const put = (m, b) => () => { mass = m; thick = b; stage.update(); };
  return {
    checks: { free: () => freed, heavy: () => mass === 160 && thick === 20, stiff: () => mass === 160 && thick >= 28 },
    solve: { free: () => { pull = 2.5; letGo(); stage.update(); }, heavy: put(160, 20), stiff: put(160, 28) },
    film: { free: async (film) => { await film.set(0, 2.5); await film.press('Let go', 2.2); } },
  };
});
