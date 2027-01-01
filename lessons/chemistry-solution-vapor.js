// Two liquids that boil together: the vapor has more of the one that boils first. A finger sets the mixture, and a button catches its vapor as the next liquid.
visual('chemistry-solution-vapor', (stage) => {
  // Vapor pressures in atmospheres, and Raoult's law: each presses as much as its share of the liquid. Antoine's equation is laid through three measured points:
  // benzene 74.7 mmHg at 20 °C, 760 at 80.1 °C, 1520 at 103.8 °C; toluene 22.3 at 20 °C, 290 at 79.6 °C, 760 at 110.6 °C.
  const benzene = (t) => 10 ** (7.27361 - 1415.113 / (t + 242.0437)) / 760, toluene = (t) => 10 ** (6.86204 - 1297.74 / (t + 215.365)) / 760;
  /** Where a mixture boils: at the temperature at which both together press with 1 atm. */
  function boils(x) { let low = 75, high = 115; for (let i = 0; i < 40; i++) { const m = (low + high) / 2; if (x * benzene(m) + (1 - x) * toluene(m) < 1) low = m; else high = m; } return (low + high) / 2; }
  const gas = (x) => x * benzene(boils(x));
  let x = 0.1, path = [];
  const W = 360, H = 326, svg = stage.svg(W, H, 'Boiling points of mixtures of benzene and toluene, and what is in the liquid and in its vapor');
  const plot = stage.plot({ svg, x: [0, 100], y: [78, 113], box: [38, 24, 346, 216], xStep: 50, yStep: 10, xSay: (v) => (v ? `${v}%` : '0%') });
  svg.add('text', { x: 6, y: 13 }, '°C');
  svg.add('text', { x: 346, y: 13, class: 'b end' }, 'share of benzene');
  const list = Array.from({ length: 41 }, (_, i) => i / 40);
  plot.points(list.map((v) => [v * 100, boils(v)]), 'a bold');
  plot.points(list.map((v) => [gas(v) * 100, boils(v)]), 'c bold');
  svg.add('text', { x: plot.X(14), y: plot.Y(93), class: 'a strong' }, 'liquid');
  svg.add('text', { x: plot.X(72), y: plot.Y(102), class: 'c strong' }, 'vapor');
  const stairs = plot.points([[0, 90]], 'e'), across = svg.arrow('e bold'), end = svg.add('circle', { r: 6, class: 'c dot' });
  const halo = svg.add('circle', { r: 16, class: 'a halo' }), grip = svg.add('circle', { r: 9, class: 'a grip' });
  // Twenty molecules of each of the two.
  const jars = [[38, 'a', 'liquid'], [200, 'c', 'its vapor']].map(([left, c, word]) => {
    svg.add('rect', { x: left, y: 246, width: 146, height: 48, rx: 8, class: `${c} area`, style: 'fill-opacity:.12' });
    return { dots: Array.from({ length: 20 }, (_, i) => svg.add('circle', { cx: left + 12 + (i % 10) * 13.5, cy: 260 + Math.floor(i / 10) * 20, r: 5 })), text: svg.add('text', { x: left, y: 314, class: `${c} strong` }), word };
  });
  const shown = (v) => (v > 0.995 ? '> 99%' : `${Math.round(v * 100)}%`);
  function draw() {
    const t = boils(x), y = gas(x);
    stairs.redo(path.length ? [...path.flatMap((v) => [[v * 100, boils(v)], [gas(v) * 100, boils(v)]]), [x * 100, t]] : [[x * 100, t]]);
    const [x1, x2] = [plot.X(x * 100), plot.X(y * 100)];
    if (x2 - x1 > 26) across.to(x1 + 12, plot.Y(t), x2 - 7, plot.Y(t), 9); else across.show(false);
    svg.set(end, { cx: x2, cy: plot.Y(t) });
    for (const e of [halo, grip]) svg.set(e, { cx: x1, cy: plot.Y(t) });
    [x, y].forEach((v, k) => {
      const many = Math.round(v * 20);
      // Mixed, the same way each time.
      jars[k].dots.forEach((d, i) => svg.set(d, { class: `${(i * 7) % 20 < many ? 'b' : 'f'} dot`, style: 'stroke-width:1' }));
      svg.set(jars[k].text, {}, `${jars[k].word}: ${shown(v)} benzene`);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `boils at about **${say(boils(x), 0)} °C** | caught and boiled again: **${path.length} times**`.replace('1 times', 'once').replace('0 times', 'not yet'));
  const set = (v) => { const next = limit(snap(v, 0.01), 0, 1); if (next !== x) { x = next; path = []; } };
  stage.handle({
    at: () => [plot.X(x * 100), plot.Y(boils(x))], way: 'sideways', to: (px) => { const v = plot.xAt(px) / 100; set(Math.abs(v - 0.5) < 0.018 ? 0.5 : v); }, // a finger finds the half
    axes: [{ label: 'Share of benzene in the liquid', min: 0, max: 1, step: 0.01, get: () => x, set, say: (v) => `${Math.round(v * 100)}%` }],
  });
  const again = () => { if (path.length < 9 && x > 0 && gas(x) < 0.999) { path.push(x); x = gas(x); } };
  stage.buttons([['Catch the vapor and boil it', again]]);
  const put = (v) => () => { path = []; x = v; stage.update(); };
  return {
    checks: { half: () => !stage.held && !path.length && x === 0.5, inverse: () => !stage.held && !path.length && Math.abs(gas(x) - 0.5) < 0.016, pure: () => !stage.held && path.length > 1 && x >= 0.95 },
    solve: { half: put(0.5), inverse: put(0.29), pure: () => { if (!path.length && x >= 0.95) x = 0.29; while (x < 0.95) again(); stage.update(); } },
    film: { pure: async (film) => { for (let i = 0; i < 5 && x < 0.95; i++) await film.press('Catch the vapor and boil it', 0.6); } },
  };
});
