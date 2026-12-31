// Tiles that fill the plane: a floor of one four-cornered tile whose corners can be pulled, and regular tiles laid around one point.
visual('math-symmetry-tiles', (stage) => {
  const W = 360, H = 300, CX = 180, CY = 150, COLORS = ['a', 'b', 'c', 'd'], NAMES = ['A', 'B', 'C', 'D'];
  const WORDS = { 3: 'Triangles', 4: 'Squares', 5: 'Pentagons', 6: 'Hexagons', 7: 'Heptagons', 8: 'Octagons' }, SIDE = { 3: 104, 4: 92, 5: 80, 6: 70, 7: 60, 8: 53 };
  let kind = 0, corners = 5, found = [];
  let tile = [[128, 196], [232, 212], [214, 104], [146, 118]]; // against the clock on the screen, from the lower left
  const less = (p, q) => [p[0] - q[0], p[1] - q[1]], cross = (u, v) => u[0] * v[1] - u[1] * v[0];
  /** The angle inside at each corner, in degrees. More than 180 where the tile has a dent. */
  const angles = (t = tile) => t.map((p, i) => {
    const u = less(t[(i + 1) % 4], p), v = less(t[(i + 3) % 4], p), a = Math.atan2(-cross(u, v), u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI;
    return a < 0 ? a + 360 : a;
  });
  /** Whether it is a tile: its angles make 360°, so no sides cross, and no two corners are too close to hold. */
  const fits = (t) => Math.abs(angles(t).reduce((s, a) => s + a, 0) - 360) < 1 && angles(t).every((a) => a > 14 && a < 300) && t.every((p, i) => t.every((q, k) => i === k || Math.hypot(...less(p, q)) > 50))
    && Math.abs(cross(less(t[2], t[0]), less(t[3], t[1]))) > 5000;
  /** Whole degrees that still make 360 together. */
  function whole() { const list = angles().map(Math.round); list[list.indexOf(Math.max(...list))] += 360 - list.reduce((s, a) => s + a, 0); return list; }
  const inner = (k) => 180 - 360 / k, around = (k) => Math.floor(360 / inner(k) + 1e-9), gap = (k) => 360 - around(k) * inner(k);

  const svg = stage.svg(W, H, 'Tiles laid side by side');
  const cut = svg.add('clipPath', { id: 'symmetry-tiles' });
  cut.append(svg.add('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: 12 }));
  const floor = svg.group({ 'clip-path': 'url(#symmetry-tiles)' }), over = svg.group();
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  /** A piece of a disc at p between the ways to q and to s, on the tile's side. */
  function wedge(p, q, s, r, big) {
    const on = (e) => { const l = Math.hypot(...less(e, p)); return [p[0] + (e[0] - p[0]) / l * r, p[1] + (e[1] - p[1]) / l * r]; };
    return `M${n(p)}L${n(on(q))}A${r} ${r} 0 ${big ? 1 : 0} 0 ${n(on(s))}Z`;
  }
  function drawFloor() {
    // One tile, and the same after half a turn about the middle of a side. The diagonals say how far to the next pair.
    const [a, b, c, d] = tile, u = less(c, a), v = less(d, b), big = angles().map((x) => x > 180), middle = [CX, CY];
    const other = tile.map((p) => [a[0] + b[0] - p[0], a[1] + b[1] - p[1]]);
    const shapes = { one: '', two: '' }, wedges = ['', '', '', ''];
    const seen = (t) => t.some((p) => p[0] > -60 && p[0] < W + 60 && p[1] > -60 && p[1] < H + 60) || Math.hypot(...less(t[0], middle)) < 260;
    for (let i = -9; i <= 9; i++) for (let k = -9; k <= 9; k++) {
      for (const [name, base] of [['one', tile], ['two', other]]) {
        const t = base.map((p) => [p[0] + i * u[0] + k * v[0], p[1] + i * u[1] + k * v[1]]);
        if (!seen(t)) continue;
        shapes[name] += `M${t.map(n).join('L')}Z`;
        t.forEach((p, j) => { wedges[j] += wedge(p, t[(j + 1) % 4], t[(j + 3) % 4], 17, big[j]); });
      }
    }
    floor.add('path', { d: shapes.one, class: 'f', style: 'fill:var(--c);fill-opacity:.1' });
    floor.add('path', { d: shapes.two, class: 'f', style: 'fill:var(--c);fill-opacity:.3' });
    wedges.forEach((w, j) => floor.add('path', { d: w, class: `${COLORS[j]} solid plain`, style: 'fill-opacity:.75' }));
    over.add('path', { d: `M${tile.map(n).join('L')}Z`, class: 'bold', style: 'stroke:var(--text)' });
    tile.forEach((p, j) => {
      const g = over.group({ transform: `translate(${n(p)})` });
      g.add('circle', { r: 14, class: `${COLORS[j]} halo` });
      g.add('circle', { r: 9, class: `${COLORS[j]} grip` });
      g.add('text', { y: 4.5, class: 'on middle', style: 'font-size:12px' }, NAMES[j]);
    });
  }
  function drawRegular() {
    const k = corners, count = around(k), wide = inner(k), side = SIDE[k], open = gap(k), start = 90 + open / 2;
    const step = (p, deg, l) => [p[0] + l * Math.cos(deg * Math.PI / 180), p[1] - l * Math.sin(deg * Math.PI / 180)];
    if (open) {
      const r = side + 6;
      floor.add('path', { d: wedge([CX, CY], step([CX, CY], 90 - open / 2, r), step([CX, CY], start, r), r), class: 'c area plain' });
    }
    for (let i = 0; i < count; i++) {
      let p = [CX, CY], way = start + i * wide;
      const list = [];
      for (let j = 0; j < k; j++) { list.push(p); p = step(p, way, side); way += 360 / k; }
      floor.add('path', { d: `M${list.map(n).join('L')}Z`, class: `${count % 2 && i === count - 1 ? 'd' : i % 2 ? 'b' : 'a'} area bold` });
      const [x, y] = step([CX, CY], start + (i + 0.5) * wide, k === 3 ? 58 : 46);
      over.add('text', { x, y: y + 5, class: 'strong middle' }, `${say(wide, 1)}°`);
    }
    if (open) { const [x, y] = step([CX, CY], 90, side + 20); over.add('text', { x, y: y + 5, class: 'c strong middle' }, `gap ${say(open, 1)}°`); }
    over.add('circle', { cx: CX, cy: CY, r: 5, class: 'e dot' });
  }
  const pull = (i, x, y) => {
    const next = tile.map((p, k) => (k === i ? [limit(x, 60, 300), limit(y, 40, 262)] : p));
    if (fits(next)) tile = next;
  };
  const handles = tile.map((_, i) => stage.handle({
    at: () => tile[i], to: (x, y) => pull(i, x, y),
    axes: [{ label: `Corner ${NAMES[i]}, to the side`, min: 60, max: 300, step: 6, get: () => tile[i][0], set: (v) => pull(i, v, tile[i][1]) },
      { label: `Corner ${NAMES[i]}, down`, min: 40, max: 262, step: 6, get: () => tile[i][1], set: (v) => pull(i, tile[i][0], v) }],
  }));
  stage.choice({ label: 'The tile', options: ['Any four corners', 'Regular'], get: () => kind, set: (i) => { kind = i; } });
  const count = stage.stepper({ label: 'Corners of a tile', min: 3, max: 8, get: () => corners, set: (v) => { corners = v; } });
  stage.drawn(() => {
    floor.clear();
    over.clear();
    for (const h of handles) h.show(!kind);
    count.show(kind === 1);
    if (kind && !gap(corners) && !found.includes(corners)) found.push(corners);
    (kind ? drawRegular : drawFloor)();
  });
  stage.numbers(() => {
    if (!kind) return `${whole().map((a, i) => `[${COLORS[i]}:${a}°]`).join(' + ')} = 360°`;
    const k = corners, open = gap(k);
    return `${WORDS[k]}: ${around(k)} · ${say(inner(k), 1)}° ${open % 1 ? '≈' : '='} ${say(around(k) * inner(k), 1)}°${open ? '' : ', no gap'}`;
  });
  const dent = () => angles().some((a) => a > 190);
  return {
    checks: { dent: () => !kind && dent(), three: () => kind === 1 && corners === 6, others: () => kind === 1 && !gap(corners) && found.includes(3) && found.includes(4) },
    solve: {
      dent: () => { kind = 0; tile = [[128, 196], [232, 212], [184, 178], [146, 118]]; stage.update(); },
      three: () => { kind = 1; corners = 6; stage.update(); },
      others: () => { kind = 1; corners = 4; stage.update(); corners = 3; stage.update(); },
    },
  };
});
