// Refraction: a lamp goes around the point where its ray meets the water, in the air and under the water. Two bars show Snell's law as lengths.
visual('physics-bent-ray', (stage) => {
  const KINDS = [['Water', 4 / 3], ['Glass', 1.5]];
  // The lamp's angle from straight up, clockwise, in degrees: over 90 (or under −90) it is under the surface.
  let kind = 0, lamp = -52;
  const n = () => KINDS[kind][1], below = () => Math.abs(lamp) > 90;
  const sin = (d) => Math.sin(d / 360 * TAU), cos = (d) => Math.cos(d / 360 * TAU);
  /** The angle between the lamp's ray and the upright line, and that of the ray on the other side: null when none gets there. */
  const from = () => (below() ? 180 - Math.abs(lamp) : Math.abs(lamp));
  const to = () => { const s = sin(from()) * (below() ? n() : 1 / n()); return s >= 1 ? null : Math.asin(s) / TAU * 360; };
  /** How much of the light is thrown back (Fresnel, for light that swings in all directions). */
  function thrown() {
    const b = to();
    if (b === null) return 1;
    const [p, q] = below() ? [n(), 1] : [1, n()], [c, d] = [cos(from()), cos(b)];
    return (((p * c - q * d) / (p * c + q * d)) ** 2 + ((p * d - q * c) / (p * d + q * c)) ** 2) / 2;
  }

  const W = 360, H = 304, X = W / 2, Y = 150, R = 124, UNIT = R / 10;
  const svg = stage.svg(W, H, 'A lamp on a circle sends a ray to a surface. Above it is air, below it water or glass');
  svg.add('rect', { x: 0, y: Y, width: W, height: H - Y, rx: 10, class: 'a area plain', style: 'fill-opacity:.16' });
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'grid' });
  svg.add('line', { x1: 0, x2: W, y1: Y, y2: Y, class: 'a bold' });
  svg.add('line', { x1: X, x2: X, y1: 8, y2: H - 8, class: 'f dashed' });
  svg.add('text', { x: 6, y: Y - 10, class: 'strong' }, 'Air');
  const name = svg.add('text', { x: 6, y: Y + 22, class: 'a strong' });
  const bars = ['c', 'd'].map((c) => ({ line: svg.add('line', { class: `${c} heavy` }), text: svg.add('text', { class: `${c} strong middle` }), arc: svg.add('path', { class: `${c} bold` }) }));
  const back = svg.add('path', { class: 'b heavy' }), through = svg.add('path', { class: 'b heavy' }), ray = svg.add('path', { class: 'b heavy' });
  const grip = svg.add('circle', { r: 9, class: 'b grip' }), halo = svg.add('circle', { r: 15, class: 'b halo' });
  const on = (a, r = R) => [X + r * sin(a), Y - r * cos(a)];

  function draw() {
    const side = Math.sign(lamp) || -1, out = to(), [lx, ly] = on(lamp);
    // The ray goes on to the other side of the upright line.
    const away = -side, passed = out === null ? null : below() ? away * out : away * (180 - out);
    svg.set(name, {}, KINDS[kind][0]);
    svg.set(ray, { d: `M${lx} ${ly}L${X} ${Y}` });
    svg.show(through, passed !== null);
    if (passed !== null) { const [tx, ty] = on(passed, R + 20); svg.set(through, { d: `M${X} ${Y}L${tx} ${ty}`, style: `stroke-opacity:${limit(1.15 - thrown(), 0.25, 1).toFixed(2)}` }); }
    const [bx, by] = on(-lamp, R + 20);
    svg.set(back, { d: `M${X} ${Y}L${bx} ${by}`, style: `stroke-opacity:${out === null ? 1 : limit(Math.sqrt(thrown()), 0.12, 0.9).toFixed(2)}` });
    // First the bar in the air, then the one below.
    const air = below() ? passed : lamp, water = below() ? lamp : passed;
    [air, water].forEach((a, i) => {
      const { line, text, arc } = bars[i], there = a !== null && Math.abs(sin(a)) > 0.015;
      for (const e of [line, text, arc]) svg.show(e, there);
      if (!there) return;
      const [px, py] = on(a), s = Math.sign(sin(a)), up = i ? -1 : 1, r = 36, [qx, qy] = on(a, r);
      svg.set(line, { x1: X, x2: px - s * (a === lamp ? 13 : 0), y1: py, y2: py });
      svg.set(text, { x: (X + px) / 2 - s * 6, y: py + (i ? 19 : -9) }, say(Math.abs(px - X) / UNIT, 1));
      svg.set(arc, { d: `M${X} ${Y - up * r}A${r} ${r} 0 0 ${s * up > 0 ? 1 : 0} ${qx} ${qy}` });
    });
    for (const e of [grip, halo]) svg.set(e, { cx: lx, cy: ly });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [air, deep] = below() ? [to(), from()] : [from(), to()], what = KINDS[kind][0].toLowerCase();
    if (air === null) return `[d:In ${what}] ${Math.round(deep)}° | **All light is thrown back**`;
    return `[c:In air] ${Math.round(air)}° | [d:In ${what}] ${Math.round(deep)}° | ${deep < 1 ? 'Not bent' : `[c:${say(10 * sin(air), 1)}] ÷ [d:${say(10 * sin(deep), 1)}] ≈ **${say(n())}**`}`;
  });
  function turn(a) {
    a = Math.round(a);
    if (Math.abs(a) < 3) a = 0;
    if (Math.abs(a) > 177) a = 180 * (Math.sign(a) || 1);
    // Not along the surface itself.
    if (Math.abs(Math.abs(a) - 90) < 5) a = Math.sign(a) * (Math.abs(a) < 90 ? 85 : 95);
    lamp = a;
  }
  stage.handle({
    at: () => on(lamp), to: (x, y) => turn(Math.atan2(x - X, Y - y) / TAU * 360),
    axes: [{ label: 'The lamp, around the point in the surface', min: -180, max: 180, step: 1, get: () => lamp, set: turn, say: (a) => `${from()}° from the upright line, ${below() ? 'below' : 'above'} the surface, ${a < 0 ? 'left' : 'right'}` }],
  });
  stage.choice({ label: 'What is below', options: KINDS.map(([k]) => k), get: () => kind, set: (i) => { kind = i; } });
  const solve = (k, a) => () => { kind = k; turn(a); stage.update(); };
  return {
    checks: {
      straight: () => !below() && lamp === 0,
      flat: () => !stage.held && below() && to() !== null && to() >= 70,
      total: () => below() && to() === null,
      glass: () => !stage.held && kind === 1 && below() && to() === null && from() <= 45,
    },
    solve: { straight: solve(0, 0), flat: solve(0, -133), total: solve(0, -122), glass: solve(1, -137) },
  };
});
