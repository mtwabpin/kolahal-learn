// Seven mixtures of lead and tin in one oven. Each leaves a mark where it begins to melt and where it is all liquid, and the marks are the map.
visual('engineering-phase-first', (stage) => {
  const EUT = 183, MIX = 61.9, LEAD = 327, TIN = 232;
  // Where melting ends on each side, and where it begins on the left: tin in % by weight and °C, from a table of solders, rounded. At the right the last solid takes 97.8% tin.
  const ENDS = [[0, 327], [5, 312], [10, 302], [15, 288], [20, 280], [25, 266], [30, 255], [35, 247], [40, 238], [45, 227], [50, 214], [MIX, EUT], [70, 193], [80, 203], [90, 213], [100, TIN]], BEGINS = [[0, 327], [5, 305], [10, 270], [15, 227], [18.3, EUT]];
  const TUBES = [0, 10, 30, 50, MIX, 80, 100];
  const line = (list, v, from = 0, to = 1) => { const up = list.at(-1)[from] > list[0][from], n = limit(list.findIndex((p) => (up ? p[from] >= v : p[from] <= v)), 1, list.length - 1), [p, q] = [list[n - 1], list[n]]; return p[to] + (v - p[from]) / (q[from] - p[from]) * (q[to] - p[to]); };
  const ends = (x) => line(ENDS, x), begins = (x) => (x < 18.3 ? line(BEGINS, x) : x > 97.8 ? TIN - (100 - x) / 2.2 * (TIN - EUT) : EUT);
  /** The share of liquid by weight, by the lever rule between the two lines. */
  function melted(x, t) {
    if (t >= ends(x)) return 1;
    if (t < begins(x)) return 0;
    if (x < MIX) { const l = line(ENDS.slice(0, 12), t, 1, 0), s = line(BEGINS, t, 1, 0); return limit((x - s) / (l - s), 0, 1); }
    const l = line(ENDS.slice(11), t, 1, 0), s = 97.8 + (t - EUT) / (TIN - EUT) * 2.2;
    return limit((s - x) / (s - l), 0, 1);
  }
  let t = 100, hottest = 100;
  const svg = stage.svg(360, 328, 'Seven glasses with mixtures of lead and tin, and above them the temperature of the oven');
  const box = [44, 24, 324, 190], X = (v) => 56 + v * 2.56, Y = (v) => box[3] - (v - 80) / 280 * (box[3] - box[1]);
  for (const v of [100, 200, 300]) { svg.add('path', { d: `M44 ${Y(v)}H324`, class: 'grid' }); svg.add('text', { x: 38, y: Y(v) + 4, class: 'end' }, v); }
  svg.add('path', { d: 'M44 24V190H324', class: 'axis' });
  svg.add('text', { x: 14, y: 15 }, 'oven in °C');
  const map = ['c', 'd'].map((c) => svg.add('path', { class: `${c} bold` })), same = svg.add('path', { class: 'd bold' });
  const heat = svg.add('path', { class: 'b bold' });
  const tubes = TUBES.map((x) => ({
    x, glass: svg.add('path', { d: `M${X(x) - 12} 216V282Q${X(x) - 12} 296 ${X(x)} 296Q${X(x) + 12} 296 ${X(x) + 12} 282V216`, class: 'f bold' }), liquid: svg.add('path', { class: 'c area plain', style: 'fill-opacity:.6' }), pieces: svg.add('path', { class: 'd solid', style: 'fill-opacity:.55' }),
    stem: svg.add('path', { d: `M${X(x)} 190V212`, class: 'f dashed' }), first: svg.add('circle', { cx: X(x), cy: Y(begins(x)), r: 4.5, class: 'd dot' }), all: svg.add('circle', { cx: X(x), cy: Y(ends(x)), r: 4.5, class: 'c dot' }),
  }));
  for (const x of TUBES) svg.add('text', { x: X(x), y: 312, class: 'middle' }, x === MIX ? '62' : x);
  svg.add('text', { x: 180, y: 327, class: 'middle' }, '% tin, the rest is lead');
  const halo = svg.add('circle', { cx: 340, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 340, r: 8, class: 'b grip' });
  function draw() {
    svg.set(heat, { d: `M44 ${Y(t)}H326` });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(t) });
    for (const u of tubes) {
      const m = melted(u.x, t), cx = X(u.x), full = m > 0;
      svg.show(u.liquid, full);
      // Liquid fills the glass from below to as high as its share, and solid pieces lie in it.
      const top = 288 - 62 * (full ? 1 : 0);
      svg.set(u.liquid, { d: `M${cx - 10.5} ${top}V282Q${cx - 10.5} 294 ${cx} 294Q${cx + 10.5} 294 ${cx + 10.5} 282V${top}Z` });
      // 15 pieces in three columns: their area is the share that is solid.
      const size = 6.4 * Math.sqrt(1 - m);
      let d = '';
      if (size > 0.4) for (let k = 0; k < 18; k++) { const px = cx - 6.6 + (k % 3) * 6.6, py = 286 - Math.floor(k / 3) * 10.6; if (k % 3 !== 1 && k < 3) { d += `M${px - size / 2 + (k ? -1.5 : 1.5)} ${py - size * 0.75}h${size}v${size * 1.1}h${-size}Z`; continue; } d += `M${px - size / 2} ${py - size * 0.6}h${size}v${size * 1.2}h${-size}Z`; }
      svg.set(u.pieces, { d });
      svg.show(u.first, hottest >= begins(u.x));
      svg.show(u.all, hottest >= ends(u.x));
    }
    const done = hottest >= LEAD, path = (list) => `M${list.map(([v, w]) => `${round(X(v), 1)} ${round(Y(w), 1)}`).join('L')}`;
    svg.set(map[0], { d: path(ENDS) });
    svg.set(map[1], { d: path([...BEGINS, [97.8, EUT], [100, TIN]]) });
    for (const e of map) svg.show(e, done);
    svg.show(same, !done && hottest >= EUT);
    svg.set(same, { d: path([[30, EUT], [80, EUT]]) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:${say(t, 0)} °C] | ${TUBES.filter((x) => melted(x, t) === 1).length} of 7 all liquid, ${TUBES.filter((x) => { const m = melted(x, t); return m > 0 && m < 1; }).length} in between`);
  const put = (v) => { t = limit(Math.round(v), 100, 340); hottest = Math.max(hottest, t); };
  stage.handle({ at: () => [340, Y(t)], way: 'upright', to: (x, y) => put(80 + (box[3] - y) / (box[3] - box[1]) * 280), axes: [{ label: 'Temperature of the oven', min: 100, max: 340, step: 1, get: () => t, set: put, say: (v) => `${v} °C` }] });
  const go = (v) => () => { put(v); stage.update(); };
  return { checks: { one: () => !stage.held && t >= EUT && t < 203, all: () => !stage.held && t >= LEAD, paste: () => !stage.held && hottest >= LEAD && t < 232 && t > EUT && melted(50, t) > 0 && melted(50, t) < 1 }, solve: { one: go(188), all: go(333), paste: go(200) }, film: { paste: async (film) => { await film.set(0, 333); await film.wait(0.3); await film.set(0, 200); } } };
});
