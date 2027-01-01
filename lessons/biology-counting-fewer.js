// A closed piece of a brook is fished again and again, and nothing is put back. Each catch is a step: as wide and as high as the fish in it.
// A finger lays a line along the tops. Where it meets the ground nothing would be left to catch: so many fish there were.
visual('biology-counting-fewer', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const COUNT = 160, ROUNDS = 6, PLACES = { x0: 16, x1: 344, y0: 12, y1: 66 };
  // How likely a fish is to be caught in one go. In the second brook half of them hide well.
  const BROOKS = [{ seed: 10, chance: () => 0.4 }, { seed: 19, chance: (i) => (i % 2 ? 0.08 : 0.6) }];
  /** The fish of a brook: where each one stands, and in which catch it is, or 0 if in none of the six. */
  const brooks = BROOKS.map(({ seed, chance }) => {
    const random = draws(seed);
    return Array.from({ length: COUNT }, (_, i) => {
      const f = { x: PLACES.x0 + random() * (PLACES.x1 - PLACES.x0), y: PLACES.y0 + random() * (PLACES.y1 - PLACES.y0), side: random() < 0.5 ? 1 : -1, round: 0 };
      for (let r = 1; r <= ROUNDS; r++) if (!f.round && random() < chance(i)) f.round = r;
      return f;
    });
  });
  let brook = 0, caught = 0, clear = false, high = 90, all = 210;
  const catches = (b = brook, n = caught) => Array.from({ length: n }, (_, r) => brooks[b].filter((f) => f.round === r + 1).length);
  const before = (list, r) => list.slice(0, r).reduce((s, v) => s + v, 0);
  /** The line with the smallest squares through the tops: each catch over what had been caught before it. */
  function fit() {
    const ys = catches(), xs = ys.map((_, r) => before(ys, r)), n = ys.length, mx = before(xs, n) / n, my = before(ys, n) / n;
    const k = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    return { high: my - k * mx, all: mx - my / k };
  }

  const svg = stage.svg(360, 326, 'A brook with fish, and below each catch over the fish caught before it, with a line that a finger lays');
  const water = svg.add('rect', { x: 4, y: 2, width: 352, height: 74, rx: 10, class: 'a area plain' });
  svg.add('path', { d: 'M4 4V74M356 4V74', style: 'stroke:var(--text);stroke-width:3;stroke-dasharray:2 5' });
  const murky = svg.add('text', { x: 180, y: 44, class: 'middle', style: 'stroke:none;fill:var(--text)' }), school = svg.add('path', { class: 'f solid', style: 'stroke:none' });
  const shape = ({ x, y, side: s }) => `M${round(x + 6 * s, 1)} ${round(y, 1)}C${round(x + 2 * s, 1)} ${round(y - 4, 1)} ${round(x - 2 * s, 1)} ${round(y - 3, 1)} ${round(x - 3 * s, 1)} ${round(y, 1)}L${round(x - 7 * s, 1)} ${round(y - 3, 1)}V${round(y + 3, 1)}L${round(x - 3 * s, 1)} ${round(y, 1)}C${round(x - 2 * s, 1)} ${round(y + 3, 1)} ${round(x + 2 * s, 1)} ${round(y + 4, 1)} ${round(x + 6 * s, 1)} ${round(y, 1)}Z`;
  const plot = stage.plot({ svg, x: [0, 240], y: [0, 110], box: [52, 92, 346, 280], xStep: 40, yStep: 20, numbers: false });
  // The numbers stand clear of the two grips.
  for (let v = 0; v <= 240; v += 40) svg.add('text', { x: plot.X(v), y: 307, class: 'middle' }, v);
  for (let v = 20; v <= 100; v += 20) svg.add('text', { x: 32, y: plot.Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: 346, y: 324, class: 'end' }, 'fish caught so far');
  svg.add('text', { x: 76, y: 104 }, 'in this catch');
  const steps = plot.inside.group(), line = svg.add('line', { class: 'e bold' }), tops = svg.group();
  const truth = svg.add('path', { class: 'd heavy' }), word = svg.add('text', { class: 'd strong middle' });
  const marks = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  function draw() {
    const list = catches(), left = brooks[brook].filter((f) => !f.round || f.round > caught);
    svg.set(murky, {}, clear ? '' : 'The water is murky');
    svg.set(school, { d: clear ? left.map(shape).join('') : '' });
    steps.clear();
    tops.clear();
    list.forEach((n, r) => {
      const from = before(list, r);
      steps.add('rect', { x: plot.X(from), y: plot.Y(n), width: plot.X(from + n) - plot.X(from), height: plot.bottom - plot.Y(n), class: 'b area' });
      tops.add('circle', { cx: plot.X(from), cy: plot.Y(n), r: 5, class: 'b dot' });
    });
    svg.set(line, { x1: plot.X(0), y1: plot.Y(high), x2: plot.X(all), y2: plot.Y(0) });
    svg.set(truth, { d: clear ? `M${plot.X(COUNT)} ${plot.Y(26)}V${plot.Y(0)}` : '' });
    svg.set(word, { x: plot.X(COUNT), y: plot.Y(26) - 8 }, clear ? `really ${COUNT}` : '');
    for (const c of marks[0]) svg.set(c, { cx: plot.X(0), cy: plot.Y(high) });
    for (const c of marks[1]) svg.set(c, { cx: plot.X(all), cy: plot.Y(0) });
  }
  stage.drawn(draw);
  stage.numbers(() => (caught ? `[b:Catches]: ${catches().join(', ')} | together ${before(catches(), caught)} | the [e:line] says **${round(all, 0)}**` : `Nothing caught yet | the [e:line] says **${round(all, 0)}**`));
  const setHigh = (v) => { high = limit(Math.round(v), 30, 105); }, setAll = (v) => { all = limit(Math.round(v), 60, 235); };
  stage.handle({ at: () => [plot.X(0), plot.Y(high)], to: (_, y) => setHigh(plot.yAt(y)), way: 'upright', axes: [{ label: 'The line at the start', min: 30, max: 105, step: 1, get: () => high, set: setHigh, say: (v) => `${round(v, 0)} in a catch` }] });
  stage.handle({ at: () => [plot.X(all), plot.Y(0)], to: (x) => setAll(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Where the line meets the ground', min: 60, max: 235, step: 1, get: () => all, set: setAll, say: (v) => `${round(v, 0)} fish` }] });
  const go = (b) => { if (b !== brook) { brook = b; caught = 0; clear = false; high = 90; all = 210; } };
  stage.choice({ label: 'The fish', options: ['All alike', 'Half of them hide'], get: () => brook, set: go });
  const fish = () => { caught = caught >= ROUNDS ? 0 : caught + 1; if (!caught) clear = false; };
  stage.buttons([[() => (caught >= ROUNDS ? 'Put all back' : 'Catch once'), fish], [() => (clear ? 'Murky again' : 'See the rest'), () => { clear = !clear; }]]);
  const good = () => { if (caught < 3) return false; const f = fit(); return Math.abs(high - f.high) <= 7 && Math.abs(all - f.all) <= 10; };
  const set = (b, n, see) => () => { go(b); caught = Math.max(caught, n); const f = fit(); setHigh(f.high); setAll(f.all); clear = see; stage.update(); };
  const own = (b) => async (film) => {
    if (b !== brook) await film.press('Half of them hide', 0.3);
    while (caught < 3) await film.press('Catch once', 0.3);
    const f = fit();
    await film.set(0, Math.round(f.high));
    await film.set(1, Math.round(f.all));
    if (b) await film.press('See the rest', 0.8);
  };
  return {
    numbers: () => BROOKS.map((_, b) => catches(b, ROUNDS)),
    checks: { three: () => caught >= 3, line: () => !stage.held && brook === 0 && good(), hide: () => !stage.held && brook === 1 && good() && clear },
    solve: { three: () => { caught = 3; stage.update(); }, line: set(0, 3, false), hide: set(1, 3, true) },
    film: { line: own(0), hide: own(1) },
  };
});
