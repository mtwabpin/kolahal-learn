// A shoot that turns to the light: a finger moves the lamp, auxin gathers on the shaded side, and the cells there get longer. A cap over the
// tip or the foot shows where the light is noticed.
visual('biology-control-shoot', (stage) => {
  const W = 360, H = 318, BASE = [180, 268], LONG = 128, THICK = 13, AROUND = [180, 166], FAR = 142, SPEED = 60, CELLS = 9, DROPS = 18;
  let lamp = 0, bend = 0, cap = 0; // the lamp's direction and that of the tip, in degrees from upright, right is more; what is covered: 0 nothing, 1 the tip, 2 the foot

  // ---- What the shoot does ----

  const sees = () => cap !== 1, goal = () => (sees() ? limit(lamp, -75, 75) : 0);
  /** The part of the auxin on the left side: a half, and up to two thirds when the light comes from the right. */
  const left = () => (sees() ? 0.5 + limit((lamp - bend) / 60, -1, 1) / 6 : 0.5);
  const turn = (v) => { lamp = limit(Math.round(v), -80, 80); };
  /** A place in the shoot: t from the foot, 0, to the tip, 1, and u from its left edge, -1, to its right one, 1. */
  function inside(t, u) {
    let [x, y] = BASE;
    const n = 24, angle = (s) => bend * Math.PI / 180 * limit((s - 0.12) / 0.7, 0, 1) ** 1.3;
    for (let k = 0; k < n; k++) { const a = angle((k + 0.5) / n * t); x += Math.sin(a) * LONG * t / n; y -= Math.cos(a) * LONG * t / n; }
    const a = angle(t), wide = THICK * (t > 0.9 ? Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.1) ** 2)) : 1);
    return [x + Math.cos(a) * u * wide, y + Math.sin(a) * u * wide];
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A young shoot in a pot, a lamp that moves around it, and auxin in its two sides');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const around = (deg) => [AROUND[0] + Math.sin(deg * Math.PI / 180) * FAR, AROUND[1] - Math.cos(deg * Math.PI / 180) * FAR];
  svg.add('path', { d: `M${around(-80).map((v) => round(v, 1)).join(' ')}A${FAR} ${FAR} 0 0 1 ${around(80).map((v) => round(v, 1)).join(' ')}`, class: 'b dashed' });
  const light = svg.add('path', { class: 'b plain', style: 'fill:var(--c);fill-opacity:.16' });
  const body = svg.add('path', { class: 'd', style: `${mix(28)};stroke-width:2` }), walls = svg.add('path', { class: 'd' }), drops = svg.group();
  svg.add('path', { d: 'M140 268H220L210 314H150Z', class: 'f', style: `${mix(40)};stroke-width:2` });
  const cover = svg.add('path', { style: 'fill:var(--text);stroke:var(--card);stroke-width:2' });
  const halo = svg.add('circle', { r: 20, class: 'b halo' }), bulb = svg.add('circle', { r: 12, class: 'b grip' });
  const dots = Array.from({ length: DROPS }, () => drops.add('circle', { r: 3.6, class: 'c solid', style: 'stroke:var(--card);stroke-width:1' }));
  const sides = [svg.add('text', { x: 20, y: 290, class: 'c' }), svg.add('text', { x: 340, y: 290, class: 'c end' })];
  for (const [x, c] of [[20, ''], [340, 'end']]) svg.add('text', { x, y: 307, class: c }, x < 100 ? 'auxin, left side' : 'right side');
  const at = (p) => `${round(p[0], 1)} ${round(p[1], 1)}`;
  stage.drawn(() => {
    const ts = [...Array.from({ length: 14 }, (_, k) => k / 14), 0.96, 0.98, 0.992, 1], cells = Array.from({ length: CELLS }, (_, k) => 0.08 + k * 0.1);
    svg.set(body, { d: `M${[...ts.map((t) => inside(t, -1)), ...ts.toReversed().map((t) => inside(t, 1))].map(at).join('L')}Z` });
    svg.set(walls, { d: `${cells.map((t) => `M${at(inside(t, -1))}L${at(inside(t, 1))}`).join('')}M${ts.slice(0, 14).map((t) => at(inside(t, 0))).join('L')}` });
    const [x, y] = around(lamp), tip = inside(0.95, 0), a = Math.atan2(tip[1] - y, tip[0] - x), s = [Math.sin(a) * 34, -Math.cos(a) * 34];
    svg.set(light, { d: `M${at([x, y])}L${at([tip[0] + s[0], tip[1] + s[1]])}L${at([tip[0] - s[0], tip[1] - s[1]])}Z` });
    for (const e of [halo, bulb]) svg.set(e, { cx: x, cy: y });
    // The drops of auxin, each on its side and its height: the sides get as many as their share is.
    const onLeft = Math.round(left() * DROPS);
    dots.forEach((e, k) => { const first = k < onLeft, n = first ? onLeft : DROPS - onLeft, i = first ? k : k - onLeft, [u, v] = inside(0.9 - 0.72 * (i + 0.5) / n, first ? -0.52 : 0.52); svg.set(e, { cx: u, cy: v }); });
    const [from, to] = cap === 1 ? [0.84, 1] : [0.05, 0.5], part = Array.from({ length: 9 }, (_, k) => from + (to - from) * k / 8), wide = (t, u) => { const [p, q] = [inside(t, 0), inside(Math.min(t, 0.9), u)], m = inside(Math.min(t, 0.9), 0); return [p[0] + (q[0] - m[0]) * 1.45, p[1] + (q[1] - m[1]) * 1.45]; };
    svg.show(cover, cap > 0);
    svg.set(cover, { d: `M${[...part.map((t) => wide(t, -1)), ...part.toReversed().map((t) => wide(t, 1))].map(at).join('L')}Z` });
    [left(), 1 - left()].forEach((v, k) => svg.set(sides[k], { class: `c strong ${k ? 'end' : ''}` }, `${Math.round(v * 100)}%`));
  });
  const motion = stage.motion((dt) => {
    const d = goal() - bend;
    if (Math.abs(d) < 0.3) { bend = goal(); motion.rest(); } else bend += Math.sign(d) * Math.min(Math.abs(d), SPEED * dt);
    stage.update();
  }, { go: false, held: false });
  stage.again.push(() => { if (bend === goal() || motion.on) return; if (stage.calm) { bend = goal(); stage.draw(); } else motion.go(); });
  const words = (v) => (Math.abs(v) < 1 ? 'upright' : `${say(Math.abs(v), 0)}° to the ${v < 0 ? 'left' : 'right'}`);
  stage.numbers(() => `light: ${words(lamp)} | tip: **${words(bend)}**`);
  stage.handle({ at: () => around(lamp), to: (x, y) => turn(Math.atan2(x - AROUND[0], Math.max(AROUND[1] - y, -30)) * 180 / Math.PI), axes: [{ label: 'Where the lamp is', min: -80, max: 80, step: 5, get: () => lamp, set: turn, say: words }] });
  stage.choice({ label: 'What is covered', options: ['No cap', 'On the tip', 'On the foot'], get: () => cap, set: (i) => { cap = i; bend = lamp = 0; } });
  const go = (c, to) => () => { [cap, lamp] = [c, to]; bend = goal(); stage.update(); };
  const show = async (film, button, to) => { if (button) await film.press(button, 0.3); await film.set(0, to); await film.wait(cap === 1 ? 0.2 : 0.5); };
  return {
    checks: { turn: () => !cap && bend <= -40, tip: () => cap === 1 && Math.abs(lamp) >= 50, foot: () => cap === 2 && bend >= 40 },
    solve: { turn: go(0, -60), tip: go(1, 60), foot: go(2, 65) },
    film: { turn: (film) => show(film, '', -60), tip: (film) => show(film, 'On the tip', 60), foot: async (film) => { await film.press('On the foot', 0.3); await film.set(0, 65); await film.wait(0.6); } },
  };
});
