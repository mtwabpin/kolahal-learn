// Two pictures of a film, one after the other. A finger pulls the boat or the whole view in the second one, and below is every cell that isn't as it was.
visual('programming-video-changes', (stage) => {
  const COLS = 32, ROWS = 12, CELL = 11, W = 360, H = 306, L = 4, TOP = 20, LOW = 172, BOAT = ['....1...', '....11..', '....111.', '33333333', '.333333.'], HOME = 10, ROW = 5;
  const COLORS = { 1: [250, 244, 237], 3: [235, 111, 146] };
  let boat = 2, view = 0; // how many cells the boat and the view have moved since the picture before
  /** The same number from 0 to 1 for the same cell each time. */
  const grain = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  /** The scene without the boat, at column x of the world: sky with soft clouds, hills, and water with waves. */
  function scene(x, y) {
    const hill = 5.2 - 1.6 * Math.sin(x / 4.2) - 0.9 * Math.sin(x / 1.9 + 1);
    if (y >= 8) { const k = grain(Math.floor(x / 2), y); return [38 + 26 * k, 88 + 34 * k, 116 + 40 * k]; }
    if (y >= hill) { const k = grain(x, y); return [58 + 30 * k, 84 + 34 * k, 78 + 22 * k]; }
    if (Math.hypot(x - 25.5, y - 2.5) < 2.1) return [246, 193, 119];
    const cloud = Math.max(0, Math.sin(x / 3.1 + y) * Math.sin(x / 5.3 - y * 1.3));
    return [70 + 60 * cloud + 5 * y, 74 + 60 * cloud + 6 * y, 128 + 46 * cloud + 3 * y].map(Math.round);
  }
  /** A picture: the boat's place in it and how far the view has gone. */
  function picture(at, gone) {
    return Array.from({ length: COLS * ROWS }, (_, i) => {
      const x = i % COLS, y = Math.floor(i / COLS), part = BOAT[y - ROW]?.[x - at];
      return part && part !== '.' ? COLORS[part] : scene(x + gone, y).map(Math.round);
    });
  }
  const before = picture(HOME, 0), same = (a, b) => a.every((v, k) => v === b[k]);
  const now = () => picture(HOME + boat, view), changed = (list = now()) => list.map((c, i) => !same(c, before[i])), count = () => changed().filter(Boolean).length;
  function image(list) {
    const canvas = Object.assign(document.createElement('canvas'), { width: COLS, height: ROWS }), g = canvas.getContext('2d'), data = g.createImageData(COLS, ROWS);
    list.forEach((c, i) => data.data.set(c ? [...c, 255] : [0, 0, 0, 0], i * 4));
    g.putImageData(data, 0, 0);
    return canvas.toDataURL();
  }
  const svg = stage.svg(W, H, 'A picture of a boat on the water, and below it the cells that differ from the picture before');
  const SHARP = 'image-rendering:pixelated', box = { x: L, width: COLS * CELL, height: ROWS * CELL, preserveAspectRatio: 'none', style: SHARP };
  svg.add('text', { x: L, y: 13 }, 'this picture');
  const seen = svg.add('image', { ...box, y: TOP }), word = svg.add('text', { x: L, y: LOW - 7 });
  svg.add('rect', { x: L, y: LOW, width: COLS * CELL, height: ROWS * CELL, class: 'f', style: 'fill:#1b1a28' });
  const rest = svg.add('image', { ...box, y: LOW });
  const old = BOAT.map((row, j) => { const a = row.search(/[13]/), b = row.length - [...row].reverse().join('').search(/[13]/); return [a, b, j]; });
  svg.add('path', { d: `M${old.map(([a, , j]) => `${L + (HOME + a) * CELL} ${TOP + (ROW + j) * CELL}v${CELL}`).join('L')}L${[...old].reverse().map(([, b, j]) => `${L + (HOME + b) * CELL} ${TOP + (ROW + j + 1) * CELL}v${-CELL}`).join('L')}Z`, class: 'dashed', style: 'stroke:#faf4ed;stroke-width:1.8' });
  const BY = TOP + 8.5 * CELL, VY = TOP + 1.5 * CELL, VX = L + 7.5 * CELL, grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo`, style: 'fill:var(--card);fill-opacity:.55' }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const arrows = [svg.arrow('a bold'), svg.arrow('a bold'), svg.arrow('b bold'), svg.arrow('b bold')], name = svg.add('text', { y: VY + 5, class: 'b strong' }, 'view');
  // An edge in the color of the card, so that they are seen on the picture in every theme.
  for (const a of arrows) for (const e of [a.line, a.head]) e.style.filter = 'drop-shadow(0 0 1.5px var(--card)) drop-shadow(0 0 1px var(--card))';
  const boatAt = () => [L + (HOME + boat + 4) * CELL, BY], viewAt = () => [VX - view * CELL, VY];
  function draw() {
    const list = now(), diff = changed(list), n = diff.filter(Boolean).length;
    svg.set(seen, { href: image(list) });
    svg.set(rest, { href: image(list.map((c, i) => (diff[i] ? c : null))) });
    svg.set(word, {}, n ? 'only what changed' : 'nothing changed');
    [boatAt(), viewAt()].forEach(([x, y], i) => {
      for (const e of grips[i]) svg.set(e, { cx: x, cy: y });
      arrows[i * 2].to(x - 15, y, x - 25, y, 9);
      arrows[i * 2 + 1].to(x + 15, y, x + 25, y, 9);
    });
    svg.set(name, { x: viewAt()[0] + 31 });
  }
  stage.drawn(draw);
  const setBoat = (v) => { boat = limit(Math.round(v), -10, 14); }, setView = (v) => { view = limit(Math.round(v), -4, 4); }, far = (v) => (v ? `${Math.abs(v)} to the ${v > 0 ? 'right' : 'left'}` : 'as before');
  stage.handle({ at: boatAt, way: 'sideways', to: (x) => setBoat((x - L) / CELL - HOME - 4), axes: [{ label: 'The boat', min: -10, max: 14, step: 1, get: () => boat, set: setBoat, say: far }] });
  stage.handle({ at: viewAt, way: 'sideways', to: (x) => setView((VX - x) / CELL), axes: [{ label: 'The view', min: -4, max: 4, step: 1, get: () => view, set: setView, say: far }] });
  stage.numbers(() => `changed: ${count()} of ${COLS * ROWS} cells`);
  const put = (b, v) => () => { boat = b; view = v; stage.update(); };
  return {
    checks: { none: () => !stage.held && !boat && !view, clear: () => !stage.held && Math.abs(boat) >= 8 && !view, view: () => !stage.held && view !== 0 },
    solve: { none: put(0, 0), clear: put(9, 0), view: put(9, 1) },
    test: { count, put },
  };
});
