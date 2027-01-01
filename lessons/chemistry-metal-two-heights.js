// Six partners, two heights: a finger pulls six water molecules toward a titanium ion. The d orbitals whose lobes point at the partners rise above the others,
// and light whose portion is as large as the gap lifts the electron.
visual('chemistry-metal-two-heights', (stage) => {
  const FAR = 340, NEAR = 195, WATER = 205, ONE = 119627; // kJ/mol times nm: the energy of a mole of light portions
  let away = FAR, light = 700;
  /** The gap in kJ/mol: 240 at 205 pm, as measured for titanium(III) in water (499 nm), and the fifth power of the distance from the crystal field model. */
  const gap = () => ONE / 499 * (WATER / away) ** 5, portion = () => ONE / light, lifted = () => Math.abs(portion() - gap()) < 6;
  // A color of the spectrum on a screen: the curves of the CIE 1931 observer as sums of bells (Wyman, Sloan and Shirley, 2013).
  const bell = (v, m, a, b) => Math.exp(-0.5 * ((v - m) / (v < m ? a : b)) ** 2);
  const pure = (light) => {
    const l = limit(light, 428, 685), x = 1.056 * bell(l, 599.8, 37.9, 31) + 0.362 * bell(l, 442, 16, 26.7) - 0.065 * bell(l, 501.1, 20.4, 26.2), y = 0.821 * bell(l, 568.8, 46.9, 40.5) + 0.286 * bell(l, 530.9, 16.3, 31.1), z = 1.217 * bell(l, 437, 11.8, 36) + 0.681 * bell(l, 459, 26, 13.8);
    const c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z].map((v) => Math.max(0, v)), top = Math.max(...c, 0.001);
    return `rgb(${c.map((v) => Math.round(235 * (v / top) ** (1 / 2.2))).join(' ')})`;
  };

  const svg = stage.svg(360, 290, 'A metal ion with its partners, and the heights of its five d orbitals');
  const C = [116, 124], D = () => 62 + (away - 200) * 0.3;
  const petal = (a, long, wide, c) => {
    const p = (r, s) => { const [u, v] = [Math.cos(a), Math.sin(a)]; return `${round(C[0] + u * r - v * s, 1)} ${round(C[1] + v * r + u * s, 1)}`; };
    return svg.add('path', { d: `M${p(6, 0)}C${p(long * 0.5, wide)} ${p(long, wide)} ${p(long, 0)}C${p(long, -wide)} ${p(long * 0.5, -wide)} ${p(6, 0)}Z`, class: `${c} area` });
  };
  const between = [1, 3, 5, 7].map((k) => petal(k * TAU / 8, 46, 17, 'a')), toward = [0, 2, 4, 6].map((k) => petal(k * TAU / 8, 46, 17, 'c'));
  svg.add('circle', { cx: C[0], cy: C[1], r: 15, class: 'f dot' });
  svg.add('text', { x: C[0], y: C[1] + 4, class: 'middle on', style: 'font-size:11px' }, 'Ti³⁺');
  const partners = [0, 1, 2, 3].map((k) => { const g = svg.group(); for (const s of [-1, 1]) g.add('circle', { cx: 11, cy: 9 * s, r: 6, class: 'f dot' }); g.add('circle', { r: 11, class: 'd dot' }); return { g, k }; });
  const names = partners.map(({ k }) => svg.add('text', { class: 'middle on' }, 'O'));
  const halo = svg.add('circle', { r: 18, class: 'd halo' });
  svg.add('text', { x: C[0], y: 266, class: 'middle' }, 'two more: in front and behind');
  // The ladder: kJ/mol as units, 0.42 to one.
  const S = 0.42, L = [262, 348];
  const high = [0, 1].map(() => svg.add('line', { class: 'c heavy' })), low = [0, 1, 2].map(() => svg.add('line', { class: 'a heavy' }));
    svg.add('text', { x: 356, y: 22, class: 'c end' }, 'toward partners');
  svg.add('text', { x: 356, y: 42, class: 'a end' }, 'between them');
  const photon = svg.arrow('bold'), electron = svg.arrow('bold');
  svg.add('text', { x: 356, y: 266, class: 'end' }, 'energy ↑');
  function draw() {
    const d = D(), g = gap() * S, mean = 222 - 95 * (WATER / away - 0.52), top = mean - 0.6 * g, base = mean + 0.4 * g, up = lifted();
    for (const { g: p, k } of partners) {
      const x = C[0] + d * Math.cos(k * TAU / 4), y = C[1] + d * Math.sin(k * TAU / 4);
      svg.set(p.root ?? p, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${k * 90})` });
      svg.set(names[k], { x, y: y + 5 });
    }
    svg.set(halo, { cx: C[0] + d, cy: C[1] });
    high.forEach((e, i) => svg.set(e, { x1: L[0] + 14 + i * 30, x2: L[0] + 36 + i * 30, y1: top, y2: top }));
    low.forEach((e, i) => svg.set(e, { x1: L[0] + i * 30, x2: L[0] + 22 + i * 30, y1: base, y2: base }));
    const [ex, ey] = up ? [L[0] + 25, top] : [L[0] + 11, base];
    electron.to(ex, ey + 9, ex, ey - 13, 8);
    electron.line.style.stroke = electron.head.style.stroke = electron.head.style.fill = 'var(--text)';
    // The portion of light stands on the lower step: its point shows how far it would lift.
    photon.to(252, base, 252, base - portion() * S, 9);
    for (const e of [photon.line, photon.head]) { e.style.stroke = pure(light); e.style.strokeWidth = e === photon.line ? 4 : 1; }
    photon.head.style.fill = pure(light);
    for (const e of toward) e.style.fillOpacity = up ? 0.55 : 0.3;
  }
  stage.drawn(draw);
  const put = (v) => { away = limit(Math.round(v / 5) * 5, NEAR, FAR); };
  stage.handle({ at: () => [C[0] + D(), C[1]], way: 'sideways', to: (x) => put(200 + (x - C[0] - 62) / 0.3), axes: [{ label: 'Distance of the partners', min: NEAR, max: FAR, step: 5, get: () => away, set: put, say: (v) => `${Math.round(v)} picometers` }] });
  stage.numbers(() => `distance: [d:${away} pm] | gap: **${Math.round(gap())}** kJ/mol | light: ${Math.round(portion())} kJ/mol`);
  stage.slider({ label: 'Color of the light', min: 380, max: 780, step: 5, get: () => light, set: (v) => { light = v; }, say: (v) => `${v} nm` });
  // A color counts when the finger lets go of the slider, not while it passes.
  let sliding = false;
  for (const [name, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) stage.controls.addEventListener(name, () => { sliding = on; if (!on) stage.update(); });
  const set = (a, l = light) => () => { [away, light] = [a, l]; stage.update(); };
  return {
    checks: { split: () => !stage.held && away <= 255, water: () => !stage.held && away === WATER, lift: () => !sliding && away === WATER && lifted() },
    solve: { split: set(240), water: set(WATER), lift: set(WATER, 500) },
  };
});
