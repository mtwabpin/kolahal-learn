// Ultrasound looks into a block of steel: a finger slides the probe over it, each place gives an echo after some time, and the echoes make a picture of
// what is inside. In a pipe, water that moves changes the frequency of the echo, except when it is met from the side.
visual('engineering-physics-echo-probe', (stage) => {
  const W = 360, H = 306, X0 = 20, MM = 2, LONG = 160, TOP = 50, THICK = 50, STEEL = 5.9, CELLS = 80; // px for a millimeter, mm, and mm in a microsecond
  const FLAWS = [[38, 54, 20], [100, 124, 35]]; // from, to and depth, in mm
  const SOUND = 1480, TONE = 2000; // m/s in water, and kHz
  let pipe = 0, probe = 4, angle = 60, speed = 1, flow = 0;
  const seen = Array(CELLS).fill(0);
  const deep = (x) => FLAWS.find(([a, b]) => x >= a && x <= b)?.[2] ?? THICK, after = () => 2 * deep(probe) / STEEL;
  const shift = () => 2 * TONE * speed * Math.cos(angle / 360 * TAU) / SOUND, still = () => Math.abs(shift()) < 1e-9; // kHz
  const look = (x) => { const i = limit(Math.floor(x / 2), 0, CELLS - 1); seen[i] = deep(i * 2 + 1); };
  const slide = (x) => { const to = limit(snap(x, 2), 4, LONG - 4), by = Math.sign(to - probe); for (let p = probe; by && p !== to; p += by) look(p); probe = to; for (const d of [-4, -2, 0, 1, 3]) look(probe + d); };
  slide(probe);
  const svg = stage.svg(W, H, 'A probe on a block of steel, and below it the echoes against time');
  const block = svg.group(), tube = svg.group();
  block.add('rect', { x: X0, y: TOP, width: LONG * MM, height: THICK * MM, class: 'f area', style: 'fill-opacity:.35' });
  const clear = block.add('path', { class: 'plain', style: 'fill:var(--card);fill-opacity:.8' }), marks = block.add('path', { class: 'e', style: 'stroke-width:5;stroke-linecap:butt' });
  block.add('rect', { x: X0, y: TOP, width: LONG * MM, height: THICK * MM, class: 'f bold' });
  block.add('text', { x: X0 + LONG * MM, y: TOP + THICK * MM + 17, class: 'end' }, 'steel, 50 mm thick');
  const beam = block.add('path', { class: 'b bold' });
  const time = stage.plot({ svg: block, x: [0, 20], y: [0, 1.2], box: [20, 186, 340, 278], xStep: 5, yStep: 2, xName: 'µs', numbers: true });
  const first = time.inside.add('path', { class: 'f solid plain' }), echo = time.inside.add('path', { class: 'c area bold' }), named = block.add('text', { class: 'c strong' });
  const PY = 116, PR = 24, FAR = 92, CX = 180;
  tube.add('rect', { x: 12, y: PY - PR, width: 336, height: 2 * PR, class: 'a area plain' });
  tube.add('path', { d: `M12 ${PY - PR}H348M12 ${PY + PR}H348`, class: 'f heavy' });
  const ray = tube.add('path', { class: 'b bold dashed' }), bits = tube.add('path', { class: 'a solid plain' }), stream = tube.arrow('a heavy');
  const A = 232, kilo = (v) => CX + v * 30;
  tube.add('path', { d: `M${kilo(-5)} ${A}H${kilo(5)}${[-4, -2, 0, 2, 4].map((v) => `M${kilo(v)} ${A - 5}v10`).join('')}`, class: 'f' });
  for (const v of [-4, -2, 0, 2, 4]) tube.add('text', { x: kilo(v), y: A + 22, class: 'middle' }, v > 0 ? `+${v}` : say(v));
  tube.add('text', { x: kilo(-5), y: A - 18, class: '' }, 'echo lower');
  tube.add('text', { x: kilo(5), y: A - 18, class: 'end' }, 'echo higher');
  tube.add('text', { x: CX, y: A + 44, class: 'middle' }, 'change in kHz, of 2000 kHz sent');
  const bar = tube.arrow('c heavy'), zero = tube.add('circle', { cx: CX, cy: A, r: 6, class: 'c dot' });
  const head = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  head.add('rect', { x: -12, y: -20, width: 24, height: 32, rx: 4, class: 'b area bold' });
  const place = () => (pipe ? [CX + FAR * Math.cos(angle / 360 * TAU), PY - FAR * Math.sin(angle / 360 * TAU)] : [X0 + probe * MM, TOP - 14]);
  const peak = (t, tall) => `M${round(time.X(t - 0.35), 1)} ${time.Y(0)}L${round(time.X(t), 1)} ${time.Y(tall)}L${round(time.X(t + 0.35), 1)} ${time.Y(0)}Z`;
  function draw() {
    const [x, y] = place();
    svg.show(block, !pipe);
    svg.show(tube, !!pipe);
    svg.set(head.root, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${pipe ? 90 - angle : 0})` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    if (!pipe) {
      const at = (i) => X0 + i * 2 * MM;
      svg.set(clear, { d: seen.map((d, i) => (d ? `M${at(i)} ${TOP}h4v${THICK * MM}h-4Z` : '')).join('') || 'M0 0' });
      svg.set(marks, { d: seen.map((d, i) => (d ? `M${at(i)} ${TOP + d * MM - (d === THICK ? 3 : 0)}h4` : '')).join('') || 'M0 0' });
      svg.set(beam, { d: `M${x} ${TOP}V${TOP + deep(probe) * MM - 4}` });
      svg.set(first, { d: peak(0.35, 1) });
      svg.set(echo, { d: peak(after(), deep(probe) === THICK ? 0.9 : 0.7) });
      const t = after();
      svg.set(named, { x: time.X(t) + (t > 14 ? -10 : 10), y: 218, class: `c strong ${t > 14 ? 'end' : ''}` }, `${say(t, 1)} µs`);
      return;
    }
    svg.set(ray, { d: `M${round(x + (CX - x) * 0.15, 1)} ${round(y + (PY - y) * 0.15, 1)}L${CX} ${PY}` });
    svg.set(bits, { d: Array.from({ length: 12 }, (_, i) => { const px = 20 + (i * 320 / 12 + flow) % 320, py = PY - 16 + (i * 7 % 12) * 2.9; return `M${round(px - 2.5, 1)} ${round(py, 1)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0`; }).join('') });
    stream.to(26, PY + PR + 16, 26 + speed * 45, PY + PR + 16);
    bar.to(CX, A, kilo(shift()), A);
    svg.show(zero, Math.abs(shift()) < 0.1);
  }
  const run = stage.motion((s) => { if (speed) { flow = (flow + s * speed * 50) % 320; draw(); } }, { go: false });
  const turn = (v) => { angle = limit(snap(v, 5), 30, 150); };
  stage.drawn(draw);
  const holds = [
    stage.handle({ at: place, way: 'sideways', to: (x) => slide((x - X0) / MM), axes: [{ label: 'Place of the probe', min: 4, max: LONG - 4, step: 2, get: () => probe, set: slide, say: (v) => `${v} mm` }] }),
    stage.handle({ at: place, to: (x, y) => turn(Math.atan2(Math.max(1, PY - y), x - CX) * 360 / TAU), axes: [{ label: 'Angle between the sound and the water', min: 30, max: 150, step: 5, get: () => angle, set: turn, say: (v) => `${v}°` }] }),
  ];
  stage.numbers(() => {
    if (pipe) return `Angle **${angle}°** | water ${say(speed, 1)} m/s | echo ${still() ? 'unchanged' : `${shift() > 0 ? '+' : '−'}${say(Math.abs(shift()))} kHz`}`;
    return `Echo after **${say(after(), 1)} µs** | sound in steel: 5.9 mm in 1 µs`;
  });
  const tap = stage.slider({ label: 'Speed of the water', color: 'a', min: 0, max: 2, step: 0.5, get: () => speed, set: (v) => { speed = v; }, say: (v) => `${say(v, 1)} m/s` });
  const choose = (i) => { pipe = i; holds[0].show(!i); holds[1].show(!!i); tap.show(!!i); if (i && !stage.calm) run.go(); else run.rest(); };
  choose(0);
  stage.choice({ label: 'What is looked into', options: ['Block of steel', 'Pipe with water'], get: () => pipe, set: choose });
  const go = (a, v) => () => { choose(1); angle = a; speed = v; stage.update(); };
  return {
    checks: { scan: () => !pipe && seen.every(Boolean), deeper: () => !pipe && deep(probe) === 35, lower: () => !!pipe && shift() < -0.5, side: () => !!pipe && speed > 0 && still() },
    solve: {
      scan: () => { choose(0); slide(4); slide(LONG - 4); stage.update(); }, deeper: () => { choose(0); slide(112); stage.update(); },
      lower: go(130, 1), side: go(90, 1),
    },
    film: { scan: async (f) => { await f.set(0, 4); await f.set(0, LONG - 4); } },
  };
});
