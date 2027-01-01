// One dance has many runs, and no two are the same. Left the runs on the comb, each with its angle and its length. Right the field, turned so that the sun is at
// the top: each run points to a place there. A bee that follows several runs flies to their middle. A finger carries the flowers, a slider sets how many runs.
visual('biology-bees-runs', (stage) => {
  const W = 360, H = 306, HX = 252, HY = 268, KM = 76, CX = 66, CY = 262, LONG = 62, MOST = 20;
  let far = 1.2, way = 20, runs = 5;

  // ---- The rule ----

  // The scatter of the dance: chosen values. The angle scatters more for near food, and the time in proportion to itself.
  const wide = (km) => 5 + 7 / km, TIME = 0.12;
  let seed = 11; // chance, but the same list each time, picked as one that shows the rule well
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const bell = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(TAU * chance());
  const LIST = Array.from({ length: MOST }, () => [limit(bell(), -2.2, 2.2), limit(bell(), -2.2, 2.2)]);
  /** Each run: its angle from straight up in degrees, and its time in seconds. A second stands for a kilometer here. */
  const dance = () => LIST.slice(0, runs).map(([a, t]) => [way + a * wide(far), far * (1 + t * TIME)]);
  const middle = () => { const d = dance(); return [d.reduce((s, r) => s + r[0], 0) / runs, d.reduce((s, r) => s + r[1], 0) / runs]; };
  const point = ([a, l]) => [l * Math.sin(a / 360 * TAU), l * Math.cos(a / 360 * TAU)];
  const miss = () => { const [p, q] = [point(middle()), point([way, far])]; return Math.hypot(p[0] - q[0], p[1] - q[1]) * 1000; };
  const spread = () => { const all = dance().map((r) => r[0]); return Math.max(...all) - Math.min(...all); };

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Left runs of a dancing bee on the comb, right the field with the hive, flowers, and the places that the runs point to');
  const panel = (x, w, c, id) => { const b = { x, y: 28, width: w, height: H - 30, rx: 12 }, p = svg.add('clipPath', { id }); p.append(svg.add('rect', b)); svg.add('rect', { ...b, class: `${c} plain`, style: 'fill:var(--c);fill-opacity:.15' }); return svg.group({ 'clip-path': `url(#${id})` }); };
  const comb = panel(2, 128, 'b', 'runs-comb'), field = panel(140, 218, 'd', 'runs-field');
  svg.add('text', { x: CX, y: 18, class: 'middle', style: 'fill:var(--text)' }, 'on the comb');
  svg.add('text', { x: 249, y: 18, class: 'middle', style: 'fill:var(--text)' }, 'in the field');
  let cells = '';
  for (let r = 0; r < 25; r++) for (let c = 0; c < 11; c++) { const [x, y] = [-4 + c * 14 + (r % 2) * 7, 26 + r * 12]; cells += `M${x} ${y - 8}l7 4v8l-7 4`; }
  comb.add('path', { d: cells, class: 'b', style: 'stroke-opacity:.25;stroke-width:1' });
  for (const km of [1, 2, 3]) { field.add('circle', { cx: HX, cy: HY, r: km * KM, class: 'f dashed', style: 'stroke-opacity:.6' }); }
  for (const km of [1, 2]) svg.add('text', { x: 148, y: HY - Math.sqrt((km * KM) ** 2 - (HX - 166) ** 2 > 0 ? (km * KM) ** 2 - (HX - 166) ** 2 : 0) + (km === 1 ? 0 : 5), class: '' }, km === 2 ? '2 km' : '');
  svg.add('text', { x: HX - 58, y: HY - 49 + 5, class: 'middle' }, '1 km');
  for (const [x, t] of [[CX, 'up'], [249, 'sun']]) void svg.add('text', { x, y: 46, class: 'b strong middle' }, t);
  comb.add('path', { d: `M${CX} ${CY}V54`, class: 'b bold dashed' });
  field.add('path', { d: `M${HX} ${HY}V54`, class: 'b bold dashed' });
  const lines = comb.add('path', { class: 'a bold', style: 'stroke-opacity:.75' }), mean = comb.add('path', { class: 'e', style: 'stroke-width:5' });
  const way2 = field.add('path', { class: 'e bold' }), spots = Array.from({ length: MOST }, () => field.add('circle', { r: 4, class: 'a solid', style: 'stroke:var(--card);stroke-width:1' }));
  svg.add('path', { d: `M${HX - 9} ${HY - 4}h18v14h-18ZM${HX - 12} ${HY - 4}L${HX} ${HY - 12}L${HX + 12} ${HY - 4}Z`, style: 'fill:#c98f3e;stroke:#5a3d14' });
  const gapLine = field.add('path', { class: 'c heavy' }), halo = svg.add('circle', { r: 17, class: 'f halo' }), flower = svg.group();
  for (let k = 0; k < 6; k++) flower.add('ellipse', { cx: 0, cy: -6.5, rx: 3.8, ry: 5, transform: `rotate(${k * 60})`, style: 'fill:#e68ab4;stroke:#8d3a63;stroke-width:1' });
  flower.add('circle', { r: 3.6, style: 'fill:#f2c94c;stroke:#8a6a10;stroke-width:1' });
  const bee = (g) => {
    const b = g.group();
    for (const s of [-1, 1]) b.add('ellipse', { cx: s * 6, cy: 1, rx: 3, ry: 7, transform: `rotate(${s * -30} ${s * 6} 1)`, style: 'fill:#fff;fill-opacity:.85;stroke:#555;stroke-width:.8' });
    b.add('ellipse', { cx: 0, cy: 4, rx: 4.4, ry: 8, style: 'fill:#e3a32c;stroke:#3a2608;stroke-width:1' });
    b.add('path', { d: 'M-4 2h8M-4 6h8', style: 'stroke:#3a2608;stroke-width:1.8' });
    b.add('circle', { cy: -6, r: 4, style: 'fill:#3a2608;stroke:none' });
    return b;
  };
  const dancer = bee(comb), flyer = bee(svg);

  function draw() {
    const d = dance(), m = middle(), on = (x, y, k) => (r) => { const p = point(r); return [x + p[0] * k, y - p[1] * k]; }, left = on(CX, CY, LONG), right = on(HX, HY, KM), txt = (p) => p.map((v) => v.toFixed(1)).join(' ');
    svg.set(lines, { d: d.map((r) => `M${CX} ${CY}L${txt(left(r))}`).join('') });
    svg.set(mean, { d: `M${CX} ${CY}L${txt(left(m))}` });
    spots.forEach((s, i) => { svg.show(s, i < runs); if (i < runs) { const p = right(d[i]); svg.set(s, { cx: p[0], cy: p[1] }); } });
    const f = right([way, far]), b = right(m), last = left(d.at(-1));
    svg.set(way2, { d: `M${HX} ${HY}L${txt(b)}` });
    svg.set(gapLine, { d: miss() > 12 ? `M${txt(b)}L${txt(f)}` : '' });
    svg.set(flower.root, { transform: `translate(${txt(f)})` });
    svg.set(halo, { cx: f[0], cy: f[1] });
    svg.set(dancer.root, { transform: `translate(${txt(last)}) rotate(${d.at(-1)[0].toFixed(1)})` });
    svg.set(flyer.root, { transform: `translate(${txt(b)}) rotate(${m[0].toFixed(1)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `${runs === 1 ? 'One run' : `**${runs}** runs, angles over **${Math.round(spread())}°**`} | the follower misses by [c:${say(Math.round(miss() / 10) * 10)} m]`);
  const put = (a, km) => { far = limit(snap(km, 0.1), 0.5, 2.6); way = limit(snap(a, 2), -24, 24); };
  stage.handle({ at: () => { const p = point([way, far]); return [HX + p[0] * KM, HY - p[1] * KM]; }, to: (x, y) => put(Math.atan2(x - HX, Math.max(1, HY - y)) / TAU * 360, Math.hypot(x - HX, HY - y) / KM), axes: [
    { label: 'Direction of the flowers from the sun', min: -24, max: 24, step: 2, get: () => way, set: (v) => put(v, far), say: (v) => `${Math.abs(v)}° to the ${v < 0 ? 'left' : 'right'}` },
    { label: 'Distance of the flowers', min: 0.5, max: 2.6, step: 0.1, get: () => far, set: (v) => put(way, v), say: (v) => `${say(v, 1)} kilometers` }] });
  stage.slider({ label: 'Runs the bee follows', color: 'a', min: 1, max: MOST, step: 1, get: () => runs, set: (v) => { runs = v; }, say: (v) => `${v}` });
  const still = (f) => () => !stage.held && f(), go = (km, n) => () => { far = km; runs = n; stage.update(); };
  return {
    checks: { one: still(() => runs === 1 && far >= 2), many: still(() => runs >= 4 && far >= 2 && miss() <= 100), near: still(() => runs >= 8 && far <= 0.7) },
    solve: { one: go(2.2, 1), many: go(2.2, 16), near: go(0.6, 16) },
  };
});
