// A particle of cadmium selenide, a few nanometers wide. A finger pulls at its edge: the smaller it is, the more of its atoms are at the surface, and
// the larger is the step an electron falls, so the light changes its color.
visual('engineering-physics-quantum-dot', (stage) => {
  const W = 360, H = 262, CX = 104, CY = 116, NM = 20, ATOM = 0.3, BULK = 1.74, EV = 1240; // px for a nanometer, nm, eV, and eV nm
  let size = 4;
  const gap = () => BULK + 2.2 / size ** 1.3, wave = () => EV / gap(); // after measured sizes and colors
  const surface = () => 1 - (1 - 2 * ATOM / size) ** 3; // the part of a ball that is within one atom of its edge
  /** About the color of light of [nm] nanometers. */
  function hue(nm) {
    const P = [[440, 70, 60, 255], [470, 40, 110, 255], [490, 0, 190, 230], [520, 40, 205, 90], [560, 150, 210, 40], [580, 225, 190, 20], [600, 250, 140, 30], [630, 240, 70, 50], [680, 205, 40, 50]];
    const k = limit(P.findIndex((p) => p[0] >= nm), 1, P.length - 1), [p, q] = [P[k - 1], P[k]], s = limit((nm - p[0]) / (q[0] - p[0]), 0, 1);
    return `rgb(${[1, 2, 3].map((c) => Math.round(p[c] + (q[c] - p[c]) * s))})`;
  }
  const called = (nm) => [[497, 'blue'], [570, 'green'], [590, 'yellow'], [622, 'orange'], [900, 'red']].find(([to]) => nm < to)[1];
  const svg = stage.svg(W, H, 'A round particle made of atoms, and beside it the energy step that decides the color of its light');
  const glow = svg.add('circle', { cx: CX, cy: CY }), inner = svg.add('path', { class: 'f solid plain' }), outer = svg.add('path', { class: 'e solid plain' });
  const halo = svg.add('circle', { cy: CY, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'e grip' });
  svg.add('path', { d: `M${CX - NM} 232H${CX + NM}M${CX - NM} 228v8M${CX + NM} 228v8`, class: 'f' });
  svg.add('text', { x: CX, y: 252, class: 'middle' }, '2 nm');
  const L = 236, RIGHT = 350, LOW = 212, UP = 62; // px for an electronvolt
  svg.add('rect', { x: L, y: LOW, width: RIGHT - L, height: 20, class: 'f area plain' });
  svg.add('path', { d: `M${L} ${LOW}H${RIGHT}`, class: 'f bold' });
  svg.add('text', { x: (L + RIGHT) / 2, y: LOW + 36, class: 'middle' }, 'full of electrons');
  svg.add('path', { d: `M${L} ${LOW - BULK * UP}H${RIGHT}`, class: 'f dashed' });
  svg.add('text', { x: RIGHT, y: LOW - BULK * UP + 16, class: 'end' }, 'large piece');
  const empty = svg.add('path', { class: 'f bold' }), fall = svg.arrow('bold'), step = svg.add('text', { x: 264, class: 'strong' });
  const ray = svg.add('path', { style: 'stroke-width:3' }), light = svg.add('text', { x: RIGHT, y: 18, class: 'end strong' });
  function draw() {
    const r = size / 2 * NM, a = ATOM * NM, color = hue(wave()), paths = ['', ''];
    svg.set(glow, { r: r + 16, style: `stroke:none;fill:${color};fill-opacity:.4` });
    for (let j = -14; j <= 14; j++) for (let i = -15; i <= 15; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * a, y = j * a * 0.866, far = Math.hypot(x, y);
      if (far <= r) paths[far > r - a ? 1 : 0] += `M${round(CX + x - 2.5, 1)} ${round(CY + y, 1)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0`;
    }
    svg.set(inner, { d: paths[0] || 'M0 0' });
    svg.set(outer, { d: paths[1] || 'M0 0' });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + r });
    const top = LOW - gap() * UP;
    svg.set(empty, { d: `M${L} ${round(top, 1)}H${RIGHT}` });
    fall.to(252, top, 252, LOW);
    svg.set(fall.line, { style: `stroke:${color}` });
    svg.set(fall.head, { style: `stroke:${color};fill:${color}` });
    svg.set(step, { y: LOW - 40 }, `${say(gap())} eV`);
    // A portion of light: as many pixels from crest to crest as its wavelength says.
    const long = wave() / 24;
    svg.set(ray, { d: `M${L} 34${Array.from({ length: 58 }, (_, i) => `L${L + 2 * i + 2} ${round(34 - 6 * Math.sin((2 * i + 2) / long * TAU), 1)}`).join('')}`, style: `stroke-width:3;stroke:${color}` });
    svg.set(light, {}, `${say(wave(), 0)} nm`);
  }
  const move = (v) => { size = limit(snap(v, 0.1), 2, 8); };
  stage.drawn(draw);
  stage.handle({
    at: () => [CX + size / 2 * NM, CY], way: 'sideways', to: (x) => move((x - CX) * 2 / NM),
    axes: [{ label: 'Width of the particle', min: 2, max: 8, step: 0.1, get: () => size, set: move, say: (v) => `${say(v, 1)} nm` }],
  });
  stage.numbers(() => `**${say(size, 1)} nm** wide | ${called(wave())} light | [e:at the surface] ≈ ${say(surface() * 100, 0)}% of the atoms`);
  const go = (v) => () => { move(v); stage.update(); };
  return {
    checks: { blue: () => called(wave()) === 'blue', red: () => wave() > 630, half: () => Math.abs(surface() - 0.5) < 0.03 },
    solve: { blue: go(2.1), red: go(6.5), half: go(2.9) },
  };
});
