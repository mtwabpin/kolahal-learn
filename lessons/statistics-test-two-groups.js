// The t-test for two groups, as a length to measure with: the errors of the two means are the legs of a right triangle, and its longest side is the
// usual error of the gap between them. Laid along the gap, it says how many errors fit in it: that number is t. Invented bean plants.
visual('statistics-test-two-groups', (stage) => {
  const W = 360, H = 320, SPREAD = 12, UNIT = 24, LEFT = 40, ROD = 84, CORNER = [112, 290], SIZES = [4, 5, 6, 8, 9, 10, 12, 16, 20, 25, 30, 36];
  let gap = 6, sizes = [4, 4]; // places in SIZES: 9 plants each
  const people = (i) => SIZES[sizes[i]], error = (i) => SPREAD / Math.sqrt(people(i)), rod = () => Math.hypot(error(0), error(1)), t = () => gap / rod();
  /** Degrees of freedom as B. L. Welch has them, for groups of different size. */
  const freedom = () => rod() ** 4 / [0, 1].reduce((s, i) => s + error(i) ** 4 / (people(i) - 1), 0);
  /** Both tails of Student's t with f degrees of freedom: with t = √f · tan(a) its density is a power of cos(a), which Simpson's rule adds up. */
  function tails(v, f) {
    const part = (to) => { let s = 0; for (let k = 0; k <= 400; k++) s += Math.cos(to * k / 400) ** (f - 1) * (k % 400 ? (k % 2 ? 4 : 2) : 1); return s * to / 1200; };
    return Math.max(0, 1 - part(Math.atan(Math.abs(v) / Math.sqrt(f))) / part(Math.PI / 2));
  }

  const svg = stage.svg(W, H, 'Two means on a line with a rod laid along the gap between them, and below a right triangle whose longest side is that rod');
  const B = () => LEFT + gap * UNIT;
  svg.add('line', { x1: 8, x2: 352, y1: 50, y2: 50, class: 'axis' });
  const ends = ['a', 'b'].map((c) => svg.add('line', { y1: 50, y2: ROD + 16, class: `${c} bold` }));
  const rods = svg.add('path', { class: 'e area', style: 'fill-opacity:.45' }), rest = svg.add('path', { class: 'e dashed' });
  svg.add('circle', { cx: LEFT, cy: 50, r: 8, class: 'a dot' });
  svg.add('text', { x: 8, y: 22, class: 'a strong' }, 'mean A');
  const nameB = svg.add('text', { y: ROD + 36, class: 'b strong middle' }, 'mean B');
  const gripB = [14, 8].map((r, i) => svg.add('circle', { cy: 50, r, class: i ? 'b grip' : 'b halo' }));

  const [cx, cy] = CORNER;
  svg.add('path', { d: `M${cx} ${cy - 11}h11v11`, class: 'f' });
  const slope = svg.add('line', { class: 'e', style: 'stroke-width:8;stroke-opacity:.75' });
  const legs = ['a', 'b'].map((c) => svg.add('line', { x1: cx, y1: cy, class: `${c} heavy` }));
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const words = [svg.add('text', { x: cx - 8, y: H - 4, class: 'a strong' }), svg.add('text', { x: cx - 18, y: cy - 6, class: 'b strong end' })];
  svg.add('text', { x: cx - 18, y: cy - 24, class: 'b strong end' }, 'group B');
  // Every plant as a dot, so that the work is seen too.
  const plants = ['b', 'a'].map((c, i) => svg.add('path', { class: c, style: 'stroke-width:6', transform: `translate(248 ${176 + i * 48})` }));
  ['B', 'A'].forEach((name, i) => svg.add('text', { x: 236, y: 181 + i * 48, class: `${i ? 'a' : 'b'} strong end` }, name));

  function draw() {
    const r = rod() * UNIT, many = Math.floor(t() + 1e-9);
    for (const e of gripB) svg.set(e, { cx: B() });
    svg.set(nameB, { x: limit(B(), 32, W - 32) });
    [LEFT, B()].forEach((x, i) => svg.set(ends[i], { x1: x, x2: x }));
    const one = (k, to = (k + 1) * r) => `M${round(LEFT + k * r, 1)} ${ROD - 9}H${round(LEFT + to, 1)}v18H${round(LEFT + k * r, 1)}Z`;
    svg.set(rods, { d: Array.from({ length: many }, (_, k) => one(k)).join('') || null });
    // The next one doesn't fit any more: only its outline, as far as the drawing goes.
    svg.set(rest, { d: LEFT + (many + 1) * r < W - 4 ? one(many) : `M${W - 4} ${ROD - 9}H${round(LEFT + many * r, 1)}v18H${W - 4}` });
    const a = error(0) * UNIT, b = error(1) * UNIT, at = [[cx + a, cy], [cx, cy - b]];
    svg.set(slope, { x1: cx + a, y1: cy, x2: cx, y2: cy - b });
    at.forEach(([x, y], i) => { svg.set(legs[i], { x2: x, y2: y }); for (const e of grips[i]) svg.set(e, { cx: x, cy: y }); });
    svg.set(words[0], {}, `group A: ${people(0)} plants`);
    svg.set(words[1], {}, `${people(1)} plants`);
    plants.forEach((e, i) => svg.set(e, { d: Array.from({ length: people(1 - i) }, (_, k) => `M${(k % 12) * 9} ${Math.floor(k / 12) * 10}h0`).join('') }));
  }
  stage.drawn(draw);
  // Close to 0.05 with one digit more, so that it can be seen on which side it is.
  const p = (v) => (v < 0.001 ? '< 0.001' : is(v, Math.abs(v - 0.05) < 0.0005 ? 4 : 3));
  stage.numbers(() => `gap ${say(gap)} g | [e:rod] ${is(rod(), 1)} g | $t$ ${is(t(), 1)} | $p$ ${p(tails(t(), freedom()))}`);
  const setGap = (v) => { gap = limit(snap(v, 0.5), 0, 12.5); };
  stage.handle({ at: () => [B(), 50], way: 'sideways', to: (x) => setGap((x - LEFT) / UNIT), axes: [{ label: 'How much heavier the plants of group B are on average', min: 0, max: 12.5, step: 0.5, get: () => gap, set: setGap, say: (v) => `${say(v)} g` }] });
  const nearest = (i, long) => { const list = SIZES.map((n) => Math.abs(SPREAD / Math.sqrt(n) * UNIT - long)); sizes[i] = list.indexOf(Math.min(...list)); };
  ['A', 'B'].forEach((name, i) => stage.handle({
    at: () => (i ? [cx, cy - error(1) * UNIT] : [cx + error(0) * UNIT, cy]), way: i ? 'upright' : 'sideways', to: (x, y) => nearest(i, i ? cy - y : x - cx),
    axes: [{ label: `Plants in group ${name}`, min: 0, max: SIZES.length - 1, step: 1, get: () => sizes[i], set: (v) => { sizes[i] = v; }, say: (v) => `${SIZES[v]} plants` }],
  }));
  const go = (g, a, b) => () => { gap = g ?? gap; sizes = [SIZES.indexOf(a), SIZES.indexOf(b)]; stage.update(); };
  return {
    checks: {
      two: () => !stage.held && t() >= 2,
      one: () => !stage.held && people(0) === 9 && people(1) === 36,
      share: () => !stage.held && people(0) === 20 && people(1) === 20,
    },
    solve: { two: () => { gap = 12; stage.update(); }, one: go(null, 9, 36), share: go(null, 20, 20) },
  };
});
