// A mirror that can be bent: hollow, flat or bulging. Three rays from the tip of a flower, and the image where they meet or seem to.
visual('physics-bend-mirror', (stage) => {
  // In cm. bend is 120 cm divided by the focal length, so that most focal lengths are whole numbers: over 0 hollow, under 0 bulging.
  const NEAR = 10, FAR = 80, MOST = 6;
  let thing = 40, bend = 0;
  const focal = () => (bend ? 120 / bend : Infinity), none = () => thing === focal();
  /** 1/f = 1/thing + 1/image: over 0 in front of the mirror, under 0 behind it. */
  const image = () => (none() ? Infinity : 1 / (1 / focal() - 1 / thing)), larger = () => Math.abs(image() / thing), real = () => image() > 0 && !none();

  const W = 360, H = 268, MIRROR = 222, AXIS = 126, CM = 2.5, TALL = 30, HALF = 92, TOP = 20;
  const svg = stage.svg(W, H, 'A flower in front of a mirror from the side, with three rays and the image');
  const cut = svg.add('clipPath', { id: 'bend-view' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H - 24 }));
  const back = svg.add('path', { class: 'f area plain', style: 'fill-opacity:.14' });
  svg.add('line', { x1: 2, x2: W - 2, y1: AXIS, y2: AXIS, class: 'axis' });
  const view = svg.group({ 'clip-path': 'url(#bend-view)' });
  const rays = ['a', 'd', 'c'].map((c) => ({ go: view.add('path', { class: `${c} bold` }), dash: view.add('path', { class: `${c} dashed` }) }));
  /** A flower with its foot at 0, 1 unit tall upward. */
  const flower = (into) => {
    const g = into.group();
    g.add('path', { d: 'M-.03 0V-.7H.03V0ZM0 -.2Q.3 -.24 .34 -.46Q.06 -.44 0 -.2Z', class: 'd solid plain' });
    for (let k = 0; k < 6; k++) g.add('circle', { cx: 0.16 * Math.cos(k / 6 * TAU), cy: -0.8 + 0.16 * Math.sin(k / 6 * TAU), r: 0.1, class: 'b solid plain' });
    g.add('circle', { cx: 0, cy: -0.8, r: 0.1, class: 'c solid plain' });
    return g;
  };
  const made = flower(view), own = flower(view), place = (g, x, tall) => svg.set(g.root, { transform: `translate(${round(x)} ${AXIS}) scale(${round(Math.abs(tall))} ${round(tall)})` });
  const focus = svg.add('circle', { cy: AXIS, r: 4, class: 'f solid' }), name = svg.add('text', { y: AXIS + 20, class: 'strong middle' }, 'F');
  const mirror = svg.add('path', { class: 'e heavy' });
  const stem = svg.add('line', { y1: TOP, y2: AXIS - TALL - 4, class: 'b dashed' });
  const grips = ['b', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  svg.add('text', { x: 4, y: H - 6 }, 'in front of the mirror');
  svg.add('text', { x: W - 4, y: H - 6, class: 'end' }, 'behind it');

  const edge = () => MIRROR - bend * 4;
  function draw() {
    const x = MIRROR - thing * CM, d = none() ? 1e5 : limit(image(), -1e5, 1e5), xi = MIRROR - d * CM, yi = AXIS + d / thing * TALL;
    const curve = `Q${2 * MIRROR - edge()} ${AXIS} ${edge()} ${AXIS + HALF}`;
    svg.set(mirror, { d: `M${edge()} ${AXIS - HALF}${curve}` });
    svg.set(back, { d: `M${edge()} ${AXIS - HALF}${curve}H${W}V${AXIS - HALF}Z` });
    // Where each ray meets the mirror: level, at the middle, and the one through F, which goes back level.
    const meets = [AXIS - TALL, AXIS, bend && !none() ? yi : null];
    rays.forEach(({ go, dash }, i) => {
      const y = meets[i], on = y !== null && Math.abs(y - AXIS) < HALF - 6;
      svg.show(go, on);
      svg.show(dash, on && d < 0);
      if (!on) return;
      const rise = (yi - y) / (xi - MIRROR);
      svg.set(go, { d: `M${x} ${AXIS - TALL}L${MIRROR} ${y}L0 ${y - rise * MIRROR}` });
      if (d < 0) svg.set(dash, { d: `M${MIRROR} ${y}L${xi} ${yi}` });
    });
    place(own, x, TALL);
    svg.show(made, !none() && Math.abs(xi) < 3000);
    place(made, xi, -d / thing * TALL);
    svg.set(made.root, { opacity: real() ? 0.75 : 0.45 });
    for (const e of [focus, name]) svg.show(e, bend !== 0 && focal() > -54 && focal() < 70);
    if (bend) { svg.set(focus, { cx: MIRROR - focal() * CM }); svg.set(name, { x: MIRROR - focal() * CM }); }
    svg.set(stem, { x1: x, x2: x });
    for (const g of grips[0]) svg.set(g, { cx: x, cy: TOP });
    for (const g of grips[1]) svg.set(g, { cx: edge(), cy: AXIS + HALF });
  }
  stage.drawn(draw);
  const shape = () => (bend > 0 ? 'hollow' : bend < 0 ? 'bulging' : 'flat'), about = (v) => is(v, 1).replace('= ', '');
  stage.numbers(() => `[e:Mirror] ${shape()}${bend ? `, $f$ ${is(focal(), 0)} cm` : ''} | [b:Flower] ${thing} cm | ${none() ? 'No image: the rays stay parallel' : `Image ${about(image())} cm, ${about(larger())} times as large`}`);
  const put = (cm) => { thing = Math.round(limit(cm, NEAR, FAR)); }, turn = (b) => { bend = Math.round(limit(b, -MOST, MOST)); };
  stage.handle({
    at: () => [MIRROR - thing * CM, TOP], way: 'sideways', to: (x) => put((MIRROR - x) / CM),
    axes: [{ label: 'The flower, from the mirror', min: NEAR, max: FAR, step: 1, get: () => thing, set: put, say: (n) => `${n} cm` }],
  });
  stage.handle({
    at: () => [edge(), AXIS + HALF], way: 'sideways', to: (x) => turn((MIRROR - x) / 4),
    axes: [{ label: 'How the mirror is bent', min: -MOST, max: MOST, step: 1, get: () => bend, set: turn, say: shape }],
  });
  const close = (v, to) => Math.abs(v - to) < 0.06 * to, solve = (cm, b) => () => { put(cm); turn(b); stage.update(); };
  return {
    checks: { twice: () => !stage.held && bend > 0 && !real() && close(larger(), 2), same: () => !stage.held && real() && close(larger(), 1), half: () => !stage.held && bend < 0 && close(larger(), 0.5) },
    solve: { twice: solve(20, 3), same: solve(40, 6), half: solve(30, -4) },
  };
});
