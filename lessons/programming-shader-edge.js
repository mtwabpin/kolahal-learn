// An edge between two colors: a finger pulls its two ends apart, in the curve of smoothstep that lies under the picture.
visual('programming-shader-edge', (stage) => {
  const W = 360, TOP = 92, LOW = 196, HIGH = 112, H = 292, LINE = 120, GAP = 10; // the curve is 0 at LOW and 1 at HIGH
  let from = 140, to = 260, soft = true;
  const part = (x) => limit((x - from) / (to - from), 0, 1), share = (x) => { const u = part(x); return soft ? u * u * (3 - 2 * u) : u; };

  const svg = stage.svg(W, H, 'A strip that goes from one color to another, under it the curve of how much of the second one is in it, and the code');
  const back = svg.group(), over = svg.group();
  const { still, write, glsl } = stage.code(svg);
  // Here the numbers of the code are only read: what is pulled is the edge.
  const A = still('from', 'a', () => from), B = still('to', 'b', () => to), WIDE = still('wide', 'e', () => to - from);
  const rows = () => (soft
    ? [['float x = p.x;'], ['half t = smoothstep(', A, ', ', B, ', x);'], ['return mix(blue, gold, t);']]
    : [['half t = (p.x - ', A, ') / ', WIDE, ';'], ['t = clamp(t, 0.0, 1.0);'], ['return mix(blue, gold, t);']]);
  const source = () => `vec4 blue, gold;\nvec4 shade(vec2 p) {\n${glsl(rows())}\n}\nvec3 color(vec2 p) { blue = vec4(mix(card, a, .75), 1.); gold = vec4(b / max(b.r, max(b.g, b.b)), 1.); return shade(p).rgb; }`;
  let shown = source();
  const paint = stage.shader({ height: TOP, values: { from, to, wide: to - from, a: 'a', b: 'b', card: 'card' }, code: shown });
  for (const y of [LOW, HIGH]) back.add('line', { x1: 0, x2: W, y1: y, y2: y, class: 'grid' });
  back.add('text', { x: 2, y: HIGH + 15 }, 't = 1');
  back.add('text', { x: W - 2, y: LOW - 6, class: 'end' }, 't = 0');
  back.add('line', { x1: LINE, x2: LINE, y1: 0, y2: LOW, style: 'stroke:var(--text)', class: 'dashed' });
  back.add('text', { x: LINE + 5, y: HIGH - 6, style: 'fill:var(--text)' }, `x = ${LINE}`);
  const ends = [back.add('line', { y1: 0, y2: LOW, class: 'a dashed' }), back.add('line', { y1: 0, y2: HIGH, class: 'b dashed' })];
  const curve = over.add('path', { class: 'e bold' }), spot = over.add('circle', { cx: LINE, r: 5, class: 'dot' });
  const grips = [['a', LOW], ['b', HIGH]].map(([c, cy]) => [over.add('circle', { cy, r: 14, class: `${c} halo` }), over.add('circle', { cy, r: 8, class: `${c} grip` })]);

  function draw() {
    const now = source();
    if (now !== shown) paint.code(shown = now);
    paint.set({ from, to, wide: to - from });
    const Y = (t) => LOW + (HIGH - LOW) * t;
    svg.set(curve, { d: `M0 ${LOW}H${from}${soft ? `C${from + (to - from) / 3} ${LOW} ${to - (to - from) / 3} ${HIGH} ${to} ${HIGH}` : `L${to} ${HIGH}`}H${W}` });
    svg.set(spot, { cy: Y(share(LINE)) });
    [from, to].forEach((x, i) => { svg.set(ends[i], { x1: x, x2: x }); for (const g of grips[i]) svg.set(g, { cx: x }); });
    write(221, rows(), 28);
  }
  stage.drawn(draw);
  const low = (x) => { from = limit(snap(x, 10), 0, to - GAP); }, high = (x) => { to = limit(snap(x, 10), from + GAP, W); };
  stage.handle({ at: () => [from, LOW], to: low, way: 'sideways', axes: [{ label: 'Where the edge begins', min: 0, max: W - GAP, step: 10, get: () => from, set: low }] });
  stage.handle({ at: () => [to, HIGH], to: high, way: 'sideways', axes: [{ label: 'Where the edge ends', min: GAP, max: W, step: 10, get: () => to, set: high }] });
  stage.numbers(() => `At x = ${LINE}: **t ${is(share(LINE))}** | ${say((1 - share(LINE)) * 100, 0)}% [a:blue], ${say(share(LINE) * 100, 0)}% [b:gold]`);
  stage.choice({ label: 'How it goes from one to the other', options: ['Smooth', 'Straight'], get: () => (soft ? 0 : 1), set: (i) => { soft = i === 0; } });
  return {
    checks: { hard: () => to - from === GAP, wide: () => from === 0 && to === W, half: () => from + to === LINE * 2 && to - from >= 100 },
    solve: {
      hard: () => { from = 190; to = 200; stage.update(); },
      wide: () => { from = 0; to = W; stage.update(); },
      half: () => { from = 40; to = 200; stage.update(); },
    },
  };
});
