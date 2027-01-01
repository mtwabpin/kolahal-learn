// A water strider on a pond. A finger pushes it down, and a magnifier shows the water under one leg: its surface is pulled steeper, until it stands upright and can give no more.
// The shape of the surface is calculated. A longer strider has longer feet, but far more weight.
visual('biology-size-water', (stage) => {
  // The small one is 1 cm long and weighs as much as 0.1 mN. Water pulls with 0.073 N for each meter of edge. FEET is how much of its legs lies on the water, in m, chosen.
  const PULL = 0.0728, WEIGHT = 1e-4, FEET = 0.04, MOST = 2 * PULL * FEET / WEIGHT, PRESS = 80;
  let size = 1, push = 0.8; // how many times as long; 0 to 1, how hard the finger pushes
  const total = () => PRESS ** push; // what the legs carry, in own weights
  const need = () => total() * size ** 2 / MOST, gone = () => need() >= 1; // size³ of weight on size of feet
  const steep = () => Math.asin(Math.min(need(), 1)); // the angle of the surface at the leg

  const W = 360, H = 318, POND = 104, C = [180, 222], R = 88, LAMBDA = 36, FLAT = 196; // LAMBDA: 2.7 mm, how far a dent in water reaches
  const svg = stage.svg(W, H, 'A water strider on a pond, and the water under one of its legs, enlarged');
  const blue = 'stroke:none;fill:color-mix(in srgb, var(--info) 26%, var(--card))';
  const pond = svg.add('path', { style: blue }), skin = svg.add('path', { class: 'a bold' });
  const bug = svg.group();
  for (const [hip, knee, foot] of [[-10, -62, -128], [8, 50, 112], [-4, -40, -78], [18, 34, 62]]) bug.add('path', { d: `M${hip} 0L${knee} -28L${foot} 39h${foot < 0 ? -10 : 10}`, style: 'fill:none;stroke:var(--text);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round' });
  bug.add('path', { d: 'M-34 2C-30 -6 -8 -8 12 -7C22 -7 30 -6 34 -1C30 6 10 8 -8 7C-22 7 -32 6 -34 2Z', style: 'fill:color-mix(in srgb, var(--text) 70%, var(--card));stroke:var(--card);stroke-width:1' });
  bug.add('path', { d: 'M32 -3L44 -12M32 0L45 -4', style: 'stroke:var(--text);stroke-width:1.4' });
  const clip = svg.add('clipPath', { id: 'size-water-view' });
  clip.append(svg.add('circle', { cx: C[0], cy: C[1], r: R }));
  svg.add('circle', { cx: C[0], cy: C[1], r: R + 2, class: 'f bold', style: 'fill:var(--card)' });
  const view = svg.group({ 'clip-path': 'url(#size-water-view)' });
  const water = view.add('path', { style: blue }), surface = view.add('path', { class: 'a heavy' });
  view.add('path', { d: `M${C[0] - R} ${FLAT}H${C[0] + R}`, class: 'f dashed' });
  const leg = view.add('circle', { cx: C[0], r: 6, style: 'fill:var(--text);stroke:var(--card);stroke-width:1.5' });
  const sides = [view.arrow('a bold'), view.arrow('a bold')], up = view.arrow('d heavy');
  svg.add('path', { d: `M${C[0] + 58} ${C[1] - 64}L${C[0] + 104} ${POND + 5}`, class: 'f dashed' });
  svg.add('text', { x: 6, y: 300 }, 'one leg, end on');
  const grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];

  /** The surface beside the leg, from the leg outward: [how far beside it, how deep], both in LAMBDA. Exact for a long thin leg: 1 − cos(angle) = depth² ÷ 2. */
  function dent() {
    const deep = 2 * Math.sin(steep() / 2), list = [];
    let x = 0, z = deep;
    while (x < 2.6 && z > 1e-4) { list.push([x, z]); const c = 1 - z * z / 2, tan = Math.sqrt(Math.max(1 - c * c, 0)) / Math.max(c, 1e-3), dz = Math.min(z * 0.08, 0.05); z -= dz; x += dz / Math.max(tan, 1e-3); }
    list.push([2.6, 0]);
    return list;
  }
  function draw() {
    const [x0] = C, side = dent(), deep = gone() ? 0 : side[0][1], p = (s) => side.map(([x, z]) => `${round(x0 + s * x * LAMBDA, 1)} ${round(FLAT + z * LAMBDA, 1)}`);
    const edge = gone() ? `M${x0 - R} ${FLAT}H${x0 + R}` : `M${[...p(-1).reverse(), ...p(1)].join('L')}`;
    svg.set(surface, { d: edge });
    svg.set(water, { d: `${edge}V${C[1] + R}H${x0 - R}Z` });
    const ly = gone() ? FLAT + 74 : FLAT + deep * LAMBDA - 5;
    svg.set(leg, { cy: ly });
    const a = steep(), LEN = 44;
    sides.forEach((s, i) => { if (gone()) s.show(false); else { const k = i ? 1 : -1; s.to(x0 + k * 5, ly + 3, x0 + k * (5 + LEN * Math.cos(a)), ly + 3 - LEN * Math.sin(a), 9); } });
    if (gone()) up.show(false); else up.to(x0, ly - 8, x0, ly - 8 - 2 * LEN * Math.sin(a) * 0.85, 11);
    const d = deep * 7, feet = gone() ? [] : [57, 107, 247, 297];
    const top = `M2 ${POND}${feet.map((f) => `H${f - 14}Q${f - 5} ${POND} ${f - 3} ${round(POND + d, 1)}H${f + 3}Q${f + 5} ${POND} ${f + 14} ${POND}`).join('')}H358`;
    svg.set(skin, { d: top });
    svg.set(pond, { d: `${top}V${POND + 26}H2Z` });
    svg.set(bug.root, { transform: `translate(180 ${round(POND - 39 + (gone() ? 26 : d), 1)})` });
    for (const g of grip) svg.set(g, { cx: 180, cy: hold()[1] });
  }
  const hold = () => [180, 34 + push * 40];
  stage.drawn(draw);
  const own = () => (total() < 1.5 ? 'its own weight' : `**${say(Math.round(total()))} times** its own weight`);
  stage.numbers(() => (gone() ? `The water gave way | it was to hold ${own()}` : `The legs carry ${own()} | the surface stands at **${say(Math.round(steep() * 180 / Math.PI))}°**`));
  const press = (v) => { push = limit(snap(v, 0.01), 0, 1); };
  stage.handle({ at: hold, way: 'upright', to: (x, y) => press((y - 34) / 40), axes: [{ label: 'How hard the strider is pushed down', min: 0, max: 1, step: 0.01, get: () => push, set: press, say: () => `${say(Math.round(total()))} times its own weight` }] });
  stage.slider({ label: 'How long the strider is', color: 'e', min: 1, max: 10, step: 0.5, get: () => size, set: (v) => { size = v; push = 0; }, say: (v) => `${say(v, 1)} cm` });
  const go = (s, p) => () => { size = s; push = p; stage.update(); };
  return {
    checks: { small: () => !stage.held && size === 1 && gone(), two: () => !stage.held && size === 2 && gone(), own: () => !stage.held && push === 0 && gone() },
    solve: { small: go(1, 0.95), two: go(2, 0.66), own: go(8, 0) },
  };
});
