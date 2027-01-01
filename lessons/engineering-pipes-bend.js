// A steel pipe goes around a corner. A finger makes the corner round, and a curve shows what it costs: the length of straight pipe that would lose as much.
visual('engineering-pipes-bend', (stage) => {
  // Crane's table for bends of 90°: the radius of the bend in pipe diameters, and the loss as a length of straight pipe in diameters. 0 is a cut and welded corner.
  const TABLE = [[1, 20], [1.5, 14], [2, 12], [3, 12], [4, 14], [6, 17], [8, 24], [10, 30]], SHARP = 60, FRICTION = 0.019, D = 0.05;
  let radius = 0;
  /** Between two rows of the table it goes straight. */
  function length(r) {
    if (r < 1) return SHARP;
    const i = Math.max(1, TABLE.findIndex(([q]) => q >= r)), [a, b] = [TABLE[i - 1], TABLE[i]];
    return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]);
  }
  const meters = (r) => length(r) * D, loss = (r) => length(r) * FRICTION;

  const W = 360, H = 306, CX = 316, CY = 262, PX = 16, LEFT = 14, TOP = 14; // the corner of the pipe's middle line, and the units for one diameter
  const svg = stage.svg(W, H, 'A pipe that comes from the left and goes up around a corner. At the left above it a curve of what the bend costs');
  const water = svg.add('path', { class: 'a', style: `stroke-width:${PX};stroke-opacity:.25;stroke-linecap:butt;stroke-linejoin:miter` }), walls = svg.add('path', { class: 'f heavy', style: 'stroke-linejoin:miter' });
  const swirl = svg.add('path', { class: 'c bold' }), dots = Array.from({ length: 40 }, () => svg.add('circle', { r: 2, class: 'a solid plain' }));
  const reach = svg.add('path', { class: 'd' }), name = svg.add('text', { class: 'd strong middle' }, 'r');
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  const plot = stage.plot({ svg, x: [-0.4, 10.4], y: [0, 3.3], box: [34, 34, 196, 176], xStep: 2, yStep: 1 });
  svg.add('text', { x: 14, y: 20 }, 'costs as much as … m of pipe');
  svg.add('text', { x: 196, y: 210, class: 'end' }, 'radius in pipe widths');
  plot.inside.add('circle', { cx: plot.X(0), cy: plot.Y(meters(0)), r: 4, class: 'c dot' });
  const curve = plot.points([[1, 1]], 'c bold'), here = plot.over.add('circle', { r: 6, class: 'c dot' }), bar = plot.inside.add('path', { class: 'c heavy', style: 'stroke-opacity:.35' });
  /** A place on the middle line, s units from the left end, moved sideways by off (to the inside of the bend). */
  const r0 = () => radius * PX, flat = () => CX - r0() - LEFT;
  function spot(s, off) {
    const r = r0(), a = flat(), arc = r * Math.PI / 2;
    if (s < a) return [LEFT + s, CY - off];
    if (s < a + arc) { const q = (s - a) / r; return [CX - r + (r - off) * Math.sin(q), CY - r + (r - off) * Math.cos(q)]; }
    return [CX - off, CY - r - (s - a - arc)];
  }
  const all = () => flat() + r0() * Math.PI / 2 + CY - r0() - TOP;
  function way(off) {
    const r = r0() - off, a = `M${LEFT} ${CY - off}`;
    return radius ? `${a}H${CX - r0()}A${r} ${r} 0 0 0 ${CX - off} ${CY - r0()}V${TOP}` : `${a}H${CX - off}V${TOP}`;
  }
  let phase = 0;
  function draw() {
    svg.set(water, { d: way(0) });
    svg.set(walls, { d: way(PX / 2 + 1) + way(-PX / 2 - 1) });
    // Behind a sharp corner the flow leaves the inner wall and turns on the spot.
    svg.show(swirl, radius === 0);
    svg.set(swirl, { d: `M${CX - 6} ${CY - 14}q9 -7 8 -20t-7 -12q-6 8 -1 24` });
    const l = all();
    dots.forEach((dot, k) => {
      const s = (k + phase) * 14, off = ((k * 7) % 3 - 1) * 4.5, on = s < l;
      svg.show(dot, on);
      if (on) { let [x, y] = spot(s, off); if (!radius && y < CY - 8 && y > CY - 60) x += Math.max(0, (CX + 5 - x)) * 0.7 * Math.sin((CY - 8 - y) / 52 * Math.PI); svg.set(dot, { cx: x, cy: y }); }
    });
    const at = CX - r0();
    svg.show(reach, radius >= 2);
    svg.show(name, radius >= 2);
    svg.set(reach, { d: `M${at} ${CY + 18}v10M${at} ${CY + 23}H${CX}M${CX} ${CY + 18}v10` });
    svg.set(name, { x: at + r0() / 2, y: CY + 40 });
    for (const e of [halo, grip]) svg.set(e, { cx: at, cy: CY });
    curve.redo([...TABLE.map(([q]) => [q, meters(q)])]);
    svg.set(here, { cx: plot.X(radius), cy: plot.Y(meters(radius)) });
    svg.set(bar, { d: `M${plot.X(radius)} ${plot.Y(0)}V${plot.Y(meters(radius))}` });
  }
  stage.motion((s) => { phase = (phase + s * 3) % 3; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[d:r] = ${say(radius)} D | K ≈ ${say(loss(radius))} | [c:as much as ${say(meters(radius))} m of pipe]`);
  const set = (r) => { radius = r < 0.5 ? 0 : limit(snap(r, 0.5), 1, 10); };
  stage.handle({ at: () => [CX - r0(), CY], way: 'sideways', to: (x) => set((CX - x) / PX), axes: [{ label: 'Radius of the bend, in pipe widths', min: 0, max: 10, step: 0.5, get: () => radius, set: (r) => set(r === 0.5 && radius === 1 ? 0 : r), say: (r) => (r ? `${say(r)} pipe widths` : 'a sharp corner') }] });
  const go = (r) => () => { set(r); stage.update(); };
  return {
    checks: { one: () => !stage.held && radius === 1, least: () => !stage.held && radius >= 2 && radius <= 3, far: () => !stage.held && radius === 10 },
    solve: { one: go(1), least: go(2.5), far: go(10) },
  };
});
