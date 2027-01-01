// A body of 4 m in the wind, and a small model of it in a tunnel. A finger shrinks the model; speed and fluid are set so that it tells the truth about the large one.
visual('engineering-lift-model', (stage) => {
  const FLUIDS = [{ name: 'Air', rho: 1.2, nu: 1.5e-5 }, { name: 'Water', rho: 1000, nu: 1e-6 }], REAL = { long: 4, v: 30 };
  let long = 2, v = 30, fluid = 0, phase = 0;
  /** Drag of a slim body, four times as long as thick, with a turbulent layer from its nose: Hoerner's formula for friction and pressure on its surface. */
  function test(l, speed, f) {
    const re = speed * l / f.nu, d = l / 4, skin = 0.074 / re ** 0.2, c = skin * (1 + 1.5 * 0.25 ** 1.5 + 7 * 0.25 ** 3) * 12;
    return { re, c, force: c * f.rho / 2 * speed * speed * Math.PI * d * d / 4 };
  }
  const real = test(REAL.long, REAL.v, FLUIDS[0]), model = () => test(long, v, FLUIDS[fluid]), honest = () => Math.abs(model().re / real.re - 1) < 0.04;
  const W = 360, H = 290, M = 74, X0 = 30, X = (m) => X0 + m * M, CY = 64;
  const svg = stage.svg(W, H, 'A large slim body, drawn faintly, and a smaller model of it in a stream. Below, bars compare both');
  const shape = (l) => { const t = l * M / 8, half = (p) => t * Math.sqrt(p) * (1 - p) ** 0.75 * 2.02, up = Array.from({ length: 41 }, (_, i) => (i / 40) ** 2); return `M${up.map((p) => `${round(X0 + p * l * M, 1)} ${round(CY - half(p), 1)}`).join('L')}L${up.slice().reverse().map((p) => `${round(X0 + p * l * M, 1)} ${round(CY + half(p), 1)}`).join('L')}Z`; };
  svg.add('path', { d: shape(4), class: 'f dashed' });
  svg.add('text', { x: W - 6, y: 127, class: 'end' }, 'the real one: 4 m, 30 m/s in air');
  const stream = svg.add('path', { style: 'stroke-width:3' }), body = svg.add('path', { class: 'e area bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // Three pairs of bars: the model's over that of the real one.
  const LEFT = 118, LONG = 170, line = svg.add('path', { d: `M${LEFT + LONG / 1.6} 134V224`, class: 'dashed' }), rows = [['Reynolds', 'number', 1.6, 1.25], ['drag', 'coefficient', 1.6, 1.6], ['force', '', 4.2, 4.2]].map(([a, b, full, most], i) => {
    const y = 142 + i * 49;
    svg.add('text', { x: 6, y: y + (b ? 9 : 18) }, a);
    if (b) svg.add('text', { x: 6, y: y + 25 }, b);
    const one = LONG / full, mine = svg.add('rect', { x: LEFT, y, height: 13, class: 'e area' });
    svg.add('rect', { x: LEFT, y: y + 16, width: one, height: 13, class: 'f area' });
    const text = svg.add('text', { y: y + 11, class: 'e' });
    svg.add('text', { x: LEFT + one + 7, y: y + 27 }, ['8 million', say(real.c, 3), `${say(real.force, 0)} N`][i]);
    return { mine, text, one, most };
  });
  const million = (n) => `${say(n / 1e6, 1)} million`;
  function draw() {
    const m = model(), ok = honest(), values = [m.re / real.re, m.c / real.c, m.force / real.force], words = [million(m.re), say(m.c, 3), m.force < 1e4 ? `${say(m.force, m.force < 10 ? 1 : 0)} N` : `${say(m.force / 1000, 0)} kN`];
    svg.set(body, { d: shape(long), class: `${ok ? 'd' : 'e'} area bold` });
    rows.forEach((row, i) => { const k = Math.min(values[i], row.most), w = Math.max(2, k * row.one); svg.set(row.mine, { width: w, class: `${ok ? 'd' : 'e'} area` }); svg.set(row.text, { x: LEFT + w + 7, class: ok ? 'd' : 'e' }, `${words[i]}${values[i] > row.most ? ' …' : ''}`); });
    const far = 10 + v * 0.3;
    svg.set(stream, { class: fluid ? 'a' : 'f', d: [-44, -30, 30, 44].map((y, n) => Array.from({ length: 5 }, (_, i) => { const x = ((i + phase + n * 0.37) % 5) / 5 * W; return `M${round(x, 1)} ${CY + y}h${round(far, 1)}`; }).join('')).join('') });
    for (const e of [halo, grip]) svg.set(e, { cx: X(long), cy: CY });
    svg.set(line, { class: `${ok ? 'd' : ''} dashed` });
  }
  const clip = svg.add('clipPath', { id: 'lift-model-air' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: 130 }));
  stream.setAttribute('clip-path', 'url(#lift-model-air)');
  stage.motion((s) => { phase = (phase + s * (0.3 + v / 40)) % 5; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[e:Model] ${say(long, 1)} m long, 1 to ${say(4 / long, 1)} | ${honest() ? '**[d:Same Reynolds number]**' : 'Another Reynolds number'}`);
  const set = (m) => { long = limit(snap(m, 0.2), 0.4, 3.2); };
  stage.handle({ at: () => [X(long), CY], way: 'sideways', to: (x) => set((x - X0) / M), axes: [{ label: 'Length of the model', min: 0.4, max: 3.2, step: 0.2, get: () => long, set, say: (m) => `${say(m, 1)} meters` }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Speed in the tunnel', letter: 'v', min: 2, max: 100, step: 1, get: () => v, set: (n) => { v = n; }, say: (n) => `${say(n)} m/s` });
  stage.choice({ label: 'What flows', options: FLUIDS.map((f) => f.name), get: () => fluid, set: (i) => { fluid = i; } });
  const go = (l, s, f) => () => { long = l; v = s; fluid = f; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      wrong: () => free() && !fluid && v === 30 && long === 1,
      half: () => free() && !fluid && long === 2 && honest(),
      water: () => free() && !!fluid && long === 1 && honest(),
    },
    solve: { wrong: go(1, 30, 0), half: go(2, 60, 0), water: go(1, 8, 1) },
  };
});
