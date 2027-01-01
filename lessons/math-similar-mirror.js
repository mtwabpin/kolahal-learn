// A mirror on the ground, a tree, and an eye. The line of sight leaves the mirror at the angle at which it came, so the place where the eye stands says which height of the tree is in the mirror.
visual('math-similar-mirror', (stage) => {
  const METER = 20, TREE = 44, GROUND = 196, EYE = 1.6, HIGH = 6.4, NEST = 3.2;
  let mirror = 8, x = 13; // meters from the tree
  let found = false;
  const near = () => x - mirror, seen = () => EYE * mirror / near(); // the height on the tree's line that the eye sees in the mirror
  const on = (h) => Math.abs(seen() - h) < 1e-6;
  function walk(v) {
    x = limit(Math.round(v * 10) / 10, mirror + 0.5, 15);
    for (const h of [HIGH, NEST]) if (Math.abs(x - mirror - EYE * mirror / h) < (stage.held ? 0.13 : 0.049)) x = mirror + EYE * mirror / h;
  }
  const push = (v) => { mirror = limit(Math.round(v / 0.4) * 0.4, 3.2, 8.8); x = Math.max(x, mirror + 0.5); };
  const X = (m) => TREE + m * METER, Y = (m) => GROUND - m * METER;

  const svg = stage.svg(360, 252, 'A tree on the left, a mirror on the ground, and a person on the right who looks into it');
  const big = svg.add('path', { class: 'd area plain' }), small = svg.add('path', { class: 'e area plain' });
  svg.add('line', { x1: 8, x2: 352, y1: GROUND, y2: GROUND, class: 'axis' });
  const t = Y(HIGH);
  svg.add('path', { d: `M${TREE} ${GROUND}V${t + 84}`, class: 'd', style: 'stroke-width:8;stroke-linecap:butt' });
  svg.add('path', { d: `M${TREE} ${t}c8 12 22 32 24 52c0 24 -10 34 -24 34s-24 -10 -24 -34c2 -20 16 -40 24 -52z`, class: 'd area bold' });
  svg.add('path', { d: `M${TREE - 9} ${Y(NEST) - 3}q9 13 18 0z`, class: 'b solid' });
  const ray = svg.add('path', { class: 'b bold' }), spot = svg.add('circle', { r: 5, class: 'b dot' });
  const arcs = svg.add('path', { class: 'b' });
  const glass = svg.add('line', { y1: GROUND, y2: GROUND, class: 'a', style: 'stroke-width:7;stroke-linecap:butt' });
  const body = svg.add('path', { class: 'e bold' });
  const tall = svg.add('text', { x: TREE + 30, y: t + 12, class: 'd strong' });
  const words = ['d', 'e'].map((c) => svg.add('text', { y: GROUND + 20, class: `${c} strong middle` }));
  const grips = [['a', 1], ['e', 1]].map(([c]) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  stage.drawn(() => {
    if (on(HIGH) && !stage.held) found = true;
    const h = seen(), m = X(mirror), tree = h <= HIGH + 1e-6, up = Math.min(h, 9), at = X(mirror - mirror * up / h);
    svg.show(big, tree); svg.show(small, tree);
    svg.set(big, { d: `M${TREE} ${Y(up)}V${GROUND}H${m}Z` });
    svg.set(small, { d: `M${X(x)} ${Y(EYE)}V${GROUND}H${m}Z` });
    svg.set(ray, { d: `M${X(x)} ${Y(EYE)}L${m} ${GROUND}L${at} ${Y(up)}` });
    svg.show(spot, tree);
    svg.set(spot, { cx: TREE, cy: Y(h) });
    const a = Math.atan2(EYE, near()), r = 24, c = round(r * Math.cos(a), 1), s = round(r * Math.sin(a), 1);
    svg.set(arcs, { d: `M${m + r} ${GROUND}A${r} ${r} 0 0 0 ${m + c} ${GROUND - s}M${m - r} ${GROUND}A${r} ${r} 0 0 1 ${m - c} ${GROUND - s}` });
    svg.set(glass, { x1: m - 8, x2: m + 8 });
    svg.set(body, { d: `M${X(x)} ${Y(EYE)}V${GROUND - 12}M${X(x)} ${GROUND - 12}l-5 12M${X(x)} ${GROUND - 12}l5 12M${X(x) - 6} ${GROUND - 19}h12` });
    svg.show(tall, tree); // the line to the sky would go through it
    svg.set(tall, null, found ? `${say(HIGH)} m` : '? m');
    svg.set(words[0], { x: (TREE + m) / 2 - 10 }, `${say(mirror)} m`);
    svg.set(words[1], { x: Math.min(336, Math.max((X(x) + m) / 2, m + 34)) }, `${say(near())} m`);
    svg.set(grips[0].root, { transform: `translate(${m} ${GROUND + 34})` });
    svg.set(grips[1].root, { transform: `translate(${X(x)} ${Y(EYE)})` });
  });
  const shows = () => { const h = seen(); return h > HIGH + 1e-6 ? 'the sky above the tree' : on(HIGH) ? 'the **top of the tree**' : on(NEST) ? 'the **nest**' : h > 2.3 ? 'leaves' : 'the trunk'; };
  stage.numbers(() => `In the [a:mirror]: ${shows()} | ${say(mirror)} ÷ ${say(near())} ${is(mirror / near())}${on(HIGH) || on(NEST) ? ` | ${say(mirror / near())} · 1.6 m = **${say(seen())} m**` : ''}`);
  stage.handle({ at: () => [X(mirror), GROUND + 34], to: (px) => push((px - TREE) / METER), way: 'sideways', axes: [{ label: 'The mirror: meters from the tree', min: 3.2, max: 8.8, step: 0.4, get: () => mirror, set: push }] });
  stage.handle({ at: () => [X(x), Y(EYE)], to: (px) => walk((px - TREE) / METER), way: 'sideways', axes: [{ label: 'You: meters from the tree', min: 3.7, max: 15, step: 0.1, get: () => round(x, 1), set: walk }] });
  const go = (m, h) => () => { mirror = m; x = m + EYE * m / h; stage.update(); };
  return {
    checks: { top: () => !stage.held && on(HIGH), nearer: () => !stage.held && mirror < 6.3 && on(HIGH), nest: () => !stage.held && on(NEST) },
    solve: { top: go(8, HIGH), nearer: go(6, HIGH), nest: go(6, NEST) },
  };
});
