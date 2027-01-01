// A bar that is pulled is cut at an angle. The pull of the missing part is split into what goes straight out of the cut and what goes along it.
visual('engineering-mohr-tilted-cut', (stage) => {
  // Stresses in MPa. The angle is that of the cut's normal to the bar, in degrees. What the glue can bear: a pull across it, and a shear along it.
  const PULL = 100, GLUE = [20, 40], MOST = 75;
  let angle = 15, glued = 0;
  const rad = () => angle * TAU / 360;
  /** The area of the cut is 1 / cos times the bar's, and the force is split by cos and sin. So cos comes in twice. */
  const across = () => PULL * Math.cos(rad()) ** 2, along = () => PULL * Math.cos(rad()) * Math.sin(rad());
  const holds = () => across() <= GLUE[0] + 0.01 && Math.abs(along()) <= GLUE[1] + 0.01;

  const W = 360, H = 290, CX = 180, CY = 102, HALF = 34, ARM = 84, svg = stage.svg(W, H, 'A bar that is pulled, cut at an angle, with the stress across the cut and along it');
  const left = svg.add('path', { class: 'f area' }), right = svg.add('path'), ends = [svg.arrow('a heavy'), svg.arrow('a heavy')];
  svg.add('text', { x: 8, y: CY - 46, class: 'a strong' }, '100 MPa');
  const normal = svg.add('path', { class: 'f dashed' }), face = svg.add('path', { class: 'e bold' }), stem = svg.add('path', { class: 'e dashed' });
  const whole = svg.arrow('a bold'), out = svg.arrow('b heavy'), slide = svg.arrow('c heavy');
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const BX = 96, K = 2.3, ROWS = [['across', 'b', 218, GLUE[0]], ['along', 'c', 252, GLUE[1]]];
  const bars = ROWS.map(([name, c, y]) => { svg.add('text', { x: BX - 10, y: y + 5, class: `${c} strong end` }, name); svg.add('rect', { x: BX, y: y - 9, width: PULL * K, height: 18, class: 'f', rx: 2 }); return svg.add('rect', { x: BX, y: y - 9, height: 18, class: `${c} solid plain`, rx: 2, style: 'fill-opacity:.8' }); });
  const marks = ROWS.map(([, , y, v]) => svg.add('path', { d: `M${BX + v * K} ${y - 14}v28`, class: 'bold' })), words = svg.add('text', { x: BX, y: 284 }, 'the two marks: what the glue bears');
  for (const v of [0, 50, 100]) svg.add('text', { x: BX + v * K, y: 200, class: 'middle' }, v === 100 ? '100 MPa' : String(v));
  const hand = () => [CX - ARM * Math.sin(rad()), CY - ARM * Math.cos(rad())];
  function draw() {
    const a = rad(), [c, s] = [Math.cos(a), Math.sin(a)], t = Math.tan(a), open = glued && !holds() ? 16 : 0;
    const topX = CX - HALF * t, lowX = CX + HALF * t;
    svg.set(left, { d: `M36 ${CY - HALF}H${round(topX, 1)}L${round(lowX, 1)} ${CY + HALF}H36Z` });
    svg.set(right, { class: glued ? 'f area' : 'f dashed', d: `M${round(topX + open, 1)} ${CY - HALF}H${316 + open / 2}V${CY + HALF}H${round(lowX + open, 1)}Z` });
    ends[0].to(34, CY, 6, CY, 12);
    ends[1].to(326, CY, 354, CY, 12);
    const h = hand();
    svg.set(face, { d: `M${round(topX, 1)} ${CY - HALF}L${round(lowX, 1)} ${CY + HALF}` });
    svg.set(stem, { d: `M${round(topX, 1)} ${CY - HALF}L${round(h[0], 1)} ${round(h[1], 1)}` });
    svg.show(stem, Math.abs(angle) < 62);
    svg.set(normal, { d: `M${CX} ${CY}l${round(92 * c, 1)} ${round(-92 * s, 1)}` });
    // The arrows are forces: the stress times the area of the cut. So they are the two sides of a rectangle with the pull as its diagonal.
    const F = 78, N = F * c, S = F * s;
    whole.to(CX, CY, CX + F, CY, 11);
    out.to(CX, CY, CX + N * c, CY - N * s, 11);
    slide.to(CX, CY, CX + S * s, CY + S * c, 11);
    for (const e of grip) svg.set(e, { cx: h[0], cy: h[1] });
    svg.set(bars[0], { width: across() * K });
    svg.set(bars[1], { width: Math.abs(along()) * K });
    for (const e of [...marks, words]) svg.show(e, glued);
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Cut] tilted by ${say(Math.abs(angle))}° | [b:across] ${say(across(), 1)} MPa | [c:along] ${say(Math.abs(along()), 1)} MPa${glued ? ` | ${holds() ? '[d:the glue holds]' : '[c:the glue breaks]'}` : ''}`);
  const turn = (v) => { angle = limit(snap(v, 1), -MOST, MOST); };
  stage.handle({ at: hand, to: (x, y) => { const v = Math.atan2(CX - x, CY - y) * 360 / TAU, near = [45, 60].find((g) => Math.abs(Math.abs(v) - g) < 1.6); turn(near ? Math.sign(v) * near : v); }, axes: [{ label: 'Tilt of the cut', min: -MOST, max: MOST, step: 1, get: () => angle, set: turn, say: (v) => `${say(v)}°` }] });
  stage.choice({ label: 'The bar', options: ['One piece', 'Two, glued'], get: () => glued, set: (i) => { glued = i; } });
  const solve = (v, g) => () => { angle = v; glued = g; stage.update(); };
  return {
    checks: { most: () => !stage.held && Math.abs(angle) === 45, quarter: () => !stage.held && Math.abs(angle) === 60, glue: () => !stage.held && glued === 1 && holds() },
    solve: { most: solve(45, 0), quarter: solve(60, 0), glue: solve(68, 1) },
  };
});
