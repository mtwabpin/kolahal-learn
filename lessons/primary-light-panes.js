// Three panes to lay over a window: a clear one, a milky one and a sheet of cardboard. What is behind stays sharp, turns into a blur, or is gone. Below, what light does in the pane.
visual('primary-light-panes', (stage) => {
  const W = 360, H = 328, WIN = { x: 8, y: 6, w: 344, h: 168 }, HALF = 37, SHELF = 220, RAYS = 296;
  const cat = [76, 122], bird = [184, 50], flower = [294, 116];
  const panes = [
    { name: 'clear', color: 'a', x: 64, y: SHELF }, { name: 'milky', color: 'd', x: 180, y: SHELF }, { name: 'cardboard', color: 'f', x: 296, y: SHELF },
  ];
  const [clear, milky, board] = panes;
  const homes = panes.map((p) => p.x);
  let last = clear, carried = null;
  const over = (p, [x, y], room = 15) => Math.abs(p.x - x) <= room && Math.abs(p.y - y) <= room;
  /** Whether a pane covers any of a thing that reaches 22 units around its middle. */
  const meets = (p, q) => Math.abs(p.x - q.x) < 2 * HALF + 2 && Math.abs(p.y - q.y) < 2 * HALF + 2;
  const touches = (p, [x, y]) => Math.abs(p.x - x) < HALF + 22 && Math.abs(p.y - y) < HALF + 22;

  const id = `panes${Stage.panes = (Stage.panes ?? 0) + 1}`;
  const svg = stage.svg(W, H, 'A window with a cat, a bird and a flower behind it. Below it lie a clear pane, a milky pane and a piece of cardboard');
  const defs = svg.add('defs');
  const filter = svg.add('filter', { id: `${id}-blur`, x: '-20%', y: '-20%', width: '140%', height: '140%' });
  filter.append(svg.add('feGaussianBlur', { stdDeviation: 9 }));
  const windowCut = svg.add('clipPath', { id: `${id}-win` }), paneCut = svg.add('clipPath', { id: `${id}-pane` }), paneRect = svg.add('rect', { width: 2 * HALF, height: 2 * HALF, rx: 8 });
  windowCut.append(svg.add('rect', { x: WIN.x, y: WIN.y, width: WIN.w, height: WIN.h, rx: 10 }));
  paneCut.append(paneRect);
  defs.append(filter, windowCut, paneCut);

  /** What is outside the window. */
  function outside(g) {
    g.add('rect', { x: WIN.x, y: WIN.y, width: WIN.w, height: WIN.h, class: 'plain', style: 'fill:var(--card)' });
    g.add('rect', { x: WIN.x, y: WIN.y, width: WIN.w, height: WIN.h, class: 'a area plain' });
    g.add('path', { d: `M${WIN.x} 142q90 -18 180 -2t170 -4V180H${WIN.x}Z`, class: 'd solid plain', style: 'fill-opacity:.55' });
    g.add('circle', { cx: 318, cy: 36, r: 14, class: 'b solid plain' });
    const c = g.group({ transform: `translate(${cat.join(' ')})` }), ink = { class: 'plain', style: 'fill:var(--text)' };
    c.add('path', { d: 'M-14 26q-2 -22 8 -26h12q10 4 8 26Z', ...ink });
    c.add('path', { d: 'M-13 -6L-12 -25L-4 -18H4L12 -25L13 -6Q10 5 0 5Q-10 5 -13 -6Z', ...ink });
    c.add('path', { d: 'M13 22q14 2 12 -14', class: 'bold', style: 'stroke:var(--text);stroke-width:5' });
    for (const x of [-5, 5]) c.add('circle', { cx: x, cy: -8, r: 2.6, class: 'b solid plain' });
    const b = g.group({ transform: `translate(${bird.join(' ')})` });
    b.add('path', { d: 'M19 -10L28 -6L18 -4Z', class: 'b solid plain' });
    b.add('path', { d: 'M-11 -2L-27 -11L-25 4Z', class: 'c solid plain' });
    b.add('ellipse', { cy: 2, rx: 15, ry: 11, class: 'c solid plain' });
    b.add('circle', { cx: 12, cy: -8, r: 8.5, class: 'c solid plain' });
    b.add('path', { d: 'M-2 -6Q-15 -30 -21 -24Q-20 -6 6 2Z', class: 'c solid', style: 'stroke:var(--card)' });
    b.add('circle', { cx: 14, cy: -10, r: 1.9, class: 'plain', style: 'fill:var(--card)' });
    const f = g.group({ transform: `translate(${flower.join(' ')})` });
    f.add('path', { d: 'M0 0V34M0 24q12 -2 13 -12M0 28q-12 -2 -13 -12', class: 'd heavy' });
    for (let k = 0; k < 6; k++) f.add('circle', { cx: 12 * Math.sin(k * TAU / 6), cy: -8 - 12 * Math.cos(k * TAU / 6), r: 7.5, class: 'b solid', style: 'stroke:var(--card)' });
    f.add('circle', { cy: -8, r: 6.5, class: 'c solid plain' });
  }
  const scene = svg.group({ 'clip-path': `url(#${id}-win)` });
  outside(scene);
  const veil = svg.group({ 'clip-path': `url(#${id}-pane)` }), veil2 = veil.group({ 'clip-path': `url(#${id}-win)` }), soft = veil2.group({ filter: `url(#${id}-blur)` });
  outside(soft);
  veil2.add('rect', { x: 0, y: 0, width: W, height: H, class: 'plain', style: 'fill:var(--text);fill-opacity:.1' });
  svg.add('rect', { x: WIN.x, y: WIN.y, width: WIN.w, height: WIN.h, rx: 10, class: 'f heavy' });
  const sheets = [milky, clear, board].map((p) => {
    const g = svg.group(), face = { x: -HALF, y: -HALF, width: 2 * HALF, height: 2 * HALF, rx: 8 };
    if (p === board) {
      g.add('rect', { ...face, class: 'plain', style: 'fill:var(--card)' });
      g.add('rect', { ...face, class: 'f solid bold', style: 'fill-opacity:.75' });
    } else g.add('rect', { ...face, class: `${p.color} bold`, style: p === milky ? 'fill:var(--text);fill-opacity:.07' : 'fill:var(--text);fill-opacity:.01' });
    if (p === clear) g.add('path', { d: `M${-HALF + 8} ${-HALF + 22}l14 -14M${-HALF + 8} ${-HALF + 34}l26 -26`, class: 'a' });
    const label = g.add('text', { y: HALF - 8, class: p === board ? 'middle on' : `middle strong ${p.color}` }, p.name);
    return { p, g, label };
  });
  const front = svg.group();
  // Below, from the side: light comes from the left and meets the pane that was moved last.
  const PANE = 180, rows = [-20, -10, 0, 10, 20];
  const rayIn = rows.map(() => svg.arrow('b bold')), rayOut = Array.from({ length: 15 }, () => svg.arrow('b'));
  const side = svg.add('rect', { x: PANE - 5, y: RAYS - 27, width: 10, height: 54, rx: 4 });
  svg.add('text', { x: 8, y: RAYS + 5 }, 'light');
  const word = svg.add('text', { x: W - 4, y: RAYS + 5, class: 'end strong' });

  function draw() {
    svg.set(paneRect, { x: milky.x - HALF, y: milky.y - HALF });
    for (const { p, g, label } of sheets) {
      svg.set(g.root, { transform: `translate(${round(p.x, 1)} ${round(p.y, 1)})` });
      // The one that was moved last lies on top, and only its name is read.
      if (p === last && g.root.nextSibling !== front.root) front.root.before(g.root);
      svg.show(label, p === last || !panes.some((q) => q !== p && meets(p, q)));
    }
    rows.forEach((y, i) => rayIn[i].to(52, RAYS + y, PANE - 7, RAYS + y, 8));
    rayOut.forEach((a) => a.show(false));
    if (last === clear) rows.forEach((y, i) => { rayOut[i].head.setAttribute('class', 'b bold solid'); rayOut[i].line.setAttribute('class', 'b bold'); rayOut[i].to(PANE + 7, RAYS + y, 272, RAYS + y, 8); });
    if (last === milky) {
      // Each ray goes on in three ways. Together they go everywhere.
      const ways = [[-46, 20, 0], [38, -24, 4], [-30, 52, -8], [22, -40, 8], [44, -18, -2]];
      rows.forEach((y, i) => ways[i].forEach((deg, k) => { const t = deg / 360 * TAU, l = 50 + 6 * k; rayOut[i * 3 + k].to(PANE + 7, RAYS + y, PANE + 7 + l * Math.cos(t), limit(RAYS + y + l * Math.sin(t), RAYS - 31, RAYS + 31), 7); }));
    }
    svg.set(side, { class: last === clear ? 'a area' : last === milky ? 'd area' : 'f solid plain' });
    svg.set(word, {}, last === clear ? 'straight on' : last === milky ? 'all ways' : 'stopped');
  }
  // Let go below the window, a pane goes back to its place. Over the window there is one pane at a place: another one there goes back.
  const home = (p) => { [p.x, p.y] = [homes[panes.indexOf(p)], SHELF]; };
  stage.again.push(() => {
    if (!carried || stage.held) return;
    if (carried.y > WIN.y + WIN.h - 8) home(carried);
    for (const q of panes) if (q !== carried && meets(q, carried)) home(q);
    carried = null;
    draw();
  });
  stage.drawn(draw);
  for (const p of panes) {
    const put = (x, y) => { [p.x, p.y] = [limit(x, HALF + 4, W - HALF - 4), limit(y, HALF + 4, SHELF)]; last = p; if (stage.held) carried = p; };
    stage.handle({
      at: () => [p.x, p.y], to: put,
      axes: [
        { label: `${p.name}, from left to right`, min: HALF + 4, max: W - HALF - 4, step: 4, get: () => p.x, set: (x) => put(x, p.y), say: (n) => `${Math.round(n / W * 100)}%` },
        { label: `${p.name}, from the top down`, min: HALF + 4, max: SHELF, step: 4, get: () => p.y, set: (y) => put(p.x, y), say: (n) => (n > 190 ? 'on the shelf' : `${Math.round(n / 190 * 100)}% of the window`) },
      ],
    });
    Object.assign(stage.parts.at(-1).box.style, { width: '72px', height: '72px', margin: '-36px 0 0 -36px', borderRadius: '12px' });
  }
  const solve = (p, [x, y]) => () => { [p.x, p.y] = [x, Math.min(y, SHELF)]; last = p; stage.update(); };
  return {
    checks: {
      sharp: () => !stage.held && over(clear, flower) && !touches(milky, flower) && !touches(board, flower),
      blur: () => !stage.held && over(milky, cat) && !touches(board, cat),
      hidden: () => !stage.held && over(board, bird),
    },
    solve: { sharp: solve(clear, [flower[0], flower[1]]), blur: solve(milky, cat), hidden: solve(board, bird) },
  };
});
