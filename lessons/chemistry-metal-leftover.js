// Why copper salts are blue: a glass takes one band of colors out of white light. A finger moves the band along the spectrum, and the glass has the color of what is left.
visual('chemistry-metal-leftover', (stage) => {
  // How the eye sees light: the three curves of the CIE 1931 observer, as the sums of bells by Wyman, Sloan and Shirley (2013). [through] says how much of each wavelength passes.
  const bell = (v, m, a, b) => Math.exp(-0.5 * ((v - m) / (v < m ? a : b)) ** 2);
  const eye = (l) => [1.056 * bell(l, 599.8, 37.9, 31) + 0.362 * bell(l, 442, 16, 26.7) - 0.065 * bell(l, 501.1, 20.4, 26.2), 0.821 * bell(l, 568.8, 46.9, 40.5) + 0.286 * bell(l, 530.9, 16.3, 31.1), 1.217 * bell(l, 437, 11.8, 36) + 0.681 * bell(l, 459, 26, 13.8)];
  const screen = ([x, y, z]) => {
    let c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
    // What a screen can't show gets a little paler, and no other color.
    const low = Math.min(...c), k = low < 0 ? y / (y - low) : 1;
    c = c.map((v) => Math.max(0, y + (v - y) * k));
    const top = Math.max(...c, 1);
    return c.map((v) => v / top).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
  };
  const css = (c) => `rgb(${c.join(' ')})`;
  const seen = (through) => {
    const sum = [0, 0, 0], white = [0, 0, 0];
    for (let l = 380; l <= 780; l += 5) eye(l).forEach((v, i) => { sum[i] += v * through(l); white[i] += v; });
    return screen(sum.map((v, i) => v / white[i] * [0.9505, 1, 1.089][i]));
  };
  /** One color of the spectrum, a little darker at its ends. */
  const pure = (l) => { const c = screen(eye(limit(l, 428, 685))), top = Math.max(...c, 1), much = 0.4 + 0.6 * Math.min(1, eye(l).reduce((s, v) => s + v, 0) * 2); return css(c.map((v) => Math.round(v / top * 235 * much))); };
  let band = 420, wide = 50;
  const LOW = 320, HIGH = 860;
  const through = (l) => 10 ** (-1.5 * Math.exp(-(((l - band) / wide) ** 2)));
  /** The color in words, by its hue and by how much of it there is. */
  const word = () => {
    const c = seen(through), top = Math.max(...c), low = Math.min(...c), much = (top - low) / top;
    if (much < 0.06) return 'colorless';
    const [r, g, b] = c, d = top - low, h = 60 * (top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4);
    const name = h < 16 ? 'red' : h < 42 ? 'orange' : h < 72 ? 'yellow' : h < 165 ? 'green' : h < 181 ? 'blue-green' : h < 246 ? 'blue' : h < 275 ? 'violet' : h < 325 ? 'purple' : h < 352 ? 'pink' : 'red';
    return much < 0.4 ? `pale ${name}` : name;
  };

  const svg = stage.svg(360, 300, 'White light goes through a glass to an eye. Below, how much of each color gets through');
  const LEFT = 22, WIDE = 316, TOP = 166, BASE = 262, GRIP = 142, X = (l) => LEFT + (l - 300) / 600 * WIDE, back = (x) => 300 + (x - LEFT) / WIDE * 600;
  // Above: lamp, glass, eye.
  svg.add('circle', { cx: 30, cy: 56, r: 15, style: 'fill:#fff' });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; svg.add('line', { x1: 30 + 19 * Math.cos(a), y1: 56 + 19 * Math.sin(a), x2: 30 + 25 * Math.cos(a), y2: 56 + 25 * Math.sin(a) }); }
  svg.add('path', { d: 'M62 42H148V70H62Z', style: 'fill:#fff;stroke-width:1' });
  const beam = svg.add('path', { d: 'M212 42H304V70H212Z', style: 'stroke-width:1' }), glass = svg.add('path', { d: 'M150 18V88Q150 96 158 96H202Q210 96 210 88V18', class: 'plain' });
  svg.add('path', { d: 'M148 10V88Q148 98 158 98H202Q212 98 212 88V10', class: 'f bold' });
  svg.add('path', { d: 'M312 56Q330 36 348 56Q330 76 312 56Z', class: 'bold' });
  svg.add('circle', { cx: 328, cy: 56, r: 6, class: 'dot' });
  svg.add('text', { x: 105, y: 88, class: 'middle' }, 'white light');
  svg.add('text', { x: 262, y: 88, class: 'middle' }, 'what is left');
  // Below: a column for each color, as high as the part of it that gets through.
  const all = svg.add('path', { d: `M${X(380)} ${BASE}V${TOP}H${X(780)}V${BASE}`, class: 'dashed' });
  const columns = [];
  for (let l = 380; l < 780; l += 5) columns.push([l, svg.add('rect', { x: X(l), width: X(l + 5) - X(l) + 0.4, class: 'plain', style: `fill:${pure(l + 2.5)}` })]);
  const curve = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: BASE, y2: BASE, class: 'axis' });
  for (const l of [400, 500, 600, 700, 800]) svg.add('text', { x: X(l), y: 280, class: 'middle' }, l);
  svg.add('text', { x: LEFT + WIDE, y: 297, class: 'end' }, 'wavelength in nm');
  svg.add('text', { x: X(338), y: 280, class: 'middle' }, 'UV');
  svg.add('text', { x: X(868), y: 280, class: 'middle' }, 'IR');
  const line = svg.add('line', { y1: GRIP, y2: BASE, class: 'e dashed bold' }), halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo', style: 'fill:var(--card)' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' });
  const taken = svg.add('text', { y: GRIP + 5, class: 'e' }, 'taken in');
  function draw() {
    const color = css(seen(through)), x = X(band);
    for (const e of [beam, glass]) e.style.fill = color;
    for (const [l, r] of columns) { const h = through(l + 2.5) * (BASE - TOP); svg.set(r, { y: BASE - h, height: h }); }
    let d = '';
    for (let l = 300; l <= 900; l += 10) d += `${d ? 'L' : 'M'}${round(X(l), 1)} ${round(BASE - through(l) * (BASE - TOP), 1)}`;
    svg.set(curve, { d });
    svg.set(line, { x1: x, x2: x });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    const right = x < 250;
    svg.set(taken, { x: x + (right ? 20 : -20), class: right ? 'e' : 'e end' });
    svg.show(all, true);
  }
  stage.drawn(draw);
  const put = (v) => { band = limit(Math.round(v / 5) * 5, LOW, HIGH); };
  stage.handle({ at: () => [X(band), GRIP], way: 'sideways', to: (x) => put(back(x)), axes: [{ label: 'Wavelength that is taken in most', min: LOW, max: HIGH, step: 5, get: () => band, set: put, say: (v) => `${Math.round(v)} nanometers` }] });
  stage.numbers(() => `taken in most: [e:${band} nm] | the glass looks **${word()}**`);
  stage.slider({ label: 'Width of the band', min: 30, max: 160, step: 10, get: () => wide, set: (v) => { wide = v; } });
  const set = (b, w = wide) => () => { [band, wide] = [b, w]; stage.update(); };
  return {
    checks: {
      blue: () => !stage.held && word() === 'blue',
      green: () => !stage.held && band >= 505 && band <= 550,
      none: () => !stage.held && word() === 'colorless',
      copper: () => !stage.held && Math.abs(band - 810) <= 15 && /blue$/.test(word()),
    },
    solve: { blue: set(610, 50), green: set(530, 50), none: set(HIGH, 50), copper: set(810, 150) },
  };
});
