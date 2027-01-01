// What a skeleton is for. A soft figure lies on the floor. A finger pulls its bones into it, and each part that has its bones gets up.
visual('primary-bones-hold-up', (stage) => {
  const W = 360, H = 300, FLOOR = 280, X = 222, LEG = 92, BACK = 74;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  const SKIN = mix('warn', 35, '#f0cdb0'), SHIRT = mix('info', 55), PANTS = mix('accent', 50), INK = '#2b2540', HAIR = mix('warn', 30, '#7d4b32'), SHOE = mix('text', 45, '#5a5470'), BONE = mix('text', 6, '#fffdf8'), EDGE = mix('text', 45, '#4a4560');
  // How far each group of bones is on its way into the body, from 0 (beside it) to 1 (in its place).
  const t = { legs: 0, back: 0, head: 0 };
  const TRAY = { head: [48, 38], back: [48, 122], legs: [48, 222] };

  // ---- How the body stands ----

  /** The body gets up in the second half of the way, so that the finger seems to lift it. */
  const lift = (v) => { const p = limit((v - 0.3) / 0.7, 0, 1); return p * p * (3 - 2 * p); };
  /** Where everything is. A leg keeps its length: the lower the hips, the farther out the feet. Without bones the back folds over. */
  function pose() {
    const l = lift(t.legs), bend = (1 - lift(t.back)) * 2.5, k = lift(t.head);
    const hip = FLOOR - 26 - 75.5 * l, down = FLOOR - 10 - hip, out = Math.sqrt(LEG ** 2 - down ** 2);
    const along = (u) => {
      const a = bend * u, r = bend > 0.01 ? BACK / bend : 0;
      return [X + (r ? r * (1 - Math.cos(a)) : 0), Math.min(hip - (r ? r * Math.sin(a) : BACK * u), FLOOR - 24), a];
    };
    const [nx, ny] = along(1), tall = 24 - 10 * (1 - k), wide = 24 + 4 * (1 - k);
    return { l, bend, k, hip, out, along, tall, wide, head: [nx + 27 * Math.sin(bend), Math.min(ny - 27 * Math.cos(bend), FLOOR - tall - 1)] };
  }
  /** The height of the figure in cm. Standing it is 136 cm tall. */
  function height() {
    const p = pose(), top = Math.min(p.head[1] - p.tall, ...[0, 0.25, 0.5, 0.75, 1].map((u) => p.along(u)[1] - 24 * Math.abs(Math.sin(p.along(u)[2]))));
    return Math.round((FLOOR - top) * 0.605);
  }
  /** Where a group of bones belongs, in the body as it is now. */
  function goal(key) {
    const p = pose();
    return key === 'legs' ? [X, FLOOR - 56] : key === 'back' ? [X, p.hip - 38] : [p.head[0], p.head[1]];
  }
  const at = (key) => { const g = goal(key), a = TRAY[key]; return [0, 1].map((i) => a[i] + (g[i] - a[i]) * t[key]); };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A soft figure on the floor, and beside it its bones: the skull, the back with ribs and arms, and the legs');
  svg.add('line', { x1: 108, x2: 352, y1: FLOOR + 3, y2: FLOOR + 3, class: 'axis bold' });
  const body = svg.group(), bones = svg.group();
  const thick = (d, color, width, g = body) => g.add('path', { d, style: `stroke:${color};stroke-width:${width};fill:none` });
  /** One bone: a shaft with two round ends. */
  function bone(x1, y1, x2, y2, w = 6) {
    const long = Math.hypot(x2 - x1, y2 - y1) || 1, [px, py] = [-(y2 - y1) / long * w * 0.42, (x2 - x1) / long * w * 0.42];
    for (const [color, more] of [[EDGE, 2.4], [BONE, 0]]) {
      thick(`M${x1} ${y1}L${x2} ${y2}`, color, w * 0.8 + more, bones);
      for (const [x, y] of [[x1, y1], [x2, y2]]) for (const s of [-1, 1]) bones.add('circle', { cx: x + px * s, cy: y + py * s, r: w * 0.5 + more / 2, style: `fill:${color};stroke:none` });
    }
  }
  const DRAW = {
    legs(x, y) {
      for (const s of [-1, 1]) { bone(x + s * 13, y - 40, x + s * 15, y + 1, 8); bone(x + s * 16, y + 9, x + s * 19, y + 42, 6.5); bone(x + s * 21, y + 50, x + s * 32, y + 51, 4); }
    },
    back(x, y) {
      const rib = (d, w = 3) => { thick(d, EDGE, w + 2, bones); thick(d, BONE, w, bones); };
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) rib(`M${x} ${y - 27 + i * 9}q${s * (17 + i * 0.5)} -2 ${s * (17 - i * 0.6)} 9`);
        rib(`M${x} ${y - 32}L${x + s * 26} ${y - 30}`, 3.5);
        bone(x + s * 29, y - 25, x + s * 34, y + 2, 5.5);
        bone(x + s * 35, y + 8, x + s * 37, y + 30, 4.5);
      }
      for (let i = 0; i < 9; i++) bones.add('rect', { x: x - 4, y: y - 37 + i * 7.6, width: 8, height: 6, rx: 2, style: `fill:${BONE};stroke:${EDGE};stroke-width:1.2` });
      bones.add('path', { d: `M${x - 20} ${y + 26}q20 8 40 0q2 14 -12 15q-8 -7 -16 0q-14 -1 -12 -15Z`, style: `fill:${BONE};stroke:${EDGE};stroke-width:1.4` });
    },
    head(x, y) {
      bones.add('path', { d: `M${x - 9} ${y + 8}v7q9 7 18 0v-7Z`, style: `fill:${BONE};stroke:${EDGE};stroke-width:1.4` });
      bones.add('path', { d: `M${x - 17} ${y - 2}a17 16 0 1 1 34 0q0 8 -6 12h-22q-6 -4 -6 -12Z`, style: `fill:${BONE};stroke:${EDGE};stroke-width:1.4` });
      for (const s of [-1, 1]) bones.add('circle', { cx: x + s * 7, cy: y + 1, r: 4.6, style: `fill:${INK};stroke:none` });
      bones.add('path', { d: `M${x - 5} ${y + 14}h10`, style: `stroke:${EDGE};stroke-width:1.6` });
    },
  };
  const grips = svg.group();

  function draw() {
    body.clear(); bones.clear(); grips.clear();
    const p = pose(), soft = 1 - p.l;
    for (const s of [-1, 1]) {
      const a = [X + s * 13, p.hip], b = [X + s * (13 + p.out), FLOOR - 10];
      thick(`M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + soft * 12} ${b[0]} ${b[1]}`, PANTS, 25);
      thick(`M${b[0]} ${b[1] + 2}h${s * 10}`, SHOE, 13);
    }
    // The arms hang from the shoulders, and what is too long lies on the floor.
    const [sx, sy, sa] = p.along(0.84);
    const arms = [-1, 1].map((s) => {
      const x = sx + s * 26 * Math.cos(sa), y = Math.min(sy + s * 26 * Math.sin(sa), FLOOR - 8), down = Math.min(62, FLOOR - 8 - y), rest = 62 - down, way = s * (sa > 1.6 ? -1 : 1);
      return `M${x} ${y}Q${x + way * 9} ${y + down * 0.5} ${x + way * 9} ${y + down}l${way * rest} 0`;
    });
    const back = Array.from({ length: 13 }, (_, i) => p.along(i / 12).slice(0, 2).map((v) => round(v, 1)).join(' '));
    thick(arms[0], SKIN, 15);
    thick(arms[1], SKIN, 15);
    thick(`M${back.join('L')}`, SHIRT, 48);
    const [hx, hy] = p.head;
    body.add('ellipse', { cx: hx, cy: hy, rx: p.wide, ry: p.tall, style: `fill:${SKIN};stroke:none` });
    body.add('path', { d: `M${hx - p.wide} ${hy - 1}A${p.wide} ${p.tall} 0 0 1 ${hx + p.wide} ${hy - 1}Q${hx} ${hy - p.tall * 0.9} ${hx - p.wide} ${hy - 1}Z`, style: `fill:${HAIR};stroke:none` });
    if (t.head < 1) {
      for (const s of [-1, 1]) body.add('path', { d: `M${hx + s * 9 - 3} ${hy + 2}h6`, style: `stroke:${INK};stroke-width:2.2` });
      body.add('path', { d: `M${hx - 4} ${hy + p.tall * 0.55}q4 -2.5 8 0`, style: `stroke:${INK};stroke-width:2` });
    }
    for (const key of ['legs', 'back', 'head']) {
      const [x, y] = at(key);
      DRAW[key](x, y);
      if (t[key] < 1) { grips.add('circle', { cx: x, cy: y, r: 14, class: 'b halo' }); grips.add('circle', { cx: x, cy: y, r: 8, class: 'b grip' }); }
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `The figure is **${height()} cm** tall`);

  for (const [key, label] of [['legs', 'Leg bones'], ['back', 'Back, ribs and arm bones'], ['head', 'Skull']]) {
    stage.handle({
      at: () => at(key),
      to: (x, y) => {
        const a = TRAY[key], g = goal(key), d = [g[0] - a[0], g[1] - a[1]];
        const p = limit(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1);
        t[key] = p > 0.9 ? 1 : round(p, 2);
      },
      axes: [{ label, min: 0, max: 1, step: 0.05, get: () => t[key], set: (v) => { t[key] = v; }, say: (v) => (v >= 1 ? 'in the body' : v ? 'on the way' : 'beside the body') }],
    });
  }
  const put = (...keys) => () => { for (const k of keys) t[k] = 1; stage.update(); };
  return {
    checks: { legs: () => t.legs === 1, back: () => t.legs === 1 && t.back === 1, head: () => t.legs === 1 && t.back === 1 && t.head === 1 },
    solve: { legs: put('legs'), back: put('legs', 'back'), head: put('legs', 'back', 'head') },
  };
});
