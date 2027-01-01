// Eggs in many baskets: 20 invented companies over 12 years, one line for each, and the mix of those taken in as a thick line. It is the average of their lines,
// as 100 coins are divided evenly at the start and then left alone. Pull in more companies: single swings thin out, and a crisis that hits all doesn't.
visual('economy-shares-baskets', (stage) => {
  const YEARS = 12, ALL = 20, BROKE = 7, CRISIS = 10, HIT = 0.65, SWING = 0.22, SEED = 5282; // the seed was picked, which the lesson says
  const random = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const next = random(SEED), bell = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next());
  // What each company gains or loses in each year: no gain on average, and nothing that two of them have in common.
  const moves = Array.from({ length: ALL }, () => Array.from({ length: YEARS }, () => limit(SWING * bell(), -0.6, 0.6)));
  const lines = [0, 1].map((crisis) => moves.map((m, i) => {
    let v = 100;
    return [v, ...m.map((x, t) => (v *= i === 0 && t + 1 === BROKE ? 0 : (1 + x) * (crisis && t + 1 === CRISIS ? HIT : 1)))];
  }));
  let taken = 1, crisis = 0;
  const mix = (n = taken, k = crisis) => Array.from({ length: YEARS + 1 }, (_, t) => lines[k].slice(0, n).reduce((a, l) => a + l[t], 0) / n);
  /** The worst year: [the year, the loss as a share]. */
  const worst = (m = mix()) => m.slice(1).map((v, i) => [i + 1, m[i] ? 1 - v / m[i] : 0]).reduce((a, b) => (b[1] > a[1] ? b : a));

  const svg = stage.svg(360, 292, 'Lines of companies over twelve years, a thick line for the mix of them, and a row of twenty squares to take companies in');
  const plot = stage.plot({ svg, x: [0, YEARS], y: [0, 250], box: [34, 16, 348, 208], xStep: 2, yStep: 50, xSay: (v) => (v ? say(v) : 'year 0'), ySay: say }), { X, Y } = plot;
  const storm = plot.inside.add('rect', { x: X(CRISIS - 1), width: X(1) - X(0), y: 16, height: 192, class: 'c area plain', style: 'fill-opacity:.14' });
  const thin = lines[0].map((_, i) => plot.points([[0, 0]], i ? 'a' : 'c'));
  const thick = plot.points([[0, 0]], 'e heavy'), fall = plot.points([[0, 0]], 'c heavy');
  const LEFT = 26, W = 15.6, ROW = 264;
  const word = svg.add('text', { x: LEFT, y: 244 });
  const boxes = lines[0].map((_, i) => svg.add('rect', { x: LEFT + i * W + 1.5, y: ROW - 7, width: W - 3, height: 14, rx: 3 }));
  const halo = svg.add('circle', { cy: ROW, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: ROW, r: 8, class: 'e grip' });
  const at = () => [LEFT + taken * W, ROW];

  stage.drawn(() => {
    const m = mix(), [year] = worst(m);
    svg.show(storm, !!crisis);
    thin.forEach((l, i) => { svg.show(l.e, i < taken); l.redo(lines[crisis][i].map((v, t) => [t, v])); svg.set(l.e, { style: `stroke-opacity:${taken > 8 ? 0.45 : 0.7}` }); if (i >= taken) svg.show(l.e, false); });
    thick.redo(m.map((v, t) => [t, v]));
    fall.redo([[year - 1, m[year - 1]], [year, m[year]]]);
    boxes.forEach((b, i) => svg.set(b, { class: i >= taken ? 'f' : i ? 'a area' : 'c area', style: i >= taken ? 'stroke-opacity:.5' : 'fill-opacity:.5' }));
    svg.set(word, {}, taken === 1 ? '1 company: all coins in one' : `${taken} companies, the coins divided evenly`);
    for (const c of [halo, grip]) svg.set(c, { cx: at()[0] });
  });
  stage.numbers(() => { const m = mix(), [year, loss] = worst(m); return `[c:worst year: ${year}, −${say(loss * 100, 0)}%] | [e:at the end ${say(m[YEARS], 0)}]`; });
  const set = (v) => { taken = limit(Math.round(v), 1, ALL); };
  stage.handle({ at, way: 'sideways', to: (x) => set((x - LEFT) / W), axes: [{ label: 'Companies in the mix', min: 1, max: ALL, step: 1, get: () => taken, set }] });
  stage.choice({ label: 'What happens', options: ['Each for itself', 'A crisis in year 10'], get: () => crisis, set: (i) => { crisis = i; } });
  const put = (n, k) => () => { [taken, crisis] = [n, k]; stage.update(); };
  return {
    checks: { two: () => !stage.held && !crisis && taken === 2, calm: () => !stage.held && !crisis && worst()[1] < 0.1, storm: () => !stage.held && !!crisis && taken === ALL },
    solve: { two: put(2, 0), calm: put(14, 0), storm: put(ALL, 1) },
  };
});
