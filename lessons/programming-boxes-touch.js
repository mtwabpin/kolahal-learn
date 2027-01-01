// Do two boxes touch? A finger flies a bee over a meadow. The shadows of the boxes on two edges show the four questions that a game asks.
visual('programming-boxes-touch', (stage) => {
  const W = 360, H = 304, LEFT = 22, LOW = 206, HOME = [62, 172], BEE = 20;
  const THINGS = [{ x: 140, y: 58, half: 22 }, { x: 222, y: 150, half: 22 }, { x: 318, y: 60, half: 22 }, { x: 230, y: 50, half: 22, thistle: true }];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  let bee = [...HOME], visited = new Set(), stung = false, barred = false; // stung: it was sent home. barred: it waits there until the finger is lifted

  const sides = (x, y, half) => ({ left: x - half, right: x + half, top: y - half, bottom: y + half });
  /** The four questions about boxes a and b: all four are True when they lie on each other somewhere. */
  const questions4 = (a, b) => [a.left < b.right, a.right > b.left, a.top < b.bottom, a.bottom > b.top];
  /** The thing closest to the bee, by the larger of the two distances across and down: so one that it touches always comes first. */
  const away = (thing) => Math.max(Math.abs(thing.x - bee[0]), Math.abs(thing.y - bee[1]));
  const near = () => THINGS.reduce((a, b) => (away(b) < away(a) ? b : a));
  const asks = (thing = near()) => questions4(sides(...bee, BEE), sides(thing.x, thing.y, thing.half));
  function fly(x, y) {
    if (barred) return;
    stung = false;
    bee = [limit(x, LEFT + BEE, W - BEE), limit(y, BEE, LOW - BEE)];
    THINGS.forEach((thing, i) => {
      if (!asks(thing).every(Boolean)) return;
      if (thing.thistle) { bee = [...HOME]; stung = barred = true; } else visited.add(i);
    });
  }

  const svg = stage.svg(W, H, 'A bee, three flowers and a thistle, each in a box, with the shadows of two boxes at the left and the lower edge');
  svg.add('rect', { x: LEFT, y: 0, width: W - LEFT, height: LOW, rx: 10, class: 'd plain', style: 'fill:var(--c);fill-opacity:.09' });
  const field = svg.group(), shadows = svg.group(), code = svg.group();
  function flower(thing, i) {
    const g = field.group({ transform: `translate(${thing.x} ${thing.y})` });
    if (thing.thistle) {
      g.add('path', { d: Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU; return `M${round(11 * Math.cos(a))} ${round(11 * Math.sin(a))}L${round(20 * Math.cos(a))} ${round(20 * Math.sin(a))}`; }).join(''), class: 'c bold' });
      g.add('circle', { cx: 0, cy: 0, r: 12, class: 'c dot' });
      return;
    }
    const been = visited.has(i);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.add('circle', { cx: 12 * Math.cos(a), cy: 12 * Math.sin(a), r: 8, class: been ? 'e solid plain' : 'f solid plain', style: been ? '' : 'fill-opacity:.65' }); }
    g.add('circle', { cx: 0, cy: 0, r: 7, class: 'b dot' });
  }
  function draw() {
    if (!stage.held) barred = false;
    field.clear();
    shadows.clear();
    code.clear();
    const thing = near(), answers = asks(), hit = answers.every(Boolean), a = sides(...bee, BEE), b = sides(thing.x, thing.y, thing.half);
    THINGS.forEach((t, i) => {
      flower(t, i);
      field.add('rect', { x: t.x - t.half, y: t.y - t.half, width: t.half * 2, height: t.half * 2, class: t === thing ? 'a bold' : 'f dashed' });
    });
    const g = field.group({ transform: `translate(${bee[0]} ${bee[1]})` });
    g.add('ellipse', { cx: -4, cy: -11, rx: 6, ry: 9, class: 'f area', transform: 'rotate(-24 -4 -11)' });
    g.add('ellipse', { cx: 5, cy: -11, rx: 6, ry: 9, class: 'f area', transform: 'rotate(18 5 -11)' });
    g.add('ellipse', { cx: 0, cy: 2, rx: 17, ry: 11, class: 'b dot' });
    g.add('path', { d: 'M-6 -7V11M1 -8V12', style: 'stroke:var(--card);stroke-width:4;stroke-linecap:butt' });
    g.add('circle', { cx: 10, cy: 0, r: 2.2, class: 'plain', style: 'fill:var(--card)' });
    field.add('rect', { x: a.left, y: a.top, width: BEE * 2, height: BEE * 2, class: 'b bold' });
    // The shadows: where the two boxes are across, and where they are down. The part they share is thick.
    const bar = (across, from, to, place, name) => shadows.add('line', across ? { x1: from, x2: to, y1: place, y2: place, class: name } : { x1: place, x2: place, y1: from, y2: to, class: name });
    for (const [across, p, q] of [[true, 'left', 'right'], [false, 'top', 'bottom']]) {
      const at = across ? LOW + 6 : LEFT - 6, step = across ? 7 : -7, from = Math.max(a[p], b[p]), to = Math.min(a[q], b[q]);
      if (from < to) shadows.add('rect', { ...(across ? { x: from, y: at - 4, width: to - from, height: 15 } : { x: at - 11, y: from, width: 15, height: to - from }), rx: 3, class: 'd area plain', style: 'fill-opacity:.6' });
      bar(across, a[p], a[q], at, 'b heavy');
      bar(across, b[p], b[q], at + step, 'a heavy');
    }
    ['bee.left < it.right', 'bee.right > it.left', 'bee.top < it.bottom', 'bee.bottom > it.top'].forEach((words, k) => {
      const x = k % 2 ? 182 : 0, y = 228 + Math.floor(k / 2) * 38, yes = answers[k];
      code.add('rect', { x: x + 1, y, width: 176, height: 34, rx: 9, class: yes ? 'd area' : 'f', style: yes ? '' : 'stroke-opacity:.5' });
      code.add('path', { d: yes ? `M${x + 9} ${y + 17}l4 4l7 -8` : `M${x + 10} ${y + 13}l8 8m0 -8l-8 8`, class: `${yes ? 'd' : 'c'} bold` });
      code.add('text', { x: x + 26, y: y + 21.5, style: MONO }, words);
    });
    svg.set(field.root, { opacity: 1 });
    if (hit) field.add('rect', { x: Math.max(a.left, b.left), y: Math.max(a.top, b.top), width: Math.min(a.right, b.right) - Math.max(a.left, b.left), height: Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), class: 'd area bold', style: 'fill-opacity:.6' });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => bee, to: fly,
    axes: [{ label: 'Bee across', min: LEFT + BEE, max: W - BEE, step: 2, get: () => bee[0], set: (v) => fly(v, bee[1]) }, { label: 'Bee down', min: BEE, max: LOW - BEE, step: 2, get: () => bee[1], set: (v) => fly(bee[0], v) }],
  });
  stage.numbers(() => {
    const yes = asks().filter(Boolean).length, all = `${visited.size} of 3 flowers`;
    if (stung) return `Ouch. Back to the start | ${all}`;
    return `${yes} of 4 are True: ${yes === 4 ? '[d:they touch]' : 'they don\'t touch'} | ${all}`;
  });
  stage.buttons([['Start again', () => { bee = [...HOME]; visited = new Set(); stung = false; }]]);
  const put = (...places) => () => { barred = false; for (const [x, y] of places) fly(x, y); stage.update(); };
  const ROUND = [[222, 150], [140, 62], [140, 180], [318, 180], [318, 80]];
  return {
    checks: {
      above: () => { const [p, q, r, s] = asks(); return p && q && !(r && s); },
      three: () => visited.size === 3,
      corner: () => { const t = near(), dx = Math.abs(t.x - bee[0]), dy = Math.abs(t.y - bee[1]); return !t.thistle && asks().every(Boolean) && Math.min(dx, dy) >= 26 && Math.hypot(dx, dy) > 42; },
    },
    solve: { above: put([140, 130]), three: put(...ROUND), corner: put([284, 94]) },
    film: {
      above: (film) => film.move(bee, [140, 130], 1.4),
      three: async (film) => { await film.move(bee, [140, 90], 0.6); await film.move([140, 90], [222, 172], 0.8); await film.move([222, 172], [318, 172], 0.6); await film.move([318, 172], [318, 80], 0.7); },
      corner: (film) => film.move(bee, [284, 94], 1.2),
    },
  };
});
