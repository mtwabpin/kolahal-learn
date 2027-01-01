// Turning about a bond: butane seen along its middle bond. A finger turns the carbon behind, a hill around it shows the energy, and 100 molecules show where they are found at a temperature.
visual('chemistry-space-newman', (stage) => {
  const C = [130, 150], FRONT = 44, REAR = 76, BASE = 97, K = 1.45;
  let angle = 60, heat = 25;
  const rad = (a) => a / 360 * TAU;
  // kJ/mol, through the four values of OpenStax: 19 at 0°, 3.8 at 60°, 16 at 120°, 0 at 180°.
  const energy = (a) => 9.767 + 2.267 * Math.cos(rad(a)) - 0.267 * Math.cos(rad(2 * a)) + 7.233 * Math.cos(rad(3 * a));
  /** Of 100 molecules, how many are anti: Boltzmann, with two places of 3.8 kJ/mol and one of 0. */
  const anti = () => Math.round(100 / (1 + 2 * Math.exp(-3800 / (8.314 * (heat + 273.15)))));
  const off = (to) => Math.min(Math.abs(angle - to), 360 - Math.abs(angle - to));
  const word = () => (off(180) < 15 ? '**anti**: opposite' : off(60) < 15 || off(300) < 15 ? '**gauche**: side by side' : off(0) < 15 ? 'CH₃ behind CH₃' : off(120) < 15 || off(240) < 15 ? 'in line with an H' : 'in between');
  const at = (r, a) => [C[0] + r * Math.sin(rad(a)), C[1] - r * Math.cos(rad(a))];

  const svg = stage.svg(360, 300, 'Butane seen along its middle bond, with the energy for each angle around it, and 100 molecules');
  let d = '';
  for (let a = 0; a <= 360; a += 6) d += `${a ? 'L' : 'M'}${at(BASE + K * energy(a), a).map((v) => round(v, 1)).join(' ')}`;
  svg.add('path', { d: `${d}Z`, class: 'c area plain', style: 'fill-opacity:.22' });
  svg.add('circle', { cx: C[0], cy: C[1], r: BASE, class: 'plain', style: 'fill:var(--card)' });
  svg.add('path', { d: `${d}Z`, class: 'c bold' });
  const mark = svg.add('circle', { r: 7, class: 'c dot' }), rear = svg.group();
  svg.add('circle', { cx: C[0], cy: C[1], r: 30, class: 'f bold', style: 'fill:var(--card)' });
  const halo = svg.add('circle', { r: 19, class: 'a halo' }), names = [0, 1, 2].map((i) => svg.add('text', { class: i ? 'middle' : 'a strong middle' }, i ? 'H' : 'CH₃'));
  [0, 120, 240].forEach((a, i) => {
    const [x, y] = at(FRONT - 9, a), [u, v] = at(FRONT, a);
    svg.add('line', { x1: C[0], y1: C[1], x2: x, y2: y, class: 'heavy', style: 'stroke:var(--text)' });
    svg.add('circle', { cx: u, cy: v, r: i ? 9 : 14, class: 'plain', style: 'fill:var(--card)' });
    svg.add('text', { x: u, y: v + 5, class: i ? 'middle' : 'b strong middle' }, i ? 'H' : 'CH₃');
  });
  svg.add('circle', { cx: C[0], cy: C[1], r: 4, class: 'dot' });
  // 100 molecules.
  const LEFT = 268, TOP = 70;
  svg.add('text', { x: 352, y: 38, class: 'end' }, '100 molecules');
  const dots = Array.from({ length: 100 }, (_, i) => svg.add('circle', { cx: LEFT + (i % 10) * 9, cy: TOP + Math.floor(i / 10) * 9, r: 3.4 }));
  const counts = [svg.add('text', { x: 352, y: 182, class: 'd end' }), svg.add('text', { x: 352, y: 202, class: 'b end' })];
  // Mixed, and the same for every temperature: a dot that is anti when it is warm is so when it is cold.
  const order = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);
  function draw() {
    rear.clear();
    [0, 120, 240].forEach((a, i) => {
      const [x, y] = at(30, angle + a), [u, v] = at(REAR - (i ? 9 : 14), angle + a), p = at(REAR, angle + a);
      rear.add('line', { x1: x, y1: y, x2: u, y2: v, class: `${i ? 'f' : 'a'} heavy` });
      svg.set(names[i], { x: p[0], y: p[1] + 5 });
      if (!i) svg.set(halo, { cx: p[0], cy: p[1] });
    });
    const [x, y] = at(BASE + K * energy(angle), angle), n = anti();
    svg.set(mark, { cx: x, cy: y });
    dots.forEach((e, i) => svg.set(e, { class: `${order[i] < n ? 'd' : 'b'} solid plain` }));
    svg.set(counts[0], {}, `${n} anti`);
    svg.set(counts[1], {}, `${100 - n} gauche`);
  }
  stage.drawn(draw);
  const put = (a) => { angle = ((Math.round(a / 5) * 5) % 360 + 360) % 360; };
  stage.handle({ at: () => at(REAR, angle), to: (x, y) => { if (Math.hypot(x - C[0], y - C[1]) > 12) put(Math.atan2(x - C[0], C[1] - y) / TAU * 360); }, axes: [{ label: 'Angle between the two CH₃', min: 0, max: 355, step: 5, get: () => angle, set: put, say: (v) => `${Math.round(v)}°` }] });
  stage.numbers(() => `${word()} | angle: [a:${angle > 180 ? 360 - angle : angle}°] | [c:energy] ≈ ${round(Math.max(0, energy(angle)), 0)} kJ/mol`);
  stage.slider({ label: 'Temperature', min: -130, max: 250, step: 5, get: () => heat, set: (v) => { heat = v; }, say: (v) => `${say(v)} °C` });
  // A temperature counts when the finger lets go of the slider, not while it passes.
  let sliding = false;
  for (const [name, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) stage.controls.addEventListener(name, () => { sliding = on; if (!on) stage.update(); });
  const set = (a, t = heat) => () => { [angle, heat] = [a, t]; stage.update(); };
  return {
    checks: { top: () => !stage.held && off(0) <= 5, low: () => !stage.held && off(180) <= 5, cold: () => !sliding && anti() >= 80 },
    solve: { top: set(0), low: set(180), cold: set(180, -80) },
  };
});
