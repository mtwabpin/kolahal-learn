// Decibels: a person walks away from loudspeakers, and more of them are put up. Below is the scale, where each step of 10 dB is ten times the power.
visual('physics-loud-street', (stage) => {
  const ONE = 80; // dB of one loudspeaker at 1 m
  let many = 1, far = 5; // m
  const level = (n = many, d = far) => ONE + 10 * Math.log10(n) - 20 * Math.log10(d);

  const W = 360, H = 262, X0 = 46, M = 14.4, X = (d) => X0 + d * M, GROUND = 116, HEAD = 54, DB = (v) => 16 + v * 3.1, SCALE = 190;
  const svg = stage.svg(W, H, 'Loudspeakers on the left and a person who can walk away from them. Below it a scale of decibels');
  // Fainter with each step: the same sound is spread wider.
  for (let i = 0; i < 7; i++) { const r = 24 + i * 46, h = Math.min(r * 0.4, 42), x = round(X0 - 8 + Math.sqrt(r * r - h * h), 1); svg.add('path', { d: `M${x} ${round(66 - h, 1)}A${r} ${r} 0 0 1 ${x} ${round(66 + h, 1)}`, class: 'b bold', style: `stroke-opacity:${round(0.85 / (i + 1) + 0.1)}` }); }
  svg.add('line', { x1: 4, x2: W - 4, y1: GROUND, y2: GROUND, class: 'f bold' });
  for (const d of [1, 5, 10, 15, 20]) { svg.add('line', { x1: X(d), x2: X(d), y1: GROUND, y2: GROUND + 5, class: 'axis' }); svg.add('text', { x: X(d), y: GROUND + 19, class: 'middle' }, d === 20 ? '20 m' : d); }
  const boxes = Array.from({ length: 10 }, (_, i) => {
    const x = 6 + (i % 2) * 17, y = GROUND - 17 - Math.floor(i / 2) * 18;
    return [svg.add('rect', { x, y, width: 15, height: 16, rx: 3, class: 'b area' }), svg.add('circle', { cx: x + 7.5, cy: y + 8, r: 4, class: 'b solid' })];
  });
  const person = svg.add('path', { class: 'c heavy' }), halo = svg.add('circle', { cy: HEAD, r: 14, class: 'c halo' }), grip = svg.add('circle', { cy: HEAD, r: 8, class: 'c grip' });
  svg.add('line', { x1: DB(0), x2: DB(105), y1: SCALE, y2: SCALE, class: 'f heavy' });
  for (let v = 0; v <= 100; v += 10) svg.add('line', { x1: DB(v), x2: DB(v), y1: SCALE - 6, y2: SCALE + 6, class: 'axis' });
  for (const [v, sound, power] of [[0, '', '× 1'], [30, 'whisper', '× 1000'], [60, 'talk', '× 1 million'], [90, 'mower', '× 1 billion']]) {
    svg.add('text', { x: DB(v), y: SCALE + 22, class: 'middle' }, v ? `${v} dB` : '0');
    if (sound) svg.add('text', { x: DB(v), y: SCALE + 39, class: 'middle' }, sound);
    svg.add('text', { x: v ? DB(v) : 6, y: SCALE + 60, class: v ? 'b middle' : 'b' }, power);
  }
  const now = svg.add('path', { class: 'c solid' }), tells = svg.add('text', { y: SCALE - 23, class: 'c strong middle' });
  function draw() {
    boxes.forEach((pair, i) => pair.forEach((e) => svg.show(e, i < many)));
    const x = X(far), p = DB(level());
    svg.set(person, { d: `M${x} ${HEAD + 9}V${GROUND - 24}M${x} ${HEAD + 18}l-8 14M${x} ${HEAD + 18}l8 14M${x} ${GROUND - 24}l-6 22M${x} ${GROUND - 24}l6 22` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(now, { d: `M${round(p, 1)} ${SCALE - 4}l-7 -14h14Z` });
    svg.set(tells, { x: p }, `${say(level(), 0)} dB`);
  }
  stage.drawn(draw);
  stage.numbers(() => `${many} ${many === 1 ? 'loudspeaker' : 'loudspeakers'} | ${say(far)} m away | [c:${say(level(), 0)} dB]`);
  const walk = (v) => { far = snap(limit(v, 1, 20), 0.5); };
  stage.handle({
    at: () => [X(far), HEAD], way: 'sideways', to: (x) => walk((x - X0) / M),
    axes: [{ label: 'Distance from the loudspeakers', min: 1, max: 20, step: 0.5, get: () => far, set: walk, say: (v) => `${say(v)} meters` }],
  });
  stage.stepper({ label: 'Loudspeakers', color: 'b', min: 1, max: 10, get: () => many, set: (v) => { many = v; } });
  const set = (n, d) => () => { [many, far] = [n, d]; stage.update(); };
  return {
    checks: { ten: () => many === 10 && far === 5, twice: () => many === 1 && far === 10, ninety: () => level() >= 89.9 },
    solve: { ten: set(10, 5), twice: set(1, 10), ninety: set(10, 1) },
  };
});
