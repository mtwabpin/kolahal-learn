// A hundred parts in a row, each measured. The line says how far off a part has to be before the machine is set anew. Pulled to 0, each part changes the setting.
visual('engineering-tolerance-control', (stage) => {
  // Thousandths of a mm. The machine alone scatters by SD, and a wearing tool adds WEAR with each part.
  const N = 100, SD = 2, WEAR = 0.12, MOST = 14;
  let worn = false, line = 6, seed = 8766333;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const raw = Array.from({ length: N }, () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(TAU * chance()));
  const mean = raw.reduce((a, b) => a + b, 0) / N, sd = Math.sqrt(raw.reduce((a, b) => a + (b - mean) ** 2, 0) / N), noise = raw.map((v) => (v - mean) / sd * SD);
  /** The run: each part's error, and whether the machine was set anew after it, by the whole error of that part. */
  function run() {
    let set = 0;
    return noise.map((v, i) => { const error = v + set + (worn ? WEAR * i : 0), anew = Math.abs(error) > line; if (anew) set -= error; return { error, anew }; });
  }
  const spread = (list = run()) => Math.sqrt(list.reduce((s, p) => s + p.error ** 2, 0) / N);
  const svg = stage.svg(360, 268, 'A chart with the errors of 100 parts in a row, and two lines, one above and one below the target');
  const X = (i) => 42 + i * 3.06, Y = (v) => 130 - v * 8.2;
  const band = svg.add('rect', { x: 36, width: 312, class: 'e area plain', style: 'fill-opacity:.1' });
  for (const v of [-10, -5, 5, 10]) { svg.add('path', { d: `M36 ${Y(v)}H348`, class: 'grid' }); svg.add('text', { x: 30, y: Y(v) + 4, class: 'end' }, v > 0 ? `+${v}` : say(v)); }
  svg.add('path', { d: `M36 ${Y(0)}H348`, class: 'd bold' }); svg.add('text', { x: 30, y: Y(0) + 4, class: 'end' }, '0');
  svg.add('text', { x: 348, y: 264, class: 'end' }, '100 parts, one after another');
  const way = svg.add('path', { class: 'f' }), calm = svg.add('path', { class: 'a', style: 'stroke-width:6' }), hot = svg.add('path', { class: 'c', style: 'stroke-width:6' });
  const lines = [0, 1].map(() => svg.add('path', { class: 'e dashed bold' }));
  const halo = svg.add('circle', { cx: 330, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 330, r: 8, class: 'e grip' });
  function draw() {
    const list = run(), at = (p, i) => `${round(X(i), 1)} ${round(Y(limit(p.error, -15.5, 15.5)), 1)}`, some = (on) => list.map((p, i) => (p.anew === on ? `M${at(p, i)}h.01` : '')).join('') || 'M-20 -20';
    svg.set(way, { d: `M${list.map(at).join('L')}` }); svg.set(calm, { d: some(false) }); svg.set(hot, { d: some(true) });
    svg.set(band, { y: Y(line), height: Y(-line) - Y(line) });
    lines.forEach((e, i) => svg.set(e, { d: `M36 ${Y(i ? -line : line)}H348` }));
    for (const e of [halo, grip]) svg.set(e, { cy: Y(line) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const list = run(), n = list.filter((p) => p.anew).length; return `Set anew ${n} ${n === 1 ? 'time' : 'times'} | scatter about 0: ${round(spread(list), 1).toFixed(1)} µm`; });
  const to = (v) => { line = limit(snap(v, 0.5), 0, MOST); };
  stage.handle({ at: () => [330, Y(line)], way: 'upright', to: (x, y) => to((130 - y) / 8.2), axes: [{ label: 'Set the machine anew beyond', min: 0, max: MOST, step: 0.5, get: () => line, set: to, say: (v) => `${v} µm` }] });
  stage.choice({ label: 'The tool', options: ['Steady machine', 'The tool wears'], get: () => (worn ? 1 : 0), set: (i) => { worn = i === 1; } });
  const go = (w, v) => () => { worn = w; line = v; stage.update(); };
  return {
    checks: { each: () => !stage.held && !worn && line === 0, leave: () => !stage.held && !worn && line >= 5 && spread() <= 2.15, wear: () => !stage.held && worn && line >= 13, back: () => !stage.held && worn && spread() <= 2.7 },
    solve: { each: go(false, 0), leave: go(false, 7), wear: go(true, 14), back: go(true, 5) },
  };
});
