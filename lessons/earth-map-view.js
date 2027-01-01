// What can be seen from here: a hiker on a map with contour lines. All ground that is hidden from there lies in the dark, and below is the cut from the hiker to the hut
// with the line of sight.
visual('earth-map-view', (stage) => {
  const W = 360, MH = 206, BASE = 304, M = 5, EYE = 0.4; // M: meters for each unit, in all directions. EYE: 2 m over the ground
  const bump = (x, y, cx, cy, a, b) => Math.exp(-((x - cx) ** 2) / (2 * a * a) - (y - cy) ** 2 / (2 * b * b));
  const TOP = [112, 74], HUT = [135, 170], LAKE = [292, 142, 40, 25], LOW = 6;
  /** The height in units: a hill with a shoulder, a low ridge between the hut and the lake, and a small hill in the east. The lake is level. */
  const high = (x, y) => {
    const r = Math.hypot(x - TOP[0], y - TOP[1]);
    const raw = 44 * (0.86 * Math.exp(-r * r / 2312) + 0.14 * Math.exp(-r / 20)) + 5 * bump(x, y, 210, 172, 15, 30) + 12 * bump(x, y, 165, 112, 16, 16) + 12 * bump(x, y, 330, 40, 40, 30);
    const d = Math.hypot((x - LAKE[0]) / LAKE[2], (y - LAKE[1]) / LAKE[3]), t = limit((d - 1) * 2, 0, 1);
    return LOW + raw * t * t * (3 - 2 * t);
  };
  const h = (x, y) => high(x, y) * M;
  /** The line where h(x, y) is v, as the d of a path: cut out of a grid, put together cell by cell, and drawn through the middles of its pieces. */
  const S = 6, grid = Array.from({ length: Math.ceil(W / S) + 1 }, (_, i) => Array.from({ length: Math.ceil(MH / S) + 1 }, (_, j) => h(i * S, j * S)));
  function trace(v) {
    const spots = new Map(), links = new Map(), ends = (a, b) => links.set(a, [...(links.get(a) ?? []), b]);
    for (let i = 0; i + 1 < grid.length; i++) for (let j = 0; j + 1 < grid[0].length; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
      c.forEach((p, k) => {
        const q = c[(k + 1) % 4], a = grid[p[0]][p[1]] - v, b = grid[q[0]][q[1]] - v;
        if ((a < 0) === (b < 0)) return;
        const t = a / (a - b), key = [p, q].map(String).sort().join(' ');
        spots.set(key, [(p[0] + (q[0] - p[0]) * t) * S, (p[1] + (q[1] - p[1]) * t) * S]);
        cut.push(key);
      });
      for (let k = 0; k + 1 < cut.length; k += 2) { ends(cut[k], cut[k + 1]); ends(cut[k + 1], cut[k]); }
    }
    const seen = new Set(), words1 = (p) => p.map((n) => round(n, 1)).join(' '), mid = (p, q) => words1([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    // Lines that leave the map first, from one end to the other, then the closed ones.
    return [...links.keys()].sort((a, b) => links.get(a).length - links.get(b).length).map((start) => {
      const row = [];
      for (let k = start; k && !seen.has(k); k = links.get(k).find((n) => !seen.has(n))) { seen.add(k); row.push(spots.get(k)); }
      if (row.length < 3) return '';
      const n = row.length, closed = links.get(start).length === 2;
      if (closed) return `M${mid(row[n - 1], row[0])}${row.map((p, k) => `Q${words1(p)} ${mid(p, row[(k + 1) % n])}`).join('')}Z`;
      return `M${words1(row[0])}${row.slice(1, -1).map((p, k) => `Q${words1(p)} ${mid(p, row[k + 2])}`).join('')}L${words1(row[n - 1])}`;
    }).join('');
  }
  let me = [60, 176];
  /** Whether the ground at b can be seen from a: nothing between them is over the line from eye to ground. */
  const sees = (a, b) => {
    const e = high(...a) + EYE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = (high(...b) + 0.2 - e) / l;
    for (let s = 2; s < l - 1; s += 2) if ((high(a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l) - e) / s > t) return false;
    return true;
  };
  const shores = Array.from({ length: 12 }, (_, i) => [LAKE[0] + 38 * Math.cos(i * TAU / 12), LAKE[1] + 23 * Math.sin(i * TAU / 12)]);
  const hut = () => sees(me, HUT), lake = () => shores.filter((p) => sees(me, p)).length;
  /** All hidden ground: rays go out from the hiker, and what lies under the steepest line of sight so far is hidden. Each hidden piece is joined with that of the next ray. */
  function dark() {
    const COUNT = 180, e = high(...me) + EYE, rays = [];
    for (let i = 0; i < COUNT; i++) {
      const a = i / COUNT * TAU, c = Math.cos(a), s = Math.sin(a), far = Math.min(c > 0 ? (W - me[0]) / c : c < 0 ? -me[0] / c : 999, s > 0 ? (MH - me[1]) / s : s < 0 ? -me[1] / s : 999) + 4;
      const parts = [], put = (from, to) => parts.push({ from, to, p: [from, to].map((r) => `${(me[0] + r * c).toFixed(1)} ${(me[1] + r * s).toFixed(1)}`) });
      // gap: how far the ground is under or over the steepest line so far. Where it goes through 0, a hidden piece begins or ends.
      let best = -Infinity, from = 0, gap = 0;
      for (let r = 2; r < far; r += 2) {
        const up = high(me[0] + r * c, me[1] + r * s) - e, now = (up + 0.2) / r - best;
        if (now < 0) { if (!from) from = r - 1; } else if (from) { put(from, r - 2 * now / (now - gap)); from = 0; }
        gap = now;
        best = Math.max(best, up / r);
      }
      if (from) put(from, far + 4);
      rays.push(parts);
    }
    return rays.map((parts, i) => parts.map((p) => rays[(i + 1) % COUNT].filter((q) => Math.max(p.from, q.from) < Math.min(p.to, q.to)).map((q) => `M${p.p[0]}L${p.p[1]}L${q.p[1]}L${q.p[0]}Z`).join('')).join('')).join('');
  }

  const svg = stage.svg(W, BASE + 8, 'A map with contour lines, a hut, a lake and a hiker. What the hiker can not see is dark. Below is the cut from the hiker to the hut');
  const clip = svg.add('clipPath', { id: 'map-view' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: MH, rx: 10 }));
  const map = svg.group({ 'clip-path': 'url(#map-view)' });
  map.add('rect', { x: 0, y: 0, width: W, height: MH, class: 'd area plain', style: 'fill-opacity:.45' });
  map.add('ellipse', { cx: LAKE[0], cy: LAKE[1], rx: LAKE[2], ry: LAKE[3], class: 'a area bold', style: 'fill-opacity:.55' });
  const hidden = map.add('path', { class: 'plain', style: 'fill:#000;fill-opacity:.5' }); // a shadow is dark in every theme
  for (let v = 40; v < 260; v += 20) map.add('path', { d: trace(v), class: 'f', style: v % 100 ? 'stroke-width:1' : 'stroke-width:2.2' });
  for (const v of [100, 200]) { let x = TOP[0]; while (h(x, TOP[1]) > v) x -= 0.5; svg.add('text', { x, y: TOP[1] + 4, class: 'middle' }, v); }
  svg.add('path', { d: `M${TOP[0] - 5} ${TOP[1] + 4}L${TOP[0]} ${TOP[1] - 5}L${TOP[0] + 5} ${TOP[1] + 4}Z`, style: 'fill:var(--text);stroke:none' });
  svg.add('text', { x: LAKE[0], y: LAKE[1] + 5, class: 'a strong middle' }, 'lake');
  const sight = svg.add('path', { class: 'dashed' });
  const house = (g, x, y) => g.add('path', { d: `M${x - 8} ${y - 1}L${x} ${y - 9}L${x + 8} ${y - 1}H${x + 6}V${y + 6}H${x - 6}V${y - 1}Z`, class: 'b solid', style: 'stroke:var(--card);stroke-width:1' });
  house(svg, ...HUT);
  svg.add('text', { x: HUT[0] + 14, y: HUT[1] + 5, class: 'b strong' }, 'hut');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });

  // The cut from the hiker to the hut, always as wide as the drawing, and to one scale in height and length.
  const body = svg.add('path', { class: 'd area' }), look = svg.add('path', { class: 'bold' }), block = svg.add('path', { class: 'c bold' }), cut = svg.group(), man = svg.group();
  const home = house(cut, 0, -5);
  man.add('circle', { cy: -15, r: 4, style: 'fill:var(--text);stroke:none' });
  man.add('path', { d: 'M0 -10V-2', style: 'stroke:var(--text);stroke-width:3.5' });
  const words = svg.add('text', { x: 352, y: MH + 18, class: 'end' });

  function draw() {
    svg.set(hidden, { d: dark() });
    for (const e of [halo, grip]) svg.set(e, { cx: me[0], cy: me[1] });
    const l = Math.hypot(HUT[0] - me[0], HUT[1] - me[1]), k = Math.min(1.5, 320 / l), at = (s) => [me[0] + (HUT[0] - me[0]) * s / l, me[1] + (HUT[1] - me[1]) * s / l];
    const X0 = (W - l * k) / 2, X = (s) => X0 + s * k, Y = (v) => BASE - 4 - (v - 4) * k, seen = hut(), e = high(...me), t = high(...HUT);
    svg.set(sight, { d: `M${me.join(' ')}L${HUT.join(' ')}`, class: `${seen ? 'b' : 'c'} dashed bold` });
    svg.set(body, { d: `M${round(X0 - 16)} ${BASE}V${round(Y(e), 1)}${Array.from({ length: 51 }, (_, i) => `L${round(X(l * i / 50), 1)} ${round(Y(high(...at(l * i / 50))), 1)}`).join('')}h16V${BASE}Z` });
    svg.set(man.root, { transform: `translate(${round(X0)} ${round(Y(e))})` });
    svg.set(home, { transform: `translate(${round(X(l))} ${round(Y(t))})` });
    const EY = Y(e) - 15, TY = Y(t) - 6;
    svg.set(look, { d: `M${X0} ${EY}L${X(l)} ${TY}`, class: `${seen ? 'b' : 'c'} ${seen ? 'bold' : 'dashed bold'}` });
    // Where the ground reaches highest over the line of sight.
    let worst = [0, 0];
    for (let s = 2; s < l; s += 2) { const over = high(...at(s)) - (e + EYE + (t + 0.2 - e - EYE) * s / l); if (over > worst[1]) worst = [s, over]; }
    svg.show(block, !seen);
    const [bx, by] = [X(worst[0]), Y(high(...at(worst[0])))]; // on the ground that is in the way
    svg.set(block, { d: `M${bx - 6} ${by - 6}l12 12m0 -12l-12 12` });
    svg.set(words, {}, 'from you to the hut, from the side');
  }
  stage.drawn(draw);
  stage.numbers(() => { const n = lake(); return `You stand at ${Math.round(h(...me) / 5) * 5} m | [b:Hut] ${hut() ? 'in sight' : 'hidden'} | [a:Lake] ${n === 12 ? 'in sight' : n ? 'partly hidden' : 'hidden'}`; });
  const move = (x, y) => {
    [x, y] = [limit(Math.round(x), 14, W - 14), limit(Math.round(y), 14, MH - 14)];
    if (Math.hypot(x - TOP[0], y - TOP[1]) < 8) [x, y] = TOP;
    const d = Math.hypot(x - HUT[0], y - HUT[1]);
    if (d < 26) [x, y] = d ? [HUT[0] + (x - HUT[0]) * 26 / d, HUT[1] + (y - HUT[1]) * 26 / d] : [HUT[0], HUT[1] - 26];
    me = [x, limit(y, 14, MH - 14)];
  };
  stage.handle({
    at: () => me, to: move,
    axes: [
      { label: 'The hiker, from west to east', min: 14, max: W - 14, step: 2, get: () => me[0], set: (v) => move(v, me[1]), say: () => `${Math.round(h(...me))} m high` },
      { label: 'The hiker, from north to south', min: 14, max: MH - 14, step: 2, get: () => me[1], set: (v) => move(me[0], v), say: () => `${Math.round(h(...me))} m high` },
    ],
  });
  const go = (x, y) => () => { me = [x, y]; stage.update(); };
  return {
    checks: { top: () => me[0] === TOP[0] && me[1] === TOP[1], both: () => hut() && lake() === 12 },
    solve: { top: go(...TOP), both: go(163, 121) },
  };
});
