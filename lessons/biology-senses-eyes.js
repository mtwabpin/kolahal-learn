// A head from above with two eyes, each of which sees half a circle. A finger turns the eyes between the front and the sides, and walks a fox around the head:
// what both eyes see together is lost from what they see all around.
visual('biology-senses-eyes', (stage) => {
  const HALF = 90; // each eye sees this far to both sides of where it looks, in degrees
  let turned = 40, fox = 150; // where the eyes look and where the fox is, in degrees from straight ahead
  const both = () => 2 * HALF - 2 * turned, all = () => 2 * HALF + 2 * turned, blind = () => 360 - all();
  const byRight = () => { const d = ((fox - turned + 540) % 360) - 180; return Math.abs(d) <= HALF; }, byLeft = () => { const d = ((fox + turned + 540) % 360) - 180; return Math.abs(d) <= HALF; };
  const seen = () => Number(byRight()) + Number(byLeft());

  const W = 360, H = 304, C = [180, 152], FIELD = 108, PATH = 132, HOLD = 68, SKULL = 24;
  const svg = stage.svg(W, H, 'A head from above, what its two eyes see around it, and a fox on a circle around the head');
  const at = (deg, r, o = C) => [o[0] + r * Math.sin(deg * Math.PI / 180), o[1] - r * Math.cos(deg * Math.PI / 180)], P = (...p) => at(...p).map((v) => round(v, 1)).join(' ');
  const wedge = (from, to) => (to - from < 0.5 ? '' : `M${C[0]} ${C[1]}L${P(from, FIELD)}A${FIELD} ${FIELD} 0 ${to - from > 180 ? 1 : 0} 1 ${P(to, FIELD)}Z`);
  svg.add('circle', { cx: C[0], cy: C[1], r: PATH, class: 'f dashed' });
  const one = [svg.add('path', { class: 'a area plain' }), svg.add('path', { class: 'a area plain' })], two = svg.add('path', { class: 'd area plain', style: 'fill-opacity:.55' });
  const none = svg.add('path', { class: 'f', style: 'stroke-opacity:.7' });
  const names = [['both eyes', 'd strong middle'], ['one', 'a strong middle'], ['one', 'a strong middle'], ['none', 'strong middle']].map(([t, c]) => svg.add('text', { class: c }, t));
  const sight = [svg.add('path', { class: 'e bold' }), svg.add('path', { class: 'e bold' })];
  const axes = [svg.add('path', { class: 'b dashed bold' }), svg.add('path', { class: 'b dashed bold' })];
  // The head: ears behind, a snout in front.
  const look = { style: 'fill:color-mix(in srgb, var(--warn) 38%, var(--card));stroke:var(--text);stroke-width:1.5' };
  svg.add('path', { d: `M${C[0] - 12} ${C[1] + 14}q-16 8 -15 24q14 -2 22 -16zM${C[0] + 12} ${C[1] + 14}q16 8 15 24q-14 -2 -22 -16z`, ...look });
  svg.add('path', { d: `M${C[0]} ${C[1] - 38}C${C[0] + 11} ${C[1] - 38} ${C[0] + 12} ${C[1] - 28} ${C[0] + 15} ${C[1] - 20}C${C[0] + 26} ${C[1] - 6} ${C[0] + 24} ${C[1] + 24} ${C[0]} ${C[1] + 24}C${C[0] - 24} ${C[1] + 24} ${C[0] - 26} ${C[1] - 6} ${C[0] - 15} ${C[1] - 20}C${C[0] - 12} ${C[1] - 28} ${C[0] - 11} ${C[1] - 38} ${C[0]} ${C[1] - 38}Z`, ...look });
  svg.add('path', { d: `M${C[0] - 4} ${C[1] - 35}h8l-4 5z`, style: 'fill:var(--text);stroke:none' });
  const balls = [1, -1].map(() => [svg.add('circle', { r: 7, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' }), svg.add('circle', { r: 3.5, style: 'fill:var(--text);stroke:none' })]);
  const grip = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  const animal = svg.group();
  animal.add('circle', { r: 17, class: 'c halo', style: 'fill:var(--card)' });
  animal.add('path', { d: 'M-12 -11L-10 2L0 12L10 2L12 -11L4 -6H-4Z', class: 'c solid plain' });
  animal.add('path', { d: 'M-5 0h.01M5 0h.01M0 9h.01', style: 'stroke:var(--card);stroke-width:3.5;stroke-linecap:round' });

  const eyeAt = (side) => at(side * (30 + turned * 0.55), SKULL - 4); // the eye moves around the skull as it turns
  function draw() {
    const t = turned;
    svg.set(two, { d: wedge(-(HALF - t), HALF - t) });
    svg.set(one[0], { d: wedge(HALF - t, HALF + t) });
    svg.set(one[1], { d: wedge(-HALF - t, -(HALF - t)) });
    svg.set(none, { d: blind() < 1 ? '' : `M${C[0]} ${C[1]}L${P(HALF + t, FIELD)}M${C[0]} ${C[1]}L${P(-HALF - t, FIELD)}` });
    const put = (e, deg, r, on) => { svg.show(e, on); const [x, y] = at(deg, r); svg.set(e, { x, y: y + 5 }); };
    put(names[0], 0, 92, both() >= 50);
    put(names[1], HALF + (HALF - t < 20 ? 12 : 0), 88, all() - both() > 50);
    put(names[2], -HALF - (HALF - t < 20 ? 12 : 0), 88, all() - both() > 50);
    put(names[3], 180, 88, blind() >= 50);
    [1, -1].forEach((side, i) => {
      const e = eyeAt(side), d = side * t, [px, py] = at(d, 3, e), sees = i ? byLeft() : byRight(), f = at(fox, PATH - 18);
      svg.set(balls[i][0], { cx: e[0], cy: e[1] });
      svg.set(balls[i][1], { cx: px, cy: py });
      svg.set(axes[i], { d: `M${at(d, 8, e).join(' ')}L${at(d, HOLD - (i ? 0 : 14)).join(' ')}` });
      svg.show(sight[i], sees);
      svg.set(sight[i], { d: `M${e.join(' ')}L${f.join(' ')}` });
    });
    const [gx, gy] = at(t, HOLD);
    for (const g of grip) svg.set(g, { cx: gx, cy: gy });
    const [fx, fy] = at(fox, PATH);
    svg.set(animal.root, { transform: `translate(${round(fx, 1)} ${round(fy, 1)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Seen all around **${all()}°** | [d:by both eyes] **${both()}°** | the fox: by **${['no eye', 'one eye', 'both eyes'][seen()]}**`);
  const turn = (v) => { turned = limit(snap(v, 1), 15, 90); }, walk = (v) => { fox = Math.round(((v % 360) + 540) % 360 - 180); };
  const angle = (x, y) => Math.atan2(x - C[0], C[1] - y) * 180 / Math.PI;
  stage.handle({ at: () => at(turned, HOLD), to: (x, y) => { const a = angle(x, y); turn(a < -90 ? 90 : a); }, axes: [{ label: 'How far the eyes look to the side', min: 15, max: 90, step: 1, get: () => turned, set: turn, say: (v) => `${v} degrees from straight ahead` }] });
  stage.handle({ at: () => at(fox, PATH), to: (x, y) => walk(angle(x, y)), axes: [{ label: 'Where the fox is', min: -180, max: 180, step: 1, get: () => fox, set: walk, say: (v) => `${Math.abs(v)} degrees to the ${v < 0 ? 'left' : 'right'}` }] });
  const go = (t, f) => () => { turned = t; fox = f; stage.update(); };
  return {
    checks: {
      round: () => !stage.held && Math.abs(fox) >= 140 && seen() > 0,
      front: () => !stage.held && both() >= 120 && seen() === 2,
      hidden: () => !stage.held && both() >= 120 && seen() === 0,
    },
    solve: { round: go(75, 150), front: go(25, 20), hidden: go(25, 170) },
  };
});
