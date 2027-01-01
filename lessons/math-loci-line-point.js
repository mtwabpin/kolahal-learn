// As far from a path as from a tree. A level line is raised: all its points are d above the path. A circle grows with it: all its points are d from the tree. Where the two cross, both are true.
visual('math-loci-line-point', (stage) => {
  const W = 360, H = 318, S = 20, CX = 196, PATH = 284, GRIP = 34, MOST = 12.5; // 20 units are 1 m
  let d = 1.5, h = 5, seen = new Map(); // d: the distance that is tried, h: how far the tree is from the path. seen: crossings that were found, by their d
  const X = (x) => CX + x * S, Y = (y) => PATH - y * S;
  /** How far left and right of the tree both are d away, or null if the line and the circle don't meet: x² + (d − h)² = d². */
  const across = (v = d) => { const q = 2 * v * h - h * h; return q < -1e-9 ? null : Math.sqrt(Math.max(0, q)); };
  const set = (v) => {
    const old = d;
    d = limit(snap(v, 0.25), 0.5, MOST);
    for (let k = Math.min(old, d); k <= Math.max(old, d) + 1e-9; k = snap(k + 0.25, 0.25)) if (across(k) !== null && ((k * 2) % 1 === 0 || k === h / 2)) seen.set(k, across(k));
  };
  const setTree = (v) => { const n = limit(snap(v, 0.5), 2, 8); if (n !== h) { h = n; seen = new Map(); set(d); } };
  const grown = () => seen.size && Math.min(...seen.keys()) === h / 2 && Math.max(...seen.keys()) >= 10;

  const svg = stage.svg(W, H, 'A path at the bottom, a tree above it, a level line and a circle around the tree, both at the same distance');
  const cut = svg.add('clipPath', { id: 'loci-line-point' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4 }));
  const back = svg.group({ 'clip-path': 'url(#loci-line-point)' });
  const curve = back.add('path', { class: 'e heavy' }), circle = back.add('circle', { class: 'd bold' });
  svg.add('path', { d: `M4 ${PATH}H${W - 4}`, class: 'f heavy', style: 'stroke-width:7' });
  svg.add('text', { x: W - 8, y: PATH + 22, class: 'end' }, 'Path');
  const level = svg.add('line', { x1: 4, x2: W - 4, class: 'b bold' }), rise = svg.add('path', { class: 'b' }), dots = svg.group(), spots = svg.group();
  const treeHalo = svg.add('circle', { r: 14, class: 'd halo' }), treeGrip = svg.add('circle', { r: 8, class: 'd grip' }), treeName = svg.add('text', { class: 'd strong middle', style: 'paint-order:stroke;stroke:var(--card);stroke-width:4px' }, 'Tree');
  const halo = svg.add('circle', { cx: GRIP, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: GRIP, r: 8, class: 'b grip' });
  stage.drawn(() => {
    const x = across(), y = Y(d);
    svg.set(circle, { cx: CX, cy: Y(h), r: d * S });
    svg.set(level, { y1: y, y2: y });
    svg.set(rise, { d: `M${GRIP} ${y}V${PATH}` });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    for (const e of [treeHalo, treeGrip]) svg.set(e, { cx: CX, cy: Y(h) });
    svg.set(treeName, { x: CX, y: Y(h) - (d * S < 40 ? Math.max(20, d * S + 7) : 20) }); // above it, where the curve never is, and above the circle while that is small
    // The whole curve once its lowest point and enough of the others were found: y = x² / 2h + h / 2.
    svg.show(curve, !!grown());
    if (grown()) { const l = 10, top = l * l / 2 / h + h / 2; svg.set(curve, { d: `M${X(-l)} ${round(Y(top), 1)}Q${X(0)} ${round(Y(h - top), 1)} ${X(l)} ${round(Y(top), 1)}` }); }
    dots.clear();
    for (const [v, w] of seen) for (const s of w ? [-1, 1] : [1]) if (Math.abs(w * S) < 176) dots.add('circle', { cx: X(s * w), cy: Y(v), r: 4, class: 'e dot', style: 'stroke-width:1.5' });
    spots.clear();
    if (x !== null) for (const s of x ? [-1, 1] : [1]) if (X(-x) > 6) {
      spots.add('path', { d: `M${round(X(s * x), 1)} ${PATH}V${round(y, 1)}`, class: 'b bold dashed' });
      spots.add('path', { d: `M${CX} ${Y(h)}L${round(X(s * x), 1)} ${round(y, 1)}`, class: 'd bold dashed' });
      spots.add('circle', { cx: X(s * x), cy: y, r: 7, class: 'e dot' });
    }
  });
  stage.numbers(() => `[b:line: ${say(d)} m from the path] | [d:circle: ${say(d)} m from the tree]`);
  stage.handle({ at: () => [GRIP, Y(d)], to: (x, y) => set((PATH - y) / S), way: 'upright', axes: [{ label: 'Distance from the path and from the tree', min: 0.5, max: MOST, step: 0.25, get: () => d, set, say: (v) => `${say(v)} meters, ${across() === null ? 'no place yet' : across() ? 'two places' : 'one place'}` }] });
  stage.handle({ at: () => [CX, Y(h)], to: (x, y) => setTree((PATH - y) / S), way: 'upright', axes: [{ label: 'How far the tree is from the path', min: 2, max: 8, step: 0.5, get: () => h, set: setTree, say: (v) => `${say(v)} meters` }] });
  const go = (...list) => () => { for (const v of list) set(v); stage.update(); };
  return {
    checks: { touch: () => across() === 0 && !stage.held, curve: () => grown() && !stage.held, near: () => h <= 2.5 && grown() && !stage.held },
    solve: { touch: () => go(h / 2)(), curve: go(0.5, 11), near: () => { setTree(2); go(0.5, 11)(); } },
    film: {
      near: async (film) => { await film.set(1, 2); await film.set(0, 0.75); await film.set(0, 11); },
    },
  };
});
