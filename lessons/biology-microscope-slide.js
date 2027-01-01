// A microscope with two lenses, and the slide that a finger pushes under it. The rays of one point are calculated with the lens equation, so the real image
// in the tube, and the round view, move against the slide. A stronger lens makes the field narrower by as much as it enlarges more.
visual('biology-microscope-slide', (stage) => {
  // Lengths in mm. The image is always 160 mm above the front lens, as in many school microscopes, and 18 mm of it are seen.
  const TUBE = 160, SEEN = 18, EYE = 25, LENSES = [{ m: 4, na: 0.1, gear: 1 }, { m: 10, na: 0.25, gear: 0.6 }, { m: 40, na: 0.65, gear: 0.25 }];
  const LETTER = -3, ANIMAL = 3, FAR = 6; // where the two things lie on the slide, and how far it can be pushed
  let lens = 0, push = 1.4;
  const now = () => LENSES[lens];
  /** The front lens: how far below it the slide is, and its focal length. Its image is m times as far away as the slide. */
  const below = () => TUBE / now().m, focal = () => 1 / (1 / TUBE + 1 / below());
  const field = () => SEEN / now().m, off = (thing) => thing + push;
  const inView = (thing) => Math.abs(off(thing)) < field() / 2;

  const W = 360, H = 318, AXIS = 80, WIDE = 4, TALL = 0.85, GLASS = 232; // WIDE: sideways everything in the tube is stretched
  const VIEW = [264, 104, 90], SLIDE = 278, MM = 14;
  const svg = stage.svg(W, H, 'The path of light through a microscope, what one sees in it, and the slide from above');

  /** A Paramecium, 1 long, its front to the right. */
  function animal(g, fine) {
    g.add('path', { d: 'M-.5 .02C-.47 -.16 -.2 -.19 .06 -.16C.3 -.14 .47 -.09 .5 .03C.46 .13 .3 .1 .16 .13C-.05 .2 -.38 .22 -.5 .02Z', class: 'd area', style: 'stroke-width:.018;fill-opacity:.45' });
    if (!fine) return;
    let hairs = '';
    for (let k = 0; k < 44; k++) { const a = k / 44 * TAU, x = 0.5 * Math.cos(a), y = 0.17 * Math.sin(a) + 0.01; hairs += `M${round(x, 3)} ${round(y, 3)}l${round(0.05 * Math.cos(a) - 0.02, 3)} ${round(0.05 * Math.sin(a), 3)}`; }
    g.add('path', { d: hairs, class: 'd', style: 'stroke-width:.008' });
    g.add('ellipse', { cx: -0.02, cy: 0.02, rx: 0.12, ry: 0.07, class: 'd solid plain' });
    for (const x of [-0.33, 0.3]) g.add('path', { d: `M${x - 0.05} .01h.1M${x} -.04v.1M${x - 0.035} -.025l.07 .07M${x - 0.035} .045l.07 -.07`, class: 'd', style: 'stroke-width:.012' });
    g.add('path', { d: 'M.2 .11Q.12 .05 .05 .1', class: 'd', style: 'stroke-width:.02' });
  }
  /** A printed letter e, 2 mm tall. */
  const letter = (g) => g.add('path', { d: 'M-.72 .02H.72C.72 -.62 .36 -.85 0 -.85C-.45 -.85 -.78 -.5 -.78 .02C-.78 .55 -.42 .86 .06 .86C.38 .86 .58 .74 .74 .56', class: 'a', style: 'stroke-width:.3;stroke-linecap:butt' });

  // ---- The tube ----
  const y = (mm) => GLASS - mm * TALL; // mm above the slide
  svg.add('line', { x1: AXIS, x2: AXIS, y1: 20, y2: GLASS + 8, class: 'axis dashed' });
  const tube = svg.add('path', { class: 'f', style: 'stroke-opacity:.5' });
  const rays = [0, 1, 2].map(() => svg.add('path', { class: 'e bold' }));
  const front = svg.add('path', { class: 'f area bold' }), eyepiece = svg.add('path', { class: 'f area bold' });
  const image = svg.arrow('e heavy'), strip = svg.add('rect', { y: GLASS, width: 110, height: 5, rx: 2, class: 'f area' }), dots = [svg.add('circle', { cy: GLASS, r: 4, class: 'a solid plain' }), svg.add('circle', { cy: GLASS, r: 3.5, class: 'd solid plain' })];
  const eye = svg.add('path', { d: `M${AXIS - 15} 14Q${AXIS} 1 ${AXIS + 15} 14Q${AXIS} 25 ${AXIS - 15} 14Z`, style: 'fill:var(--card);stroke:var(--text)' });
  svg.add('circle', { cx: AXIS, cy: 15, r: 4.5, style: 'fill:var(--text);stroke:none' });
  const names = ['lens', 'image'].map((t) => svg.add('text', { x: 4, class: t === 'image' ? 'e' : '' }, t));
  void eye;
  const glass = (cx, cy, half, thick) => `M${cx - half} ${round(cy, 1)}Q${cx} ${round(cy - thick, 1)} ${cx + half} ${round(cy, 1)}Q${cx} ${round(cy + thick, 1)} ${cx - half} ${round(cy, 1)}Z`;

  // ---- The round view ----
  const clip = svg.add('clipPath', { id: 'micro-view' });
  clip.append(svg.add('circle', { cx: VIEW[0], cy: VIEW[1], r: VIEW[2] }));
  svg.add('circle', { cx: VIEW[0], cy: VIEW[1], r: VIEW[2] + 3, class: 'f bold', style: 'fill:color-mix(in srgb, var(--warn) 9%, var(--card))' });
  const view = svg.group({ 'clip-path': 'url(#micro-view)' }), seenLetter = view.group(), seenAnimal = view.group();
  letter(seenLetter);
  animal(seenAnimal, true);

  // ---- The slide from above ----
  const under = svg.add('clipPath', { id: 'micro-slide' });
  under.append(svg.add('rect', { x: 4, y: 246, width: W - 8, height: 68, rx: 10 }));
  svg.add('rect', { x: 4, y: 246, width: W - 8, height: 68, rx: 10, class: 'f', style: 'fill:var(--tile)' });
  const slide = svg.group({ 'clip-path': 'url(#micro-slide)' }).group();
  slide.add('rect', { x: -112, y: -28, width: 224, height: 60, rx: 4, class: 'f', style: 'fill:color-mix(in srgb, var(--info) 12%, var(--card))' });
  letter(slide.group({ transform: `translate(${LETTER * MM} -6) scale(${MM})` }));
  animal(slide.group({ transform: `translate(${ANIMAL * MM} -6) scale(${0.25 * MM})` }), false);
  const grip = [slide.add('circle', { cx: 0, cy: 14, r: 14, class: 'halo' }), slide.add('circle', { cx: 0, cy: 14, r: 8, class: 'grip' })];
  void grip;
  const spot = svg.add('circle', { cx: W / 2, cy: SLIDE - 6, class: 'b bold' });

  const X = (p) => W / 2 + p * MM;
  let grabbed = push;
  function draw() {
    if (!stage.held) grabbed = push;
    const { m, na } = now(), u = below(), top = u + TUBE, f = focal();
    svg.set(tube, { d: `M${AXIS - 46} ${y(top + EYE)}V${y(u)}M${AXIS + 46} ${y(top + EYE)}V${y(u)}` });
    svg.set(front, { d: glass(AXIS, y(u), 24, 11) });
    svg.set(eyepiece, { d: glass(AXIS, y(top + EYE), 50, 13) });
    // One point of the thing that is in view, and its three rays. h is how far beside the axis a ray is, in mm.
    const thing = [LETTER, ANIMAL].filter(inView).sort((a, b) => Math.abs(off(a)) - Math.abs(off(b)))[0], lit = thing !== undefined, h0 = lit ? off(thing) : 0;
    const open = u * Math.tan(Math.asin(na));
    rays.forEach((ray, i) => {
      svg.show(ray, lit);
      const aim = (i - 1) * open, slope = (aim - h0) / u - aim / f, high = TUBE + EYE, at = aim + slope * high, out = slope - at / EYE;
      const meet = 1 / (1 / EYE - 1 / high); // there the eye is: the middle ray of every point comes through the axis
      svg.set(ray, { d: [[0, h0], [u, aim], [u + high, at], [u + high + meet, at + out * meet]].map(([v, h], k) => `${k ? 'L' : 'M'}${round(AXIS + h * WIDE, 1)} ${round(k === 3 ? 14 : y(v), 1)}`).join('') });
    });
    image.show(lit);
    if (lit) image.to(AXIS, y(top), AXIS - h0 * m * WIDE + (h0 > 0 ? -1.5 : 1.5), y(top), 7);
    svg.set(names[0], { y: y(u) + (lens ? 2 : 5) });
    svg.set(names[1], { y: y(top) + 5 });
    svg.set(strip, { x: AXIS - 55 + limit(push, -4, 4) * WIDE });
    [LETTER, ANIMAL].forEach((t, k) => svg.set(dots[k], { cx: AXIS + off(t) * WIDE }));
    const k = VIEW[2] / (SEEN / 2) * m; // units of the view for 1 mm on the slide
    const turned = (g, t, size) => svg.set(g.root, { transform: `translate(${round(VIEW[0] - limit(off(t), -20, 20) * k, 1)} ${VIEW[1]}) rotate(180) scale(${round(size * k, 2)})` });
    turned(seenLetter, LETTER, 1);
    turned(seenAnimal, ANIMAL, 0.25);
    svg.set(slide.root, { transform: `translate(${round(X(push), 2)} ${SLIDE})` });
    svg.set(spot, { r: Math.max(field() / 2 * MM, 2.5) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Enlarged **${now().m * 10}** times | [b:field of view] **${is(field(), 2).replace('= ', '')} mm** wide`);
  const put = (v) => { push = limit(snap(v, 0.05), -FAR, FAR); };
  stage.handle({
    at: () => [X(push), SLIDE + 14], way: 'sideways',
    // With a stronger lens the slide goes a shorter way than the finger, as with the fine screw of a microscope.
    to: (x) => put(grabbed + (x - X(grabbed)) / MM * now().gear),
    axes: [{ label: 'The slide, in millimeters to the right', min: -FAR, max: FAR, step: 0.05, get: () => push, set: put, say: (v) => `${say(v)} mm` }],
  });
  stage.choice({ label: 'The front lens', options: LENSES.map((l) => `${l.m}×`), get: () => lens, set: (i) => { lens = i; } });
  const near = (t, room) => !stage.held && Math.abs(off(t)) <= room, go = (i, p) => () => { lens = i; push = p; stage.update(); };
  return {
    checks: { letter: () => near(LETTER, 0.3), animal: () => near(ANIMAL, 0.3), close: () => lens === 2 && near(ANIMAL, 0.1) },
    solve: { letter: go(0, 3), animal: go(0, -3), close: go(2, -3) },
  };
});
