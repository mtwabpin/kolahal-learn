// Why a solution freezes lower and boils higher: three lines of free energy over the temperature. The lowest one wins. A finger adds particles, which pulls the
// line of the liquid down, and its crossings with ice and with vapor move apart.
visual('chemistry-solution-range', (stage) => {
  // Joules for each mole of water, compared with pure liquid water. Heats of melting and boiling are taken as the same at all temperatures.
  const R = 8.314, MELT = 6010, BOIL = 40700, T0 = 273.15, T1 = 373.15, MOST = 10, M = 0.018015;
  let b = 0;
  const ice = (t) => -MELT * (1 - (t + 273.15) / T0), vapor = (t) => BOIL * (1 - (t + 273.15) / T1);
  /** The liquid with b moles of particles in each kilogram: R · T · ln(share of the water among all particles). */
  const liquid = (t, m = b) => R * (t + 273.15) * Math.log(1 / (1 + m * M));
  function crossing(f, low, high) { const sign = f(low) > 0; for (let i = 0; i < 40; i++) { const m = (low + high) / 2; if ((f(m) > 0) === sign) low = m; else high = m; } return (low + high) / 2; }
  const freezes = () => (b ? crossing((t) => ice(t) - liquid(t), -60, 1) : 0), boils = () => (b ? crossing((t) => vapor(t) - liquid(t), 99, 130) : 100);
  const W = 360, H = 318, svg = stage.svg(W, H, 'Free energy of ice, liquid water and vapor over the temperature');
  const plot = stage.plot({ svg, x: [-25, 120], y: [-620, 260], box: [16, 22, 350, 252], xStep: 50, yStep: 10000, grid: false, numbers: false });
  svg.add('text', { x: 16, y: 13 }, 'free energy, compared with pure water');
  const A = 24, GRIP = 50;
  plot.inside.add('line', { x1: plot.X(0), x2: plot.X(0), y1: plot.Y(0), y2: plot.bottom, class: 'grid' });
  plot.inside.add('line', { x1: plot.X(100), x2: plot.X(100), y1: plot.Y(0), y2: plot.bottom, class: 'grid' });
  plot.curve(ice, 'd bold', -25, 40);
  plot.curve(vapor, 'c bold', 90, 120);
  plot.curve(() => 0, 'a dashed', -25, 120);
  const line = plot.curve(() => 0, 'a bold');
  svg.add('text', { x: plot.X(13), y: plot.Y(215), class: 'd strong' }, 'ice');
  svg.add('text', { x: plot.X(92), y: plot.Y(215), class: 'c strong end' }, 'vapor');
  svg.add('text', { x: plot.X(23), y: plot.Y(0) - 7, class: 'a middle' }, 'pure water');
  const name = svg.add('text', { x: plot.X(50), class: 'a strong middle' }, 'with particles');
  const marks = [0, 1].map((i) => ({ dot: svg.add('circle', { r: 5.5, class: `${i ? 'c' : 'd'} dot` }), down: svg.add('line', { y2: 268, class: `${i ? 'c' : 'd'} dashed` }) }));
  // The same as a bar: what there is at each temperature.
  const bars = ['d', 'a', 'c'].map((c) => svg.add('rect', { y: 268, height: 18, class: `${c} area plain` }));
  const names = [svg.add('text', { y: 306, class: 'd strong end' }), svg.add('text', { x: plot.X(50), y: 282, class: 'a strong middle' }, 'liquid'), svg.add('text', { y: 306, class: 'c strong end' })];
  const halo = svg.add('circle', { cx: plot.X(GRIP), r: 16, class: 'e halo' }), grip = svg.add('circle', { cx: plot.X(GRIP), r: 9, class: 'e grip' });
  function draw() {
    line.redo((t) => liquid(t));
    const f = freezes(), g = boils(), at = [[f, liquid(f)], [g, liquid(g)]];
    marks.forEach((m, i) => { const [t, e] = at[i]; svg.set(m.dot, { cx: plot.X(t), cy: plot.Y(e) }); svg.set(m.down, { x1: plot.X(t), x2: plot.X(t), y1: plot.Y(e) }); });
    const xs = [plot.left, plot.X(f), plot.X(g), plot.right];
    bars.forEach((r, i) => svg.set(r, { x: xs[i], width: xs[i + 1] - xs[i] }));
    svg.set(names[0], { x: plot.X(f) + 26 }, `${say(f, 1)} °C`);
    svg.set(names[2], { x: plot.X(g) + 24 }, `${say(g, 1)} °C`);
    svg.set(name, { y: plot.Y(liquid(GRIP)) + 33 });
    svg.show(name, b > 0);
    for (const e of [halo, grip]) svg.set(e, { cy: plot.Y(liquid(GRIP)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${say(b, 2)} mol** of particles in 1 kg of water | [d:${say(freezes(), 1)}] to [c:${say(boils(), 1)} °C]: ${say(boils() - freezes(), 1)} degrees`);
  const set = (v) => { b = limit(snap(v, 0.25), 0, MOST); };
  stage.handle({
    at: () => [plot.X(GRIP), plot.Y(liquid(GRIP))], way: 'upright', to: (x, y) => set((Math.exp(-Math.min(plot.yAt(y), 0) / (R * (GRIP + 273.15))) - 1) / M),
    axes: [{ label: 'Moles of particles in 1 kg of water', min: 0, max: MOST, step: 0.25, get: () => b, set, say: (v) => say(v, 2) }],
  });
  const put = (v) => () => { b = v; stage.update(); };
  return {
    checks: { cold: () => !stage.held && freezes() <= -4.85 && freezes() > -6.5, wide: () => !stage.held && boils() - freezes() >= 115, less: () => !stage.held && b === 5 },
    solve: { cold: put(3), wide: put(9), less: put(5) },
  };
});
