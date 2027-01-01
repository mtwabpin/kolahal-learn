// Data that leak. Ten made-up plants with five photos each. The machine looks for the most alike photo it knows and says what that plant has. A finger pulls
// the cut between what it learns from and the test: through the photos of every plant, or between whole plants. Lines lead to the photo it took its answer from.
visual('learning-machines-model-leak', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const PLANTS = 10, PHOTOS = 5;
  /** A photo as the machine sees it, each from 0 to 1: how high the table is, where the pot stands, how much the leaves hang. The first two belong to the place. */
  function plants(count, seed) {
    const random = draws(seed), about = (v, s) => limit(v + (random() * 2 - 1) * s, 0, 1);
    return Array.from({ length: count }, (_, i) => {
      const ill = (i % 4 === 1 || i % 4 === 2) ? 1 : 0, table = random(), pot = random(), hang = about(ill ? 0.58 : 0.42, 0.34);
      return Array.from({ length: PHOTOS }, () => ({ plant: i, ill, see: [about(table, 0.05), about(pot, 0.05), about(hang, 0.12)] }));
    });
  }
  const OWN = plants(PLANTS, 25), LATER = plants(200, 77).flat();
  let way = 0; // 0: cut through the photos of each plant, 1: between plants
  const held = [1, 2]; // how many photos of each plant, or how many plants, are in the test
  const isTest = (i, k) => (way ? i >= PLANTS - held[1] : k >= PHOTOS - held[0]);
  const learned = () => OWN.flatMap((p, i) => p.filter((_, k) => !isTest(i, k))), tested = () => OWN.flatMap((p, i) => p.filter((_, k) => isTest(i, k)));
  const far = (p, q) => p.see.reduce((s, v, j) => s + (v - q.see[j]) ** 2, 0);
  const nearest = (p, list) => list.reduce((a, b) => (far(p, b) < far(p, a) ? b : a));
  const right = (tests, list = learned()) => tests.filter((p) => nearest(p, list).ill === p.ill).length;
  let known = '', memo = 0;
  /** Right for 200 plants it has never seen, in percent. */
  const later = () => { const key = `${way} ${held}`; if (key !== known) { known = key; memo = right(LATER) / LATER.length * 100; } return memo; };

  const svg = stage.svg(360, 326, 'Photos of ten plants in ten rows, a cut between those to learn from and those for the test, and lines from each test photo to the most alike one');
  const [LEFT, TOP, W, H] = [56, 34, 54, 29], X = (k) => LEFT + k * W, Y = (i) => TOP + i * H, BOTTOM = Y(PLANTS), RIGHT = X(PHOTOS);
  OWN.forEach((p, i) => {
    svg.add('text', { x: LEFT - 6, y: Y(i) + 19, class: 'end' }, p[0].ill ? 'ill' : 'healthy');
    p.forEach(({ see: [table, pot, hang] }, k) => {
      // The picture itself: wall, table, pot and two leaves that hang more or less.
      const g = svg.group(), x0 = X(k) + 2, y0 = Y(i) + 2, w = W - 4, h = H - 4, ty = y0 + 11 + (1 - table) * 11, px = x0 + 11 + pot * (w - 22);
      g.add('rect', { x: x0, y: y0, width: w, height: h, rx: 3, class: 'f area plain', style: 'fill-opacity:.14' });
      g.add('rect', { x: x0, y: ty, width: w, height: y0 + h - ty, class: 'f area plain', style: 'fill-opacity:.4' });
      g.add('path', { d: `M${px - 3} ${ty - 4}h6l-1 5h-4Z`, class: 'f solid', style: 'stroke-width:.5' });
      const a = (0.9 - 1.5 * hang), dx = 8 * Math.cos(a), dy = 8 * Math.sin(a);
      g.add('path', { d: `M${px} ${ty - 4}l${round(dx, 1)} ${round(-dy, 1)}M${px} ${ty - 4}l${round(-dx, 1)} ${round(-dy, 1)}`, class: 'd bold' });
    });
  });
  const shade = svg.add('rect', { class: 'e area plain', style: 'fill-opacity:.13' }), links = svg.add('path', { class: 'e', style: 'stroke-width:1.6' }), good = svg.add('path', { class: 'a bold' }), bad = svg.add('path', { class: 'c heavy' });
  const line = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const names = [svg.add('text', { class: 'middle' }, 'learn'), svg.add('text', { class: 'e strong middle' }, 'test')];
  const place = () => (way ? [344, Y(PLANTS - held[1])] : [X(PHOTOS - held[0]), 16]);
  stage.drawn(() => {
    const list = learned(), [hx, hy] = place(), d = [[], [], []];
    OWN.forEach((p, i) => p.forEach((photo, k) => {
      if (!isTest(i, k)) return;
      const n = nearest(photo, list), x = X(k) + W / 2, y = Y(i) + H / 2, to = [X(OWN[n.plant].indexOf(n)) + W / 2, Y(n.plant) + H / 2];
      d[0].push(`M${x} ${y}L${to[0]} ${to[1]}`);
      if (n.ill === photo.ill) d[1].push(`M${X(k) + 41} ${Y(i) + 9}l3 3l6 -6`); else d[2].push(`M${X(k) + 42} ${Y(i) + 5}l7 7m0 -7l-7 7`);
    }));
    [links, good, bad].forEach((e, j) => svg.set(e, { d: d[j].join('') || null }));
    svg.set(shade, way ? { x: LEFT, y: hy, width: RIGHT - LEFT, height: BOTTOM - hy } : { x: hx, y: TOP, width: RIGHT - hx, height: BOTTOM - TOP });
    svg.set(line, { d: way ? `M${LEFT} ${hy}H344` : `M${hx} 16V${BOTTOM}` });
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
    svg.show(names[0], !way);
    svg.show(names[1], !way);
    svg.set(names[0], { x: hx - 38, y: 24 });
    svg.set(names[1], { x: hx + 32, y: 24 });
  });
  stage.numbers(() => { const t = tested(), r = right(t); return `In the [e:test]: ${r} of ${t.length} right, or ${say(r / t.length * 100, 0)}% | photos of 200 new plants: ${say(later(), 0)}%`; });
  const set0 = (v) => { held[0] = limit(Math.round(v), 1, PHOTOS - 1); }, set1 = (v) => { held[1] = limit(Math.round(v), 1, PLANTS - 2); };
  const across = stage.handle({ at: () => [X(PHOTOS - held[0]), 16], way: 'sideways', to: (x) => set0((RIGHT - x) / W), axes: [{ label: 'Photos of each plant in the test', min: 1, max: PHOTOS - 1, step: 1, get: () => held[0], set: set0 }] });
  const down = stage.handle({ at: () => [344, Y(PLANTS - held[1])], way: 'upright', to: (x, y) => set1((BOTTOM - y) / H), axes: [{ label: 'Plants in the test', min: 1, max: PLANTS - 2, step: 1, get: () => held[1], set: set1 }] });
  const turn = (v) => { way = v; across.show(!v); down.show(!!v); };
  turn(0);
  stage.choice({ label: 'Where the cut goes', options: ['Cut each plant\'s photos', 'Cut between plants'], get: () => way, set: turn });
  const set = (w, n) => () => { turn(w); held[w] = n; stage.update(); }, still = (test) => () => !stage.held && test();
  return {
    checks: { photos: still(() => !way && held[0] === 2), one: still(() => !way && held[0] === 4), plants: still(() => way === 1 && held[1] === 4) },
    solve: { photos: set(0, 2), one: set(0, 4), plants: set(1, 4) },
  };
});
