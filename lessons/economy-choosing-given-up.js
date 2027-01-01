// What a choice costs: one free afternoon and four things to do with it. The best of those left out is what is given up.
visual('economy-choosing-given-up', (stage) => {
  const NAMES = ['film', 'friends', 'job', 'guitar'], XS = [62, 144, 226, 308], WIDE = 54, BASE = 212, UNIT = 18.5, MOST = 10, TRACK = 272;
  const worth = [6, 8, 5, 4];
  let at = 2, slide = null; // the thing that gets the afternoon, and where the finger has the clock
  const next = () => worth.reduce((best, v, i) => (i !== at && (best < 0 || v > worth[best]) ? i : best), -1), cost = () => worth[next()];
  const Y = (v) => BASE - v * UNIT;

  const svg = stage.svg(360, 300, 'Four columns for things to do in one afternoon, as high as each is worth, and a clock that stands under the one that is chosen');
  for (let v = 2; v <= MOST; v += 2) {
    svg.add('line', { x1: 28, x2: 348, y1: Y(v), y2: Y(v), class: 'grid' });
    svg.add('text', { x: 20, y: Y(v) + 4, class: 'end' }, v);
  }
  svg.add('line', { x1: 28, x2: 348, y1: BASE, y2: BASE, class: 'axis' });
  const columns = XS.map((x, i) => ({
    body: svg.add('rect', { x: x - WIDE / 2, width: WIDE, rx: 5 }), word: svg.add('text', { x, y: BASE + 19, class: 'middle' }, NAMES[i]),
    halo: svg.add('circle', { cx: x, r: 14 }), grip: svg.add('circle', { cx: x, r: 8 }), say: svg.add('text', { x, class: 'c on middle' }, 'given up'),
  }));
  const level = svg.add('line', { class: 'c dashed bold' }), gain = svg.arrow('d heavy'), loss = svg.arrow('c heavy');
  // The afternoon: a clock on a track. It can stand in one place only.
  svg.add('line', { x1: XS[0], x2: XS[3], y1: TRACK, y2: TRACK, class: 'grid', style: 'stroke-width:6' });
  for (const x of XS) svg.add('circle', { cx: x, cy: TRACK, r: 5, class: 'f dot' });
  const clock = svg.group();
  clock.add('circle', { r: 24, class: 'a halo' });
  clock.add('circle', { r: 18, class: 'a dot' });
  clock.add('path', { d: 'M0 -11V0L8 5', style: 'stroke:var(--card);stroke-width:3' });

  stage.drawn(() => {
    const n = next(), c = cost(), x = XS[at], v = worth[at];
    columns.forEach((k, i) => {
      const color = i === at ? 'a' : i === n ? 'c' : 'f';
      svg.set(k.body, { y: Y(worth[i]), height: worth[i] * UNIT, class: `${color} ${i === at ? 'area bold' : i === n ? 'solid' : 'area'}` });
      svg.set(k.word, { class: `${color} ${i === at ? 'strong ' : ''}middle` });
      svg.set(k.halo, { cy: Y(worth[i]), class: `${color} halo` });
      svg.set(k.grip, { cy: Y(worth[i]), class: `${color} grip` });
      svg.show(k.say, i === n && c > 1);
      svg.set(k.say, { y: BASE - 9 });
    });
    svg.set(level, { x1: Math.min(x - WIDE / 2, XS[n]), x2: Math.max(x + WIDE / 2, XS[n]), y1: Y(c), y2: Y(c) });
    gain.show(false);
    loss.show(false);
    // From the level of what is given up to what one gets.
    if (v !== c) (v > c ? gain : loss).to(x + 20, Y(c), x + 20, Y(v), 10);
    svg.set(clock.root, { transform: `translate(${round(slide ?? x, 1)} ${TRACK})` });
  });
  stage.numbers(() => `[a:${NAMES[at]} ${worth[at]}] | [c:given up ${cost()}: ${NAMES[next()]}]`);
  const near = (x) => XS.reduce((best, p, i) => (Math.abs(p - x) < Math.abs(XS[best] - x) ? i : best), 0);
  stage.handle({
    at: () => [slide ?? XS[at], TRACK], to: (x) => { slide = limit(x, XS[0], XS[3]); at = near(slide); }, way: 'sideways',
    axes: [{ label: 'What the afternoon is used for', min: 0, max: 3, step: 1, get: () => at, set: (i) => { at = Math.round(i); slide = null; }, say: (i) => NAMES[Math.round(i)] }],
  });
  // When the finger leaves it, the clock goes to its place.
  stage.again.push(() => { if (!stage.held && slide !== null) { slide = null; stage.draw(); } });
  XS.forEach((x, i) => {
    const set = (v) => { worth[i] = limit(Math.round(v), 1, MOST); };
    stage.handle({
      at: () => [x, Y(worth[i])], to: (_, y) => set((BASE - y) / UNIT), way: 'upright',
      axes: [{ label: `Worth of: ${NAMES[i]}`, min: 1, max: MOST, step: 1, get: () => worth[i], set }],
    });
  });
  const put = (i, list) => () => { at = i; slide = null; list.forEach((v, k) => { worth[k] = v; }); stage.update(); };
  const resting = () => slide === null || !stage.held;
  return {
    checks: {
      gain: () => resting() && worth[at] > cost(),
      dearer: () => at === 1 && worth[1] === 8 && worth[0] === 6 && cost() > 6,
      mistake: () => at === 1 && worth[1] === 8 && cost() > 8,
    },
    solve: { gain: put(1, [6, 8, 5, 4]), dearer: put(1, [6, 8, 7, 4]), mistake: put(1, [6, 8, 10, 4]) },
  };
});
