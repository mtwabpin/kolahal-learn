// Glasses: they put an image of a thing where the eye can see it. Distances are squeezed so that "very far" fits at the left edge, in a way that
// keeps straight lines straight (as in perspective), so the rays are drawn right.
visual('physics-glasses-shift', (stage) => {
  // All in diopters, 1 divided by meters: 0 is very far, 4 is 25 cm. An eye sees clearly from `far` to `near`.
  const EYES = [{ name: 'Nearsighted', far: 2, near: 10 }, { name: 'Age 60', far: 0, near: 1 }], MOST = 5;
  let eye = 0, thing = 0, glasses = 0;
  const image = () => thing - glasses;
  /** How far the image is outside of what the eye can see: under 0 too far, over 0 too near. */
  const off = () => { const e = EYES[eye], v = image(); return v < e.far - 1e-9 ? v - e.far : v > e.near + 1e-9 ? v - e.near : 0; };
  const sharp = () => off() === 0;
  const words = (v) => (v < 1e-9 ? 'far away' : v < 1 - 1e-9 ? `${say(1 / v, 1)} m` : `${say(100 / v, 0)} cm`);

  const W = 360, H = 304, GLASS = 248, LONG = 236, AXIS = 84, LINE = 164, EX = 307, R = 42;
  const share = (v) => 1 / (1 + 0.5 * v), X = (v) => GLASS - LONG * share(v);
  const svg = stage.svg(W, H, 'A thing, glasses and an eye from the side, with the light of one point. Below, a line of distances with the part that the eye can see');
  const cut = svg.add('clipPath', { id: 'glasses-view' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: GLASS, height: LINE - 14 }));
  const blur = svg.add('filter', { id: 'glasses-blur', x: '-60%', y: '-60%', width: '220%', height: '220%' }), soft = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  blur.append(soft);
  /** A tree or a page with a letter, 2 units tall around 0 0. */
  const look = (into) => {
    const tree = into.group(), book = into.group();
    tree.add('path', { d: 'M-.12 1V.3H.12V1Z', class: 'b solid plain' });
    tree.add('path', { d: 'M0 -1L.62 .42H-.62Z', class: 'd solid plain' });
    book.add('rect', { x: -0.72, y: -1, width: 1.44, height: 2, rx: 0.1, style: 'fill:var(--text);stroke:none' });
    book.add('path', { d: 'M.36 -.58H-.32V.58H.36M-.32 0H.24', style: 'stroke:var(--card);stroke-width:.24;fill:none' });
    return (far) => { svg.show(tree, far); svg.show(book, !far); };
  };
  const view = svg.group({ 'clip-path': 'url(#glasses-view)' });
  const ghost = view.group(), ghostKind = look(ghost), real = view.group(), realKind = look(real);
  svg.add('circle', { cx: EX, cy: AXIS, r: R, class: 'f bold', style: 'fill:var(--tile)' });
  svg.add('path', { d: `M${EX + R * 0.6} ${AXIS - R * 0.8}A${R} ${R} 0 0 1 ${EX + R * 0.6} ${AXIS + R * 0.8}`, class: 'e', style: 'stroke-width:6' });
  const dashes = view.add('path', { class: 'e dashed bold' }), rays = svg.add('path', { class: 'a bold' });
  const INNER = EX - R + 7;
  svg.add('path', { d: `M${INNER} ${AXIS - 19}Q${INNER + 11} ${AXIS} ${INNER} ${AXIS + 19}Q${INNER - 11} ${AXIS} ${INNER} ${AXIS - 19}Z`, class: 'f area' });
  const lens = svg.add('path', { class: 'd area bold' });
  // The line of distances.
  const clear = svg.add('rect', { y: LINE - 6, height: 12, rx: 6, class: 'd area plain', style: 'fill-opacity:.55' });
  svg.add('line', { x1: X(0), x2: GLASS, y1: LINE, y2: LINE, class: 'axis' });
  for (const [v, name] of [[0, 'far'], [1, '100'], [2, '50'], [4, '25'], [10, '10 cm']]) {
    svg.add('line', { x1: X(v), x2: X(v), y1: LINE - 5, y2: LINE + 5, class: 'axis' });
    svg.add('text', { x: v ? X(v) : 3, y: LINE + 28, class: v ? 'middle' : '' }, name);
  }
  const drop = svg.add('line', { y2: LINE, class: 'e dashed' }), spot = svg.add('circle', { cy: LINE, r: 7, class: 'e solid' });
  const grip = [svg.add('circle', { cy: LINE, r: 14, class: 'b halo' }), svg.add('circle', { cy: LINE, r: 8, class: 'b grip' })];
  // What is seen.
  const BX = 12, BY = 206, BOX = 94, clip = svg.add('clipPath', { id: 'glasses-box' });
  clip.append(svg.add('rect', { x: BX, y: BY, width: BOX, height: BOX, rx: 8 }));
  svg.add('rect', { x: BX, y: BY, width: BOX, height: BOX, rx: 8, class: 'f', style: 'fill:var(--tile)' });
  const seen = svg.group({ 'clip-path': 'url(#glasses-box)' }).group({ filter: 'url(#glasses-blur)' }).group({ transform: `translate(${BX + BOX / 2} ${BY + BOX / 2}) scale(36)` }), seenKind = look(seen);
  svg.add('text', { x: 120, y: 228, class: 'd strong' }, 'Green: this eye sees clearly');
  const range = svg.add('text', { x: 120, y: 248 });
  const where = [svg.add('text', { x: 120, y: 274, class: 'e strong' }), svg.add('text', { x: 120, y: 294, class: 'e' })];

  function draw() {
    const e = EYES[eye], v = image(), x = X(thing), shown = Math.max(v, 0), xi = X(shown), behind = v > -1e-9, far = thing < 0.75, tall = 16;
    const size = 12 + 14 * share(thing);
    svg.set(real.root, { transform: `translate(${round(Math.max(x, 18))} ${AXIS}) scale(${round(size)})` });
    svg.set(ghost.root, { transform: `translate(${round(xi)} ${AXIS}) scale(${round(size * share(shown) / share(thing))})`, opacity: 0.55 });
    for (const kind of [realKind, ghostKind, seenKind]) kind(far);
    const own = behind && glasses !== 0;
    for (const s of [ghost, dashes, drop, spot]) svg.show(s, own);
    // After the glasses the light goes on as if it came from the image. In the eye it meets on the retina, before it or behind it.
    const at = tall + tall * (1 + 0.5 * v) / LONG * (INNER - GLASS), miss = limit(off() * 3, -13, 13), back = EX + R - 2;
    svg.set(rays, { d: [-1, 1].map((s) => `M${x} ${AXIS}L${GLASS} ${AXIS + s * tall}L${INNER} ${AXIS + s * at}L${back} ${AXIS + s * miss}`).join('') });
    if (own) {
      svg.set(dashes, { d: `M${GLASS} ${AXIS - tall}L${xi} ${AXIS}L${GLASS} ${AXIS + tall}` });
      svg.set(drop, { x1: xi, x2: xi, y1: AXIS + 6 });
      svg.set(spot, { cx: xi });
    }
    const edge = 3 + Math.max(0, -glasses) * 1.3, mid = 2 * (2.6 + Math.max(0, glasses) * 1.5) - edge;
    svg.set(lens, { d: `M${GLASS - edge} ${AXIS - 34}H${GLASS + edge}Q${GLASS + mid} ${AXIS} ${GLASS + edge} ${AXIS + 34}H${GLASS - edge}Q${GLASS - mid} ${AXIS} ${GLASS - edge} ${AXIS - 34}Z` });
    svg.show(lens, glasses !== 0);
    svg.set(clear, { x: X(e.far) - 5, width: X(e.near) - X(e.far) + 10 });
    for (const g of grip) svg.set(g, { cx: x });
    soft.setAttribute('stdDeviation', round(Math.min(Math.abs(off()) * 0.09, 0.4) * 36, 2));
    svg.set(range, {}, e.far ? 'from 10 cm to 50 cm' : 'from 100 cm to far away');
    svg.set(where[0], {}, glasses === 0 ? '' : behind ? `Image: ${words(v)}` : 'No image in front');
    svg.set(where[1], {}, glasses === 0 ? '' : !behind ? 'the light comes in closing' : sharp() ? 'inside the green part' : 'outside the green part');
  }
  stage.drawn(draw);
  const strength = (d) => (d > 0 ? `+${say(d)} D` : d < 0 ? `${say(d)} D` : 'none');
  stage.numbers(() => `[b:Thing] ${words(thing)} | [d:Glasses] ${strength(glasses)} | ${sharp() ? 'Sharp' : '[c:Blurred]'}`);
  const put = (v) => { thing = snap(limit(v, 0, 8), 0.5); }, take = (d) => { glasses = limit(d, -MOST, MOST); };
  stage.handle({
    at: () => [X(thing), LINE], way: 'sideways', to: (x) => put((LONG / Math.max(GLASS - x, 20) - 1) / 0.5),
    axes: [{ label: 'The thing, from far to near', min: 0, max: 8, step: 0.5, get: () => thing, set: put, say: words }],
  });
  stage.slider({ label: 'Glasses', color: 'd', min: -MOST, max: MOST, step: 0.5, get: () => glasses, set: take, say: strength });
  stage.choice({ label: 'Whose eye', options: EYES.map((e) => e.name), get: () => eye, set: (i) => { eye = i; } });
  const solve = (e, v, d) => () => { eye = e; put(v); take(d); stage.update(); };
  return {
    checks: {
      far: () => eye === 0 && thing === 0 && glasses === -2, near: () => !stage.held && eye === 1 && thing === 4 && glasses === 3,
      limit: () => !stage.held && eye === 1 && thing === 3 && glasses === 3,
    },
    solve: { far: solve(0, 0, -2), near: solve(1, 4, 3), limit: solve(1, 3, 3) },
  };
});
