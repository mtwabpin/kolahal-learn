// The cheapest net: a circle grows around every village at the same speed. Where two circles meet, a cable is laid, unless the two villages are
// joined already. That takes the cables from the shortest on, which is Kruskal's way to a minimum spanning tree.
visual('math-networks-circles', (stage) => {
  const W = 360, H = 284, KM = 20, GAP = 60, EDGE = 20; // 20 units are 1 km
  const START = [[56, 62], [150, 44], [112, 132], [214, 116], [306, 60], [286, 190], [150, 226]];
  let places = START.map((p) => [...p]), reach = 1;
  const far = (i, j) => Math.hypot(places[i][0] - places[j][0], places[i][1] - places[j][1]);
  /** All pairs whose circles meet, shortest first, and whether a cable is laid there. */
  function net(r = reach) {
    const part = places.map((_, i) => i), pairs = [];
    for (let i = 0; i < places.length; i++) for (let j = i + 1; j < places.length; j++) if (far(i, j) <= 2 * r * KM + 1e-9) pairs.push([i, j, far(i, j)]);
    pairs.sort((p, q) => p[2] - q[2]);
    return pairs.map(([i, j, l]) => {
      const laid = part[i] !== part[j];
      if (laid) { const [from, to] = [part[j], part[i]]; part.forEach((p, k) => { if (p === from) part[k] = to; }); }
      return { i, j, l, laid };
    });
  }
  const cables = (r) => net(r).filter((c) => c.laid), names = (list) => list.map((c) => `${c.i}-${c.j}`).sort().join(' '), FIRST = names(cables(20));
  const joined = () => cables().length === places.length - 1, most = () => Math.max(...places.map((_, i) => cables().filter((c) => c.i === i || c.j === i).length));
  /** A village stays on the map, and far enough from the others for a finger. */
  function put(i, x, y) {
    const before = places[i];
    let p = [limit(x, EDGE, W - EDGE), limit(y, EDGE, H - EDGE)];
    for (let n = 0; n < 6; n++) for (const [k, q] of places.entries()) {
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (k === i || l >= GAP) continue;
      const [u, v] = l > 0.01 ? [(p[0] - q[0]) / l, (p[1] - q[1]) / l] : [1, 0];
      p = [limit(q[0] + u * (GAP + 0.1), EDGE, W - EDGE), limit(q[1] + v * (GAP + 0.1), EDGE, H - EDGE)];
    }
    places[i] = places.every((q, k) => k === i || Math.hypot(p[0] - q[0], p[1] - q[1]) >= GAP - 0.01) ? p : before;
  }

  const svg = stage.svg(W, H, 'Seven villages with equal circles around them, and cables where circles meet');
  const clip = svg.add('clipPath', { id: 'networks-circles-map' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16 }));
  svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16, class: 'd area plain', style: 'fill-opacity:.12' });
  const pool = svg.group({ 'clip-path': 'url(#networks-circles-map)' }), blob = pool.group({ opacity: 0.28 }), rims = pool.group();
  const circles = places.map(() => [blob.add('circle', { class: 'b solid plain' }), rims.add('circle', { class: 'b', 'stroke-opacity': 0.7 })]);
  const wires = svg.group();
  const houses = places.map(() => { const g = svg.group(); g.add('circle', { r: 15, class: 'e halo' }); g.add('circle', { r: 11, class: 'e grip' }); g.add('path', { d: 'M-5 5v-6l5 -4.5l5 4.5v6z', style: 'fill:var(--card);stroke:none' }); return g; });
  stage.drawn(() => {
    places.forEach(([cx, cy], i) => { for (const c of circles[i]) svg.set(c, { cx, cy, r: round(reach * KM, 1) }); svg.set(houses[i].root, { transform: `translate(${round(cx, 1)} ${round(cy, 1)})` }); });
    wires.clear();
    for (const { i, j, laid } of net()) wires.add('line', { x1: places[i][0], y1: places[i][1], x2: places[j][0], y2: places[j][1], class: laid ? 'a heavy' : 'f dashed', 'stroke-opacity': laid ? 1 : 0.7 });
  });
  stage.numbers(() => { const c = cables(), parts = places.length - c.length; return `[a:${c.length} ${c.length === 1 ? 'cable' : 'cables'}, ${round(c.reduce((s, x) => s + x.l, 0) / KM, 1).toFixed(1)} km] | ${parts === 1 ? 'all are joined' : `${parts} separate parts`}`; });
  places.forEach((_, i) => stage.handle({
    at: () => places[i], to: (x, y) => put(i, x, y),
    axes: ['across', 'down'].map((way, k) => ({ label: `Village ${i + 1}, ${way}`, min: EDGE, max: [W, H][k] - EDGE, step: 5, get: () => places[i][k], set: (v) => put(i, ...places[i].map((w, n) => (n === k ? v : w))), say: (v) => `${round(v / KM, 1)} km` })),
  }));
  stage.slider({ label: 'Radius of the circles', color: 'b', min: 1, max: 8, step: 0.1, get: () => reach, set: (v) => { reach = v; }, say: (v) => `${v.toFixed(1)} km` });
  const STAR = { 2: [180, 142], 3: [290, 142], 0: [70, 142], 1: [180, 50], 6: [180, 234], 4: [330, 60], 5: [330, 224] };
  return {
    checks: {
      joined: () => !stage.held && joined(), other: () => !stage.held && joined() && names(cables()) !== FIRST, four: () => !stage.held && joined() && most() >= 4,
    },
    solve: {
      joined: () => { reach = 3; stage.update(); }, other: () => { put(6, 300, 262); reach = 4.5; stage.update(); },
      four: () => { for (const [i, p] of Object.entries(STAR)) places[i] = [...p]; reach = 4; stage.update(); },
    },
  };
});
