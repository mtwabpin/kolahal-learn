// A paint mixture that is stretched: its parts keep their ratio. The ruler of percent belongs to one amount, and can be laid on another.
visual('math-stretched-paint', (stage) => {
  const X = 24, UNIT = 19.5, MOST = 16, LEAST = 5, BAR = 58, HIGH = 58, RULER = 146, BLUE = 2, PARTS = 5;
  let whole = 10, total = 10; // liters: what 100% is, and what there is
  const setPercent = (p) => { total = round(limit(Math.round(p / 5) * 5, Math.ceil(LEAST / whole * 20) * 5, Math.floor(MOST / whole * 20) * 5) * whole / 100, 4); };
  const percent = () => round(total / whole * 100, 4), blue = () => total * BLUE / PARTS;

  const svg = stage.svg(360, 192, 'A bar of paint, two parts blue and three parts yellow, with a scale of liters over it and a ruler of percent under it');
  const at = (l) => X + l * UNIT;
  svg.add('line', { x1: X, x2: at(MOST), y1: 38, y2: 38, class: 'axis' });
  for (let l = 0; l <= MOST; l++) {
    svg.add('line', { x1: at(l), x2: at(l), y1: 38, y2: l % 2 ? 33 : 30, class: 'axis' });
    if (l % 2 === 0) svg.add('text', { x: at(l), y: 22, class: 'middle' }, l === MOST ? '16 L' : l);
  }
  const one = svg.add('rect', { x: X, y: BAR, height: HIGH, class: 'a area' }), two = svg.add('rect', { y: BAR, height: HIGH, class: 'b area' });
  const parts = svg.add('path', { class: 'f' }), old = svg.add('path', { class: 'e bold' });
  const oneText = svg.add('text', { y: BAR + HIGH / 2 + 5, class: 'a strong middle' }), twoText = svg.add('text', { y: BAR + HIGH / 2 + 5, class: 'b strong middle' });
  const ruler = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const cut = at(blue()), end = at(total);
    svg.set(one, { width: cut - X });
    svg.set(two, { x: cut, width: end - cut });
    svg.set(parts, { d: [1, 3, 4].map((k) => `M${at(total * k / PARTS)} ${BAR}v${HIGH}`).join('') });
    // The line of 100% leaves the bar free where the paint goes past it.
    const top = `M${at(whole)} ${BAR - 8}`;
    svg.set(old, { d: total > whole ? `${top}V${BAR}M${at(whole)} ${BAR + HIGH}V${RULER + 22}` : `${top}V${RULER + 22}` });
    svg.set(oneText, { x: at(blue() / 2) }, `${say(blue())} L`);
    svg.set(twoText, { x: at((blue() + total) / 2) - 6 }, `${say(total - blue())} L`);
    svg.set(grip.root, { transform: `translate(${end} ${BAR + HIGH / 2})` });
    // The ruler: 100% of it is as long as the whole.
    ruler.clear();
    const far = Math.min(200, Math.floor(MOST / whole * 10) * 10), every = whole * UNIT / 5 > 36 ? 20 : 50;
    ruler.add('rect', { x: X, y: RULER, width: at(whole * far / 100) - X, height: 22, rx: 3, class: 'e area' });
    for (let p = 0; p <= far; p += 10) {
      const x = at(whole * p / 100), named = p % every === 0;
      ruler.add('line', { x1: x, x2: x, y1: RULER, y2: RULER + (named ? 12 : 7), class: 'e' });
      if (named) ruler.add('text', { x, y: RULER + 40, class: p === 100 ? 'e strong middle' : 'middle' }, `${p}%`);
    }
  });
  stage.numbers(() => `[e:${say(percent())}%] of ${say(whole)} L = **${say(total)} L** | [a:blue ${say(blue())}] : [b:yellow ${say(total - blue())}] = 2 : 3`);
  stage.handle({
    at: () => [at(total), BAR + HIGH / 2], to: (x) => setPercent((x - X) / UNIT / whole * 100), way: 'sideways',
    axes: [{ label: 'The amount of paint', min: 5, max: 200, step: 5, get: percent, set: setPercent, say: (v) => `${say(v)}%, ${say(total)} liters` }],
  });
  stage.buttons([['Make this 100%', () => { whole = total; }], ['Start again', () => { whole = total = 10; }]]);
  const set = (w, t) => () => { whole = w; total = t; stage.update(); };
  const near = (a, b) => Math.abs(a - b) < 0.01;
  return {
    checks: { blue: () => near(blue(), 6), up: () => near(whole, 12) && near(total, 12), down: () => near(whole, 12) && near(total, 9.6) },
    solve: { blue: set(10, 15), up: set(12, 12), down: set(12, 9.6) },
    film: { up: async (film) => { await film.press('Start again'); await film.set(0, 120); await film.press('Make this 100%'); } }, // part 0 is the end of the bar
  };
});
