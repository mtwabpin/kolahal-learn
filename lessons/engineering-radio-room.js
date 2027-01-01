// Width of the band times bits for each hertz is the data rate, so the block's area counts it. The finger widens the block, and the same power gets thinner.
visual('engineering-radio-room', (stage) => {
  // Width in MHz. Power in units of the noise in 1 MHz, so power over width is how many times the signal is as strong as the noise.
  let wide = 2, power = 30;
  const bits = (w = wide, p = power) => Math.log2(1 + p / w), rate = () => wide * bits();

  const svg = stage.svg(360, 316, 'A block over a grid. Its width is the band, its height the bits for each hertz, and its area the data rate');
  const plot = stage.plot({ svg, x: [0, 17], y: [0, 5.5], box: [30, 26, 346, 276], xStep: 1, yStep: 1, numbers: false });
  for (const v of [1, 2, 3, 4, 5]) svg.add('text', { x: 24, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const v of [0, 4, 8, 12, 16]) svg.add('text', { x: plot.X(v) - (v === 16 ? 10 : 0), y: 294, class: 'middle' }, v === 16 ? '16 MHz' : v);
  svg.add('text', { x: 4, y: 16 }, 'bits a second for each hertz');
  const block = plot.inside.add('rect', { class: 'a area bold' }), way = plot.curve(bits, 'f dashed', 1.8, 17);
  const grips = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  stage.drawn(() => {
    const [x, y] = [plot.X(wide), plot.Y(bits())];
    svg.set(block, { x: plot.X(0), y, width: x - plot.X(0), height: plot.Y(0) - y });
    way.redo((w) => bits(w), 1.8, 17);
    for (const g of grips) svg.set(g, { cx: x, cy: y });
  });
  stage.numbers(() => `[a:Area] ${is(rate(), 1)} Mbit/s | the signal is ${is(power / wide, 1).replace('= ', '')} times the noise`);
  const set = (v) => { wide = snap(limit(v, 2, 16), 0.5); };
  stage.handle({ at: () => [plot.X(wide), plot.Y(bits())], way: 'sideways', to: (x) => set(plot.xAt(x)), axes: [{ label: 'Width of the band', min: 2, max: 16, step: 0.5, get: () => wide, set, say: (v) => `${say(v)} MHz` }] });
  stage.slider({ label: 'Power', color: 'e', min: 2, max: 64, get: () => power, set: (v) => { power = v; } });
  const put = (w, p) => () => { set(w); power = p; stage.update(); };
  return {
    checks: { wider: () => !stage.held && power === 30 && rate() >= 16, louder: () => !stage.held && wide === 2 && rate() >= 9.99, least: () => !stage.held && power <= 8 && rate() >= 8 },
    solve: { wider: put(8, 30), louder: put(2, 63), least: put(16, 7) },
    test: { rate },
  };
});
