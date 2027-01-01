// A sailing boat on a lake, seen through a camera. A finger pulls the boat to where it should be in the picture, and the camera turns so that it gets there: with the boat the horizon moves too.
visual('pictures-photo-place', (stage) => {
  const W = 340, H = 226, LEFT = 10, TOP = 8, F = 480, EYE = 2.2, FAR = 60; // the picture, the focal length in its units, the eye over the water and the boat's distance in meters
  let x = 262, y = 92, right = 1; // where the boat's waterline is in the picture, and which way it sails
  /** How the camera is turned when the boat is at x, y: [to the side, up], from the direction in which the boat lies. */
  function turned() {
    const cx = (x - W / 2) / F, cy = (H / 2 - y) / F, l = Math.hypot(cx, cy, 1), down = -EYE / Math.hypot(EYE, FAR);
    const pitch = Math.asin(down * l / Math.hypot(cy, 1)) - Math.atan2(cy, 1);
    return [-Math.atan2(cx, Math.cos(pitch) - cy * Math.sin(pitch)), pitch];
  }
  /** Where the horizon is, from the top of the picture. */
  const horizon = () => H / 2 + Math.tan(turned()[1]) * F;
  const THIRDS = [W / 3, W / 2, W * 2 / 3];
  function put(px, py) {
    x = limit(px, 40, W - 40); y = limit(py, 60, H - 20);
    for (const t of THIRDS) if (Math.abs(x - t) < (stage.held ? 5 : 2.4)) x = t;
    const at = horizon();
    for (const t of [H / 3, H / 2, H * 2 / 3]) if (Math.abs(at - t) < (stage.held ? 5 : 0.9)) y = limit(y + t - at, 60, H - 20);
  }
  const svg = stage.svg(360, 242, 'The picture in a camera: a lake with hills behind it, and a sailing boat');
  const paint = stage.shader({
    x: LEFT, y: TOP, width: W, height: H, values: { turn: [0, 0], way: 1 },
    code: `float hash(float n) { return fract(sin(n * 127.1) * 43758.5); }
float noise(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hash(i), hash(i + 1.), f); }
float noise2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float n = i.x + i.y * 57.; return mix(mix(hash(n), hash(n + 1.), f.x), mix(hash(n + 57.), hash(n + 58.), f.x), f.y); }
float ridge(float a, float k) { return k > .5 ? .018 + .05 * noise(a * 5. + 3.) + .012 * noise(a * 21.) : .05 + .075 * noise(a * 3.4 + 11.3) + .014 * noise(a * 17.); }
vec3 sky(vec3 d) { // and the hills in front of it
  float up = d.y / length(d.xz), a = atan(d.x, d.z);
  vec3 c = mix(vec3(.93, .80, .62), vec3(.30, .50, .76), smoothstep(-.02, .42, up));
  vec2 q = d.xz / max(d.y + .06, .03);
  float cloud = smoothstep(.5, .85, .6 * noise2(q * vec2(.5, 1.1)) + .3 * noise2(q * vec2(1.3, 2.6)) + .1 * noise2(q * 5.));
  c = mix(c, vec3(1., .93, .84), .55 * cloud * smoothstep(0., .1, up));
  for (float k = 0.; k < 1.5; k++) {
    float h = ridge(a, k), lit = clamp(.5 + (ridge(a + .01, k) - ridge(a - .01, k)) * 22., 0., 1.);
    vec3 land = k > .5 ? mix(vec3(.10, .17, .13), vec3(.36, .36, .17), lit) : mix(vec3(.30, .38, .46), vec3(.50, .50, .50), lit);
    c = mix(c, land, smoothstep(.0015, -.0015, up - h));
  }
  return c;
}
float side(vec2 p, vec2 a, vec2 b) { vec2 e = b - a; return ((p.y - a.y) * e.x - (p.x - a.x) * e.y) / length(e); } // over 0 on the left of the way from a to b
float three(vec2 p, vec2 a, vec2 b, vec2 c, float soft) { return smoothstep(-soft, soft, min(side(p, a, b), min(side(p, b, c), side(p, c, a)))); }
vec4 boat(vec2 p, float soft) { // in meters from its middle at the water, the bow at the right
  vec4 c = vec4(0.);
  float belly = .5 + .5 * sin(clamp((p.x + 2.9) / 3., 0., 1.) * 3.1);
  c = mix(c, vec4(mix(vec3(.72, .68, .64), vec3(1., .97, .90), belly), 1.), three(p, vec2(-3., 1.35), vec2(.15, 1.25), vec2(.15, 9.2), soft));
  c = mix(c, vec4(mix(vec3(.80, .24, .16), vec3(.95, .42, .26), clamp(p.x / 3., 0., 1.)), 1.), three(p, vec2(.55, 1.2), vec2(3.5, 1.0), vec2(.5, 7.9), soft));
  c = mix(c, vec4(.25, .18, .12, 1.), smoothstep(soft, -soft, abs(p.x - .32) - .07) * step(.5, p.y) * step(p.y, 9.5));
  float hull = min(min(1.02 + .05 * p.x - p.y, p.y + .15), min(side(p, vec2(3.9, 1.3), vec2(2.9, -.2)) * -1., side(p, vec2(-3.3, .9), vec2(-3., -.2))));
  c = mix(c, vec4(mix(vec3(.10, .17, .28), vec3(.20, .32, .47), clamp(p.y, 0., 1.)), 1.), smoothstep(-soft, soft, hull));
  return c;
}
vec3 color(vec2 p) {
  vec3 d = normalize(vec3((p.x - ${W / 2}.) / ${F}., (${H / 2}. - p.y) / ${F}., 1.));
  float s = sin(turn.y), c = cos(turn.y);
  d = vec3(d.x, d.y * c + d.z * s, d.z * c - d.y * s);
  s = sin(turn.x); c = cos(turn.x);
  d = vec3(d.x * c + d.z * s, d.y, d.z * c - d.x * s);
  float soft = px * ${FAR}. / ${F}. * .7;
  vec3 o = vec3(0., ${EYE}, 0.), shown;
  if (d.y < 0.) { // the water: it shows the sky, the hills and the boat upside down, moved by small waves
    float t = -o.y / d.y;
    vec3 w = o + d * t;
    float calm = exp(-t / 90.);
    vec2 slope = calm * .045 * vec2(noise2(w.xz * vec2(1.2, 2.)) - .5, 2. * (noise2(w.xz * vec2(.7, 1.9) + 9.) - .5) + noise2(w.xz * vec2(2.1, 5.) + 4.) - .5);
    vec3 r = reflect(d, normalize(vec3(slope.x, 1., slope.y)));
    r.y = abs(r.y);
    vec3 back = sky(r);
    if (w.z < ${FAR}.) { float k = (${FAR}. - w.z) / r.z; vec3 h = w + r * k; vec4 b = boat(vec2(h.x * way, h.y), soft * 2.); back = mix(back, b.rgb * .9, b.a); }
    float fresnel = .03 + .97 * pow(1. - clamp(-d.y, 0., 1.), 5.);
    shown = mix(vec3(.04, .13, .17), back, fresnel * .92);
  } else shown = sky(d);
  float k = ${FAR}. / d.z;
  vec3 h = o + d * k;
  if (h.y > -.1) { vec4 b = boat(vec2(h.x * way, h.y), soft); shown = mix(shown, b.rgb, b.a * step(0., h.y)); }
  return shown;
}`,
  });
  svg.add('rect', { x: LEFT, y: TOP, width: W, height: H, rx: 2, class: 'f' });
  const white = 'stroke:#fff;stroke-opacity:.55;stroke-width:1';
  for (const t of [1, 2]) { svg.add('line', { x1: LEFT + W * t / 3, x2: LEFT + W * t / 3, y1: TOP, y2: TOP + H, style: white }); svg.add('line', { y1: TOP + H * t / 3, y2: TOP + H * t / 3, x1: LEFT, x2: LEFT + W, style: white }); }
  const grip = svg.group(); grip.add('circle', { r: 15, style: 'stroke:#000;stroke-opacity:.35;stroke-width:4' }); grip.add('circle', { r: 15, style: 'stroke:#fff;stroke-width:2' });
  stage.drawn(() => { paint.set({ turn: turned(), way: right }); svg.set(grip.root, { transform: `translate(${LEFT + x} ${TOP + y - 12})` }); });
  const front = () => (right > 0 ? W - x : x) / W * 100;
  stage.numbers(() => `In front of the boat: **${say(front(), 0)}%** of the width | sky and hills: **${say(limit(horizon() / H, 0, 1) * 100, 0)}%** of the height`);
  stage.handle({ at: () => [LEFT + x, TOP + y - 12], to: (px, py) => put(px - LEFT, py - TOP + 12), axes: [
    { label: 'The boat in the picture, from left to right', min: 40, max: W - 40, step: 5, get: () => x, set: (v) => put(v, y) },
    { label: 'The boat in the picture, from top to bottom', min: 60, max: H - 20, step: 2, get: () => y, set: (v) => put(x, v) }] });
  stage.choice({ label: 'The boat sails', options: ['← to the left', 'to the right →'], get: () => Number(right > 0), set: (v) => { right = v ? 1 : -1; } });
  const near = (a, b, d) => Math.abs(a - b) <= d, go = (px, line, way) => () => {
    x = px; right = way; y = line + 15;
    for (let i = 0; i < 20; i++) y += line - horizon();
    stage.update();
  };
  return {
    checks: {
      middle: () => !stage.held && near(x, W / 2, 9) && near(horizon(), H / 2, 9),
      room: () => !stage.held && right > 0 && near(x, W / 3, 10),
      leaves: () => !stage.held && right < 0 && x < W * 0.4,
      sky: () => !stage.held && near(horizon(), H * 2 / 3, 8),
    },
    solve: { middle: go(W / 2, H / 2, 1), room: go(W / 3, H / 2, 1), leaves: go(W / 3, H / 2, -1), sky: go(W / 3, H * 2 / 3, 1) },
  };
});
