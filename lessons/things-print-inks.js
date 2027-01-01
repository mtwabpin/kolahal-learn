// Four inks in dots, as a magazine has them. A finger pulls at the edge of a dot, and all dots of that ink get as large. Seen from afar they mix: the color is calculated from how much of the paper each ink and each overlap covers.
visual('things-print-inks', (stage) => {
  // The inks as a screen shows them, and the usual turn of their grids in degrees.
  const INKS = [['cyan', [0, 160, 225], 15], ['magenta', [226, 0, 122], 75], ['yellow', [255, 237, 0], 0], ['black', [32, 30, 36], 45]];
  const lin = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4), out = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  const LIGHT = INKS.map(([, c]) => c.map(lin));
  /** What color [cover] looks like from afar: each ink lets through a part of the light, and takes it only where its dots are. Returns red, green, blue as light. */
  const seen = (cover) => [0, 1, 2].map((k) => LIGHT.reduce((l, ink, i) => l * (1 - cover[i] * (1 - ink[k])), 1));
  /** The same as numbers that follow the eye: light or dark, green to red, blue to yellow. */
  function eye([r, g, b]) {
    const f = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
    const [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089].map(f);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const css = (c) => `rgb(${c.map(out).join(' ')})`;
  /** The part of its square that a dot covers, by its radius in squares, and back. */
  const covers = (r) => { if (r <= 0.5) return Math.PI * r * r; const a = Math.acos(0.5 / r); return Math.PI * r * r - 4 * (r * r * a - 0.5 * Math.sqrt(r * r - 0.25)); };
  const radius = (c) => { let [lo, hi] = [0, Math.SQRT1_2]; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (covers(m) < c) lo = m; else hi = m; } return c >= 1 ? 0.72 : c <= 0 ? 0 : lo; };
  const WANTED = [[0.6, 0, 1, 0], [0, 0.5, 1, 0], [0, 0, 0, 0.6]];
  const cover = [0.15, 0.15, 0.15, 0];
  let goal = 0;

  const W = 360, H = 306, BOX = 80, px = (i) => 5 + i * 90, TOP = 4, LOW = 118, TALL = 156;
  const svg = stage.svg(W, H, 'The dots of four inks, their print much enlarged, and beside it the color from afar next to a wanted one');
  const clips = INKS.map((_, i) => { const id = `plate${Stage.count = (Stage.count ?? 0) + 1}`; svg.add('clipPath', { id }).append(svg.add('rect', { x: px(i), y: TOP, width: BOX, height: BOX, rx: 6 })); return id; });
  INKS.forEach((_, i) => svg.add('rect', { x: px(i), y: TOP, width: BOX, height: BOX, rx: 6, style: 'fill:#ffffff;stroke:var(--line)' }));
  const spots = INKS.map(([, c], i) => svg.add('circle', { cx: px(i) + BOX / 2, cy: TOP + BOX / 2, style: `fill:rgb(${c.join(' ')});stroke:none`, 'clip-path': `url(#${clips[i]})` }));
  INKS.forEach(([name], i) => svg.add('text', { x: px(i) + BOX / 2, y: TOP + BOX + 18, class: 'middle' }, name));
  const halos = INKS.map(() => svg.add('circle', { r: 14, style: 'stroke:#55506a;stroke-width:1.5;stroke-opacity:.6' })), grips = INKS.map(() => svg.add('circle', { r: 8, style: 'fill:#55506a;stroke:#ffffff;stroke-width:3' }));
  const mine = svg.add('rect', { x: 184, y: LOW, width: 85, height: TALL - 20, style: 'stroke:none' }), want = svg.add('rect', { x: 269, y: LOW, width: 85, height: TALL - 20, style: 'stroke:none' });
  svg.add('text', { x: 84, y: LOW + TALL + 18, class: 'middle' }, 'much enlarged');
  svg.add('text', { x: 226, y: LOW + TALL - 3, class: 'middle' }, 'from afar');
  svg.add('text', { x: 312, y: LOW + TALL - 3, class: 'middle' }, 'wanted');
  const says = svg.add('text', { x: 269, y: LOW + TALL + 20, class: 'strong middle' });
  const paint = stage.shader({
    x: 5, y: LOW, width: 160, height: TALL, values: { a: 0, b: 0, c: 0, d: 0, ...Object.fromEntries(LIGHT.map((l, i) => [`ink${i}`, l])) },
    code: `vec3 dots(vec2 p, vec3 ink, float deg, float r) {
  float t = radians(deg); vec2 q = mat2(cos(t), sin(t), -sin(t), cos(t)) * p / 21.;
  float far = length(fract(q) - .5);
  return mix(vec3(1.), ink, r <= 0. ? 0. : smoothstep(px / 21., -px / 21., far - r));
}
vec3 color(vec2 p) {
  vec3 l = dots(p, ink0, 15., a) * dots(p, ink1, 75., b) * dots(p, ink2, 0., c) * dots(p, ink3, 45., d);
  return mix(l * 12.92, 1.055 * pow(l, vec3(1. / 2.4)) - .055, step(.0031308, l));
}`,
  });
  const off = () => { const [x, y] = [eye(seen(cover)), eye(seen(WANTED[goal]))]; return x.map((v, i) => v - y[i]); };
  const near = () => Math.hypot(...off()) < 7;
  /** What is most wrong with it, in a word. */
  const word = () => { const d = off(), i = [0, 1, 2].sort((x, y) => Math.abs(d[y]) - Math.abs(d[x]))[0]; return [['too dark', 'too light'], ['too green', 'too red'], ['too blue', 'too yellow']][i][d[i] > 0 ? 1 : 0]; };
  const REACH = BOX / 2, at = (i) => { const r = Math.min(radius(cover[i]), Math.SQRT1_2) * BOX * Math.SQRT1_2; return [px(i) + REACH + r, TOP + REACH - r]; };
  function draw() {
    spots.forEach((e, i) => { svg.set(e, { r: radius(cover[i]) * BOX }); svg.show(e, cover[i] > 0); });
    INKS.forEach((_, i) => { for (const e of [halos[i], grips[i]]) { const [x, y] = at(i); svg.set(e, { cx: x, cy: y }); } });
    paint.set(Object.fromEntries(['a', 'b', 'c', 'd'].map((n, i) => [n, radius(cover[i])])));
    svg.set(mine, { style: `fill:${css(seen(cover))};stroke:none` });
    svg.set(want, { style: `fill:${css(seen(WANTED[goal]))};stroke:none` });
    svg.set(says, { class: `${near() ? 'd' : 'f'} strong middle` }, near() ? 'the same' : word());
  }
  stage.drawn(draw);
  const total = () => Math.round(cover.reduce((a, b) => a + b) * 100);
  stage.numbers(() => `${INKS.map(([n], i) => `${n[0].toUpperCase()}${n.slice(1)} ${Math.round(cover[i] * 100)}%`).join(' | ')} | **In all ${total()}%**`);
  INKS.forEach(([name], i) => {
    const set = (v) => { cover[i] = limit(snap(v, 0.05), 0, 1); };
    stage.handle({
      at: () => at(i), to: (x, y) => set(covers(limit((x - px(i) - REACH + TOP + REACH - y) / 2 / Math.SQRT1_2 / BOX, 0, Math.SQRT1_2))),
      axes: [{ label: `The dots of ${name}`, min: 0, max: 1, step: 0.05, get: () => cover[i], set, say: (v) => `cover ${Math.round(v * 100)}% of the paper` }],
    });
  });
  stage.choice({ label: 'The color that is wanted', options: ['Leaf', 'Orange', 'Gray'], get: () => goal, set: (i) => { goal = i; } });
  const go = (g, list) => () => { goal = g; list.forEach((v, i) => { cover[i] = v; }); stage.update(); };
  return {
    checks: { leaf: () => goal === 0 && near(), orange: () => goal === 1 && near(), three: () => goal === 2 && near() && cover[3] === 0, black: () => goal === 2 && near() && total() <= 70 },
    solve: { leaf: go(0, [0.6, 0, 1, 0]), orange: go(1, [0, 0.5, 1, 0]), three: go(2, [0.55, 0.3, 0.35, 0]), black: go(2, [0, 0, 0, 0.6]) },
  };
});
