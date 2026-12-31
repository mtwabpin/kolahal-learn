// Equal flat pieces around one corner. Pull the gap between them shut and they stand up to a corner of a solid; the solid is then completed.
// There are only five ways to do it with regular pieces that leave a gap.
visual('math-solid-five', (stage) => {
  const W = 360, H = 312, CX = 180, CY = 106, TILT = 64 * TAU / 360;
  const SHAPES = [{ sides: 3, size: 92 }, { sides: 4, size: 74 }, { sides: 5, size: 61 }, { sides: 6, size: 52 }];
  const G = (1 + Math.sqrt(5)) / 2, signs = (list) => list.flatMap(([x, y, z]) => [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((c) => [a * x, b * y, c * z])))).filter((p, i, all) => all.findIndex((q) => q.join() === p.join() || Math.hypot(...q.map((v, k) => v - p[k])) < 1e-9) === i);
  const rounds = ([x, y, z]) => [[x, y, z], [y, z, x], [z, x, y]];
  const SOLIDS = [
    { name: 'tetrahedron', words: '4 triangles', sides: 3, count: 3, list: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] },
    { name: 'cube', words: '6 squares', sides: 4, count: 3, list: signs([[1, 1, 1]]) },
    { name: 'octahedron', words: '8 triangles', sides: 3, count: 4, list: signs(rounds([1, 0, 0])) },
    { name: 'dodecahedron', words: '12 pentagons', sides: 5, count: 3, list: signs([[1, 1, 1], ...rounds([0, 1 / G, G])]) },
    { name: 'icosahedron', words: '20 triangles', sides: 3, count: 5, list: signs(rounds([0, 1, G])) },
  ];
  const minus = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), size = (a) => Math.hypot(...a);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** The faces of a solid around 0, found from its corners: every plane through three of them that has all the others on one side. */
  function faces(list) {
    const seen = new Map();
    list.forEach((a, i) => list.slice(i + 1).forEach((b, j) => list.slice(i + j + 2).forEach((c) => {
      let n = cross(minus(b, a), minus(c, a));
      if (dot(n, a) < 0) n = n.map((v) => -v);
      const far = dot(n, a), on = list.map((p, k) => k).filter((k) => Math.abs(dot(n, list[k]) - far) < 1e-6);
      if (far < 1e-6 || list.some((p) => dot(n, p) > far + 1e-6) || seen.has(on.join())) return;
      const e = minus(a, n.map((v) => v * far / dot(n, n))), f = cross(n, e).map((v) => v / size(n)), turn = (k) => Math.atan2(dot(list[k], f), dot(list[k], e));
      seen.set(on.join(), on.sort((p, q) => turn(p) - turn(q)));
    })));
    return [...seen.values()];
  }
  for (const s of SOLIDS) {
    s.faces = faces(s.list);
    // The same solid hanging from its first corner, with edges of length 1, one of them toward the x axis.
    const top = s.list[0], up = top.map((v) => v / size(top)), next = s.list.slice(1).reduce((a, b) => (size(minus(b, top)) < size(minus(a, top)) - 1e-9 ? b : a));
    const edge = size(minus(next, top)), way = minus(next, up.map((v) => v * dot(next, up))), x = way.map((v) => v / size(way)), y = cross(up, x);
    s.hung = s.list.map((p) => [dot(p, x) / edge, dot(p, y) / edge, (dot(p, up) - size(top)) / edge]);
    s.far = size(top) / edge; // from a corner to the middle
  }

  let shape = 1, count = 3, shut = 0;
  const found = new Set();
  const angle = () => TAU / 2 - TAU / SHAPES[shape].sides, degrees = () => 180 - 360 / SHAPES[shape].sides, gap = () => 360 - count * degrees();
  const solid = () => (gap() > 0 ? SOLIDS.find((s) => s.sides === SHAPES[shape].sides && s.count === count) : null);
  /** The edges that meet in the corner, each of length 1: [t] is how far the gap is shut. They sink as they come closer, so that each piece keeps its angle. */
  function edges(t = shut) {
    const a = angle(), step = gap() > 0 ? a + (TAU / count - a) * t : a, down = Math.acos(Math.sqrt(limit((1 - Math.cos(a)) / (1 - Math.cos(step)), 0, 1)));
    const from = -TAU / 4 + (TAU - count * step) / 2 + 0.25 * t; // it turns a little, so that it looks less flat
    return Array.from({ length: count + 1 }, (_, i) => [Math.cos(down) * Math.cos(from + i * step), Math.cos(down) * Math.sin(from + i * step), -Math.sin(down)]);
  }
  /** One piece between two edges, all its corners from the shared one on. */
  function piece(e, f) {
    const a = angle(), n = SHAPES[shape].sides, out = [[0, 0, 0]];
    let p = [0, 0];
    for (let i = 0; i < n - 1; i++) { p = [p[0] + Math.cos(i * TAU / n), p[1] + Math.sin(i * TAU / n)]; const v = p[1] / Math.sin(a), u = p[0] - v * Math.cos(a); out.push(e.map((w, k) => u * w + v * f[k])); }
    return out;
  }
  const near = ([, y, z]) => -y * Math.cos(TILT) + z * Math.sin(TILT);
  /** On the screen. While it closes, the middle of the solid comes to the middle of the picture. */
  const see = ([x, y, z], t = shut) => { const s = SHAPES[shape].size, low = (solid()?.far ?? 0) * t; return [CX + s * x, CY - s * (y * Math.sin(TILT) + (z + low) * Math.cos(TILT))]; };
  const points = (list) => list.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ');
  const middle = (f) => near([0, 1, 2].map((i) => f.reduce((s, p) => s + p[i], 0) / f.length));

  const svg = stage.svg(W, H, 'Equal flat pieces around one corner, and the five regular solids');
  const fan = svg.group(), over = svg.group(), row = svg.group();
  const tip = (t = shut) => see(edges(t)[0], t);
  function draw() {
    for (const g of [fan, over, row]) g.clear();
    const e = edges(), s = solid(), list = Array.from({ length: count }, (_, i) => ({ f: piece(e[i], e[i + 1]), color: gap() < 0 ? 'c' : 'a' }));
    if (shut === 1 && s) {
      // The corner is ready: the rest of the solid, turned so that its edges lie on those of the corner.
      const from = Math.atan2(e[0][1], e[0][0]), turn = ([x, y, z]) => [x * Math.cos(from) - y * Math.sin(from), x * Math.sin(from) + y * Math.cos(from), z], all = s.hung.map(turn);
      for (const f of s.faces) if (!f.includes(0)) list.push({ f: f.map((k) => all[k]), color: 'd' });
    }
    for (const { f, color } of list.sort((p, q) => middle(p.f) - middle(q.f))) {
      const n = cross(minus(f[1], f[0]), minus(f[2], f[0])), light = Math.abs(n[2] * 0.8 + n[0] * 0.45 - n[1] * 0.3) / size(n);
      fan.add('polygon', { points: points(f.map((p) => see(p))), class: `${color} bold`, style: `fill:color-mix(in srgb,var(--c) ${Math.round(22 + 30 * light)}%,var(--card));fill-opacity:${color === 'c' ? 0.55 : 0.92}` });
    }
    if (gap() > 0) { const [cx, cy] = tip(); over.add('circle', { cx, cy, r: 14, class: 'e halo' }); over.add('circle', { cx, cy, r: 8, class: 'e grip' }); }
    // The five, in the order of their faces. One that was made is filled.
    SOLIDS.forEach((o, i) => {
      const k = 27 / size(o.list[0]), cx = 40 + i * 70, cy = 258, a = 0.42, b = 0.36;
      const turned = o.list.map(([x, y, z]) => { const [u, v] = [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a)]; return [u, v * Math.cos(b) - z * Math.sin(b), z * Math.cos(b) + v * Math.sin(b)]; });
      for (const f of o.faces) {
        const g = f.map((j) => turned[j]), out = [0, 1, 2].map((j) => g.reduce((s, p) => s + p[j], 0));
        if (out[1] > 1e-6) continue; // on the back
        row.add('polygon', { points: points(g.map(([x, , z]) => [cx + k * x, cy - k * z])), class: found.has(i) ? 'd' : 'f', style: `fill:color-mix(in srgb,var(--c) ${found.has(i) ? Math.round(30 + 40 * Math.max(0, out[2] / size(out))) : 6}%,var(--card));stroke-opacity:${found.has(i) ? 1 : 0.6}` });
      }
      row.add('text', { x: cx, y: 304, class: `${found.has(i) ? 'd' : ''} middle` }, `${o.faces.length} faces`);
    });
  }
  const setShut = (v) => { shut = gap() > 0 ? (v > 0.94 ? 1 : v < 0.04 ? 0 : round(v, 3)) : 0; if (shut === 1) found.add(SOLIDS.indexOf(solid())); };
  const grip = stage.handle({
    at: tip,
    to: (x, y) => { let best = 0, least = Infinity; for (let t = 0; t <= 1.0001; t += 0.02) { const [a, b] = tip(t), d = Math.hypot(a - x, b - y); if (d < least) [best, least] = [t, d]; } setShut(best); },
    axes: [{ label: 'How far the gap is shut', min: 0, max: 1, step: 0.1, get: () => shut, set: setShut, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.drawn(() => { grip.show(gap() > 0); draw(); });
  stage.numbers(() => `${count} · ${degrees()}° = ${count * degrees()}° | ${gap() < 0 ? '[c:too much for one corner]' : !gap() ? 'no gap: they stay flat' : shut === 1 ? `**${solid().name}**, ${solid().words}` : `gap of ${gap()}°`}`);
  stage.stepper({ label: 'Sides of a piece', color: 'd', min: 3, max: 6, get: () => shape + 3, set: (v) => { if (v !== shape + 3) { shape = v - 3; count = 3; shut = 0; } } });
  stage.stepper({ label: 'Pieces at a corner', color: 'a', min: 3, max: 6, get: () => count, set: (v) => { if (v !== count) { count = v; shut = 0; } } });
  const go = (s, n, t, also = []) => () => { shape = s; count = n; for (const i of also) found.add(i); setShut(t); stage.update(); };
  return {
    checks: { cube: () => found.has(1), triangles: () => [0, 2, 4].every((i) => found.has(i)), pentagons: () => found.has(3), flat: () => gap() === 0 },
    solve: { cube: go(1, 3, 1), triangles: go(0, 5, 1, [0, 2]), pentagons: go(2, 3, 1), flat: go(3, 3, 0) },
    film: { triangles: async (hand) => { await hand.set(1, 3); for (const n of [3, 4, 5]) { await hand.set(2, n); await hand.set(0, 1); } } },
  };
});
