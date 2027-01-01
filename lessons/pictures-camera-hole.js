// A dark box with a hole in front, cut open from the side, and below it the picture on its back wall. A finger opens the hole and pulls the back wall.
// The picture is calculated: each point of the scene lights a round spot, as wide as the hole. With a lens in the hole the spots shrink to points at one distance.
visual('pictures-camera-hole', (stage) => {
  const FAR = 1000, TREE = 500, F = 20, SHARP = 1 / (1 / F - 1 / FAR); // centimeters: how far and how tall the tree is, the focal length, and where the lens is sharp
  let hole = 12, deep = 14, lens = 0; // the hole in mm, the back wall in cm behind it
  /** How wide the spot is that one far point makes on the wall, in mm. */
  const spot = () => (lens ? hole * Math.abs(deep - SHARP) / SHARP : hole * (1 + deep / FAR));
  const tall = () => TREE * deep / FAR, light = () => (hole / deep) ** 2;

  const W = 360, H = 324, AXIS = 78, FRONT = 138, CM = 6.4, MM = 1, TOP = 176, LEFT = 60, WIDE = 240, TALL = 146, PX = 8.4;
  const svg = stage.svg(W, H, 'A dark box with a hole, cut open from the side, a tree in front of it, and the picture of the tree on the back wall');
  const wall = () => FRONT + deep * CM;
  // Outside: a tree with a red kite in its top, and the ground.
  svg.add('path', { d: 'M4 140H96', class: 'f bold' });
  svg.add('path', { d: 'M46 140V104', class: 'f heavy' });
  svg.add('path', { d: 'M46 22C66 30 78 62 70 88C66 108 26 108 22 88C14 62 26 30 46 22Z', class: 'd area bold' });
  const tip = [46, 26], foot = [46, 138];
  svg.add('path', { d: `M${tip[0]} ${tip[1] - 11}l9 11l-9 11l-9 -11Z`, class: 'c solid plain' });
  svg.add('text', { x: 4, y: 158 }, 'outside');
  const inside = svg.add('path', { style: 'fill:color-mix(in srgb, var(--text) 16%, transparent);stroke:none' });
  const beams = ['c', 'b'].map((c) => svg.add('path', { class: `${c} area plain`, style: 'fill-opacity:.4' })), middles = ['c', 'b'].map((c) => svg.add('path', { class: c }));
  const box = svg.add('path', { class: 'f heavy' }), back = svg.add('path', { class: 'e heavy' });
  const glass = svg.add('path', { class: 'a area bold' });
  const spots = ['c', 'b'].map((c) => svg.add('path', { class: `${c} heavy`, style: 'stroke-linecap:butt' }));
  const grips = ['a', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const cm = svg.add('text', { class: 'e middle' });

  const paint = stage.shader({
    x: LEFT, y: TOP, width: WIDE, height: TALL, values: { blur: 5, big: 1, lit: 1 },
    code: `float ball(vec2 p, vec2 c, float r) { return step(length(p - c), r); }
vec3 scene(vec2 q) { // the tree is 1 high, its foot at 0, y up. Colors as amounts of light
  vec3 c = mix(vec3(.62, .78, .95), vec3(.2, .42, .8), clamp(q.y, 0., 1.2));
  float hill = .16 + .05 * sin(q.x * 4. + 1.);
  if (q.y < hill) c = vec3(.25, .42, .3);
  if (q.y < 0.) c = vec3(.36, .5, .14);
  if (abs(q.x - .62) < .13 && q.y > 0. && q.y < .2) c = vec3(.85, .78, .6);
  if (q.y >= .2 && q.y < .34 && abs(q.x - .62) < (.34 - q.y) * 1.2) c = vec3(.6, .12, .07);
  if (abs(q.x - .62) < .03 && q.y > 0. && q.y < .12) c = vec3(.12, .06, .04);
  if (abs(q.x) < .03 && q.y > -.01 && q.y < .4) c = vec3(.2, .1, .05);
  if (ball(q, vec2(0., .5), .2) + ball(q, vec2(-.12, .42), .15) + ball(q, vec2(.13, .44), .15) + ball(q, vec2(0., .72), .17) > .5) c = vec3(.05, .24, .07);
  if (abs(q.x) + abs(q.y - .93) < .1) c = vec3(.85, .05, .07);
  if (ball(q, vec2(-.62, .86), .07) > .5) c = vec3(1.6, 1.4, .7);
  return c;
}
vec3 color(vec2 p) {
  vec2 m = (p - vec2(${WIDE / 2}., ${TALL / 2}.)) * vec2(-1., 1.); // upside down, and left for right
  vec3 sum = vec3(0.);
  for (int i = 0; i < 72; i++) { // the light of a pixel comes from every point of the hole
    float r = sqrt((float(i) + .5) / 72.), a = float(i) * 2.399963;
    sum += scene((m + blur * r * vec2(cos(a), sin(a))) / big + vec2(0., .5));
  }
  return pow(sum / 72. * lit, vec3(1. / 2.2));
}`,
  });
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: TALL, rx: 2, class: 'e bold' });

  function draw() {
    const x = wall(), half = hole * MM / 2, spread = spot() * MM / 2;
    svg.set(inside, { d: `M${FRONT} 8H${x}V148H${FRONT}Z` });
    svg.set(box, { d: `M${FRONT} ${AXIS - half}V8H${x}M${FRONT} ${AXIS + half}V148H${x}` });
    svg.set(back, { d: `M${x} 6V150` });
    [tip, foot].forEach(([u, v], i) => {
      // The ray through the middle of the hole goes straight on. The height on the wall is the real one, for a tree much farther away than it is drawn.
      const y = AXIS + Math.sign(AXIS - v) * tall() / 2 * CM;
      svg.set(middles[i], { d: `M${u} ${v}L${FRONT} ${AXIS}L${x} ${round(y, 1)}` });
      const over = lens && deep > SHARP ? -1 : 1, fx = FRONT + SHARP * CM, fy = AXIS + (y - AXIS) * SHARP / deep;
      svg.set(beams[i], { d: over < 0 ? `M${u} ${v}L${FRONT} ${AXIS - half}L${fx} ${fy}L${x} ${y + spread}V${y - spread}L${fx} ${fy}L${FRONT} ${AXIS + half}Z` : `M${u} ${v}L${FRONT} ${AXIS - half}L${x} ${y - spread}V${y + spread}L${FRONT} ${AXIS + half}Z` });
      const s = Math.max(spread, 1.5);
      svg.set(spots[i], { d: `M${x} ${y - s}V${y + s}` });
    });
    svg.show(glass, lens === 1);
    svg.set(glass, { d: `M${FRONT} ${AXIS - half - 2}Q${FRONT + 9} ${AXIS} ${FRONT} ${AXIS + half + 2}Q${FRONT - 9} ${AXIS} ${FRONT} ${AXIS - half - 2}Z` });
    const at = [[FRONT, AXIS - half - 22], [x, 128]];
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: at[i][0], cy: at[i][1] }); });
    svg.set(cm, { x: (FRONT + x) / 2, y: 166 }, `${deep} cm`);
    // Real light differs up to two thousand times here. The picture shows much less of that, or most of it would be black.
    paint.set({ blur: spot() / 10 * PX / 2, big: tall() * PX, lit: limit(0.95 * (light() / (30 / 10) ** 2) ** 0.27, 0.06, 1) });
  }
  const open = (v) => { hole = limit(Math.round(v), 2, 30); }, pull = (v) => { deep = limit(Math.round(v), 10, 30); };
  stage.drawn(draw);
  stage.numbers(() => `[a:Hole] ${hole} mm | One point makes a spot of ${spot() < 1 ? 'less than 1' : say(spot(), 0)} mm | ${say((hole / 2) ** 2, 0)} × the light of 2 mm`);
  stage.handle({ at: () => [FRONT, AXIS - hole * MM / 2 - 22], way: 'upright', to: (_, y) => open((AXIS - 22 - y) * 2 / MM), axes: [{ label: 'How wide the hole is', min: 2, max: 30, step: 1, get: () => hole, set: open, say: (v) => `${v} millimeters` }] });
  stage.handle({ at: () => [wall(), 128], way: 'sideways', to: (x) => pull((x - FRONT) / CM), axes: [{ label: 'Where the back wall is', min: 10, max: 30, step: 1, get: () => deep, set: pull, say: (v) => `${v} centimeters behind the hole` }] });
  stage.choice({ label: 'What is in the hole', options: ['Only a hole', 'A lens in it'], get: () => lens, set: (v) => { lens = v; } });
  const go = (h, d, l) => () => { hole = h; deep = d ?? deep; lens = l; stage.update(); };
  return {
    checks: { small: () => !stage.held && !lens && hole <= 3, wide: () => !stage.held && !lens && hole >= 24, lens: () => !stage.held && lens === 1 && hole >= 24 && spot() <= 1.5 },
    solve: { small: go(2, null, 0), wide: go(30, null, 0), lens: go(30, 20, 1) },
    film: { lens: async (f) => { await f.set(2, 1); await f.set(1, 20); } },
  };
});
