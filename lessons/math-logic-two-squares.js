// Why no fraction has the square 2: two equal squares of whole cells never cover exactly as much as one large square. Where they overlap and
// what they leave free is the same task with smaller numbers, so a solution would give smaller and smaller ones without end.
visual('math-logic-two-squares', (stage) => {
  const S = 240, LEFT = 6, TOP = 14, MOST = 20;
  let m = 7, n = 3, turned = false, came = null, note = ''; // turned: the small squares are at the top left and bottom right
  let grow = 1, was = null;                                  // 0 to 1 while the middle grows to the full size, and the sizes before
  const over = () => 2 * n - m, gap = () => m - n, off = () => m * m - 2 * n * n;
  const setLarge = (v) => { m = v; n = Math.min(n, m); came = null; note = ''; run?.rest(); grow = 1; };
  const setSmall = (v) => { const next = limit(Math.round(v), 1, m); if (next !== n) { n = next; came = null; note = ''; } };
  function keep() {
    note = '';
    if (over() < 1 || gap() < 1) { note = over() < 1 ? 'The squares don\'t overlap' : 'No corner is free'; return; }
    if (gap() > over()) { note = 'The corners are larger than the middle'; return; }
    was = [m, n];
    came = `${m} ${n}`;
    [m, n] = [over(), gap()];
    turned = !turned;
    grow = stage.calm ? 1 : 0;
    if (!stage.calm) run.go();
  }

  const svg = stage.svg(360, 268, 'A large square of cells with two equal smaller squares in opposite corners');
  const back = svg.group(), grid = svg.add('path', { class: 'grid' }), front = svg.group();
  svg.add('rect', { x: LEFT, y: TOP, width: S, height: S, class: 'f bold' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const T = 262, texts = [[30, 'f', ''], [52, 'f', 'strong'], [92, 'a', ''], [114, 'a', 'strong'], [154, 'b', ''], [176, 'b', 'strong'], [216, 'c', ''], [238, 'c', 'strong']]
    .map(([y, c, more]) => svg.add('text', { x: T, y, class: `${c} ${more}` }));
  const place = () => [LEFT + n * S / m, turned ? TOP + n * S / m : TOP + S - n * S / m];
  function draw() {
    back.clear();
    front.clear();
    // While the middle grows, everything is drawn as it was, larger and larger around the middle's own place.
    const [a, b, side] = grow < 1 ? [was[0], was[1], !turned] : [m, n, turned], k = S / a;
    const square = (x, y, s, c) => back.add('rect', { x: LEFT + x * k, y: TOP + y * k, width: s * k, height: s * k, class: c });
    const middle = (x, y, s) => square(x, y, s, 'b').setAttribute('style', 'fill:color-mix(in srgb, var(--warn) 55%, var(--card))'); // no mix with the blue under it
    const o = 2 * b - a, g = a - b;
    if (grow < 1) {
      const t = grow * grow * (3 - 2 * grow), w = o + (a - o) * t, small = g * w / o + (g - g * w / o) * (1 - t), x = g * (1 - t);
      middle(x, x, w);
      square(0, side ? a - small : 0, small, 'c area');
      square(a - small, side ? 0 : a - small, small, 'c area');
    } else {
      square(0, side ? 0 : g, b, 'a area');
      square(g, side ? g : 0, b, 'a area');
      if (o > 0) middle(g, g, o);
      if (g > 0 && o >= 0) { square(0, side ? b : 0, g, 'c area'); square(b, side ? 0 : b, g, 'c area'); }
    }
    let d = '';
    if (grow === 1) for (let i = 1; i < a; i++) d += `M${LEFT + i * k} ${TOP}v${S}M${LEFT} ${TOP + i * k}h${S}`;
    svg.set(grid, { d });
    const [x, y] = place();
    for (const c of [halo, grip]) { svg.set(c, { cx: x, cy: y }); svg.show(c, grow === 1); }
    ['large square', `${m} · ${m} = ${m * m}`, 'two squares', `2 · ${n} · ${n} = ${2 * n * n}`, over() > 0 ? 'covered twice' : '', over() > 0 ? `${over()} · ${over()} = ${over() ** 2}` : '',
      gap() > 0 && over() >= 0 ? 'not covered' : '', gap() > 0 && over() >= 0 ? `2 · ${gap()} · ${gap()} = ${2 * gap() ** 2}` : '']
      .forEach((t, i) => svg.set(texts[i], {}, t));
  }
  const run = stage.motion((s) => {
    grow = Math.min(1, grow + s / 0.9);
    if (grow === 1) run.rest();
    draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => {
    const d = off();
    return note || (d === 0 ? 'Equal' : `The two squares have ${Math.abs(d)} ${Math.abs(d) === 1 ? 'cell' : 'cells'} ${d > 0 ? 'too few' : 'too many'}`);
  });
  stage.handle({
    at: place, to: (x, y) => setSmall(((x - LEFT) + (turned ? y - TOP : TOP + S - y)) / 2 * m / S),
    axes: [{ label: 'Side of the small squares', min: 1, max: MOST, step: 1, get: () => n, set: setSmall }],
  });
  stage.stepper({ label: 'Large side', color: 'f', min: 1, max: MOST, get: () => m, set: setLarge });
  stage.buttons([['Keep the middle and the corners', keep]]);
  const set = (a, b) => { setLarge(a); setSmall(b); stage.update(); };
  return {
    checks: { seven: () => m === 7 && n === 5, other: () => Math.abs(off()) === 1 && m !== 7 && m > 1, smaller: () => came === '17 12' },
    solve: { seven: () => set(7, 5), other: () => set(3, 2), smaller: () => { set(17, 12); keep(); run.rest(); grow = 1; stage.update(); } },
    film: { smaller: async (film) => { await film.set(1, 17); await film.set(0, 12); await film.wait(0.6); await film.press('Keep the middle and the corners'); await film.wait(1); } },
  };
});
