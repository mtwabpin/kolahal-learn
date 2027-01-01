// A wire or a pipe in its cover, cut across. The cover adds resistance, and a wider surface to the air takes some away.
visual('engineering-walls-cable', (stage) => {
  // Lengths in mm, k in W/(m·K), h in W/(m²·K). The wire makes 16 W on each meter in air of 30 °C, the pipe stays at 80 °C in air of 20 °C.
  const THINGS = [{ r1: 1.5, k: 0.15, h: 12, air: 30, heat: 16 }, { r1: 15, k: 0.043, h: 10, air: 20, hot: 80 }], MOST = 40;
  let kind = 0, r = 1.5;
  const one = () => THINGS[kind];
  const cover = (v) => Math.log(v / one().r1) / (TAU * one().k), air = (v) => 1000 / (TAU * v * one().h), all = (v) => cover(v) + air(v); // K·m/W
  const hot = () => one().hot ?? one().air + one().heat * all(r), loss = () => one().heat ?? (one().hot - one().air) / all(r);

  const W = 360, H = 322, CX = 172, CY = 98, MM = 2, AWAY = 36; // the point stands off, so that it doesn't hide the wire
  const svg = stage.svg(W, H, 'A round wire in its cover, cut across, with heat leaving on all sides. Below, the resistance of the cover and of the air');
  const ring = svg.add('circle', { cx: CX, cy: CY, class: 'd area' }), core = svg.add('circle', { cx: CX, cy: CY, class: 'c' });
  const rays = Array.from({ length: 12 }, () => svg.arrow('c bold'));
  const name = svg.add('text', { x: 4, y: 18 }), plastic = svg.add('text', { x: 4, y: 36, class: 'd' });
  const stem = svg.add('path', { class: 'd' }), halo = svg.add('circle', { cy: CY, r: 14, class: 'd halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'd grip' });
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 9.5], box: [30, 206, 348, 300], xStep: 10, yStep: 3 });
  svg.add('text', { x: 348, y: 216, class: 'end' }, 'against the outer radius in mm');
  svg.add('text', { x: 348, y: 197, class: 'end' }, 'resistance in K·m/W');
  const low = plot.area(() => 0, 0, 0, 'd area plain'), high = plot.inside.add('path', { class: 'a area plain' });
  const ghost = plot.curve(() => NaN, 'dashed'), sum = plot.curve(() => NaN, 'bold'), mark = plot.inside.add('path', { class: 'dashed' }), dot = plot.over.add('circle', { r: 5.5, class: 'dot' });
  const path = (f, a, b) => Array.from({ length: 41 }, (_, i) => { const v = a + (b - a) * i / 40; return `${round(plot.X(v), 1)} ${round(plot.Y(f(v)), 1)}`; });
  function draw() {
    const { r1 } = one(), R = r * MM, heat = loss();
    svg.set(ring, { r: R });
    svg.set(core, { r: r1 * MM, style: `fill:color-mix(in srgb, var(--bad) ${Math.round(limit((hot() - 30) / 1.1, 20, 100))}%, var(--card))` });
    const long = kind ? heat / 56 * 26 : 13;
    rays.forEach((ray, i) => { const g = (i + 0.5) * TAU / 12, c = Math.cos(g), s = Math.sin(g), a = R + 3; ray.to(CX + a * c, CY + a * s, CX + (a + long) * c, CY + (a + long) * s, 7); });
    svg.set(name, {}, kind ? 'hot pipe' : 'wire');
    svg.set(plastic, {}, kind ? 'in glass wool' : 'in plastic');
    for (const e of [halo, grip]) svg.set(e, { cx: CX + R + AWAY });
    svg.set(stem, { d: `M${CX + R} ${CY}H${CX + R + AWAY}` });
    ghost.redo((v) => (v < r1 ? NaN : all(v)));
    sum.redo((v) => (v < r1 || v > r ? NaN : all(v)), r1, Math.max(r, r1 + 0.01));
    low.redo(cover, r1, r);
    const under = path(cover, r1, r), over = path(all, r1, r).reverse();
    svg.set(high, { d: r > r1 ? `M${under.join('L')}L${over.join('L')}Z` : '' });
    svg.set(mark, { d: `M${plot.X(r)} ${plot.bottom}V${plot.Y(all(r))}` });
    svg.set(dot, { cx: plot.X(r), cy: plot.Y(all(r)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Outer radius ${is(r, 1)} mm | ${kind ? `[c:heat] ${is(loss(), 1)} W on each meter` : `[c:wire] ${is(hot(), 1)} °C`} | R ${is(all(r), 2)}: [d:cover] ${say(cover(r), 2)} + [a:air] ${say(air(r), 2)}`);
  const set = (v) => { r = limit(snap(v, 0.5), one().r1, MOST); };
  stage.handle({
    at: () => [CX + r * MM + AWAY, CY], way: 'sideways', to: (x) => set((x - CX - AWAY) / MM),
    axes: [{ label: 'Outer radius of the cover', min: 1.5, max: MOST, step: 0.5, get: () => r, set, say: (v) => `${say(v)} mm` }],
  });
  stage.choice({ label: 'What is covered', options: ['Thin wire', 'Hot pipe'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; r = one().r1; } } });
  const go = (k, v) => () => { kind = k; set(v); stage.update(); };
  return {
    checks: {
      cover: () => !stage.held && kind === 0 && r === 3.5,
      coldest: () => !stage.held && kind === 0 && r >= 12 && r <= 13,
      pipe: () => !stage.held && kind === 1 && loss() < 20,
    },
    solve: { cover: go(0, 3.5), coldest: go(0, 12.5), pipe: go(1, 32) },
  };
});
