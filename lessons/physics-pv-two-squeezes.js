// Air in a cylinder that a finger squeezes, once in water, which takes up the heat, and once in foam, which keeps it in. Two curves in the p-V diagram come from it.
visual('physics-pv-two-squeezes', (stage) => {
  // p · V = 200 J at 300 K. Air: 5/2 for the energy of its parts, so T · V^0.4 stays the same while no heat flows.
  const WARM = 300, PV = 200, CV = 2.5 * PV / WARM, TAU = 0.9, V = [0.8, 2]; // joules for each kelvin, seconds, liters
  let volume = 2, kelvin = WARM, foam = true, heat = 0, work = 0, trail = [[2, 100]];

  // ---- The numbers ----
  const pressure = (v = volume, t = kelvin) => PV * t / WARM / v;
  const mark = () => { const p = pressure(), [a, b] = trail.at(-1); if (Math.abs(a - volume) > 0.004 || Math.abs(b - p) > 0.8) trail.push([volume, p]); if (trail.length > 900) trail = trail.slice(-700); };
  /** A push is faster than heat can flow, so by itself it follows the steep curve. */
  function push(v) {
    v = limit(v, ...V);
    const steps = Math.ceil(Math.abs(v - volume) / 0.02), from = volume, t0 = kelvin;
    for (let i = 1; i <= steps; i++) { volume = from + (v - from) * i / steps; kelvin = t0 * (from / volume) ** 0.4; mark(); }
    work -= CV * (kelvin - t0);
    if (!foam) flow.go();
  }
  /** In water the air comes back to 27 °C by itself, as heat goes through the metal. */
  function cool(seconds) {
    const next = Math.abs(kelvin - WARM) < 0.15 ? WARM : WARM + (kelvin - WARM) * Math.exp(-seconds / TAU);
    heat += CV * (next - kelvin);
    kelvin = next;
    mark();
  }
  const reset = () => { [volume, kelvin, heat, work, trail] = [2, WARM, 0, 0, [[2, 100]]]; };

  // ---- The drawing ----
  const W = 360, H = 304, L = 30, R = 118, BASE = 276, UP = 88, MID = (L + R) / 2;
  const svg = stage.svg(W, H, 'A cylinder with air and a piston, and the diagram of its pressure and volume with two curves');
  const around = svg.add('path', { d: `M6 84V${BASE + 22}H142V84Z`, class: 'a area plain' }), dots = svg.add('path', { class: 'b', style: 'stroke-width:3.5' });
  svg.add('rect', { x: L - 4, y: 62, width: R - L + 8, height: BASE - 58, style: 'fill:var(--card);stroke:none' });
  const gas = svg.add('rect', { x: L, width: R - L, class: 'c plain' });
  svg.add('path', { d: `M${L - 3} 62V${BASE + 3}H${R + 3}V62`, class: 'f heavy' });
  const piston = svg.add('rect', { x: L + 1, width: R - L - 2, height: 14, rx: 2, class: 'f solid plain' }), rod = svg.add('path', { class: 'f', style: 'stroke-width:10;stroke-linecap:butt' });
  const grip = [svg.add('circle', { cx: MID, r: 9, class: 'e grip' }), svg.add('circle', { cx: MID, r: 15, class: 'e halo' })];
  const degrees = svg.add('text', { x: MID, class: 'c strong middle' }), name = svg.add('text', { x: 74, y: BASE + 18, class: 'middle', style: 'stroke:none' });
  const out = [0, 1].map(() => svg.arrow('c bold'));
  let holes = '';
  for (let y = 96; y < BASE + 20; y += 16) for (const x of [15, 131]) holes += `M${x + (y % 32 ? 3 : -3)} ${y}h.1`;
  svg.set(dots, { d: holes });
  const plot = stage.plot({ svg, x: [0, 2.4], y: [0, 440], box: [192, 28, 352, 262], xStep: 0.5, yStep: 100, yName: 'pressure in kPa' });
  svg.add('text', { x: 352, y: 296, class: 'end' }, 'volume in L');
  plot.curve((v) => PV / v, 'a dashed', 0.5, 2.4);
  plot.curve((v) => 100 * (2 / v) ** 1.4, 'b dashed', 0.743, 2.4);
  svg.add('text', { x: plot.X(1.02), y: plot.Y(322), class: 'b' }, 'no heat flows');
  svg.add('text', { x: 352, y: plot.Y(24), class: 'a end' }, 'kept at 27 °C');
  const line = plot.points([], 'c bold'), point = svg.add('circle', { r: 7, class: 'e dot' });

  function draw() {
    const top = BASE - volume * UP, c = Math.round(kelvin - 273), hot = limit((kelvin - 200) / 240, 0, 1);
    svg.set(around, { class: `${foam ? 'b' : 'a'} area plain` });
    svg.show(dots, foam);
    svg.set(name, {}, foam ? 'foam' : 'water, 27 °C');
    svg.set(gas, { y: top, height: BASE - top, class: `${kelvin < WARM - 3 ? 'a' : 'c'} plain`, style: `fill:var(--c);fill-opacity:${round(0.12 + 0.5 * Math.abs(hot - 0.42))}` });
    svg.set(piston, { y: top - 14 });
    svg.set(rod, { d: `M${MID} ${top - 14}V${top - 40}` });
    for (const g of grip) svg.set(g, { cy: top - 46 });
    svg.set(degrees, { y: (top + BASE) / 2 + 5, class: `${c < 24 ? 'a' : 'c'} strong middle` }, `${say(c)} °C`);
    // Heat on its way through the metal.
    const way = Math.abs(kelvin - WARM) > 2 && !foam ? 10 + Math.min(Math.abs(kelvin - WARM) / 5, 14) : 0, y = (top + BASE) / 2 + 24;
    out.forEach((a, i) => { const x = i ? R + 5 : L - 5, s = i ? 1 : -1; if (!way) a.show(false); else if (kelvin > WARM) a.to(x - s * 12, y, x - s * 12 + s * way, y, 8); else a.to(x - s * 12 + s * way, y, x - s * 12, y, 8); });
    line.redo(trail);
    svg.set(point, { cx: plot.X(volume), cy: plot.Y(pressure()) });
  }
  stage.drawn(draw);
  const signed = (w) => `${Math.round(w) > 0 ? '+' : ''}${say(Math.round(w))} J`;
  stage.numbers(() => `**${Math.round(pressure())} kPa** | Work by the air: ${signed(work)} | Heat into it: ${signed(heat)}`);
  stage.handle({
    at: () => [MID, BASE - volume * UP - 46], to: (x, y) => push(snap((BASE - 46 - y) / UP, 0.05)), way: 'upright',
    axes: [{ label: 'Volume of the air', min: V[0], max: V[1], step: 0.05, get: () => volume, set: push, say: (v) => `${say(v, 2)} liters` }],
  });
  stage.choice({ label: 'What is around the cylinder', options: ['In foam', 'In water'], get: () => (foam ? 0 : 1), set: (n) => { foam = !n; if (!foam) flow.go(); } });
  stage.buttons([['Start again', reset]]);
  // It runs only while heat flows, also where animations are off: the time it takes is what is to be seen.
  const flow = stage.motion((s) => {
    if (foam || kelvin === WARM) { flow.rest(); return; }
    cool(s);
    stage.update();
  }, { go: false, held: false });
  const near = (v, t, by = 4) => Math.abs(volume - v) < 0.01 && Math.abs(kelvin - t) < by;
  return {
    checks: { tight: () => !stage.held && foam && near(1, 395.9), cooled: () => !stage.held && !foam && near(1, WARM, 1), cold: () => !stage.held && foam && near(2, 227.4) },
    solve: {
      tight: () => { reset(); foam = true; push(1); stage.update(); },
      cooled: () => { reset(); foam = true; push(1); foam = false; for (let i = 0; i < 90; i++) cool(0.1); stage.update(); },
      cold: () => { reset(); foam = true; push(1); foam = false; for (let i = 0; i < 90; i++) cool(0.1); foam = true; push(2); stage.update(); },
    },
    film: {
      cooled: async (film) => { await film.set(1, 1); await film.wait(6); },
      cold: async (film) => { await film.set(1, 0); await film.set(0, 2); },
    },
  };
});
