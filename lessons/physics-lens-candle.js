// A converging lens: a candle and a screen are moved along a line. Three rays meet where the picture on the screen is sharp.
visual('physics-lens-candle', (stage) => {
  // All in centimeters, from the lens. The image is on the far side when its distance is over 0.
  const F = 12, NEAR = 6, FAR = 48;
  let thing = 30, screen = 38;
  const image = () => (thing === F ? Infinity : 1 / (1 / F - 1 / thing)), larger = () => (thing === F ? Infinity : Math.abs(image() / thing));
  const sharp = () => image() > 0 && Math.abs(screen - image()) <= 0.5;

  const W = 360, H = 306, LENS = 174, AXIS = 104, CM = 3.4, TALL = 26, GRIP = 48, FLOOR = 204, X = (cm) => LENS + cm * CM;
  const svg = stage.svg(W, H, 'A candle, a lens and a screen on a line, with three rays from the flame. Below, the picture on the screen');
  const cut = svg.add('clipPath', { id: 'lens-view' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: FLOOR }));
  const blur = svg.add('filter', { id: 'lens-blur', x: '-100%', y: '-100%', width: '300%', height: '300%' }), soft = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  blur.append(soft);
  svg.add('line', { x1: 2, x2: W - 2, y1: AXIS, y2: AXIS, class: 'axis' });
  const view = svg.group({ 'clip-path': 'url(#lens-view)' });
  svg.add('path', { d: `M${LENS} 12Q${LENS + 17} ${AXIS} ${LENS} ${FLOOR - 8}Q${LENS - 17} ${AXIS} ${LENS} 12Z`, class: 'f area' });
  for (const s of [-1, 1]) {
    svg.add('circle', { cx: X(s * F), cy: AXIS, r: 4, class: 'f solid' });
    svg.add('text', { x: X(s * F), y: AXIS + 20, class: 'strong middle' }, 'F');
  }
  const rays = ['a', 'd', 'c'].map((c) => ({ go: view.add('path', { class: `${c} bold` }), back: view.add('path', { class: `${c} dashed` }) }));
  /** A candle in a group of its own: its foot at 0, its flame's tip at height 1 upward. */
  const candle = (into, more) => {
    const g = into.group(more);
    g.add('rect', { x: -0.13, y: -0.62, width: 0.26, height: 0.62, class: 'f solid plain' });
    g.add('path', { d: 'M0 -1C0.24 -0.8 0.18 -0.64 0 -0.64C-0.18 -0.64 -0.24 -0.8 0 -1Z', class: 'b solid plain' });
    return g;
  };
  const place = (g, x, y, tall) => svg.set(g.root, { transform: `translate(${round(x)} ${round(y)}) scale(${round(Math.abs(tall))} ${round(tall)})` });
  const real = candle(svg), made = candle(view, { opacity: 0.75 });
  const wall = svg.add('line', { y1: 14, y2: FLOOR, class: 'e heavy' });
  const hold = [svg.add('circle', { cy: FLOOR, r: 8, class: 'e grip' }), svg.add('circle', { cy: FLOOR, r: 14, class: 'e halo' })];
  const tip = [svg.add('circle', { cy: GRIP, r: 8, class: 'b grip' }), svg.add('circle', { cy: GRIP, r: 14, class: 'b halo' })];
  // What one sees, from the front: on the screen, and through the lens.
  const BOX = 76, TOP = H - BOX - 2, pictures = [[96, 'e'], [270, 'f']].map(([x, c], i) => {
    const g = svg.group(), id = `lens-box${i}`, clip = g.add('clipPath', { id });
    clip.append(g.add('rect', { x, y: TOP, width: BOX, height: BOX, rx: 8 }));
    g.add('rect', { x, y: TOP, width: BOX, height: BOX, rx: 8, class: `${c} bold`, style: 'fill:var(--tile)' });
    return { g, x: x + BOX / 2, words: g.add('text', { x: x - 8, y: TOP + 32, class: 'end' }, i ? 'through' : 'on the'), more: g.add('text', { x: x - 8, y: TOP + 50, class: 'end' }, i ? 'the lens' : 'screen'), show: candle(g.group({ 'clip-path': `url(#${id})` })) };
  });
  pictures[0].show.root.setAttribute('filter', 'url(#lens-blur)');

  function draw() {
    const ox = X(-thing), oy = AXIS - TALL, di = image(), inside = thing < F, none = thing === F;
    // How high each ray is at the lens, and how much it rises (down is more) for each unit to the right after it.
    const slopes = [[oy, TALL / (F * CM)], [AXIS, TALL / (thing * CM)], none ? null : [AXIS + TALL * F / (thing - F), 0]];
    rays.forEach(({ go, back }, i) => {
      const s = slopes[i], on = s !== null && s[0] > 14 && s[0] < FLOOR - 10;
      svg.show(go, on);
      svg.show(back, on && inside);
      if (!on) return;
      const end = s[0] + s[1] * (W - LENS);
      svg.set(go, { d: `M${ox} ${oy}L${LENS} ${s[0]}L${W} ${end}` });
      if (inside) svg.set(back, { d: `M${LENS} ${s[0]}L${X(di)} ${s[0] + s[1] * di * CM}` });
    });
    place(real, ox, AXIS, TALL);
    svg.show(made, !none && Math.abs(X(di)) < 2000);
    if (!none) place(made, X(di), AXIS, inside ? TALL * larger() : -TALL * larger());
    svg.set(made.root, { opacity: inside ? 0.4 : 0.75 });
    svg.set(wall, { x1: X(screen), x2: X(screen) });
    for (const e of hold) svg.set(e, { cx: X(screen) });
    for (const e of tip) svg.set(e, { cx: ox });
    // A point of the candle makes a spot on the screen, the wider the farther the screen is from where its rays meet.
    const spot = sharp() ? 0 : limit(Math.abs(1 - (none ? 0 : screen / di)) * 14, 1.2, 16), size = 40 * screen / thing;
    soft.setAttribute('stdDeviation', round(spot / Math.max(size, 1), 3));
    place(pictures[0].show, pictures[0].x, H - 2 - BOX / 2 - size / 2, -size);
    svg.show(pictures[1].g, inside);
    if (inside) place(pictures[1].show, pictures[1].x, H - 2, Math.min(15 * larger(), 200));
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const di = image();
    return `[b:Candle] ${thing} cm | ${thing === F ? 'No image: the rays stay parallel' : `[e:Image] ${is(di, 1).replace('= ', '')} cm | Size ${is(larger(), 1).replace('= ', '')} times`}`;
  });
  const near = (cm) => { thing = Math.round(limit(cm, NEAR, FAR)); }, put = (cm) => { screen = snap(limit(cm, 8, 52), 0.5); if (image() > 0 && Math.abs(screen - image()) < 0.8) screen = image(); };
  stage.handle({
    at: () => [X(-thing), GRIP], way: 'sideways', to: (x) => near((LENS - x) / CM),
    axes: [{ label: 'The candle, from the lens', min: NEAR, max: FAR, step: 1, get: () => thing, set: near, say: (n) => `${n} cm` }],
  });
  stage.handle({
    at: () => [X(screen), FLOOR], way: 'sideways', to: (x) => put((x - LENS) / CM),
    axes: [{ label: 'The screen, from the lens', min: 8, max: 52, step: 0.5, get: () => screen, set: put, say: (n) => `${say(n, 1)} cm` }],
  });
  const solve = (a, b) => () => { near(a); put(b); stage.update(); };
  return {
    checks: { sharp: () => sharp(), same: () => sharp() && thing === 2 * F, near: () => !stage.held && thing < F && larger() > 2.99 },
    solve: { sharp: solve(30, 20), same: solve(24, 24), near: solve(8, 24) },
  };
});
