// What a letter costs: a stair over its weight. A finger cuts a row of 12 cards into two letters, and each is a point on the stair.
visual('math-graph-postage', (stage) => {
  const CARDS = 12, EACH = 10, STEPS = [[20, 2], [50, 3], [100, 5], [200, 9]], LEFT = 24, WIDE = 26;
  let a = CARDS;
  const price = (g) => (g ? STEPS.find(([most]) => g <= most)[1] : 0), grams = () => [a * EACH, (CARDS - a) * EACH], total = () => price(grams()[0]) + price(grams()[1]);
  const svg = stage.svg(360, 322, 'A row of cards cut into two letters, and the price of a letter over its weight');
  const cards = Array.from({ length: CARDS }, (_, i) => svg.add('rect', { x: LEFT + i * WIDE + 3, y: 30, width: WIDE - 6, height: 38, rx: 4 }));
  const tags = ['a', 'd'].map((c) => svg.add('text', { y: 18, class: `${c} strong middle` }));
  const under = ['a', 'd'].map((c) => svg.add('path', { class: `${c} bold` }));
  const plot = stage.plot({ svg, x: [0, 130], y: [0, 10], box: [34, 124, 348, 284], xStep: 20, yStep: 2, yName: 'price in coins' });
  svg.add('text', { x: 348, y: 316, class: 'end' }, 'weight in g');
  const { X, Y } = plot;
  // The jumps lie under the dots.
  STEPS.slice(1).forEach(([, cost], i) => svg.add('path', { d: `M${X(STEPS[i][0])} ${Y(STEPS[i][1])}V${Y(cost)}`, class: 'f dashed' }));
  STEPS.forEach(([most, cost], i) => {
    const from = i ? STEPS[i - 1][0] : 0, to = Math.min(most, 130);
    svg.add('path', { d: `M${X(from)} ${Y(cost)}H${X(to)}`, class: 'e heavy' });
    svg.add('circle', { cx: X(from), cy: Y(cost), r: 4.5, class: 'e bold', style: 'fill:var(--card)' });
    if (most <= 130) svg.add('circle', { cx: X(most), cy: Y(cost), r: 4.5, class: 'e solid' });
  });
  const posts = ['a', 'd'].map((c) => svg.add('path', { class: `${c} dashed` }));
  const dots = ['a', 'd'].map((c, i) => { const g = svg.group(); g.add('circle', { r: 7, class: `${c} dot` }); g.add('text', { y: i ? 23 : -12, class: `${c} strong middle` }, 'AB'[i]); return g; });
  const knife = svg.group({ class: 'e' });
  knife.add('path', { d: 'M0 22V76', class: 'bold' });
  knife.add('circle', { cy: 90, r: 14, class: 'halo' });
  knife.add('circle', { cy: 90, r: 8, class: 'grip' });

  function draw() {
    cards.forEach((c, i) => svg.set(c, { class: `${i < a ? 'a' : 'd'} area` }));
    grams().forEach((g, i) => {
      const from = LEFT + (i ? a : 0) * WIDE, to = LEFT + (i ? CARDS : a) * WIDE;
      for (const e of [tags[i], under[i], posts[i], dots[i]]) svg.show(e, g > 0);
      if (!g) return;
      svg.set(tags[i], { x: limit((from + to) / 2, 50, 310) }, `${'AB'[i]} ${g} g`);
      svg.set(under[i], { d: `M${from + 4} 74H${to - 4}` });
      svg.set(posts[i], { d: `M${X(g)} ${Y(0)}V${Y(price(g))}` });
      svg.set(dots[i].root, { transform: `translate(${X(g)} ${Y(price(g))})` });
    });
    // With a narrow letter beside a wide one the two names would touch.
    if (a && a < CARDS) for (const [i, e] of tags.entries()) svg.set(e, { x: limit(LEFT + (i ? (a + CARDS) / 2 : a / 2) * WIDE, 50, 310) });
    svg.set(knife.root, { transform: `translate(${LEFT + a * WIDE} 0)` });
  }
  stage.drawn(draw);
  const set = (v) => { a = limit(Math.round(v), 0, CARDS); };
  stage.handle({ at: () => [LEFT + a * WIDE, 90], way: 'sideways', to: (x) => set((x - LEFT) / WIDE), axes: [{ label: 'Cards in letter A', min: 0, max: CARDS, step: 1, get: () => a, set }] });
  stage.numbers(() => { const [p, q] = grams().map(price); return p && q ? `[a:A] ${p} + [d:B] ${q} = ${p + q} coins` : `One letter: ${p + q} coins`; });
  const to = (v) => () => { a = v; stage.update(); };
  return {
    checks: { edge: () => !stage.held && grams()[1] === 50, jump: () => !stage.held && a === 6, least: () => !stage.held && total() === 7 },
    solve: { edge: to(7), jump: to(6), least: to(10) },
  };
});
