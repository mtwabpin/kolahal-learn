// A post and a tree in the same sunlight. Shadow divided by height is the same number for both, and the height of the sun decides which.
visual('math-proportion-shadow', (stage) => {
  const METER = 20, GROUND = 236, TREE = 80, POST = 268, TALL = 6, SUN = 74;
  let post = 1, k = 1.5, known = false; // the post's height in meters, the meters of shadow for each meter, and whether the tree's height was seen
  const setPost = (v) => { post = limit(Math.round(v * 2) / 2, 1, 3); }, setK = (v) => { k = limit(Math.round(v * 4) / 4, 0.5, 1.5); };
  /** A finger has little room between two places of a low sun, so 1 and 1.5, which the tasks ask for, hold from further away. */
  const pullK = (v) => setK(Math.abs(v - 1) < 0.18 ? 1 : v > 1.36 ? 1.5 : v > 1 ? 1.25 : v);
  const top = (h) => GROUND - h * METER, tip = (x, h) => x + k * h * METER;
  /** The sun on its arc around the top of the tree: against the direction of the light. */
  const sun = () => { const l = Math.hypot(k, 1); return [TREE - SUN * k / l, top(TALL) - SUN / l]; };

  const svg = stage.svg(360, 268, 'A tree and a post on level ground, with the sun on the left and the shadows of both on the right');
  svg.add('line', { x1: 8, x2: 360, y1: GROUND, y2: GROUND, class: 'axis' });
  const shadows = ['d', 'e'].map((color) => svg.add('path', { class: color, style: 'stroke-width:9;stroke-opacity:.45;stroke-linecap:butt' }));
  const rays = svg.add('path', { class: 'b dashed' });
  svg.add('path', { d: `M${TREE} ${GROUND}V${top(TALL) + 40}`, class: 'd', style: 'stroke-width:8;stroke-linecap:butt' });
  svg.add('path', { d: `M${TREE} ${top(TALL)}c6 12 17 34 22 50c6 17 -6 25 -22 25s-28 -8 -22 -25c5 -16 16 -38 22 -50z`, style: 'fill:var(--card);stroke:none' });
  svg.add('path', { d: `M${TREE} ${top(TALL)}c6 12 17 34 22 50c6 17 -6 25 -22 25s-28 -8 -22 -25c5 -16 16 -38 22 -50z`, class: 'd area bold' });
  const pole = svg.add('path', { class: 'e', style: 'stroke-width:5;stroke-linecap:butt' });
  const treeHigh = svg.add('text', { x: TREE, y: top(TALL) + 56, class: 'd strong middle' });
  const treeLong = svg.add('text', { y: GROUND + 23, class: 'd strong middle' }), postLong = svg.add('text', { y: GROUND + 23, class: 'e strong middle' });
  const postHigh = svg.add('text', { x: POST, class: 'e strong middle' });
  const grips = ['b', 'e'].map((color) => { const g = svg.group(); if (color === 'e') g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: color === 'b' ? 11 : 8, class: `${color} grip` }); return g; });
  grips[0].add('path', { d: Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return `M${round(15 * Math.cos(a), 1)} ${round(15 * Math.sin(a), 1)}L${round(20 * Math.cos(a), 1)} ${round(20 * Math.sin(a), 1)}`; }).join(''), class: 'b bold' });
  stage.drawn(() => {
    if (k === 1 && !stage.held) known = true;
    const [x, y] = sun(), l = Math.hypot(k, 1);
    svg.set(shadows[0], { d: `M${TREE} ${GROUND + 5}H${tip(TREE, TALL)}` });
    svg.set(shadows[1], { d: `M${POST} ${GROUND + 5}H${tip(POST, post)}` });
    svg.set(rays, { d: `M${x} ${y}L${tip(TREE, TALL)} ${GROUND}M${POST - 46 * k / l} ${top(post) - 46 / l}L${tip(POST, post)} ${GROUND}` });
    svg.set(pole, { d: `M${POST} ${GROUND}V${top(post)}` });
    svg.set(treeHigh, null, known ? `${TALL} m` : '? m');
    svg.set(treeLong, { x: (TREE + tip(TREE, TALL)) / 2 }, `${say(k * TALL)} m`);
    svg.set(postLong, { x: (POST + tip(POST, post)) / 2 }, `${say(k * post)} m`);
    svg.set(postHigh, { y: top(post) - 20 }, `${say(post)} m`);
    svg.set(grips[0].root, { transform: `translate(${x} ${y})` });
    svg.set(grips[1].root, { transform: `translate(${POST} ${top(post)})` });
  });
  stage.numbers(() => `Shadow ÷ height: | [e:post] ${say(k * post)} ÷ ${say(post)} = **${say(k)}** | [d:tree] ${say(k * TALL)} ÷ ${known ? TALL : '?'} = **${say(k)}**`);
  stage.handle({ at: sun, to: (x, y) => { const dy = top(TALL) - y; pullK(dy < 1 ? 1.5 : Math.max(0, TREE - x) / dy); },
    axes: [{ label: 'The sun: meters of shadow for each meter of height', min: 0.5, max: 1.5, step: 0.25, get: () => k, set: setK }] });
  stage.handle({ at: () => [POST, top(post)], to: (x, y) => setPost((GROUND - y) / METER), way: 'upright',
    axes: [{ label: 'The height of the post', min: 1, max: 3, step: 0.5, get: () => post, set: setPost, say: (v) => `${say(v)} meters, its shadow ${say(k * v)} meters` }] });
  const set = (h, s) => () => { [post, k] = [h, s]; stage.update(); };
  return {
    checks: { double: () => !stage.held && post === 2 && k === 1.5, equal: () => !stage.held && k === 1, low: () => !stage.held && known && k === 1.5 },
    solve: { double: set(2, 1.5), equal: set(2, 1), low: () => { known = true; set(2, 1.5)(); } },
    // The film shows the sun high once more before it goes down. Part 0 is the sun.
    film: { low: async (film) => { await film.set(0, 1); await film.wait(0.8); await film.set(0, 1.5); } },
  };
});
