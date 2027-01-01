// A piezo crystal between two metal layers. Squeezed, it gives a voltage. With an alternating voltage it swings, and strongly only when half a wave fits
// into its thickness. Then it sends ultrasound into the water.
visual('engineering-physics-singing-crystal', (stage) => {
  const W = 360, H = 236, LEFT = 44, MID = 132, TALL = 124, MM = 40, SOLID = 4000, WATER = 1480, LOSS = 0.06; // px for a millimeter, m/s
  let drive = 0, squeeze = 0, thick = 2, f = 2, phase = 0.9; // squeeze -1 to 1, mm, MHz
  const volts = () => 50 * squeeze; // a PZT plate of 2 mm: 25 V for each newton on a square millimeter and each millimeter
  const half = () => SOLID / f / 1000 / 2; // mm
  /** How strongly the faces swing, 1 at the lowest resonance: |tan z / z| with some loss. */
  function swing() {
    const z = Math.PI / 2 * thick / half(), y = z * LOSS, s = Math.hypot(Math.sin(z), Math.sinh(y)) / Math.hypot(Math.cos(z), Math.sinh(y));
    return limit(s / z * LOSS * (Math.PI / 2) ** 2, 0, 1);
  }
  const svg = stage.svg(W, H, 'A crystal between two metal layers, with a voltmeter, and water to its right');
  const wave = svg.add('path', { class: 'a bold' }), water = svg.add('text', { x: 350, y: MID + TALL / 2 + 22, class: 'a end' }, 'water');
  const crystal = svg.add('rect', { x: LEFT, y: MID - TALL / 2, height: TALL, class: 'b area plain' }), ions = svg.add('path', { class: 'a bold' }), plus = svg.add('path', { class: 'c bold' }), shape = svg.add('path', { class: 'e bold' });
  const layers = [0, 1].map(() => svg.add('path', { class: 'f', style: 'stroke-width:6' })), signs = [0, 1].map(() => svg.add('text', { class: 'strong middle', y: MID - TALL / 2 - 10 }));
  const meter = svg.group();
  meter.add('circle', { cx: 274, cy: 104, r: 46, class: 'f bold' });
  for (const [v, x, y] of [['−50', 250, 88], ['0', 274, 74], ['50', 298, 88]]) meter.add('text', { x, y: y + 6, class: 'middle' }, v);
  meter.add('circle', { cx: 274, cy: 126, r: 4, class: 'f solid' });
  const needle = meter.add('path', { class: 'c heavy' }), shown = meter.add('text', { x: 274, y: 174, class: 'c strong middle' });
  const size = svg.add('path', { class: 'f' }), sized = svg.add('text', { y: MID + TALL / 2 + 36, class: 'middle' });
  const halo = svg.add('circle', { cy: MID, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'e grip' });
  const face = () => LEFT + (drive ? thick * MM : 2 * MM - squeeze * 14);
  function draw() {
    const a = drive ? swing() : 0, beat = Math.cos(phase), shake = a * beat * 6, x1 = LEFT - shake, x2 = face() + shake, wide = x2 - x1;
    svg.set(crystal, { x: x1, width: wide });
    [x1 - 3, x2 + 3].forEach((x, i) => svg.set(layers[i], { d: `M${round(x, 1)} ${MID - TALL / 2}V${MID + TALL / 2}` }));
    svg.show(meter, !drive);
    for (const e of [ions, plus]) svg.show(e, !drive);
    for (const e of [wave, water, shape, size, sized]) svg.show(e, !!drive);
    if (!drive) {
      // Rings of negative charge with the positive charge in them, which is pushed out of the middle.
      let r = '', p = '';
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) {
        const x = x1 + wide * (i + 0.5) / 3, y = MID - TALL / 2 + TALL * (k + 0.5) / 4, q = x + squeeze * 5;
        r += `M${round(x - 9, 1)} ${y}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0`;
        p += `M${round(q - 3.5, 1)} ${y}h7M${round(q, 1)} ${y - 3.5}v7`;
      }
      svg.set(ions, { d: r });
      svg.set(plus, { d: p });
      const turn = squeeze * 0.8;
      svg.set(needle, { d: `M274 126L${round(274 + 36 * Math.sin(turn), 1)} ${round(126 - 36 * Math.cos(turn), 1)}` });
      svg.set(shown, {}, `${say(volts(), 0)} V`);
    } else {
      const k = TAU / (2 * half() * MM), c = Math.max(a, 0.02) * 40, n = 24;
      // The swing inside: nothing in the middle, most at both faces when it fits.
      const most = Math.max(...Array.from({ length: n + 1 }, (_, i) => Math.abs(Math.sin(k * thick * MM * (i / n - 0.5)))), 1e-6);
      svg.set(shape, { d: Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${round(x1 + wide * i / n, 1)} ${round(MID - c * beat * Math.sin(k * thick * MM * (i / n - 0.5)) / most, 1)}`).join('') });
      const from = x2 + 6, q = TAU * f * 1000 / WATER / MM, way = 352 - from, parts = Math.max(8, Math.min(150, Math.ceil(way * q / TAU * 14)));
      svg.set(wave, { d: Array.from({ length: parts + 1 }, (_, i) => `${i ? 'L' : 'M'}${round(from + way * i / parts, 1)} ${round(MID - a * 40 * Math.cos(phase - q * way * i / parts), 1)}`).join('') });
      const low = MID + TALL / 2 + 14;
      svg.set(size, { d: `M${LEFT} ${low}H${face()}M${LEFT} ${low - 4}v8M${face()} ${low - 4}v8` });
      svg.set(sized, { x: Math.max(LEFT + 10, (LEFT + face()) / 2), y: low + 19 }, `${say(thick, 1)} mm`);
    }
    const s = drive ? (Math.cos(phase) > 0 ? 1 : -1) : Math.abs(squeeze) < 0.02 ? 0 : Math.sign(squeeze);
    signs.forEach((e, i) => { const v = i ? s : -s; svg.set(e, { x: i ? face() + 3 : LEFT - 3, class: `${v > 0 ? 'c' : v < 0 ? 'a' : 'f'} strong middle` }, v > 0 ? '+' : v < 0 ? '−' : '0'); });
    for (const e of [halo, grip]) svg.set(e, { cx: face() + 3 });
  }
  const run = stage.motion((s) => { phase = (phase + s * (1.4 + f * 0.9)) % TAU; draw(); }, { go: false });
  const press = (v) => { squeeze = limit(snap(v, 0.1), -1, 1); }, cut = (v) => { thick = limit(snap(v, 0.1), 0.4, 4); };
  stage.drawn(draw);
  const holds = [
    stage.handle({ at: () => [face() + 3, MID], way: 'sideways', to: (x) => press((LEFT + 2 * MM + 3 - x) / 14), axes: [{ label: 'Squeeze the crystal', min: -1, max: 1, step: 0.1, get: () => squeeze, set: press, say: (v) => `${say(v, 1)} newtons on each square millimeter` }] }),
    stage.handle({ at: () => [face() + 3, MID], way: 'sideways', to: (x) => cut((x - LEFT - 3) / MM), axes: [{ label: 'Thickness of the crystal', min: 0.4, max: 4, step: 0.1, get: () => thick, set: cut, say: (v) => `${say(v, 1)} mm` }] }),
  ];
  stage.numbers(() => {
    if (!drive) return `${Math.abs(squeeze) < 0.02 ? 'at rest' : squeeze > 0 ? 'squeezed' : 'pulled'} | **${say(volts(), 0)} V**`;
    return `Half a wave in the crystal: **${say(half())} mm** | swing ${say(swing() * 100, 0)}%`;
  });
  const tune = stage.slider({ label: 'Alternating voltage', color: 'c', min: 0.5, max: 5, step: 0.5, get: () => f, set: (v) => { f = v; }, say: (v) => `${say(v, 1)} MHz` });
  const choose = (i) => { drive = i; holds[0].show(!i); holds[1].show(!!i); tune.show(!!i); if (i && !stage.calm) run.go(); else run.rest(); };
  choose(0);
  stage.choice({ label: 'What is done with it', options: ['Squeeze it', 'Drive it'], get: () => drive, set: choose });
  const ring = (mhz, mm) => () => { choose(1); f = mhz; cut(mm); stage.update(); };
  return {
    checks: { press: () => !drive && volts() >= 39, fits: () => !!drive && f === 2 && swing() > 0.8, thin: () => !!drive && f === 4 && swing() > 0.8 },
    solve: { press: () => { choose(0); press(0.8); stage.update(); }, fits: ring(2, 1), thin: ring(4, 0.5) },
  };
});
