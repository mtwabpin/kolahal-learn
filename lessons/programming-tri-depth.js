// Two triangles, painted one after the other into the same pixels. With a depth kept for each pixel, the order doesn't matter, and they can even pass through each other.
visual('programming-tri-depth', (stage) => {
  const S = 20, COLS = 18, ROWS = 8, W = 360, TOP = 196, D = 10, ROW = 4; // depth 1 is near, 10 is far
  const RED = [[40, 156], [320, 156], [180, 4]], BLUE = [[24, 20], [336, 20], [180, 150]], DEPTH = 5;
  const ends = [7, 9], LEFT = 30, RIGHT = 330;
  let compare = 0, order = 0; // order 0: red first
  const middle = (i) => (i + 0.5) * S, Y = (d) => TOP + (D - d) * 10;
  const inside = (t, x, y) => { const s = t.map((p, i) => { const q = t[(i + 1) % 3]; return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); }); return s.every((v) => v > 0) || s.every((v) => v < 0); };
  const cards = [{ covers: (x, y) => inside(RED, x, y), depth: () => DEPTH }, { covers: (x, y) => inside(BLUE, x, y), depth: (x) => ends[0] + (ends[1] - ends[0]) * (x - LEFT) / (RIGHT - LEFT) }];
  /** What a pixel has at the end: which triangle (0 red, 1 blue) and its depth. This is the whole of a depth buffer. */
  const pixel = (x, y) => {
    let kept = Infinity, who = -1;
    for (const k of order ? [1, 0] : [0, 1]) {
      if (!cards[k].covers(x, y)) continue;
      const d = cards[k].depth(x);
      if (!compare || d < kept) { kept = d; who = k; }
    }
    return { who, kept };
  };
  /** How many of the pixels that both cover show red, and how many blue. */
  const shared = () => { const n = [0, 0]; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const p = [middle(c), middle(r)]; if (cards.every((t) => t.covers(...p))) n[pixel(...p).who]++; } return n; };

  const svg = stage.svg(W, 304, 'Above, a picture of pixels with a red and a blue triangle. Below, one row of it seen from above, with the depth of both');
  const fills = ['c', 'a'].map((k) => svg.add('path', { class: `${k} solid plain`, style: 'fill-opacity:.75' }));
  let lines = '';
  for (let c = 0; c <= COLS; c++) lines += `M${c * S} 0V${ROWS * S}`;
  for (let r = 0; r <= ROWS; r++) lines += `M0 ${r * S}H${W}`;
  svg.add('path', { d: lines, class: 'grid' });
  for (const [t, k] of [[RED, 'c'], [BLUE, 'a']]) svg.add('path', { d: `M${t.join('L')}Z`, class: k });
  svg.add('rect', { x: 1, y: ROW * S, width: W - 2, height: S, style: 'stroke:var(--text)', class: 'bold' });
  svg.add('text', { x: 180, y: TOP - 15, class: 'middle' }, 'far away');
  svg.add('text', { x: 180, y: 302, class: 'middle' }, 'near: you look from here');
  let bars = '';
  for (let c = 0; c < COLS; c++) bars += `M${middle(c)} ${Y(D) - 4}V${Y(1) + 2}`;
  svg.add('path', { d: bars, class: 'grid' });
  const red = svg.add('line', { x1: 40, x2: 320, y1: Y(DEPTH), y2: Y(DEPTH), class: 'c' }), blue = svg.add('line', { x1: LEFT, x2: RIGHT, class: 'a' });
  const kept = ['c', 'a'].map((k) => svg.add('path', { class: k, style: 'stroke-width:9' }));
  const grips = ends.map(() => ['halo', 'grip'].map((k) => svg.add('circle', { r: k === 'halo' ? 14 : 8, class: `a ${k}` })));

  function draw() {
    const d = ['', ''], keep = ['', ''];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const { who, kept: at } = pixel(middle(c), middle(r));
      if (who < 0) continue;
      d[who] += `M${c * S} ${r * S}h${S}v${S}h${-S}z`;
      if (r === ROW) keep[who] += `M${middle(c)} ${round(Y(at), 1)}h.01`;
    }
    fills.forEach((e, i) => svg.set(e, { d: d[i] || 'M-9 -9' }));
    kept.forEach((e, i) => svg.set(e, { d: keep[i] || 'M-99 -99' }));
    svg.set(blue, { y1: Y(ends[0]), y2: Y(ends[1]) });
    grips.forEach((pair, i) => { for (const g of pair) svg.set(g, { cx: i ? RIGHT : LEFT, cy: Y(ends[i]) }); });
  }
  stage.drawn(draw);
  ends.forEach((_, i) => {
    const put = (v) => { ends[i] = limit(snap(v, 0.5), 1, D); };
    stage.handle({ at: () => [i ? RIGHT : LEFT, Y(ends[i])], way: 'upright', to: (x, y) => put(D - (y - TOP) / 10), axes: [{ label: `Depth of the blue triangle's ${i ? 'right' : 'left'} end`, min: 1, max: D, step: 0.5, get: () => ends[i], set: put }] });
  });
  stage.choice({ label: 'What a pixel does', options: ['The last one stays', 'The nearer one stays'], get: () => compare, set: (v) => { compare = v; } });
  stage.choice({ label: 'The order of painting', options: ['Red first', 'Blue first'], get: () => order, set: (v) => { order = v; } });
  stage.numbers(() => { const [r, b] = shared(); return `Where both are: [c:${r} red] | [a:${b} blue]`; });
  return {
    checks: {
      compare: () => !stage.held && compare === 1,
      swap: () => !stage.held && compare === 1 && order === 1,
      through: () => !stage.held && compare === 1 && Math.min(...shared()) > 0,
    },
    solve: {
      compare: () => { compare = 1; stage.update(); },
      swap: () => { compare = 1; order = 1; stage.update(); },
      through: () => { compare = 1; ends[0] = 2; ends[1] = 8; stage.update(); },
    },
  };
});
