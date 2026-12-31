// Euclid's algorithm: from a rectangle the largest possible square is cut off, again and again. The side of the last one is the greatest
// common divisor of the two sides, and squares of that size cover everything.
visual('math-rem-cut-squares', (stage) => {
  const CELL = 10, LEFT = 14, TOP = 12, WIDE = 32, HIGH = 26, COLORS = ['a', 'b', 'd', 'c', 'f'];
  let a = 26, b = 14, tiles = false;
  /** The larger side, the smaller one, and each remainder after them, down to 0. */
  function chain() { const out = [Math.max(a, b), Math.min(a, b)]; while (out.at(-1)) out.push(out.at(-2) % out.at(-1)); return out; }
  const last = () => chain().at(-2), kinds = () => chain().length - 2;
  /** The squares, from the largest to the smallest: { x, y, s, kind }. */
  function squares() {
    const out = [];
    let [x, y, w, h, kind] = [0, 0, a, b, 0];
    while (w && h) {
      const s = Math.min(w, h), across = w >= h;
      while ((across ? w : h) >= s) {
        out.push({ x, y, s, kind });
        if (across) { x += s; w -= s; } else { y += s; h -= s; }
      }
      kind++;
    }
    return out;
  }
  const svg = stage.svg(360, 296, 'A rectangle that is cut into squares, each as large as possible');
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE * CELL, height: HIGH * CELL, class: 'grid dashed' });
  const parts = svg.group(), frame = svg.add('rect', { x: LEFT, y: TOP, class: 'f bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const size = svg.add('text', { x: LEFT, y: TOP + HIGH * CELL + 20 });
  const place = () => [LEFT + a * CELL, TOP + b * CELL];
  stage.drawn(() => {
    parts.clear();
    const least = last(), n = kinds();
    for (const { x, y, s, kind } of squares()) {
      const c = kind === n - 1 ? 'e' : COLORS[kind % COLORS.length];
      parts.add('rect', { x: LEFT + x * CELL, y: TOP + y * CELL, width: s * CELL, height: s * CELL, class: `${c} area` });
      if (tiles) {
        let d = '';
        for (let i = least; i < s; i += least) d += `M${LEFT + (x + i) * CELL} ${TOP + y * CELL}v${s * CELL}M${LEFT + x * CELL} ${TOP + (y + i) * CELL}h${s * CELL}`;
        if (d) parts.add('path', { d, class: 'e' });
      } else if (s > 2) parts.add('text', { x: LEFT + (x + s / 2) * CELL, y: TOP + (y + s / 2) * CELL + 5, class: `${c} strong middle`, style: 'stroke:none' }, s);
    }
    svg.set(frame, { width: a * CELL, height: b * CELL });
    svg.set(size, {}, `${a} wide, ${b} high`);
    const [x, y] = place();
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  });
  stage.numbers(() => `${chain().map((v, i, all) => (i === all.length - 2 ? `[e:${v}]` : v)).join(' → ')}`);
  const setA = (v) => { a = limit(Math.round(v), 3, WIDE); }, setB = (v) => { b = limit(Math.round(v), 3, HIGH); };
  stage.handle({
    at: place, to: (x, y) => { setA((x - LEFT) / CELL); setB((y - TOP) / CELL); },
    axes: [{ label: 'Width', min: 3, max: WIDE, step: 1, get: () => a, set: setA }, { label: 'Height', min: 3, max: HIGH, step: 1, get: () => b, set: setB }],
  });
  stage.choice({ label: 'How it is cut', options: ['Largest squares', 'Equal tiles'], get: () => (tiles ? 1 : 0), set: (i) => { tiles = i === 1; } });
  const put = (w, h, t) => () => { a = w; b = h; tiles = t; stage.update(); };
  return {
    checks: { first: () => a === 20 && b === 12, tiles: () => tiles && last() === 6 && Math.min(a, b) > 12, many: () => kinds() >= 5 },
    solve: { first: put(20, 12, false), tiles: put(30, 18, true), many: put(21, 13, false) },
  };
});
