// Gray made of pencil lines. First a card of hatching beside a card of flat gray, then a ball with three layers of lines whose borders a finger pulls.
visual('pictures-shade-hatching', (stage) => {
  const W = 360, H = 300, PEN = 2.4, GOAL = 0.4, LEFT = [26, 42, 150, 200], RIGHT = [184, 42, 150, 200]; // x, y, width, height of the two cards
  const PAPER = [244, 239, 230], INK = [42, 38, 53], R = 104, C = [126, 150], GAP = 6, THIN = 1.5, LAMP = [-0.5, 0.55, 0.669]; // right, up, toward us
  let mode = 0, gap = 14, c = [0.35, -0.1, -0.35];
  // From afar an eye adds up the light of lines and paper, and light isn't the number in a color: so first to light, then back.
  const lit = (v) => { const k = v / 255; return k <= 0.04045 ? k / 12.92 : ((k + 0.055) / 1.055) ** 2.4; }, number = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const mixed = (ink) => PAPER.map((p, i) => Math.round(number(lit(p) * (1 - ink) + lit(INK[i]) * ink)));
  const one = () => PEN / gap, covered = () => (mode === 1 ? 1 - (1 - one()) ** 2 : one());
  // The ball. Where a layer of lines begins is said by c, the cosine between the surface and the lamp.
  const side = Math.hypot(LAMP[0], LAMP[1]), U = [-LAMP[0] / side, LAMP[1] / side], V = [-U[1], U[0]], LEAN = Math.atan2(side, LAMP[2]); // on the screen: away from the lamp, and across
  const ACROSS = [0, -0.56, 0.56], LAYER = THIN / GAP, INKS = [1, 2, 3].map((k) => 1 - (1 - LAYER) ** k), DARK = (k) => limit(0.02 + 0.62 * (1 - k), 0, 0.6);
  const BEST = [INKS[0] / 2, (INKS[0] + INKS[1]) / 2, (INKS[1] + INKS[2]) / 2].map((d) => 1 - (d - 0.02) / 0.62); // where the gray is half way between two steps
  const reach = (i) => Math.sqrt(1 - ACROSS[i] ** 2);
  const along = (i) => reach(i) * Math.sin(Math.acos(limit(c[i] / reach(i), -1, 1)) - LEAN);
  const place = (i) => [0, 1].map((k) => C[k] + R * (along(i) * U[k] + ACROSS[i] * V[k]));
  const pull = (i, s) => { const a = limit(Math.asin(limit(s / reach(i), -0.999, 0.999)), 0.25 - LEAN, 1.1); c[i] = round(reach(i) * Math.cos(a + LEAN), 3); };
  const svg = stage.svg(W, H, 'A card of hatching beside a gray card, or a ball drawn with three layers of lines');
  const paint = stage.shader({
    values: { ball: 0, one: c[0], two: c[1], three: c[2], card: 'card' },
    code: `vec3 flat_(float ink) {
  vec3 p = vec3(${PAPER.map((v) => lit(v)).join(',')}), i = vec3(${INK.map((v) => lit(v)).join(',')}), c = mix(p, i, ink);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
}
float lamp(vec2 q) { return dot(vec3(q.x, -q.y, sqrt(max(0., 1. - dot(q, q)))), vec3(${LAMP.join(',')})); }
vec3 color(vec2 p) {
  vec3 c = flat_(0.);
  if (ball > .5) {
    vec2 a = (p - vec2(304., 84.)) / 42., b = (p - vec2(304., 208.)) / 42.;
    float k = lamp(a), m = lamp(b), n = step(m, one) + step(m, two) + step(m, three);
    c = mix(flat_(clamp(.02 + .62 * (1. - k), 0., .6)), c, smoothstep(-px, px, (length(a) - 1.) * 42.));
    c = mix(flat_(1. - pow(${1 - LAYER}, n)), c, smoothstep(-px, px, (length(b) - 1.) * 42.));
  }
  vec2 e = abs(p - vec2(${W / 2}., ${H / 2}.)) - vec2(${W / 2 - 14}., ${H / 2 - 14}.);
  return mix(c, card, smoothstep(-px, px, length(max(e, 0.)) - 14.));
}`,
  });
  const ink = `rgb(${INK})`, word = { style: `stroke:none;fill:${ink}` };
  const cards = svg.group(), ball = svg.group();
  cards.add('rect', { x: LEFT[0], y: LEFT[1], width: LEFT[2], height: LEFT[3], style: `fill:rgb(${mixed(GOAL)});stroke:none` });
  cards.add('text', { x: LEFT[0] + LEFT[2] / 2, y: 28, class: 'middle', ...word }, 'flat gray');
  cards.add('text', { x: RIGHT[0] + RIGHT[2] / 2, y: 28, class: 'middle', ...word }, 'lines');
  const clip = svg.add('clipPath', { id: 'shade-hatching' });
  clip.append(svg.add('rect', { x: RIGHT[0], y: RIGHT[1], width: RIGHT[2], height: RIGHT[3] }));
  const lines = cards.add('path', { style: `stroke:${ink};stroke-width:${PEN};stroke-linecap:butt`, 'clip-path': 'url(#shade-hatching)' });
  const arrow = cards.add('path', { style: 'stroke:#a3364f;stroke-width:2' }), halo = cards.add('circle', { r: 15, style: 'fill:#a3364f;fill-opacity:.25;stroke:none' }), grip = cards.add('circle', { r: 9, style: 'fill:#a3364f;stroke:#fff' });
  ball.add('circle', { cx: C[0], cy: C[1], r: R, style: `stroke:${ink};stroke-width:1.5` });
  const layers = c.map(() => ball.add('path', { style: `stroke:${ink};stroke-width:${THIN};stroke-linecap:butt` })), COLORS = ['#a3364f', '#30687f', '#8a5408'];
  const borders = c.map((_, i) => ball.add('path', { style: `stroke:${COLORS[i]};stroke-width:2.5` }));
  const grips = c.map((_, i) => [ball.add('circle', { r: 15, style: `fill:${COLORS[i]};fill-opacity:.25;stroke:none` }), ball.add('circle', { r: 10, style: `fill:${COLORS[i]};stroke:#fff` }), ball.add('text', { class: 'middle', style: 'stroke:none;fill:#fff;font-weight:700' }, i + 1)]);
  ball.add('text', { x: 304, y: 30, class: 'middle', ...word }, 'gray');
  ball.add('text', { x: 304, y: 156, class: 'middle', ...word }, 'yours, from afar');
  const TURN = [45, -12, 100].map((d) => d * Math.PI / 180);
  const facing = (x, y) => LAMP[0] * x - LAMP[1] * y + LAMP[2] * Math.sqrt(Math.max(0, 1 - x * x - y * y));
  /** The lines of a layer: pieces of parallel lines over the ball, where the lamp reaches it less than the border says. */
  function hatch(i) {
    const [u, v] = [Math.cos(TURN[i]), Math.sin(TURN[i])];
    let d = '';
    for (let off = -R + GAP / 2; off < R; off += GAP) {
      const half = Math.sqrt(R * R - off * off), P = (t) => [C[0] + t * u - off * v, C[1] + t * v + off * u], steps = Math.ceil(half);
      const seen = (t) => facing((t * u - off * v) / R, (t * v + off * u) / R) < c[i];
      let from = null;
      for (let k = 0; k <= steps; k++) {
        const t = -half + 2 * half * k / steps, on = seen(t);
        if (on && from === null) from = t;
        if (from !== null && (!on || k === steps)) { d += `M${P(from).map((w) => round(w, 1)).join(' ')}L${P(t).map((w) => round(w, 1)).join(' ')}`; from = null; }
      }
    }
    return d;
  }
  const HELD = 6, knob = () => [RIGHT[0] + HELD * gap, 264]; // the finger holds the sixth line, and the others share the way evenly
  function draw() {
    paint.set({ ball: mode === 2 ? 1 : 0, one: c[0], two: c[1], three: c[2] });
    svg.show(cards, mode < 2);
    svg.show(ball, mode === 2);
    if (mode < 2) {
      const [x, y, w, h] = RIGHT, all = [];
      for (let k = 0; k <= 40; k++) { const at = x + k * gap; if (at < x + w + 3) all.push(`M${round(at, 2)} ${y}V${y + h}`); }
      if (mode) { for (let k = 0; k <= 60; k++) { const at = y + k * gap; if (at < y + h + 3) all.push(`M${x} ${round(at, 2)}H${x + w}`); } }
      svg.set(lines, { d: all.join('') });
      const [kx, ky] = knob();
      svg.set(arrow, { d: `M${round(kx, 1)} ${y}V${ky}` });
      for (const e of [halo, grip]) svg.set(e, { cx: kx, cy: ky });
    } else c.forEach((k, i) => {
      svg.set(layers[i], { d: hatch(i) });
      // The border itself: a circle on the ball, of which we see the near part.
      const wide = Math.sqrt(Math.max(0, 1 - k * k)), d = Array.from({ length: 73 }, (_, j) => j / 72 * TAU).map((t) => {
        const s = k * -side + wide * Math.cos(t) * LAMP[2], z = k * LAMP[2] + wide * Math.cos(t) * side, m = wide * Math.sin(t);
        return z < 0 ? null : [C[0] + R * (s * U[0] + m * V[0]), C[1] + R * (s * U[1] + m * V[1])].map((w) => round(w, 1)).join(' ');
      });
      svg.set(borders[i], { d: d.map((p, j) => (p ? `${d[j - 1] ? 'L' : 'M'}${p}` : '')).join('') });
      const [x, y] = place(i);
      for (const e of grips[i].slice(0, 2)) svg.set(e, { cx: x, cy: y });
      svg.set(grips[i][2], { x, y: y + 5 });
    });
  }
  stage.drawn(draw);
  const spread = (v) => { gap = limit(snap(v, 0.2), 4, 24); };
  const wide = stage.handle({ at: knob, way: 'sideways', to: (x) => spread((x - RIGHT[0]) / HELD), axes: [{ label: 'From one line to the next', min: 4, max: 24, step: 0.2, get: () => gap, set: spread, say: () => `ink covers ${Math.round(covered() * 100)} percent` }] });
  const three = c.map((_, i) => stage.handle({ at: () => place(i), to: (x, y) => pull(i, ((x - C[0]) * U[0] + (y - C[1]) * U[1]) / R),
    axes: [{ label: `Where layer ${i + 1} begins, away from the lamp`, min: -0.6, max: 0.75, step: 0.02, get: () => along(i), set: (v) => pull(i, v) }] }));
  const off = (i) => c[i] - BEST[i], near = () => c.every((_, i) => Math.abs(off(i)) < 0.13);
  stage.numbers(() => (mode < 2 ? `ink covers **${Math.round(covered() * 100)}%** | flat gray: as 40%`
    : c.map((_, i) => `layer ${i + 1}: ${Math.abs(off(i)) < 0.13 ? '**fits**' : off(i) > 0 ? 'too much' : 'too little'}`).join(' | ')));
  stage.choice({ label: 'What to draw', options: ['Lines', 'Crossed', 'A ball'], get: () => mode, set: (v) => { mode = v; } });
  const sort = () => { wide.show(mode < 2); for (const h of three) h.show(mode === 2); };
  stage.again.push(sort);
  sort();
  const go = (act) => () => { act(); stage.update(); }, same = () => !stage.held && Math.abs(covered() - GOAL) < 0.025;
  return {
    checks: { lines: () => mode === 0 && same(), crossed: () => mode === 1 && same(), ball: () => mode === 2 && !stage.held && near() },
    solve: { lines: go(() => { mode = 0; gap = 6; }), crossed: go(() => { mode = 1; gap = 10.6; }), ball: go(() => { mode = 2; c = BEST.map((v) => round(v, 2)); }) },
  };
});
