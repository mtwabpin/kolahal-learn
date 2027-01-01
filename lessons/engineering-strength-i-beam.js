// The cross section of a beam, always with the same amount of steel. A finger pulls its top up, and the beam beside it sags less and less.
visual('engineering-strength-i-beam', (stage) => {
  // Millimeters and newtons: 4000 mm² of steel, a top 100 mm wide, a web 8 mm thick, 3 m between the supports and 10 kN in the middle.
  const AREA = 4000, WIDE = 100, WEB = 8, SPAN = 3000, LOAD = 10000, E = 210000, MOST = 300;
  let high = 40, foot = WIDE;
  const least = (w) => 2 * AREA / (w + WIDE);
  /** The section as three rectangles from the bottom up, { w, h, y }: the flanges get as thick as the steel allows. */
  function parts() {
    const t = (AREA - WEB * high) / (WIDE + foot - 2 * WEB);
    return [{ w: foot, h: t, y: t / 2 }, { w: WEB, h: high - 2 * t, y: high / 2 }, { w: WIDE, h: t, y: high - t / 2 }].filter((p) => p.h > 1e-9);
  }
  /** Its centroid, from the bottom, and its second moment of area around it: of each part its own, and its area times the distance squared. */
  function shape() {
    const all = parts(), area = all.reduce((s, p) => s + p.w * p.h, 0), mid = all.reduce((s, p) => s + p.w * p.h * p.y, 0) / area;
    return { all, mid, I: all.reduce((s, p) => s + p.w * p.h ** 3 / 12 + p.w * p.h * (p.y - mid) ** 2, 0) };
  }
  const sag = (I) => LOAD * SPAN ** 3 / (48 * E * I);

  const W = 360, H = 300, X = 78, FLOOR = 274, K = 0.72, A = 192, B = 350, Y = 108, svg = stage.svg(W, H, 'The cross section of a steel beam, and the beam under a load beside it');
  const steel = [0, 1, 2].map(() => svg.add('rect', { class: 'f area plain' })), edge = svg.add('path', { class: 'f bold' });
  const axis = svg.add('path', { class: 'e dashed' }), center = svg.add('circle', { r: 5, class: 'e dot' }), name = svg.add('text', { class: 'e' }, 'middle');
  svg.add('path', { d: `M${A} ${Y}H${B}`, class: 'grid' });
  const beam = svg.add('path', { class: 'f', style: 'stroke-linecap:butt' });
  const stands = [A, B].map((x) => svg.add('path', { class: 'f' }));
  const load = svg.arrow('a heavy'), sagText = svg.add('text', { x: (A + B) / 2, class: 'strong middle' });
  svg.add('text', { x: (A + B) / 2 + 12, y: 52, class: 'a strong' }, '10 kN');
  svg.add('text', { x: (A + B) / 2, y: 262, class: 'middle' }, 'always as much steel:');
  svg.add('text', { x: (A + B) / 2, y: 280, class: 'middle' }, '31 kg on each meter');
  const grip = [0, 1].map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);
  const top = () => [X, FLOOR - high * K - 20], side = () => [X + foot * K / 2 + 22, FLOOR - 8];

  function draw() {
    const { all, mid, I } = shape(), t = all[0].h, d = sag(I), py = (v) => FLOOR - v * K;
    steel.forEach((e, i) => { const p = all.length === 3 ? all[i] : [all[0], null, all[1]][i]; svg.show(e, p); if (p) svg.set(e, { x: X - p.w * K / 2, width: p.w * K, y: py(p.y + p.h / 2), height: p.h * K }); });
    const a = WIDE / 2 * K, f = foot / 2 * K, w = WEB / 2 * K;
    svg.set(edge, { d: `M${X - a} ${py(high)}H${X + a}V${py(high - t)}H${X + w}V${py(t)}H${X + f}V${FLOOR}H${X - f}V${py(t)}H${X - w}V${py(high - t)}H${X - a}Z` });
    svg.set(axis, { d: `M${X - 54} ${py(mid)}H${X + 54}` });
    svg.set(center, { cx: X, cy: py(mid) });
    svg.set(name, { x: X + 46, y: py(mid) - 7 });
    svg.show(name, high > 110);
    // Beam and sag in millimeters: the height is drawn in the scale of the length, the sag 15 times as large.
    const px = (B - A) / SPAN, thick = Math.max(3, high * px), low = d * px * 15;
    let line = `M${A} ${Y}`;
    for (let k = 1; k <= 24; k++) { const s = k / 24, q = Math.min(s, 1 - s); line += `L${round(A + (B - A) * s, 1)} ${round(Y + low * (3 * q - 4 * q ** 3), 1)}`; }
    svg.set(beam, { d: line, style: `stroke-width:${round(thick, 1)};stroke-linecap:butt` });
    stands.forEach((e, i) => { const x = i ? B : A, y = Y + thick / 2 + 1; svg.set(e, { d: `M${x} ${round(y, 1)}l-9 13h18Z` }); });
    const at = Y + low - thick / 2 - 1;
    load.to((A + B) / 2, at - 40, (A + B) / 2, at, 13);
    svg.set(sagText, { y: Y + 74 }, `sags by ${say(d, d < 10 ? 1 : 0)} mm`);
    [top(), side()].forEach(([x, y], i) => { for (const e of grip[i]) svg.set(e, { cx: x, cy: y }); });
  }
  stage.drawn(draw);
  stage.numbers(() => { const { I, mid } = shape(); return `Height ${say(high, 0)} mm | [e:middle] ${say(mid, 0)} mm | $I$ ≈ ${say(I / 1e4, 0)} cm⁴`; });
  const tall = (v) => { high = Math.max(limit(snap(v, 5), 40, MOST), least(foot)); }, broad = (v) => { foot = limit(snap(v, 4), WEB, WIDE); high = Math.max(high, least(foot)); };
  stage.handle({ at: top, way: 'upright', to: (x, y) => tall((FLOOR - 20 - y) / K), axes: [{ label: 'Height of the beam', min: 40, max: MOST, step: 5, get: () => high, set: tall, say: (v) => `${say(v, 0)} mm` }] });
  stage.handle({ at: side, way: 'sideways', to: (x) => broad((x - 22 - X) * 2 / K), axes: [{ label: 'Width of the foot', min: WEB, max: WIDE, step: 4, get: () => foot, set: broad, say: (v) => `${v} mm` }] });
  const solve = (h, w) => () => { [high, foot] = [h, w]; stage.update(); };
  return {
    checks: { twice: () => high === 80 && foot > 90, most: () => high >= 295 && foot > 90, tee: () => high >= 250 && foot <= 12 },
    solve: { twice: solve(80, WIDE), most: solve(300, WIDE), tee: solve(300, WEB) },
  };
});
