// Three plants in the shade of a tree, each with a seed of another form. A finger sends the wind, a fox or a bird past them,
// and each takes along only the seed that is made for it. In the sun it sprouts.
visual('primary-plant-seeds-travel', (stage) => {
  const GROUND = 232, SHADE = 176, FROM = 34, TO = 310;
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  // at: where the plant stands. ride: how far the seed goes with what takes it. rider: 0 the wind, 1 the fox, 2 the bird.
  const SEEDS = [{ name: 'dandelion', at: 56, ride: 152, high: 168 }, { name: 'burr', at: 102, ride: 150, high: 184 }, { name: 'berry', at: 148, ride: 156, high: 160 }];
  const RIDERS = ['The wind', 'The fox', 'The bird'];
  let rider, x, state, said, time = 0;
  const reset = () => { [rider, x, said] = [0, FROM, '']; state = SEEDS.map(() => 'plant'); };
  reset();
  const lands = (i) => SEEDS[i].at + SEEDS[i].ride;

  /** The rider goes to [next], and takes or loses a seed on the way. */
  function go(next) {
    x = limit(next, FROM, TO);
    const s = SEEDS[rider];
    if (state[rider] === 'plant' && x >= s.at) { state[rider] = 'ride'; said = ['**The dandelion seed** flies with the wind', '**The burr** hooks into the fur', 'The bird eats **the berry**'][rider]; }
    if (state[rider] === 'ride' && x < s.at) state[rider] = 'plant';
    if (state[rider] === 'ride' && x >= lands(rider)) { state[rider] = 'down'; said = ['The wind drops it. **It lies in the sun**', 'The burr falls off. **It lies in the sun**', 'The seed comes out again. **It lies in the sun**'][rider]; }
  }

  // ---- The picture ----

  const svg = stage.svg(360, 290, 'A large tree with three small plants in its shade, and open ground in the sun');
  svg.add('path', { d: `M0 ${GROUND}H360V290H0Z`, class: 'b plain', style: fill('warn', 24) });
  svg.add('path', { d: `M0 ${GROUND}H${SHADE}L${SHADE - 14} 290H0Z`, class: 'f plain', style: fill('muted', 42) });
  const clip = 'primary-seeds-tree', cut = svg.add('clipPath', { id: clip }), tree = svg.group({ 'clip-path': `url(#${clip})` }); // the tree is larger than the picture
  cut.append(svg.add('rect', { x: 0, y: 0, width: 360, height: 290 }));
  tree.add('path', { d: `M12 ${GROUND + 4}V70`, class: 'b', style: 'stroke-width:20;stroke:color-mix(in srgb, var(--warn) 50%, var(--card))' });
  for (const [cx, cy, r] of [[10, 52, 44], [64, 36, 40], [116, 34, 36], [150, 50, 24], [88, 58, 30]]) tree.add('circle', { cx, cy, r, class: 'd plain', style: fill('good', 48) });
  svg.add('circle', { cx: 322, cy: 36, r: 15, class: 'b', style: fill('warn', 65) });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; svg.add('path', { d: `M${322 + 20 * Math.cos(a)} ${36 + 20 * Math.sin(a)}l${6 * Math.cos(a)} ${6 * Math.sin(a)}`, class: 'b bold' }); }
  svg.add('text', { x: 78, y: 280, class: 'strong middle', style: 'stroke:none;fill:var(--text)' }, 'shade');
  svg.add('text', { x: 268, y: 280, class: 'strong middle', style: 'stroke:none;fill:var(--text)' }, 'sun');
  const greens = svg.group(), seeds = SEEDS.map(() => svg.group()), sprouts = svg.group(), moving = svg.group({ 'clip-path': `url(#${clip})` }); // the fox comes in from outside

  for (const [i, s] of SEEDS.entries()) {
    const top = [s.high, s.high + 4, s.high - 2][i];
    greens.add('path', { d: `M${s.at} ${GROUND}V${top}`, class: 'd bold', style: 'stroke-width:3.5' });
    greens.add('path', { d: `M${s.at} ${GROUND - 2}q-16 -4 -17 -18q15 2 17 18q2 -14 17 -18q-1 14 -17 18Z`, class: 'd', style: fill('good', 60) });
  }
  const DRAW = [
    (g) => { g.add('path', { d: 'M0 0V-15M0 -15L-11 -24M0 -15L-5 -28M0 -15L5 -28M0 -15L11 -24', style: 'stroke:var(--text);stroke-width:2' }); g.add('ellipse', { cx: 0, cy: 3, rx: 3, ry: 6, class: 'b', style: fill('warn', 80) }); },
    (g) => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.add('path', { d: `M${6 * Math.cos(a)} ${6 * Math.sin(a)}L${13 * Math.cos(a)} ${13 * Math.sin(a)}q2 3 -2 3`, class: 'e bold', style: 'stroke-width:2' }); } g.add('circle', { r: 8, class: 'e', style: fill('accent', 55) }); },
    (g) => { g.add('circle', { r: 10, class: 'c', style: fill('bad', 60) }); g.add('circle', { cx: 2, cy: 2, r: 3, style: 'fill:var(--text);stroke:none' }); },
  ];
  DRAW.forEach((d, i) => d(seeds[i]));

  const high = [128, GROUND, 120];
  const spot = (i) => {
    const s = SEEDS[i];
    if (state[i] === 'plant') return [s.at, [s.high - 2, s.high, s.high - 8][i]];
    if (state[i] === 'down') return [lands(i), GROUND + 4];
    const p = (x - s.at) / s.ride;
    if (i === 0) return [x, s.high - 2 - 52 * Math.sin(Math.min(1, p) * Math.PI) + Math.max(0, p - 0.5) * 2 * (GROUND - s.high)];
    return i === 1 ? [x - 4, GROUND - 40] : [x, 124];
  };
  function draw() {
    SEEDS.forEach((s, i) => {
      const [sx, sy] = spot(i), eaten = i === 2 && state[i] === 'ride';
      svg.set(seeds[i].root, { transform: `translate(${round(sx, 1)} ${round(sy, 1)}) scale(${eaten ? 0.55 : state[i] === 'down' ? 0.7 : 1})` });
    });
    sprouts.clear();
    SEEDS.forEach((s, i) => {
      if (state[i] !== 'down') return;
      const px = lands(i), h = [40, 46, 52][i];
      sprouts.add('path', { d: `M${px} ${GROUND + 2}V${GROUND - h}`, class: 'd', style: 'stroke-width:4' });
      for (const y of [h * 0.45, h * 0.95]) sprouts.add('path', { d: `M${px} ${GROUND - y}q-15 -3 -17 -17q15 1 17 17q2 -14 17 -17q-1 14 -17 17Z`, class: 'd', style: fill('good', 65) });
    });
    moving.clear();
    const g = moving.group({ transform: `translate(${round(x, 1)} ${high[rider]})` });
    if (rider === 0) for (const [dy, l] of [[-22, 44], [-6, 56], [10, 40]]) g.add('path', { d: `M${24 - l} ${dy}H24q11 0 11 -8t-8 -7`, class: 'a', style: 'stroke-width:3.5' });
    if (rider === 1) {
      const c = { class: 'c', style: fill('bad', 42) }, step = Math.sin(time * 9) * 3;
      for (const [lx, s] of [[-17, 1], [-10, -1], [13, -1], [20, 1]]) g.add('path', { d: `M${lx} -24L${lx + s * step} -2`, class: 'c', style: 'stroke-width:5' });
      g.add('path', { d: 'M-24 -34C-46 -44 -56 -26 -50 -14C-42 -22 -34 -22 -24 -26Z', ...c });
      g.add('path', { d: 'M-26 -24Q-28 -42 -8 -42H16Q28 -40 26 -26Q24 -20 16 -20H-18Q-25 -20 -26 -24Z', ...c });
      g.add('path', { d: 'M14 -38L20 -58L26 -51L34 -58L36 -46L52 -36Q38 -28 26 -30Z', ...c });
      g.add('circle', { cx: 35, cy: -42, r: 2.2, style: 'fill:var(--text);stroke:none' });
    }
    if (rider === 2) {
      const c = { class: 'a', style: fill('info', 50) }, w = Math.sin(time * 8) * 12;
      g.add('path', { d: 'M-36 -2L-18 -8Q0 -18 18 -12Q24 -20 32 -14L42 -10L32 -6Q26 12 2 12Q-16 12 -36 -2Z', ...c });
      g.add('path', { d: `M4 -6Q-8 ${-32 - w} -26 ${-34 - w}Q-22 -10 -8 0Z`, class: 'a', style: fill('info', 34) });
      g.add('circle', { cx: 29, cy: -12, r: 2.2, style: 'fill:var(--text);stroke:none' });
    }
    // What rides is seen on top of the fox, and through the bird.
    moving.add('circle', { cx: x, cy: GRIP, r: 15, class: 'e halo' });
    moving.add('circle', { cx: x, cy: GRIP, r: 9, class: 'e grip' });
    svg.root.append(...seeds.map((s) => s.root));
  }
  const GRIP = 252;
  stage.drawn(draw);
  stage.numbers(() => said || `Pull **${RIDERS[rider].toLowerCase()}** to the right`);
  stage.handle({ at: () => [x, GRIP], to: (to) => go(to), way: 'sideways', axes: [{ label: 'How far it has come', min: FROM, max: TO, step: 12, get: () => x, set: go, say: (v) => say(v, 0) }] });
  stage.choice({ label: 'What comes past', options: ['Wind', 'Fox', 'Bird'], get: () => rider, set: (i) => { if (state[rider] === 'ride') state[rider] = 'plant'; if (i !== rider) { x = FROM; said = ''; } rider = i; } });
  stage.buttons([['Start again', reset]]);
  stage.motion((s) => { time += s; if (rider) draw(); });
  const send = (...list) => () => { for (const i of list) { rider = i; x = FROM; go(TO); } stage.update(); };
  const down = (i) => state[i] === 'down';
  return {
    checks: { wind: () => down(0), burr: () => down(1), all: () => SEEDS.every((_, i) => down(i)) },
    solve: { wind: send(0), burr: send(1), all: send(0, 1, 2) },
  };
});
