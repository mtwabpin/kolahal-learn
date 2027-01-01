// A person walks in the shadow of a tree until the tips of both shadows are one. Then the small triangle lies inside the large one, and how often it goes in is how often the person goes into the tree.
visual('math-similar-shadow', (stage) => {
  const METER = 13, TREE = 56, GROUND = 206, YOU = 1.6, FAR = 19;
  const TREES = [8, 4.8], SUNS = [2.5, 1.25]; // meters of height, and meters of shadow for each meter
  let tree = 0, sun = 0, x = FAR;
  const seen = new Set(); // what was measured already, tree by tree
  const high = () => TREES[tree], k = () => SUNS[sun], end = () => high() * k(), place = () => end() - YOU * k();
  const meets = () => Math.abs(x - place()) < 1e-6;
  const walk = (v) => { x = limit(Math.round(v * 10) / 10, 1.5, FAR); if (Math.abs(x - place()) < (stage.held ? 0.45 : 0.049)) x = place(); };
  const X = (m) => TREE + m * METER, Y = (m) => GROUND - m * METER;

  const svg = stage.svg(360, 262, 'A tree and its shadow, and a person who walks in it');
  const big = svg.add('path', { class: 'd area plain' }), small = svg.add('path', { class: 'e area plain' });
  svg.add('line', { x1: 8, x2: 352, y1: GROUND, y2: GROUND, class: 'axis' });
  const dark = ['d', 'e'].map((c) => svg.add('path', { class: c, style: 'stroke-width:9;stroke-opacity:.5;stroke-linecap:butt' }));
  const rays = ['b', 'b'].map((c) => svg.add('line', { class: `${c} dashed` }));
  const crown = svg.add('path', { class: 'd area bold' }), trunk = svg.add('line', { class: 'd', style: 'stroke-width:7;stroke-linecap:butt' });
  const you = svg.group();
  you.add('path', { d: `M0 ${-YOU * METER + 6}V-8M0 -8L-4 0M0 -8L4 0M-5 -12H5`, class: 'e bold' });
  you.add('circle', { cx: 0, cy: -YOU * METER + 3.5, r: 3.5, class: 'e solid plain' });
  const light = svg.group();
  light.add('circle', { r: 9, class: 'b solid plain' });
  light.add('path', { d: Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return `M${round(13 * Math.cos(a), 1)} ${round(13 * Math.sin(a), 1)}L${round(18 * Math.cos(a), 1)} ${round(18 * Math.sin(a), 1)}`; }).join(''), class: 'b bold' });
  const tall = svg.add('text', { class: 'd strong', x: TREE - 46 });
  const spans = ['d', 'e'].map((c) => svg.add('path', { class: `${c} bold` })), words = ['d', 'e'].map((c) => svg.add('text', { class: `${c} strong middle` }));
  const grip = svg.group(); grip.add('circle', { r: 14, class: 'e halo' }); grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    if (meets() && !stage.held) seen.add(tree);
    const h = high(), e = end(), tip = x + YOU * k(), l = Math.hypot(k(), 1), on = meets();
    svg.show(big, on); svg.show(small, on);
    svg.set(big, { d: `M${X(0)} ${Y(h)}V${GROUND}H${X(e)}Z` });
    svg.set(small, { d: `M${X(x)} ${Y(YOU)}V${GROUND}H${X(tip)}Z` });
    svg.set(dark[0], { d: `M${X(0)} ${GROUND + 5}H${X(e)}` });
    svg.show(dark[1], tip > e + 0.01);
    svg.set(dark[1], { d: `M${X(Math.max(x, e))} ${GROUND + 5}H${X(tip)}` });
    svg.set(rays[0], { x1: X(0) - 30 * k() / l, y1: Y(h) - 30 / l, x2: X(e), y2: GROUND });
    svg.set(rays[1], { x1: X(x) - 30 * k() / l, y1: Y(YOU) - 30 / l, x2: X(tip), y2: GROUND });
    svg.show(rays[1], tip > e - 0.01);
    const t = Y(h);
    svg.set(crown, { d: `M${X(0)} ${t}c${h} ${h * 1.6} ${h * 2.6} ${h * 4} ${h * 3} ${h * 6}c0 ${h * 2.6} -${h * 1.4} ${h * 3} -${h * 3} ${h * 3}s-${h * 3} -${h * .4} -${h * 3} -${h * 3}c${h * .4} -${h * 2} ${h * 2} -${h * 4.4} ${h * 3} -${h * 6}z` });
    svg.set(trunk, { x1: X(0), x2: X(0), y1: GROUND, y2: t + h * 9 });
    svg.set(you.root, { transform: `translate(${X(x)} ${GROUND})` });
    svg.set(light.root, { transform: `translate(${X(0) - 30 * k() / l * 1.2} ${Y(TREES[0]) - 34 / l - 14})` });
    svg.set(tall, { x: 8, y: GROUND - 10 }, seen.has(tree) ? `${say(h)} m` : '? m');
    for (const [i, from] of [[0, 0], [1, x]]) {
      const y = GROUND + (i ? 20 : 42);
      svg.show(spans[i], on); svg.show(words[i], on);
      svg.set(spans[i], { d: `M${X(from)} ${y}H${X(e)}M${X(from)} ${y - 4}v8M${X(e)} ${y - 4}v8` });
    }
    svg.set(words[0], { x: X(e * 0.42), y: GROUND + 47 }, `${say(e)} m`);
    svg.set(words[1], { x: X(e) + 26, y: GROUND + 25 }, `${say(e - x)} m`);
    svg.set(grip.root, { transform: `translate(${X(x)} ${Y(YOU) - 18})` });
  });
  stage.numbers(() => {
    if (meets()) return `${say(end())} ÷ ${say(end() - x)} = **${say(high() / YOU)}** | [d:tree] = ${say(high() / YOU)} · 1.6 m = **${say(high())} m**`;
    const off = x + YOU * k() - end();
    return off > 0 ? `[e:Your shadow] sticks out by ${say(off, 1)} m` : '[e:Your shadow] is lost in the shadow of the [d:tree]';
  });
  stage.handle({ at: () => [X(x), Y(YOU) - 18], to: (px) => walk((px - TREE) / METER), way: 'sideways', axes: [{ label: 'You: meters from the tree', min: 1.5, max: FAR, step: 0.1, get: () => round(x, 1), set: walk }] });
  stage.choice({ label: 'Sun', options: ['Low sun', 'High sun'], get: () => sun, set: (v) => { sun = v; } });
  stage.choice({ label: 'Tree', options: ['This tree', 'Another tree'], get: () => tree, set: (v) => { tree = v; } });
  const go = (t, s) => () => { [tree, sun] = [t, s]; x = place(); stage.update(); };
  return {
    checks: { tips: () => !stage.held && meets() && tree === 0 && sun === 0, later: () => !stage.held && meets() && tree === 0 && sun === 1, other: () => !stage.held && meets() && tree === 1 },
    solve: { tips: go(0, 0), later: go(0, 1), other: go(1, 1) },
  };
});
