// Analysis of variance: three groups, and two squares. The side of each square is an estimate of how far single values are spread: one made from the
// distances within the groups, one from the distances between their means. F is how many of the small squares the other one holds. Invented values.
visual('statistics-test-between', (stage) => {
  const W = 360, H = 300, EACH = 5, COLORS = ['a', 'b', 'e'], AT = [62, 122, 182], LOW = 276, PX = 12, SIDE = 10, BETWEEN = [238, 34], WITHIN = [238, 206];
  let means = [8.5, 11, 10], spread = 3;
  /** Five values for each group, moved and stretched so that their mean is 0 and their standard deviation 1. */
  const values = [[-1.3, -0.6, 0.25, 0.65, 1], [-1.1, -0.7, -0.2, 0.7, 1.3], [-1.35, -0.4, 0.3, 0.5, 0.95]].map((list) => {
    const m = list.reduce((s, v) => s + v, 0) / EACH, sd = Math.sqrt(list.reduce((s, v) => s + (v - m) ** 2, 0) / (EACH - 1));
    return list.map((v) => (v - m) / sd);
  });
  const all = () => means.reduce((s, v) => s + v, 0) / 3, between = () => EACH * means.reduce((s, v) => s + (v - all()) ** 2, 0) / 2, within = () => spread ** 2;
  const F = () => between() / within(), p = () => (1 + F() / 6) ** -6; // the tail of F with 2 and 12 degrees of freedom has this short form

  const svg = stage.svg(W, H, 'Three groups of five values as dots, and two squares: the spread between the groups and the spread within them');
  const Y = (v) => LOW - v * PX;
  for (const v of [0, 5, 10, 15, 20]) { svg.add('line', { x1: 30, x2: 212, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: 22, y: Y(v) + 4, class: 'end' }, v); }
  const mid = svg.add('line', { x1: 30, x2: 212, class: 'f bold dashed' });
  const bars = COLORS.map((c, g) => svg.add('line', { x1: AT[g] - 24, x2: AT[g] + 24, class: `${c} heavy` }));
  const dots = values.map((list, g) => list.map((_, i) => svg.add('circle', { cx: AT[g] + (i % 2 ? 17 : -17), r: 4.5, class: `${COLORS[g]} dot`, style: 'stroke-width:1.2' })));
  const grips = COLORS.map((c, g) => [14, 8].map((r, i) => svg.add('circle', { cx: AT[g], r, class: `${c} ${i ? 'grip' : 'halo'}` })));
  COLORS.forEach((c, g) => svg.add('text', { x: AT[g], y: H - 6, class: `${c} strong middle` }, 'ABC'[g]));
  svg.add('text', { x: BETWEEN[0], y: 24, class: 'c strong' }, 'between');
  svg.add('text', { x: WITHIN[0], y: WITHIN[1] - 10, class: 'd strong' }, 'within');
  const large = svg.add('rect', { x: BETWEEN[0], y: BETWEEN[1], class: 'c area' }), tiles = svg.add('path', { class: 'd', style: 'stroke-width:1.5' });
  const small = svg.add('rect', { x: WITHIN[0], y: WITHIN[1], class: 'd area' }), corner = [14, 8].map((r, i) => svg.add('circle', { r, class: `d ${i ? 'grip' : 'halo'}` }));

  function draw() {
    means.forEach((m, g) => {
      svg.set(bars[g], { y1: Y(m), y2: Y(m) });
      for (const e of grips[g]) svg.set(e, { cy: Y(m) });
      dots[g].forEach((e, i) => svg.set(e, { cy: Y(m + spread * values[g][i]) }));
    });
    svg.set(mid, { y1: Y(all()), y2: Y(all()) });
    const b = Math.sqrt(between()) * SIDE, w = spread * SIDE;
    svg.set(large, { width: b, height: b });
    svg.set(small, { width: w, height: w });
    for (const e of corner) svg.set(e, { cx: WITHIN[0] + w, cy: WITHIN[1] + w });
    // The small square laid into the large one, as often as it fits.
    const cuts = Array.from({ length: Math.floor(b / w) }, (_, k) => (k + 1) * w).filter((v) => v < b - 0.5);
    svg.set(tiles, { d: cuts.map((v) => `M${round(BETWEEN[0] + v, 1)} ${BETWEEN[1]}v${round(b, 1)}M${BETWEEN[0]} ${round(BETWEEN[1] + v, 1)}h${round(b, 1)}`).join('') || null });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:${is(between(), 1).slice(2)}] ÷ [d:${say(within(), 1)}] | $F$ ${is(F(), 1)} | $p$ ${p() < 0.001 ? '< 0.001' : is(p(), Math.abs(p() - 0.05) < 0.0005 ? 4 : 3)}`);
  means.forEach((_, g) => {
    const set = (v) => { means = means.map((m, k) => (k === g ? limit(snap(v, 0.5), 7, 14) : m)); }; // so that no value is below 0 or over the top
    stage.handle({ at: () => [AT[g], Y(means[g])], way: 'upright', to: (x, y) => set((LOW - y) / PX), axes: [{ label: `Mean of group ${'ABC'[g]}`, min: 7, max: 14, step: 0.5, get: () => means[g], set }] });
  });
  const setSpread = (v) => { spread = limit(snap(v, 0.5), 1, 5); };
  stage.handle({ at: () => [WITHIN[0] + spread * SIDE, WITHIN[1] + spread * SIDE], to: (x, y) => setSpread(((x - WITHIN[0]) + (y - WITHIN[1])) / 2 / SIDE), axes: [{ label: 'Spread within the groups', min: 1, max: 5, step: 0.5, get: () => spread, set: setSpread }] });
  return {
    checks: { apart: () => !stage.held && p() < 0.05, wide: () => !stage.held && p() > 0.05 && spread >= 3.5, chance: () => !stage.held && F() >= 0.8 && F() <= 1.2 },
    solve: { apart: () => { means = [7, 13.5, 10]; spread = 3; stage.update(); }, wide: () => { spread = 5; stage.update(); }, chance: () => { spread = 5; means = [7.5, 11.5, 10]; stage.update(); } },
  };
});
