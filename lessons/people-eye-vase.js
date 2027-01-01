// One picture with two things in it: a light vase, or two dark faces that look at each other. A finger adds flowers or eyes, and the picture is decided. Without them it changes by itself, in the head.
visual('people-eye-vase', (stage) => {
  const DARK = '#3a3850', LIGHT = '#f0e6d2', TOP = 66, LOW = 272, L = 36, R = 324, PARK = 70, HOME = 180, EYE = [112, 142], BELOW = 304;
  // The edge of the left face, from the forehead to the neck. The right one is its mirror image.
  const edge = [[116, 66], [127, 82], [134, 100], [137, 118], [138, 129], [135, 138], [141, 150], [151, 163], [161, 174], [160, 181], [148, 184], [146, 190], [156, 197], [156, 203], [148, 207], [154, 213], [152, 220], [144, 226], [146, 236], [143, 247], [131, 254], [116, 257], [107, 263], [103, 272]];
  let flowers = PARK, eyes = BELOW, count = 0; // where the flowers are (sideways) and the eyes (up and down), and how often a change was told
  /** A smooth line through the points. */
  const smooth = (q) => q.slice(1).map((b, i) => { const a = q[i], z = q[i - 1] ?? a, c = q[i + 2] ?? b; return `C${[a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (c[0] - a[0]) / 6, b[1] - (c[1] - a[1]) / 6, b[0], b[1]].map((v) => round(v, 1)).join(' ')}`; }).join('');
  const svg = stage.svg(360, 322, 'A light shape between two dark ones: a vase, or the space between two faces');
  svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, class: 'plain', style: `fill:${LIGHT}` });
  for (const side of [0, 1]) {
    const q = edge.map(([x, y]) => [side ? 360 - x : x, y]), x = side ? R : L;
    svg.add('path', { d: `M${x} ${TOP}L${q[0].join(' ')}${smooth(q)}L${x} ${LOW}Z`, class: 'plain', style: `fill:${DARK}` });
  }
  const bunch = svg.group(), pair = [svg.group(), svg.group()];
  // The stems end at the rim of the vase.
  [[-34, -32, 'c'], [-12, -46, 'b'], [14, -40, 'c'], [36, -28, 'b']].forEach(([x, y, c]) => {
    bunch.add('path', { d: `M${x * 0.35} 0Q${x * 0.5} ${y * 0.5} ${x} ${y}`, class: 'd bold' });
    for (let k = 0; k < 5; k++) bunch.add('circle', { cx: x + 5.5 * Math.cos(k * TAU / 5), cy: y + 5.5 * Math.sin(k * TAU / 5), r: 4.6, class: `${c} solid plain` });
    bunch.add('circle', { cx: x, cy: y, r: 3, class: 'plain', style: 'fill:var(--card)' });
  });
  const looks = pair.map((g, i) => {
    const s = i ? -1 : 1;
    return [g.add('path', { d: `M${-13 * s} 1Q${-1 * s} -11 ${12 * s} -3Q${2 * s} 8 ${-13 * s} 1Z`, class: 'plain' }),
      g.add('circle', { cx: 4 * s, cy: -1.5, r: 4, class: 'plain' }), g.add('path', { d: `M${-15 * s} -11Q0 -22 ${16 * s} -13`, class: 'bold' })];
  });
  const ring = () => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })], first = ring(), second = ring();
  const BESIDE = 60, SIDE = 62; // the grips stand beside what they move, so that it stays in view: the one of the eyes in the margin
  const held = () => [flowers + BESIDE, 42];
  const where = (v) => (v > 290 ? 1 : 0);
  stage.drawn(() => {
    svg.set(bunch.root, { transform: `translate(${flowers} ${TOP - 1})` });
    pair.forEach((g, i) => { const x = where(eyes) ? 120 : EYE[0]; svg.set(g.root, { transform: `translate(${i ? 360 - x : x} ${eyes})` }); });
    // Below the picture they lie on the card, which is light in a light theme.
    const [line, hole] = eyes > LOW ? ['var(--text)', 'var(--card)'] : [LIGHT, DARK];
    for (const [white, pupil, brow] of looks) { svg.set(white, { style: `fill:${line}` }); svg.set(pupil, { style: `fill:${hole}` }); svg.set(brow, { style: `stroke:${line}` }); }
    first.forEach((e) => svg.set(e, { cx: held()[0], cy: held()[1] }));
    second.forEach((e) => svg.set(e, { cx: SIDE, cy: eyes }));
  });
  const shift = (x) => { flowers = limit(Math.round(x), PARK, HOME); if (flowers > HOME - 12) flowers = HOME; }, lift = (y) => { eyes = limit(Math.round(y), EYE[1], BELOW); if (eyes < EYE[1] + 14) eyes = EYE[1]; else if (eyes > 284) eyes = BELOW; };
  const away = () => flowers === PARK && eyes === BELOW;
  stage.handle({ at: held, way: 'sideways', to: (x) => shift(x - BESIDE), axes: [{ label: 'The flowers, toward the middle', min: PARK, max: HOME, step: 5, get: () => flowers, set: shift }] });
  stage.handle({ at: () => [SIDE, eyes], way: 'upright', to: (_, y) => lift(y), axes: [{ label: 'The eyes, from below', min: EYE[1], max: BELOW, step: 6, get: () => eyes, set: lift }] });
  stage.numbers(() => `It changed: **${count}** ${count === 1 ? 'time' : 'times'}`);
  stage.buttons([['It changed', () => { if (away()) count++; }]]);
  const go = (...to) => () => { [flowers, eyes, count] = to; stage.update(); };
  return {
    checks: { vase: () => !stage.held && flowers === HOME && eyes === BELOW, faces: () => !stage.held && eyes === EYE[1] && flowers === PARK, both: () => !stage.held && away() && count >= 3 },
    solve: { vase: go(HOME, BELOW, 0), faces: go(PARK, EYE[1], 0), both: go(PARK, BELOW, 3) },
    film: { both: async (film) => { await film.set(1, BELOW); for (let i = 0; i < 3; i++) { await film.wait(0.9); await film.press('It changed', 0.3); } } },
  };
});
