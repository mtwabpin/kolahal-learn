// Chains of carbon with every other bond double. A finger makes the chain longer: the highest filled and the lowest empty orbital come closer, and the light
// that lifts an electron goes from ultraviolet into the colors.
visual('chemistry-mo-chain-color', (stage) => {
  let n = 2;
  /** In nm, a rule through four measured values (2, 3, 4 and 11 double bonds): the square grows by the same amount with each double bond. */
  const length = (k = n) => Math.sqrt(11700 + 17700 * k), volts = (k = n) => 1239.84 / length(k);
  /** The wave of level m at atom j, as for a string that is held one step beyond both ends. */
  const wave = (m, j) => Math.sqrt(2 / (2 * n + 1)) * Math.sin(m * (j + 1) * Math.PI / (2 * n + 1));
  // What the eye sees of white light without the band: the three curves of the eye (Wyman's fit), then the colors of a screen.
  const hump = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2);
  const EYE = [(x) => 0.362 * hump(x, 442, 0.0624, 0.0374) + 1.056 * hump(x, 599.8, 0.0264, 0.0323) - 0.065 * hump(x, 501.1, 0.049, 0.0382), (x) => 0.821 * hump(x, 568.8, 0.0213, 0.0247) + 0.286 * hump(x, 530.9, 0.0613, 0.0322), (x) => 1.217 * hump(x, 437, 0.0845, 0.0278) + 0.681 * hump(x, 459, 0.0385, 0.0725)];
  const screen = ([X, Y, Z]) => [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.204, 1.057]].map((r) => r[0] * X + r[1] * Y + r[2] * Z);
  const css = (rgb) => `rgb(${rgb.map((c) => { const v = limit(c, 0, 1); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); }).join(' ')})`;
  const through = (nm) => 10 ** (-1.3 * Math.exp(-(((1239.84 / nm - volts()) / 0.34) ** 2)));
  function seen(light) { const sum = [0, 0, 0], all = [0, 0, 0]; for (let x = 380; x <= 720; x += 5) EYE.forEach((f, i) => { sum[i] += f(x) * light(x); all[i] += f(x); }); return sum.map((s, i) => s / all[i] * [0.9505, 1, 1.089][i]); }
  const pure = (nm) => { const c = screen(EYE.map((f) => f(nm))), m = Math.max(...c, 0.25); return css(c.map((v) => Math.max(0, v) / m * Math.min(1, (nm - 372) / 40, (740 - nm) / 60))); };

  const W = 360, H = 322, LEFT = 22, STEP = 12.6, ZIG = 4, MIDDLE = 104, EV = 20;
  const end = () => LEFT + (2 * n - 1) * STEP, high = () => MIDDLE + volts() * EV / 2, lowY = () => MIDDLE - volts() * EV / 2;
  const svg = stage.svg(W, H, 'A chain of carbon atoms drawn at two heights, for its highest filled and its lowest empty orbital, a spectrum with the light it takes in, and the color that is left');
  const chains = svg.group(), jump = svg.arrow('b bold'), jumpName = svg.add('text', { class: 'b strong' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The spectrum from 150 to 700 nm.
  const XS = (nm) => 20 + (nm - 150) * 0.44, TOP = 232, TALL = 30;
  svg.add('rect', { x: XS(150), y: TOP, width: XS(385) - XS(150), height: TALL, class: 'f area plain' });
  for (let nm = 385; nm < 700; nm += 5) svg.add('rect', { x: XS(nm), y: TOP, width: 2.7, height: TALL, style: `fill:${pure(nm)}` });
  svg.add('text', { x: XS(262), y: TOP + 20, class: 'middle' }, 'ultraviolet');
  const band = svg.add('path', { class: 'b area bold' });
  for (const nm of [200, 300, 400, 500, 600]) { svg.add('line', { x1: XS(nm), x2: XS(nm), y1: TOP + TALL, y2: TOP + TALL + 5, class: 'axis' }); svg.add('text', { x: XS(nm), y: TOP + TALL + 19, class: 'middle' }, nm === 600 ? '600 nm' : nm); }
  svg.add('text', { x: 20, y: 308 }, 'light that is taken in');
  const glass = svg.add('path', { d: 'M294 222V288Q294 298 304 298H334Q344 298 344 288V222Z', class: 'f bold' });
  svg.add('text', { x: 319, y: 316, class: 'middle' }, 'color');
  function draw() {
    chains.clear();
    for (const [m, y, c] of [[n + 1, lowY(), 'f'], [n, high(), 'e']]) {
      const at = (j) => [LEFT + j * STEP, y + (j % 2 ? -ZIG : ZIG)];
      for (let j = 0; j < 2 * n; j++) {
        const v = wave(m, j), r = 14 * Math.sqrt(Math.abs(v)), [x, h] = at(j), up = v > 0;
        // A p orbital at each carbon from the side: two lobes, as large as its part in the wave.
        if (r > 1.5) for (const s of [-1, 1]) chains.add('ellipse', { cx: x, cy: h + s * r * 1.05, rx: r * 0.5, ry: r, class: `${(s < 0) === up ? 'a' : 'c'} area` });
      }
      for (let j = 0; j < 2 * n - 1; j++) { const [x1, y1] = at(j), [x2, y2] = at(j + 1); for (const d of j % 2 ? [0] : [-1.6, 1.6]) chains.add('line', { x1, y1: y1 + d, x2, y2: y2 + d, class: `${c} ${j % 2 ? 'bold' : ''}` }); }
    }
    const x = Math.min(end() + 38, 336), long = n > 8;
    jump.to(x, high(), x, lowY(), 9);
    svg.set(jumpName, { x: x + (long ? -9 : 9), y: MIDDLE + 5, class: `b strong ${long ? 'end' : ''}` }, `${volts().toFixed(1)} eV`);
    svg.set(halo, { cx: end(), cy: high() }); svg.set(grip, { cx: end(), cy: high() });
    let d = '';
    for (let nm = 150; nm <= 700; nm += 5) d += `${d ? 'L' : `M${XS(150)} ${TOP}L`}${XS(nm).toFixed(1)} ${(TOP - 24 * Math.exp(-(((1239.84 / nm - volts()) / 0.34) ** 2))).toFixed(1)}`;
    svg.set(band, { d: `${d}L${XS(700)} ${TOP}Z` });
    svg.set(glass, { style: `fill:${css(screen(seen(through)))}` });
  }
  stage.drawn(draw);
  stage.numbers(() => `double bonds: **${n}** | taken in: [b:${say(length(), 0)} nm]`);
  const pull = (k) => { n = limit(Math.round(k), 1, 12); };
  stage.handle({
    at: () => [end(), high()], way: 'sideways', to: (x) => pull(((x - LEFT) / STEP + 1) / 2),
    axes: [{ label: 'Double bonds in the chain', min: 1, max: 12, step: 1, get: () => n, set: pull, say: (v) => `${round(v, 0)} double bonds` }],
  });
  const at = (k) => () => !stage.held && n === k, go = (k) => () => { n = k; stage.update(); };
  return { checks: { short: at(1), visible: at(9), carrot: at(11) }, solve: { short: go(1), visible: go(9), carrot: go(11) } };
});
