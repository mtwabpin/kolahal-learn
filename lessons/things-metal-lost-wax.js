// Casting a bird. The hollow in the clay is cut into small squares, and bronze rises in it from below. A square is filled if the air in it still has a way
// up and out when the bronze gets there, through the funnel or through a rod of wax that touches the bird: else the air stays, and a piece of the bird is missing.
visual('things-metal-lost-wax', (stage) => {
  const W = 360, H = 284, G = 3, TOP = 42, LOW = 272, GATE = 184, ROD = 5;
  const BIRD = [[146, 160], [128, 128], [104, 92], [88, 84], [78, 96], [82, 122], [94, 156], [106, 190], [124, 222], [156, 244], [196, 248], [236, 236], [262, 208], [274, 178], [296, 160], [314, 158], [296, 146], [290, 124], [272, 110], [252, 114], [240, 132], [232, 152], [208, 160], [184, 154]];
  const PEAKS = [[90, 86], [271, 112]], START = [[44, 96], [330, 96]];
  let phase = 0, level = 1, rods = START.map((p) => [...p]), pockets = [], missing = 0;
  const into = ([x, y]) => { let on = false; for (let i = 0, j = BIRD.length - 1; i < BIRD.length; j = i++) { const [a, b] = BIRD[i], [c, d] = BIRD[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };
  // Smooth through the middles of the sides, as the outline is drawn. The squares use the same curve.
  const SMOOTH = BIRD.flatMap((p, i) => { const a = BIRD[(i + BIRD.length - 1) % BIRD.length], b = BIRD[(i + 1) % BIRD.length], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2], n = [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2]; return [0, 0.25, 0.5, 0.75].map((t) => [0, 1].map((k) => (1 - t) ** 2 * m[k] + 2 * t * (1 - t) * p[k] + t * t * n[k])); });
  BIRD.splice(0, BIRD.length, ...SMOOTH);
  const outline = `M${BIRD.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z`;
  const touches = ([x, y]) => into([x, y]) || into([x, y + 4]) || into([x - 4, y + 2]) || into([x + 4, y + 2]);
  function cast() {
    const cols = Math.ceil(W / G), rows = Math.ceil((LOW - TOP) / G), cell = new Uint8Array(cols * rows), joined = rods.filter(touches);
    let all = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * G, y = TOP + (r + 0.5) * G;
      if (into([x, y])) { cell[r * cols + c] = 2; all++; } else if (Math.abs(x - GATE) < 9 && y < 166 || joined.some((p) => Math.abs(x - p[0]) < ROD && y < p[1] + 4)) cell[r * cols + c] = 1;
    }
    // Rows from the top: pieces of the hollow that hang together above each height, and whether one of them has an opening.
    const up = new Int32Array(cols * rows).map((_, i) => i), open = new Uint8Array(cols * rows), box = new Map(), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    const join = (a, b) => { const p = root(a), q = root(b); if (p !== q) { up[p] = q; open[q] |= open[p]; } };
    missing = 0;
    const lost = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) { const i = r * cols + c; if (!cell[i]) continue; if (!r) open[i] = 1; if (c && cell[i - 1]) join(i - 1, i); if (r && cell[i - cols]) join(i - cols, i); }
      for (let c = 0; c < cols; c++) { const i = r * cols + c; if (cell[i] && !open[root(i)]) lost.push(i); }
    }
    for (const i of lost) {
      const key = root(i), c = i % cols, r = Math.floor(i / cols), side = c * G < 180 ? 0 : 1, b = box.get(side) ?? [Infinity, Infinity, 0, 0];
      box.set(side, [Math.min(b[0], c * G), Math.min(b[1], TOP + r * G), Math.max(b[2], (c + 1) * G), Math.max(b[3], TOP + (r + 1) * G)]);
      if (cell[i] === 2 && key >= 0) missing++;
    }
    missing = missing / all;
    pockets = [...box.values()];
  }
  const svg = stage.svg(W, H, 'A bird in a block of clay, with a funnel on its back and two rods');
  const id = `wax${Math.round(performance.now() * 1000)}`, cp = svg.add('clipPath', { id }), cpBird = svg.add('path', { d: outline });
  cp.append(cpBird);
  const block = svg.add('rect', { x: 12, y: TOP, width: 336, height: LOW - TOP, rx: 10, class: 'f area plain' });
  const grains = svg.add('path', { class: 'f', d: Array.from({ length: 70 }, (_, i) => { const h = (k) => Math.abs(Math.sin(i * 12.99 + k) * 43758.5) % 1; return `M${round(20 + h(1) * 320, 1)} ${round(TOP + 8 + h(2) * (LOW - TOP - 16), 1)}h2`; }).join(''), style: 'stroke-opacity:.6' });
  const funnel = svg.add('path', { d: `M${GATE - 26} ${TOP - 18}L${GATE - 9} ${TOP + 8}V164H${GATE + 9}V${TOP + 8}L${GATE + 26} ${TOP - 18}Z` });
  const pipes = rods.map(() => svg.add('path', { style: `stroke-width:${ROD * 2};stroke-linecap:round` })), bird = svg.add('path', { d: outline });
  // The bronze: the same shapes, seen up to the height it has reached.
  const idUp = `${id}up`, rise = svg.add('clipPath', { id: idUp }), riseBox = svg.add('rect', { x: 0, width: W, height: H });
  rise.append(riseBox);
  const metal = svg.group({ 'clip-path': `url(#${idUp})` }), FULL = 'fill:var(--accent);stroke:none';
  const inFunnel = metal.add('path', { d: `M${GATE - 19} ${TOP - 8}L${GATE - 9} ${TOP + 8}V164H${GATE + 9}V${TOP + 8}L${GATE + 19} ${TOP - 8}Z`, style: FULL }), inPipes = rods.map(() => metal.add('path', { style: `stroke:var(--accent);stroke-width:${ROD * 2};stroke-linecap:round` })), inBird = metal.add('path', { d: outline, style: FULL });
  const holes = [0, 1].map(() => svg.add('rect', { 'clip-path': `url(#${id})` })), rim = svg.add('path', { d: outline, class: 'f dashed' });
  const eye = svg.add('circle', { cx: 272, cy: 134, r: 3.5, style: 'fill:var(--card)' }), airs = [0, 1].map(() => svg.add('text', { class: 'a strong middle' }, 'air'));
  const word = svg.add('text', { x: 224, y: 30 }), halos = rods.map(() => svg.add('circle', { r: 15, class: 'a halo' })), grips = rods.map(() => svg.add('circle', { r: 9, class: 'a grip' }));
  function draw() {
    const wax = phase === 0, out = phase === 3, hole = phase === 1 || phase === 2, body = wax ? 'fill:var(--warn);stroke:none' : 'fill:var(--card);stroke:none';
    for (const e of [block, grains, funnel, ...pipes]) svg.show(e, !out);
    svg.show(grains, hole);
    svg.set(block, { style: `fill-opacity:${hole ? 0.45 : 0.12}` });
    svg.set(funnel, { style: body });
    svg.set(bird, { style: body });
    svg.show(bird, !out);
    rods.forEach((p, i) => {
      const d = `M${round(p[0], 1)} ${TOP}V${round(p[1], 1)}`, on = wax || touches(p);
      svg.show(pipes[i], !out && (wax || on));
      svg.set(pipes[i], { d, style: `stroke:var(--${wax ? 'warn' : 'card'});stroke-width:${ROD * 2};stroke-linecap:${wax ? 'round' : 'butt'}` });
      svg.set(inPipes[i], { d, style: `stroke:var(--accent);stroke-width:${ROD * 2};stroke-linecap:butt` });
      svg.show(inPipes[i], phase === 2 && touches(p));
      for (const e of [halos[i], grips[i]]) { svg.show(e, wax); svg.set(e, { cx: p[0], cy: p[1] }); }
    });
    svg.show(metal, phase >= 2);
    svg.show(inFunnel, phase === 2);
    svg.set(riseBox, { y: round(LOW - (LOW - TOP + 10) * level, 1) });
    svg.show(rim, out && missing >= 0.004);
    svg.show(eye, wax || out && !pockets.some((b) => b[0] < 272 && b[2] > 272 && b[3] > 134));
    holes.forEach((e, i) => {
      const b = phase >= 2 ? pockets[i] : null, big = b && b[3] - b[1] > 16;
      svg.show(e, !!b); svg.show(airs[i], !!big && phase === 2 && level === 1);
      if (!b) return;
      svg.set(e, { x: b[0] - 3, y: b[1] - 6, width: b[2] - b[0] + 6, height: b[3] - b[1] + 6, style: 'fill:var(--card);stroke:none' });
      svg.set(airs[i], { x: (b[0] + b[2]) / 2, y: b[1] - 10 });
    });
    svg.set(word, {}, ['a bird of wax', 'the wax has run out', level < 1 ? 'the bronze rises' : 'the mold is full', ''][phase]);
  }
  const pouring = stage.motion((s) => { level = Math.min(1, level + s / 1.6); if (level === 1) pouring.rest(); stage.update(); }, { go: false });
  const NEXT = ['Cover with clay, heat', 'Pour the bronze', 'Break the mold', 'A new bird of wax'];
  function next() {
    if (phase === 2 && level < 1) level = 1;
    phase = (phase + 1) % 4;
    if (phase === 1) cast();
    if (phase === 2) { level = stage.calm ? 1 : 0; if (level < 1) pouring.go(); }
  }
  const put = (i, x, y) => {
    const p = [limit(x, 24, 336), limit(y, 64, 250)];
    if (Math.abs(p[0] - GATE) < 22) p[0] = GATE + (p[0] < GATE ? -22 : 22);
    const near = PEAKS.find((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 15);
    if (near) { p[0] = near[0]; p[1] = near[1] + 3; }
    const o = rods[1 - i];
    if (Math.hypot(o[0] - p[0], o[1] - p[1]) < 50) return; // room for two fingers
    rods[i] = p;
  };
  stage.drawn(draw);
  stage.numbers(() => (phase === 3 ? `**${missing < 0.004 ? 'The bird is whole' : `${Math.max(1, Math.round(missing * 100))}% of the bird is missing`}**` : `${rods.filter(touches).length} of 2 rods touch the bird`));
  const handles = rods.map((_, i) => stage.handle({ at: () => rods[i], to: (x, y) => put(i, x, y), axes: [{ label: `Rod ${i + 1}, sideways`, min: 24, max: 336, step: 6, get: () => rods[i][0], set: (v) => put(i, v, rods[i][1]) }, { label: `Rod ${i + 1}, up and down`, min: 64, max: 250, step: 6, get: () => rods[i][1], set: (v) => put(i, rods[i][0], v) }] }));
  stage.again.push(() => { for (const h of handles) h.show(phase === 0); });
  stage.buttons([[() => NEXT[phase], next]]);
  const set = (list) => () => { rods = list.map((p) => [...p]); cast(); phase = 3; level = 1; stage.update(); }, GOOD = PEAKS.map(([x, y]) => [x, y + 3]);
  const run = async (f) => { await f.press(NEXT[0], 0.5); await f.press(NEXT[1], 1.9); await f.press(NEXT[2], 0.6); };
  return {
    checks: { lacks: () => phase === 3 && missing >= 0.004, whole: () => phase === 3 && missing < 0.004 },
    solve: { lacks: set(START), whole: set(GOOD) },
    film: { lacks: run, whole: async (f) => { await f.press(NEXT[3], 0.3); await f.set(0, ...GOOD[0]); await f.set(1, ...GOOD[1]); await run(f); } },
  };
});
