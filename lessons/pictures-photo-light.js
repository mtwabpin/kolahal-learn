// A plaster head and one lamp that a finger carries around it. The head is a real solid: for every point of the picture the shader follows a line of sight to its surface, and from there one to the lamp.
visual('pictures-photo-light', (stage) => {
  const W = 216, H = 250, LEFT = 8, TOP = 8, MID = [290, 118], R = 52, DEG = Math.PI / 180;
  let a = 40, card = 0; // the lamp: degrees from the camera, to the right as seen in the picture over 0
  const put = (v) => { a = ((Math.round(v) + 540) % 360) - 180; for (const s of [0, 90, -90, 180]) if (Math.abs(a - s) < 5) a = s; if (a === -180) a = 180; };
  const away = () => Math.abs(a), side = () => (a >= 0 ? -1 : 1); // the card stands on the other side of the head
  const CARD = 62; // degrees from the camera
  /** How much light the card throws back to the head: it gets more, the more it faces the lamp. */
  const thrown = () => { const at = side() * CARD * DEG, l = a * DEG, p = [1.5 * Math.sin(at), 1.5 * Math.cos(at)], q = [3.4 * Math.sin(l) - p[0], 3.4 * Math.cos(l) - p[1]], d = Math.hypot(...q); return card * 4.6 * Math.max(0, -(q[0] * Math.sin(at) + q[1] * Math.cos(at)) / d) / d ** 2; };

  const svg = stage.svg(360, 268, 'On the left the picture of a plaster head, on the right the head, the camera and the lamp from above');
  const paint = stage.shader({
    x: LEFT, y: TOP, width: W, height: H, values: { lamp: [1, 1, 1], white: [0, 0, 1], fill: 0 },
    code: `float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cut(float a, float b, float k) { return -join(-a, b, k); }
float egg(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / length(p / (r * r)); }
float rod(vec3 p, vec3 a, vec3 b, float r, float s) { vec3 q = p - a, e = b - a; float h = clamp(dot(q, e) / dot(e, e), 0., 1.); return length(q - e * h) - mix(r, s, h); }
float head(vec3 p) {
  if (p.y < -1.1) { // neck and shoulders alone: nothing of the head comes so low
    vec3 s = vec3(abs(p.x), p.yz);
    return min(join(rod(p, vec3(0., -.55, -.16), vec3(0., -1.35, -.24), .33, .36), rod(s, vec3(0., -1.70, -.22), vec3(.95, -1.86, -.24), .42, .36), .36), -.88 - p.y);
  }
  vec3 m = vec3(abs(p.x), p.yz); // both halves are alike
  float d = egg(p - vec3(0., .30, -.10), vec3(.66, .70, .80));
  d = join(d, egg(p - vec3(0., -.30, .16), vec3(.52, .56, .52)), .30);
  d = join(d, egg(m - vec3(.24, -.52, .22), vec3(.22, .20, .26)), .22);            // jaw
  d = join(d, egg(m - vec3(.33, -.12, .40), vec3(.17, .15, .18)), .22);           // cheekbones
  d = join(d, egg(p - vec3(0., -.74, .47), vec3(.20, .13, .15)), .16);             // chin
  d = cut(d, length(m - vec3(.25, .10, .84)) - .17, .16);                          // sockets
  d = join(d, rod(m, vec3(.07, .255, .665), vec3(.36, .25, .53), .050, .035), .12); // brows
  d = min(d, egg(m - vec3(.245, .09, .565), vec3(.125, .095, .11)));              // eyes
  float lid = rod(m, vec3(.12, .135, .655), vec3(.37, .115, .575), .026, .022);
  d = join(d, lid, .05);
  d = join(d, rod(p, vec3(0., .20, .66), vec3(0., -.155, .90), .055, .088), .10);   // nose
  d = join(d, egg(m - vec3(.095, -.185, .76), vec3(.070, .058, .085)), .06);
  d = join(d, rod(m, vec3(0., -.405, .735), vec3(.155, -.43, .655), .040, .018), .05); // lips
  d = join(d, rod(m, vec3(0., -.495, .725), vec3(.13, -.475, .655), .048, .018), .05);
  d = cut(d, rod(m, vec3(0., -.447, .79), vec3(.18, -.445, .68), .012, .010), .03);
  d = join(d, egg(m - vec3(.66, .02, -.08), vec3(.07, .19, .12)), .06);             // ears
  d = cut(d, egg(m - vec3(.73, .03, -.03), vec3(.04, .12, .07)), .04);
  d = join(d, rod(p, vec3(0., -.55, -.16), vec3(0., -1.35, -.24), .33, .36), .12);  // neck
  d = join(d, rod(m, vec3(0., -1.70, -.22), vec3(.95, -1.86, -.24), .42, .36), .36); // shoulders
  return d;
}
float free(vec3 o, vec3 l, float far) { // 1 where nothing is on the way to the lamp, less near an edge
  float s = 1., t = .03;
  for (int i = 0; i < 34; i++) { float h = head(o + l * t); s = min(s, 14. * h / t); t += clamp(h, .025, .25); vec3 q = o + l * t; if (s < .005 || t > far || q.y > 1.1 || abs(q.x) > 1.5 || abs(q.z) > 1.3) break; }
  return clamp(s, 0., 1.);
}
/** Where a line of sight comes near to the head, or to the shoulders: [from, to]. Elsewhere there is only the wall. */
vec2 span(vec3 o, vec3 d) {
  vec2 s = vec2(99., 0.);
  vec3 r = vec3(.85, 1.25, 1.15), a = o / r, b = d / r;
  float A = dot(b, b), B = dot(a, b), D = B * B - A * (dot(a, a) - 1.);
  if (D > 0.) s = vec2(-B - sqrt(D), -B + sqrt(D)) / A;
  vec3 m = (vec3(-1.5, -2.6, -.85) - o) / d, n = (vec3(1.5, -.8, .4) - o) / d, u = min(m, n), v = max(m, n);
  float in_ = max(u.x, max(u.y, u.z)), out_ = min(v.x, min(v.y, v.z));
  if (in_ < out_) s = vec2(min(s.x, in_), max(s.y, out_));
  return s;
}
vec3 color(vec2 p) {
  vec3 o = vec3(0., -.22, 7.5), d = normalize(vec3((p - vec2(${W / 2}., ${H / 2}.)) * vec2(1., -1.) / 690., -1.));
  vec2 near = span(o, d);
  float t = near.x, h = 1.;
  for (int i = 0; i < 80; i++) { if (t > near.y) break; h = head(o + d * t); if (h < .002) break; t += h * .85; }
  vec3 back = vec3(.045, .05, .06) * (1.2 - length(p - vec2(${W / 2}., 90.)) / 260.), c = back;
  if (t <= near.y) {
    vec3 q = o + d * t, n = vec3(0.);
    for (int i = 0; i < 4; i++) { vec3 e = .5773 * (2. * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.); n += e * head(q + e * .004); }
    n = normalize(n);
    vec3 l = lamp - q; float far = length(l); l /= far;
    // The lamp is a round one of 0.45: near the edge of the shadow a part of it is still over the horizon. At a flat angle any surface shines more.
    float s = .45 / far, k = dot(n, l), up = k > s ? k : k > -s ? (k + s) * (k + s) / (4. * s) : 0., shine = pow(1. - max(dot(n, -d), 0.), 4.) * smoothstep(.2, -.8, dot(l, -d));
    float light = up * (1. + 9. * shine) * 12.5 / (far * far);
    if (light > 0.) light *= free(q + n * .012, normalize(l + n * max(0., s - k)), far);
    vec3 w = normalize(white - q);
    float soft = fill * max(.25 + .75 * dot(n, w), 0.);
    float hollow = clamp(head(q + n * .12) / .12, .25, 1.);
    c = vec3(.80, .77, .72) * (vec3(1., .95, .88) * light + vec3(1., .98, .95) * soft * hollow + .012 * hollow) + back * .15;
  }
  c = c / (1. + .25 * c);
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}`,
  });
  svg.add('rect', { x: LEFT, y: TOP, width: W, height: H, rx: 2, class: 'f' });
  // ---- From above: the head looks down, to the camera ----
  const [mx, my] = MID;
  svg.add('text', { x: mx, y: 24, class: 'middle' }, 'from above');
  svg.add('circle', { cx: mx, cy: my, r: R, class: 'grid' });
  const beam = svg.add('path', { class: 'b area plain' });
  const sheet = svg.add('line', { style: 'stroke:var(--text);stroke-width:5;stroke-linecap:butt' });
  svg.add('path', { d: `M${mx - 5} ${my + 15}L${mx} ${my + 25}L${mx + 5} ${my + 15}`, class: 'f solid' });
  svg.add('ellipse', { cx: mx, cy: my, rx: 14, ry: 17, style: 'fill:var(--card)' });
  svg.add('ellipse', { cx: mx, cy: my, rx: 14, ry: 17, class: 'f area bold' });
  svg.add('path', { d: `M${mx - 13} 214h26v18h-26zM${mx - 6} 214v-8h12v8`, class: 'a area bold' });
  svg.add('text', { x: mx, y: 250, class: 'a middle' }, 'camera');
  const grip = svg.group(); grip.add('circle', { r: 14, class: 'b halo' }); grip.add('circle', { r: 9, class: 'b grip' });
  const at = (deg, r) => [mx + r * Math.sin(deg * DEG), my + r * Math.cos(deg * DEG)];
  stage.drawn(() => {
    const l = a * DEG, c = side() * CARD * DEG, [x, y] = at(a, R), s = at(side() * CARD, 38), u = [Math.cos(c) * 13, -Math.sin(c) * 13];
    paint.set({ lamp: [3.4 * Math.sin(l), 1.8, 3.4 * Math.cos(l)], white: [1.5 * Math.sin(c), -.5, 1.5 * Math.cos(c)], fill: thrown() });
    svg.set(beam, { d: `M${x} ${y}L${mx + 15 * Math.cos(l)} ${my - 15 * Math.sin(l)}L${mx - 15 * Math.cos(l)} ${my + 15 * Math.sin(l)}Z` });
    svg.show(sheet, Boolean(card));
    svg.set(sheet, { x1: s[0] - u[0], y1: s[1] - u[1], x2: s[0] + u[0], y2: s[1] + u[1] });
    svg.set(grip.root, { transform: `translate(${x} ${y})` });
  });
  const where = () => (away() <= 15 ? 'from the front' : away() < 65 ? 'from the front and the side' : away() <= 110 ? 'from the side' : away() < 140 ? 'from the side and behind' : 'from behind');
  stage.numbers(() => `[b:Lamp]: ${say(away())}° from the camera, light **${where()}**`);
  stage.handle({ at: () => at(a, R), to: (x, y) => { if (Math.hypot(x - mx, y - my) > 8) put(Math.atan2(x - mx, y - my) / DEG); },
    axes: [{ label: 'The lamp: degrees from the camera', min: -180, max: 180, step: 5, get: () => a, set: put, say: () => `${away()} degrees, light ${where()}` }] });
  stage.choice({ label: 'A white card', options: ['No card', 'White card'], get: () => card, set: (v) => { card = v; } });
  const go = (deg, c) => () => { [a, card] = [deg, c]; stage.update(); };
  return {
    checks: { front: () => !stage.held && away() <= 12, side: () => !stage.held && !card && away() >= 78 && away() <= 102, card: () => !stage.held && card === 1 && away() >= 78 && away() <= 102, behind: () => !stage.held && !card && away() >= 140 },
    solve: { front: go(0, 0), side: go(90, 0), card: go(90, 1), behind: go(145, 0) },
  };
});
