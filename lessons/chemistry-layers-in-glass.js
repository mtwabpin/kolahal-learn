// Why oil floats on water: four pieces of the same size, dropped into a glass with oil, water and honey. Each comes to
// rest where what is above it is lighter, and what is below it heavier.
visual('chemistry-layers-in-glass', (stage) => {
  // gram: what 1 cm³ weighs. top: where the layer begins in the drawing.
  const LAYERS = [{ name: 'oil', gram: 0.92, top: 116, color: 'd' }, { name: 'water', gram: 1, top: 180, color: 'a' }, { name: 'honey', gram: 1.4, top: 246, color: 'b' }];
  const BOTTOM = 316, LEFT = 104, RIGHT = 256, SHELF = 38, SIZES = [{ edge: 23, volume: 10 }, { edge: 36.5, volume: 40 }];
  const pieces = [
    { name: 'cork', gram: 0.24, home: 45, color: 'c' }, { name: 'plastic', gram: 0.95, home: 135, color: 'e' }, { name: 'potato', gram: 1.1, home: 225, color: 'b' }, { name: 'glass', gram: 2.5, home: 315, color: 'f' },
  ].map((p) => ({ ...p, x: p.home, y: SHELF, wet: false, finger: false }));
  let size = 0, last = null;
  /** Where the middle of a piece comes to rest. Between two liquids, a part of it is in each, so that both together carry it. */
  function rest(p) {
    const { edge } = SIZES[size], i = LAYERS.findIndex((l) => l.gram > p.gram);
    if (i < 0) return BOTTOM - 2 - edge / 2;
    const above = i ? LAYERS[i - 1].gram : 0, below = (p.gram - above) / (LAYERS[i].gram - above);
    return LAYERS[i].top + (below - 0.5) * edge;
  }
  const resting = (p) => p.wet && !stage.held && Math.abs(p.y - rest(p)) < 1;
  const shelve = () => { for (const p of pieces) Object.assign(p, { x: p.home, y: SHELF, wet: false, finger: false }); last = null; };
  /** What a finger let go of falls into the glass, or goes back to its place if the glass isn't under it. */
  function settle() {
    if (stage.held) return;
    for (const p of pieces) {
      if (p.finger) {
        p.finger = false;
        p.wet = p.x > LEFT - 14 && p.x < RIGHT + 14 && p.y > 70;
        if (!p.wet) [p.x, p.y] = [p.home, SHELF];
      }
      if (p.wet) { p.x = limit(p.x, LEFT + SIZES[size].edge / 2 + 3, RIGHT - SIZES[size].edge / 2 - 3); if (stage.calm) p.y = rest(p); }
    }
    if (pieces.some((p) => p.wet && Math.abs(p.y - rest(p)) >= 1)) fall.go();
  }

  const svg = stage.svg(360, 324, 'A glass with oil on top, water in the middle and honey at the bottom, and four pieces on a shelf above it');
  svg.add('line', { x1: 8, x2: 352, y1: 58, y2: 58, class: 'axis' });
  LAYERS.forEach((l, i) => {
    const low = LAYERS[i + 1]?.top ?? BOTTOM;
    svg.add('rect', { x: LEFT, y: l.top, width: RIGHT - LEFT, height: low - l.top, class: `${l.color} area plain`, style: i === 2 ? 'fill-opacity:.55' : null });
    svg.add('line', { x1: LEFT, x2: RIGHT, y1: l.top, y2: l.top, class: l.color });
    svg.add('text', { x: RIGHT + 12, y: (l.top + low) / 2 - 3, class: `${l.color} strong` }, l.name);
    svg.add('text', { x: RIGHT + 12, y: (l.top + low) / 2 + 15 }, `${l.gram} g`);
  });
  svg.add('path', { d: `M${LEFT - 2} 84V${BOTTOM - 6}q0 8 8 8H${RIGHT - 6}q8 0 8 -8V84`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  svg.add('text', { x: RIGHT + 12, y: 104 }, '1 cm³ of it:');
  for (const p of pieces) { p.box = svg.add('rect', { rx: 4, class: `${p.color} dot` }); p.text = svg.add('text', {}, p.name); }
  stage.drawn(() => {
    settle();
    const { edge } = SIZES[size];
    for (const p of pieces) {
      svg.set(p.box, { x: p.x - edge / 2, y: p.y - edge / 2, width: edge, height: edge });
      // In the glass its name is beside the glass, so that it can be read; on the shelf it is under it.
      const inside = p.wet && !p.finger;
      svg.show(p.text, !p.finger);
      svg.set(p.text, { x: inside ? LEFT - 12 : p.home, y: inside ? p.y + 5 : 74, class: inside ? 'end' : 'middle' });
    }
  });
  const fall = stage.motion((s) => {
    let moving = false;
    for (const p of pieces) {
      if (!p.wet) continue;
      const to = rest(p), by = to - p.y;
      // Slower, the nearer it is, as in something thick.
      p.y = Math.abs(by) < 0.6 ? to : p.y + limit(by * 3, -130, 130) * s + Math.sign(by) * Math.min(Math.abs(by), 8 * s);
      if (p.y !== to) moving = true;
    }
    if (!moving) fall.rest();
    stage.update();
  }, { go: false });
  const put = (p, x, y) => { Object.assign(p, { x: limit(x, 16, 344), y: limit(y, 20, 306), finger: true, wet: false }); last = p; };
  for (const p of pieces) {
    stage.handle({
      at: () => [p.x, p.y], to: (x, y) => put(p, x, y),
      axes: [
        { label: `${p.name}, sideways`, min: 16, max: 344, step: 4, get: () => p.x, set: (x) => put(p, limit(x, LEFT + 20, RIGHT - 20), Math.max(p.y, 100)) },
        { label: `${p.name}, height`, min: 20, max: 306, step: 4, get: () => p.y, set: (y) => put(p, p.x, y) },
      ],
    });
  }
  stage.numbers(() => {
    if (!last) return `Each piece has ${SIZES[size].volume} cm³`;
    const { volume } = SIZES[size];
    return `**${last.name[0].toUpperCase()}${last.name.slice(1)}** | ${volume} cm³ weigh ${say(last.gram * volume)} g | 1 cm³ weighs **${say(last.gram)} g**`;
  });
  stage.choice({ label: 'How large the pieces are', options: ['Small pieces', '4 times as large'], get: () => size, set: (v) => { size = v; shelve(); } });
  const drop = (i, k) => () => { if (size !== k) { size = k; shelve(); } Object.assign(pieces[i], { x: 180, y: 130, finger: true, wet: false }); last = pieces[i]; stage.update(); };
  return {
    checks: { plastic: () => resting(pieces[1]), potato: () => resting(pieces[2]), large: () => size === 1 && resting(pieces[2]) },
    solve: { plastic: drop(1, 0), potato: drop(2, 0), large: drop(2, 1) },
    film: Object.fromEntries([['plastic', 1], ['potato', 2], ['large', 2]].map(([k, i]) => [k, async (film) => {
      if (k === 'large') { await film.set(4, 1); await film.wait(0.6); }
      await film.move([pieces[i].x, pieces[i].y], [180, 104], 1.1); // as a finger does it: let go, it falls
      await film.wait(2.4);
    }])),
  };
});
