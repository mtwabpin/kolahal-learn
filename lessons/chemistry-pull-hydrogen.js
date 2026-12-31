// Double and triple bonds: a finger pulls two hydrogens off a molecule, and the carbons they were on share one pair of electrons more.
// Two carbons, or a ring of six that becomes benzene.
visual('chemistry-pull-hydrogen', (stage) => {
  const TWO = [['ethane', 'C₂H₆', 154], ['ethene', 'C₂H₄', 134], ['ethyne', 'C₂H₂', 120]];
  const SIX = [['cyclohexane', 'C₆H₁₂'], ['cyclohexene', 'C₆H₁₀'], ['1,3-cyclohexadiene', 'C₆H₈'], ['benzene', 'C₆H₆', 139]];
  const X = 180, Y = 112, SHELF = 288, RADIUS = 58;
  let ring = 0, drag = null;
  const off = [[false, false], [false, false, false]]; // which pairs are taken off, for the two carbons and for the ring
  const gone = () => off[ring].filter(Boolean).length;
  const polar = (deg, r, [x, y] = [X, Y]) => [x + r * Math.cos(deg * TAU / 360), y + r * Math.sin(deg * TAU / 360)];
  const shelf = (i) => [ring ? 80 + 100 * i : 120 + 120 * i, SHELF];
  /** Where the carbons are. Two of them are drawn to scale: 0.6 units for a picometer. */
  const carbons = () => (ring ? [0, 1, 2, 3, 4, 5].map((k) => polar(-120 + 60 * k, RADIUS)) : [-1, 1].map((s) => [X + s * TWO[gone()][2] * 0.3, Y]));
  /** The two hydrogens of a pair on their carbons. */
  function pair(i) {
    if (ring) return [polar(-120 + 120 * i + 16, 90), polar(-60 + 120 * i - 16, 90)];
    const up = i ? 1 : -1, tilt = gone() ? 60 : 75;
    return carbons().map((c, k) => polar(up * (k ? tilt : 180 - tilt), 56, c));
  }
  /** The hydrogens that always stay, each with its carbon. */
  function staying() {
    if (ring) return carbons().map((c, k) => [c, off[1][k >> 1] ? polar(-120 + 60 * k, 92) : polar(-120 + 60 * k + (k % 2 ? 16 : -16), 90)]);
    const [top, bottom] = off[0], up = top === bottom ? 0 : top ? -60 : 60;
    return carbons().map((c, k) => [c, polar(k ? up : 180 - up, 56, c)]);
  }
  const mid = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], home = (i) => mid(pair(i));
  const at = (i) => (drag?.i === i ? drag.p : off[ring][i] ? shelf(i) : home(i));
  function settle() {
    if (!drag || stage.held) return;
    const [h, p] = [home(drag.i), drag.p];
    off[ring][drag.i] = Math.hypot(h[0] - p[0], h[1] - p[1]) > 44;
    drag = null;
  }

  const svg = stage.svg(360, 318, 'A molecule of carbon and hydrogen. Two hydrogens at a time can be pulled off to the shelf below');
  svg.add('rect', { x: 8, y: SHELF - 24, width: 344, height: 48, rx: 16, class: 'grid dashed' });
  const free = svg.add('text', { x: X, y: SHELF - 32, class: 'middle' }), shapes = svg.group();
  const line = (g, a, b, look) => g.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], ...look });
  const hydrogen = ([x, y], look = 'f') => {
    shapes.add('circle', { cx: x, cy: y, r: 11, class: `${look} solid plain` });
    shapes.add('text', { x, y: y + 4.5, class: 'middle on' }, 'H');
  };
  const INK = { class: 'axis', style: 'stroke:var(--text);stroke-width:4;stroke-opacity:1' }, EXTRA = { class: 'a heavy' };
  function draw() {
    settle();
    shapes.clear();
    const all = carbons(), count = gone();
    const beside = (a, b, by) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * by, (b[0] - a[0]) / l * by]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]]; };
    for (const [c, h] of staying()) line(shapes, c, h, { class: 'axis' });
    if (ring) {
      all.forEach((c, k) => {
        const next = all[(k + 1) % 6];
        line(shapes, c, next, INK);
        // The second pair is drawn inside. With all three, the electrons go around the whole ring.
        if (count < 3 && k % 2 === 0 && off[1][k / 2]) { const [a, b] = beside(c, next, 9); line(shapes, mid([a, mid([a, b])]).map((v, i) => (v + a[i]) / 2), mid([b, mid([a, b])]).map((v, i) => (v + b[i]) / 2), EXTRA); }
      });
      if (count === 3) shapes.add('circle', { cx: X, cy: Y, r: 33, class: 'a heavy' });
    } else {
      line(shapes, ...all, INK);
      for (let k = 0; k < count; k++) line(shapes, ...beside(all[0], all[1], k ? 9 : -9), EXTRA);
      shapes.add('text', { x: X, y: Y + 31, class: 'middle', style: 'fill:var(--text)' }, `${TWO[count][2]} pm`);
    }
    off[ring].forEach((taken, i) => {
      const [x, y] = at(i), loose = taken || drag?.i === i;
      if (!loose) {
        const two = pair(i), on = ring ? [all[2 * i], all[2 * i + 1]] : all;
        two.forEach((h, k) => line(shapes, on[k], h, { class: 'axis' }));
        line(shapes, ...two, { class: 'b dashed bold' });
        two.forEach((h) => hydrogen(h, 'b'));
        shapes.add('circle', { cx: x, cy: y, r: ring ? 6 : 8, class: 'b grip' });
      } else { hydrogen([x - 10, y], 'b'); hydrogen([x + 10, y], 'b'); }
    });
    for (const [, h] of staying()) hydrogen(h);
    for (const [x, y] of all) {
      shapes.add('circle', { cx: x, cy: y, r: 14, class: 'solid plain', style: 'fill:var(--text)' });
      shapes.add('text', { x, y: y + 5, class: 'middle on' }, 'C');
    }
    svg.set(free, {}, count ? 'hydrogen, H₂, set free' : 'pull hydrogen down here');
  }
  stage.drawn(draw);
  const handles = [0, 1, 2].map((i) => stage.handle({
    at: () => (i < off[ring].length ? at(i) : [X, Y]), to: (x, y) => { if (i < off[ring].length) drag = { i, p: [limit(x, 24, 336), limit(y, 14, 300)] }; },
    axes: [{ label: `Pair ${i + 1} of hydrogen`, min: 0, max: 1, step: 1, get: () => Number(off[ring][i] ?? 0), set: (v) => { if (i < off[ring].length) { drag = null; off[ring][i] = v > 0.5; } }, say: (v) => (v ? 'set free' : 'on the molecule') }],
  }));
  handles[2].show(false);
  stage.numbers(() => {
    const [name, formula, long] = (ring ? SIX : TWO)[gone()];
    return `**${name}** | ${formula}${ring && long ? ` | all six bonds ${long} pm` : ''}`;
  });
  const choose = (v) => { ring = v; drag = null; handles[2].show(v === 1); };
  stage.choice({ label: 'The molecule', options: ['Two carbons', 'Ring of six'], get: () => ring, set: choose });
  const go = (r, ...list) => () => { choose(r); list.forEach((v, i) => { off[r][i] = v; }); stage.update(); };
  const still = () => !stage.held;
  return {
    checks: { double: () => still() && !ring && gone() === 1, triple: () => still() && !ring && gone() === 2, benzene: () => still() && ring === 1 && gone() === 3 },
    solve: { double: go(0, true, false), triple: go(0, true, true), benzene: go(1, true, true, true) },
  };
});
