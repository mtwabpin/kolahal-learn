// Two eggs and a lemon in warm and in cold light. A finger puts a marker on something and so tells the camera: this is gray or white. The camera multiplies red, green and blue so that it is, and everything else changes along.
visual('pictures-photo-white', (stage) => {
  const W = 340, H = 226; // the picture, in units
  // Black bodies in linear sRGB, each with the brightness 1: a lamp of 2700 K, blue sky of 7500 K, and the sun at noon, 5500 K.
  const WARM = [1.912, 0.811, 0.191], COLD = [0.972, 0.991, 1.175], SUN = [1.14, 0.973, 0.861], MOST = 8;
  let light = 0, at = [262, 204], picked = false;

  // ---- The things: round ones as [middle, half axes, color, name], a table and a wall ----
  const EGG = [0.86, 0.85, 0.83], THINGS = [[[-1.02, 0.36, 0.05], [0.31, 0.38, 0.31], EGG, 'egg'], [[0.02, 0.27, -0.25], [0.39, 0.27, 0.27], [0.95, 0.68, 0.06], 'lemon'],
    [[0.34, 0.27, -0.25], [0.15, 0.095, 0.095], [0.95, 0.68, 0.06], 'lemon'], [[1.04, 0.36, 0.05], [0.31, 0.38, 0.31], EGG, 'egg']];
  const TABLE = [0.34, 0.20, 0.11], WALL = [0.55, 0.55, 0.55], BACK = 1.5, EYE = [0, 1.5, -5], F = 560, DOWN = 0.16;
  const LAMPS = [[[2.7, 2.3, -1.5], 6.2], [[-2.7, 2.1, -1.5], 5.8]]; // the lamp on the right and the window on the left
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** How far from o along d the round thing is, or Infinity. */
  function meet(o, d, [c, r]) {
    const p = [0, 1, 2].map((i) => (o[i] - c[i]) / r[i]), q = [0, 1, 2].map((i) => d[i] / r[i]), a = dot(q, q), b = dot(p, q), e = b * b - a * (dot(p, p) - 1);
    if (e < 0) return Infinity;
    const t = (-b - Math.sqrt(e)) / a;
    return t > 1e-3 ? t : Infinity;
  }
  const shape = (v) => { const l = Math.sqrt(dot(v, v)); return [v[0] / l, v[1] / l, v[2] / l]; };
  /** What is at x, y of the picture: its color, its name, and how much light it gets from the lamp and from the window. For the marker only: the shader below calculates the same for the picture. */
  function look(x, y) {
    const u = (x - W / 2) / F, v = (H / 2 - y) / F, d = shape([u, v * Math.cos(DOWN) - Math.sin(DOWN), Math.cos(DOWN) + v * Math.sin(DOWN)]);
    let t = Infinity, thing = null;
    for (const s of THINGS) { const k = meet(EYE, d, s); if (k < t) [t, thing] = [k, s]; }
    const floor = d[1] < 0 ? -EYE[1] / d[1] : Infinity, wall = (BACK - EYE[2]) / d[2];
    let n, color, name;
    if (t === Infinity) { if (floor < wall) [t, n, color, name] = [floor, [0, 1, 0], TABLE, 'table']; else [t, n, color, name] = [wall, [0, 0, -1], WALL, 'wall']; }
    const p = [0, 1, 2].map((i) => EYE[i] + d[i] * t);
    if (!n) { n = shape([0, 1, 2].map((i) => (p[i] - thing[0][i]) / thing[1][i] ** 2)); [, , color, name] = thing; }
    if (name === 'table') { const g = 0.82 + 0.18 * Math.sin(p[2] * 21 + 1.6 * Math.sin(p[0] * 1.3)) * Math.sin(p[2] * 7.3); color = color.map((c) => c * g); }
    const got = LAMPS.map(([l, power]) => {
      const q = [0, 1, 2].map((i) => l[i] - p[i]), far = Math.sqrt(dot(q, q)), e = q.map((c) => c / far), cos = dot(n, e);
      if (cos <= 0) return 0.045;
      const from = [0, 1, 2].map((i) => p[i] + n[i] * 0.004);
      let free = 1;
      if (name !== 'wall') for (const s of THINGS) { // a lamp has a size, so a shadow has a soft edge. No shadow reaches the wall
        const wide = s[1].map((r) => r * 1.3 + 0.03); // far past it: nothing more to ask
        if (meet(from, e, [s[0], wide]) === Infinity && [0, 1, 2].reduce((v, i) => v + ((from[i] - s[0][i]) / wide[i]) ** 2, 0) > 1) continue;
        let hits = 0;
        for (let k = 0; k < 4; k++) { const o = shape([e[0] + (k % 2 - 0.5) * 0.06, e[1] + ((k >> 1) - 0.5) * 0.06, e[2]]); if (meet(from, o, s) < far) hits++; }
        free -= hits / 4;
      }
      return 0.045 + power * cos * Math.max(0, free) / far ** 2;
    });
    return { color, name, got };
  }
  /** The light from there that reaches the camera, in red, green and blue. */
  const sent = ({ color, got }) => { const [a, b] = [light !== 1 ? got[0] : 0, light !== 0 ? got[1] : 0].map((v) => v * (light === 2 ? 0.8 : 1)); return color.map((c, i) => c * (a * WARM[i] + b * COLD[i])); };
  const bright = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  /** What the camera multiplies red, green and blue by: so that the marked point gets three equal values, or, before, so that things in the sun at noon are right. */
  const gains = () => { const c = picked ? sent(look(...at)) : SUN, b = bright(c); return c.map((v) => Math.min(MOST, b / v)); };
  const place = () => look(...at).name;

  // ---- The picture: the same scene, for each pixel ----
  const real = (v) => { const s = String(v); return /[.e]/.test(s) ? s : `${s}.`; }, vec = (v) => `vec3(${v.map(real).join(', ')})`, each = (f) => THINGS.map(f).join('\n');
  const svg = stage.svg(360, 242, 'Two eggs and a lemon on a table in front of a gray wall, and a marker that can be put on them');
  const paint = stage.shader({
    x: 10, y: 8, width: W, height: H, values: { warm: [1, 1, 1], cold: [0, 0, 0] },
    code: `float meet(vec3 o, vec3 d, vec3 c, vec3 r) { // how far along d the round thing is, or 1e9
  vec3 p = (o - c) / r, q = d / r; float a = dot(q, q), b = dot(p, q), e = b * b - a * (dot(p, p) - 1.);
  if (e < 0.) return 1e9;
  float t = (-b - sqrt(e)) / a;
  return t > 1e-3 ? t : 1e9;
}
float hides(vec3 o, vec3 e, float far, vec3 c, vec3 r) { // how much of a lamp the round thing hides: a lamp has a size, so a shadow has a soft edge
  vec3 wide = r * 1.3 + .03, q = (o - c) / wide;
  if (dot(q, q) > 1. && meet(o, e, c, wide) > 1e8) return 0.;
  float n = 0.;
  for (int k = 0; k < 4; k++) if (meet(o, normalize(e + vec3(float(k % 2) - .5, float(k / 2) - .5, 0.) * .06), c, r) < far) n++;
  return n / 4.;
}
float light(vec3 p, vec3 n, vec3 l, float power, bool wall) {
  vec3 q = l - p; float far = length(q), c = dot(n, q) / far, free = 1.;
  if (c <= 0.) return .045;
  vec3 e = q / far, o = p + n * .004;
  if (!wall) {
${each(([c, r]) => `    free -= hides(o, e, far, ${vec(c)}, ${vec(r)});`)}
  }
  return .045 + power * c * max(0., free) / (far * far);
}
vec3 shown(vec2 at) {
  vec2 u = (at - vec2(${W / 2}., ${H / 2}.)) * vec2(1., -1.) / ${F}.;
  vec3 o = ${vec(EYE)}, d = normalize(vec3(u.x, u.y * ${Math.cos(DOWN)} - ${Math.sin(DOWN)}, ${Math.cos(DOWN)} + u.y * ${Math.sin(DOWN)})), n, c;
  float t = 1e9, k;
${each(([c, r, color]) => `  k = meet(o, d, ${vec(c)}, ${vec(r)}); if (k < t) { t = k; c = ${vec(color)}; n = (o + d * t - ${vec(c)}) / (${vec(r)} * ${vec(r)}); }`)}
  bool wall = false;
  if (t > 1e8) {
    float low = d.y < 0. ? -o.y / d.y : 1e9, back = (${real(BACK)} - o.z) / d.z;
    wall = low >= back; t = min(low, back);
    vec3 p = o + d * t;
    n = wall ? vec3(0., 0., -1.) : vec3(0., 1., 0.);
    c = wall ? ${vec(WALL)} : ${vec(TABLE)} * (.82 + .18 * sin(p.z * 21. + 1.6 * sin(p.x * 1.3)) * sin(p.z * 7.3));
  }
  n = normalize(n);
  vec3 p = o + d * t;
  c *= light(p, n, ${vec(LAMPS[0][0])}, ${real(LAMPS[0][1])}, wall) * warm + light(p, n, ${vec(LAMPS[1][0])}, ${real(LAMPS[1][1])}, wall) * cold;
  c = clamp(c, 0., 1.);
  return mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); // from light to the value in the picture, as sRGB says
}
vec3 color(vec2 p) { vec2 s = vec2(.25, -.25) * px; return .5 * (shown(p + s) + shown(p - s)); }`,
  });
  const ring = svg.group();
  for (const style of ['stroke:#000;stroke-opacity:.55;stroke-width:5', 'stroke:#fff;stroke-width:2.5']) ring.add('path', { d: 'M14 0A14 14 0 1 1 -14 0A14 14 0 1 1 14 0M14 0H20M-14 0H-20M0 14V20M0 -14V-20', style: `fill:none;${style}` });
  stage.drawn(() => {
    const k = gains(), on = [light !== 1 ? 1 : 0, light !== 0 ? 1 : 0].map((v) => v * (light === 2 ? 0.8 : 1) * 1.05);
    paint.set({ warm: WARM.map((v, i) => v * on[0] * k[i]), cold: COLD.map((v, i) => v * on[1] * k[i]) });
    svg.set(ring.root, { transform: `translate(${at[0] + 10} ${at[1] + 8})` });
  });
  const put = (x, y) => { at = [limit(x, 12, W - 12), limit(y, 12, H - 12)]; picked = true; };
  const times = (v) => say(v, v < 10 ? 2 : 0);
  stage.numbers(() => { const k = gains(); return `${picked ? `Gray or white: **the ${place()}**` : 'Set for the **sun at noon**'} | [c:red] × ${times(k[0])} | [d:green] × ${times(k[1])} | [a:blue] × ${times(k[2])}`; });
  stage.handle({ at: () => [at[0] + 10, at[1] + 8], to: (x, y) => put(x - 10, y - 8), axes: [
    { label: 'The marker, from left to right', min: 12, max: W - 12, step: 4, get: () => at[0], set: (v) => put(v, at[1]) },
    { label: 'The marker, from top to bottom', min: 12, max: H - 12, step: 4, get: () => at[1], set: (v) => put(at[0], v) }] });
  stage.choice({ label: 'Light', options: ['Lamp', 'Window', 'Both'], get: () => light, set: (v) => { light = v; } });
  const go = (l, x, y) => () => { light = l; put(x, y); stage.update(); }, on = (l, name) => () => !stage.held && picked && light === l && place() === name;
  return { checks: { white: on(0, 'egg'), lemon: on(0, 'lemon'), both: on(2, 'egg') }, solve: { white: go(0, 282, 122), lemon: go(0, 172, 142), both: go(2, 300, 128) } };
});
