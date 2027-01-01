// A stone pawn, as tall as a person, and a house 12 m behind it. A finger walks the camera to and fro and changes its lens: the lens enlarges all alike, the feet change how large one thing is beside the other.
visual('pictures-photo-distance', (stage) => {
  const W = 340, H = 184, LEFT = 10, TOP = 6, UNIT = W / 36, EYE = 1.2, PAWN = 1.8, HOUSE = 3.8, BEHIND = 12; // UNIT: units of the picture for a millimeter of a frame 36 mm wide
  const M = 13.6, AT = 156, Y = 244; // the plan: units for a meter, where the pawn stands, and its middle line
  let d = 6, f = 24; // meters from the camera to the pawn, and the focal length in millimeters
  const size = (high, far) => f * UNIT * high / far / H * 100; // in percent of the picture's height
  const pawn = () => size(PAWN, d), house = () => size(HOUSE, d + BEHIND);
  const svg = stage.svg(360, 292, 'Above the picture of a stone pawn and a house, below both and the camera from above');
  const paint = stage.shader({
    x: LEFT, y: TOP, width: W, height: H, values: { d: 6, f: 226 },
    code: `float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float cone(vec3 p, float low, float high, float r, float s) { // a round post, r wide below and s above
  float t = clamp((p.y - low) / (high - low), 0., 1.); vec2 q = vec2(length(p.xz) - mix(r, s, t), max(low - p.y, p.y - high));
  return (length(max(q, 0.)) + min(max(q.x, q.y), 0.)) * .9;
}
float what; // 1 the pawn, 2 walls, 3 roof, 4 trees, 5 trunks
float near(float d, float e, float k) { if (e < d) { what = k; return e; } return d; }
float world(vec3 p) {
  float r = length(p.xz), e = 1e3;
  float b = min(cone(p, 0., .16, .42, .42), min(cone(p, .16, .30, .36, .30), cone(p, .30, 1.20, .27, .11)));
  b = min(b, min(cone(p, 1.18, 1.26, .24, .24), length(p - vec3(0., 1.54, 0.)) - .26));
  e = near(e, b, 1.);
  vec3 h = p - vec3(3.0, 0., ${BEHIND + 1.5});
  if (length(h - vec3(0., 1.5, 0.)) < 4.5) {
    e = near(e, box(h - vec3(0., 1.2, 0.), vec3(1.5, 1.2, 1.5)), 2.);
    float k = max(abs(h.x) * .6585 + (h.y - ${HOUSE}) * .7526, max(abs(h.z) - 1.7, 2.3 - h.y));
    e = near(e, k, 3.);
  } else e = min(e, length(h - vec3(0., 1.5, 0.)) - 3.4);
  for (float i = 0.; i < 3.5; i++) {
    vec3 t = p - vec3(i < .5 ? -5.2 : i < 1.5 ? -9.4 : i < 2.5 ? 8.6 : -2.2, 0., i < .5 ? 15. : i < 1.5 ? 22. : i < 2.5 ? 19. : 27.);
    e = near(e, (length((t - vec3(0., 2.9, 0.)) / vec3(1.5, 1.9, 1.5)) - 1.) * 1.5, 4.);
    e = near(e, cone(t, 0., 1.4, .16, .14), 5.);
  }
  return e;
}
vec3 color(vec2 p) {
  vec3 o = vec3(0., ${EYE}, -d), q = vec3((p - vec2(${W / 2}., ${H / 2}.)) * vec2(1., -1.) / f, 1.); // z is the depth, as on the sensor
  float l = length(q); vec3 v = q / l, sun = normalize(vec3(-.62, .62, -.5));
  float ground = v.y < -.0005 ? -o.y / v.y : 1e3, t = max(d - 1.2, .2), h = 1.;
  float last = min(ground + .1, (29. + d) / v.z); if (v.y > 0.) last = min(last, 3.8 / v.y); // behind and over that there is nothing
  for (int i = 0; i < 110; i++) { if (t > last) break; h = world(o + v * t); if (h < .0008 * t) break; t += h; }
  vec3 sky = mix(vec3(.80, .87, .93), vec3(.33, .54, .82), smoothstep(-.02, .38, v.y)), c;
  float k = what;
  bool hit = h < .0012 * t && t <= last;
  if (!hit && ground > 300.) return pow(sky, vec3(.85));
  if (!hit || ground < t) { t = ground; k = 0.; }
  vec3 x = o + v * t, n = vec3(0., 1., 0.);
  if (k < .5) {
    vec2 g = floor(x.xz), a = abs(fract(x.xz) - .5); float w = px * t / f * 1.2, far = smoothstep(.25, .02, w);
    bool path = x.x > -3. && x.x < 5. && x.z > -12. && x.z < 12.;
    c = path ? mix(vec3(.46), mod(g.x + g.y, 2.) < .5 ? vec3(.53, .50, .46) : vec3(.38, .37, .36), far) : vec3(.20, .33, .12);
  } else {
    vec2 e = vec2(.002, -.002);
    n = normalize(e.xyy * world(x + e.xyy) + e.yyx * world(x + e.yyx) + e.yxy * world(x + e.yxy) + e.xxx * world(x + e.xxx));
    c = k < 1.5 ? vec3(.74, .70, .62) : k < 2.5 ? vec3(.80, .68, .48) : k < 3.5 ? vec3(.52, .20, .13) : k < 4.5 ? vec3(.13, .28, .09) : vec3(.20, .13, .08);
    if (k > 1.5 && k < 2.5 && n.z < -.9) { vec2 w = x.xy - vec2(3., 0.); if (abs(w.x + .65) < .42 && w.y < 1.75) c = vec3(.16, .28, .30); if (abs(w.x - .6) < .42 && abs(w.y - 1.35) < .38) c = abs(w.x - .6) < .03 || abs(w.y - 1.35) < .03 ? vec3(.8) : vec3(.12, .16, .20); }
  }
  float s = 1., u = .04; vec3 b = x + n * .01;
  if (dot(n, sun) > 0.) for (int i = 0; i < 40; i++) { if (b.y + sun.y * u > 5.) break; float m = world(b + sun * u); s = min(s, 18. * m / u); u += clamp(m, .03, 1.2); if (s < .01 || u > 14.) break; }
  c *= max(dot(n, sun), 0.) * clamp(s, 0., 1.) * vec3(1.45, 1.36, 1.2) + (.5 + .5 * n.y) * vec3(.26, .33, .44) + .05;
  c = mix(c, sky, 1. - exp(-t / 260.));
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}`,
  });
  svg.add('rect', { x: LEFT, y: TOP, width: W, height: H, rx: 2, class: 'f' });
  // ---- The plan ----
  const X = (z) => AT + z * M;
  const view = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.14' }), edges = svg.add('path', { class: 'b' }), plan = `p${Math.round(Math.random() * 1e9)}`;
  const clip = svg.add('clipPath', { id: plan }); clip.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'rect')));
  for (const [k, v] of [['x', 0], ['y', 198], ['width', 360], ['height', 92]]) clip.firstChild.setAttribute(k, v);
  for (const e of [view, edges]) e.setAttribute('clip-path', `url(#${plan})`);
  svg.add('circle', { cx: AT, cy: Y, r: 6, class: 'd solid' });
  svg.add('text', { x: AT, y: Y + 25, class: 'd strong middle' }, 'pawn');
  svg.add('rect', { x: X(BEHIND), y: Y + 1.5 * M, width: 27, height: 1.5 * M + 3, class: 'c area bold' });
  svg.add('text', { x: X(BEHIND) - 8, y: Y + 40, class: 'c strong end' }, 'house');
  const line = svg.add('path', { class: 'f dashed' }), word = svg.add('text', { class: 'strong middle' });
  const grip = svg.group(); grip.add('circle', { r: 14, class: 'a halo' }); grip.add('circle', { r: 8, class: 'a grip' });
  stage.drawn(() => {
    paint.set({ d, f: f * UNIT });
    const x = X(-d), s = 18 / f, far = 360 - x;
    svg.set(view, { d: `M${x} ${Y}L360 ${Y - s * far}V${Y + s * far}Z` });
    svg.set(edges, { d: `M${x} ${Y}L360 ${Y - s * far}M${x} ${Y}L360 ${Y + s * far}` });
    svg.set(line, { d: `M${x + 14} ${Y}H${AT - 6}` });
    svg.set(word, { x: d < 3.6 ? x - 36 : (x + AT + 8) / 2, y: d < 3.6 ? Y + 5 : Y - 8 }, `${say(d)} m`);
    svg.set(grip.root, { transform: `translate(${x} ${Y})` });
  });
  stage.numbers(() => `Height in the picture: [d:pawn] **${say(pawn(), 0)}%** | [c:house] **${say(house(), 0)}%**`);
  const walk = (v) => { d = limit(Math.round(v * 2) / 2, 2, 10); }, lens = (v) => { f = v; };
  stage.handle({ at: () => [X(-d), Y], to: (x) => walk((AT - x) / M), way: 'sideways', axes: [{ label: 'The camera: meters from the pawn', min: 2, max: 10, step: 0.5, get: () => d, set: walk }] });
  stage.slider({ label: 'Lens, as on a frame 36 mm wide', color: 'b', min: 24, max: 100, step: 4, get: () => f, set: lens, say: (v) => `${v} mm` });
  const go = (...to) => () => { [d, f] = to; stage.update(); }, twice = () => Math.abs(pawn() - 73.4) < 5;
  return {
    checks: { lens: () => !stage.held && d === 6 && f === 48, feet: () => !stage.held && d === 3 && f === 24, far: () => !stage.held && d >= 9.5 && twice() },
    solve: { lens: go(6, 48), feet: go(3, 24), far: go(10, 80) },
  };
});
