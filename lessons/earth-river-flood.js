// The same rain on forest and on town: a valley from above, what flows out of it hour by hour, and the river at its lower end. The finger moves the edge of the
// town over the valley, and the dike away from the river.
visual('earth-river-flood', (stage) => {
  const W = 360, H = 330, L = 12, R = 348, LONG = 12, STRIPS = 48, AREA = 43.2; // the valley is 12 km long and has 43 km²
  const RAIN = 0.04, HOURS = 14, DT = 0.05; // 40 mm in the first hour
  let town = 0, dike = 10; // the town's part of the valley, from its lower end, in %, and the way from the river to the dike, in m

  // ---- The numbers ----
  /** What flows out at the lower end, in m³/s, for each DT of time: what runs off each strip, its way down the river, and a store that slows it. */
  function flow(part) {
    const n = Math.round(HOURS / DT), out = new Float64Array(n + 1), edge = LONG * (1 - part / 100);
    const into = [new Float64Array(n + 1), new Float64Array(n + 1)]; // from the forest and from the town
    for (let s = 0; s < STRIPS; s++) {
      const x = (s + 0.5) * LONG / STRIPS, built = x > edge, forest = Math.max(0, edge - x), paved = LONG - x - forest;
      const late = forest / 3 + paved / 7, share = built ? 0.6 : 0.2; // km/h on the way, and the part of the rain that runs off at once
      for (let i = 0; i <= 1 / DT; i++) { const k = Math.round(late / DT) + i; if (k <= n) into[built ? 1 : 0][k] += AREA / STRIPS * 1e6 * RAIN * share / 3600 * (i && i < 1 / DT ? 1 : 0.5); }
    }
    [2.2, 1].forEach((hold, w) => { let q = 0; for (let i = 0; i <= n; i++) { q += (into[w][i] - q) * (1 - Math.exp(-DT / hold)); out[i] += q; } });
    return out;
  }
  const BANK = 2.5, CREST = 4; // m over the bed: the meadow beside the river, and the top of the dike
  /** How much flows at a depth of h: in the bed of 10 m, and over the meadow up to the dike, which is rougher (Manning). */
  const carries = (h) => 0.9 * 10 * h ** (5 / 3) + 0.53 * dike * Math.max(0, h - BANK) ** (5 / 3);
  const level = (q) => { let a = 0, b = 9; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (carries(m) < q) a = m; else b = m; } return (a + b) / 2; };
  const woods = flow(0);
  let now = woods, most = 0, when = 0, high = 0;
  const count = () => { now = flow(town); most = Math.max(...now); when = now.indexOf(most) * DT; high = level(most); };
  count();

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A valley from above, a curve of what flows out of it, and the river at its lower end with a dike');
  const X = (km) => L + km / LONG * (R - L), TOP = 8, LOW = 104, MID = 56;
  svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, rx: 10, class: 'd area', style: 'fill-opacity:.25' });
  const clip = svg.add('clipPath', { id: 'earth-flood-clip' });
  clip.append(svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, rx: 10 }));
  const map = svg.group({ 'clip-path': 'url(#earth-flood-clip)' });
  const trees = [], houses = [];
  for (let c = 0; c < 21; c++) for (let r = 0; r < 6; r++) { const x = L + 9 + c * 16 + (r % 2) * 7, y = TOP + 9 + r * 15.5 + (c * 7 % 5) - 2; if (Math.abs(y - MID) > 8) trees.push([x, map.add('path', { d: `M${x} ${y - 6}l4.5 9h-9Z`, class: 'd solid plain', style: 'fill-opacity:.75' })]); }
  const streets = map.add('rect', { y: TOP, height: LOW - TOP, style: 'fill:color-mix(in srgb, var(--muted) 30%, var(--card));stroke:none' });
  for (let c = 0; c < 18; c++) for (let r = 0; r < 5; r++) { const x = L + 6 + c * 19, y = TOP + 5 + r * 19; if (r !== 2) houses.push([x, map.add('rect', { x, y, width: 12, height: 12, rx: 2, class: 'f area', style: 'fill-opacity:.6;stroke-width:1' })]); }
  const streams = [[0.6, 2], [2.6, -1], [4.4, 1], [6.3, -1], [8, 1], [10, -1]].map(([km, s]) => `M${X(km)} ${s > 0 ? LOW : TOP}Q${X(km + 0.9)} ${MID + Math.sign(s) * 20} ${X(km + 1.5)} ${MID}`).join('');
  map.add('path', { d: streams, class: 'a', style: 'stroke-width:2' });
  map.add('path', { d: `M${L} ${MID - 4}C${X(3)} ${MID + 8} ${X(5)} ${MID - 7} ${X(7)} ${MID}S${X(10)} ${MID + 3} ${R} ${MID}`, class: 'a', style: 'stroke-width:4' });
  const border = map.add('path', { class: 'e bold' });
  const names = [svg.add('text', { x: L + 12, y: TOP + 20, class: 'd strong' }, 'forest'), svg.add('text', { x: R - 12, y: TOP + 20, class: 'strong end' }, 'town')];

  const plot = stage.plot({ svg, x: [0, HOURS], y: [0, 150], box: [34, 122, 348, 202], xName: 'hours', yName: 'm³ a second', xStep: 2, yStep: 50 });
  const before = plot.points([], 'd bold dashed'), curve = plot.points([], 'a bold'), fill = svg.add('path', { class: 'a area plain' });
  const peak = svg.add('circle', { r: 5, class: 'a dot' });
  const list = (q) => Array.from(q, (v, i) => [i * DT, v]).filter((_, i) => i % 4 === 0);
  before.redo(list(woods));

  // The river at the lower end: 1 m is 11 units up, and 1.35 across.
  const BED = 322, UP = 11, ACROSS = 1.35, LEFT = 66, RIGHT = LEFT + 20, Y = (m) => BED - m * UP, D = () => RIGHT + 12 + dike * ACROSS;
  const wet = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' }), behind = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' }), ground = svg.add('path', { class: 'b area', style: 'stroke-width:2' });
  const home = svg.add('path', { d: `M318 ${Y(BANK)}v-18h-4l15 -13l15 13h-4v18Z`, class: 'f area', style: 'stroke-width:2;fill-opacity:.5' }), mark = svg.add('path', { class: 'a bold' });
  const levelText = svg.add('text', { class: 'a strong', x: 12, y: Y(CREST) - 14 });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const arrows = svg.add('path', { class: 'e bold' }), dikeText = svg.add('text', { class: 'e', y: Y(1.2) + 5 }, 'dike');
  const places = [() => [limit(X(LONG * (1 - town / 100)), L, R), MID], () => [D(), Y(1.2)]];

  function draw() {
    const x = X(LONG * (1 - town / 100)), over = high > CREST, d = D(), h = over ? CREST + 0.15 : high;
    for (const [at, e] of trees) svg.show(e, at + 4 < x);
    for (const [at, e] of houses) svg.show(e, at > x + 1);
    svg.set(streets, { x, width: Math.max(0, R - x) });
    svg.set(border, { d: `M${x} ${TOP}V${LOW}` });
    svg.show(names[0], town <= 70);
    svg.show(names[1], town >= 20);
    const points = list(now);
    curve.redo(points);
    svg.set(fill, { d: `M${plot.X(0)} ${plot.Y(0)}${points.map(([t, q]) => `L${plot.X(t).toFixed(1)} ${plot.Y(q).toFixed(1)}`).join('')}V${plot.Y(0)}Z` });
    svg.set(peak, { cx: plot.X(when), cy: plot.Y(most) });
    svg.set(ground, { d: `M0 ${Y(CREST) - 4}L44 ${Y(CREST) - 4}L${LEFT} ${Y(0)}H${RIGHT}L${RIGHT + 5} ${Y(BANK)}H${d - 13}L${d - 4} ${Y(CREST)}H${d + 4}L${d + 13} ${Y(BANK)}H${W}V${BED + 6}H0Z` });
    svg.set(wet, { d: h <= BANK ? `M${LEFT - 22 * h / 4.4} ${Y(h)}L${LEFT} ${Y(0)}H${RIGHT}L${RIGHT + 5 * h / BANK} ${Y(h)}Z` : `M${LEFT - 22 * h / 4.4} ${Y(h)}L${LEFT} ${Y(0)}H${RIGHT}L${RIGHT + 5} ${Y(BANK)}H${d - 13}L${d - 13 + 9 * Math.min(1, (h - BANK) / (CREST - BANK))} ${Y(Math.min(h, CREST))}V${Y(h)}Z` });
    svg.set(behind, { d: over ? `M${d + 4} ${Y(CREST)}L${d + 13} ${Y(BANK)}H${W}V${Y(BANK + 0.8)}H${d + 9}L${d - 4} ${Y(CREST + 0.15)}Z` : '' });
    svg.set(mark, { d: `M${LEFT - 22 * h / 4.4} ${Y(h)}H${h <= BANK ? RIGHT + 5 * h / BANK : d - 13 + 9 * Math.min(1, (h - BANK) / (CREST - BANK))}` });
    svg.set(levelText, { class: `${over ? 'c' : 'a'} strong` }, over ? 'over the dike' : `${say(high, 1)} m deep`);
    svg.set(arrows, { d: `M${d - 19} ${Y(1.2) - 4}l-4 4l4 4M${d + 19} ${Y(1.2) - 4}l4 4l-4 4` });
    svg.set(dikeText, { x: d + 29 });
    grips.forEach(([a, b], i) => { const [gx, gy] = places[i](); for (const e of [a, b]) svg.set(e, { cx: gx, cy: gy }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `Town: **${town}%** | Highest flow: **${say(most, 0)} m³ a second** | ${say(when, 1)} hours after the rain began`);
  const setTown = (v) => { town = limit(snap(v, 5), 0, 100); count(); }, setDike = (v) => { dike = limit(snap(v, 5), 10, 140); count(); };
  stage.handle({ at: places[0], way: 'sideways', to: (x) => setTown(100 * (1 - (x - L) / (R - L))), axes: [{ label: 'How much of the valley is town', min: 0, max: 100, step: 5, get: () => town, set: setTown, say: (v) => `${v}%` }] });
  stage.handle({ at: places[1], way: 'sideways', to: (x) => setDike((x - RIGHT - 12) / ACROSS), axes: [{ label: 'How far the dike is from the river', min: 10, max: 140, step: 5, get: () => dike, set: setDike, say: (v) => `${v} m` }] });
  const set = (t, d) => () => { town = t; setDike(d); stage.update(); };
  return {
    checks: { twice: () => most >= 2 * Math.max(...woods), over: () => high > CREST, room: () => !stage.held && town >= 80 && high < 3.75 },
    solve: { twice: set(40, 10), over: set(100, 10), room: set(100, 100) },
  };
});
