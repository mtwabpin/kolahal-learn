// A card on a page with a picture and a text in it. A finger pulls its width, and its height follows from what is inside.
visual('computers-browser-sizes', (stage) => {
  const WORDS = 'The cat sat on the wall all day and looked at the birds. In the evening it came down and went home.'.split(' ');
  const LEFT = 30, TOP = 30, PAD = 10, GAP = 8, LINE = 18, CHAR = 7.2, LEAST = 100, MOST = 316, FIXED = 200;
  let wide = 290, fixed = false;
  /** The browser's own order: the width comes from outside, the lines from the width, and the height from the picture and the lines. */
  function layout(w = wide) {
    const inner = w - 2 * PAD, lines = [[]];
    let x = 0;
    for (const t of WORDS) {
      const long = t.length * CHAR;
      if (x && x + long > inner) { lines.push([]); x = 0; }
      lines.at(-1).push({ t, x, long });
      x += long + CHAR;
    }
    const picture = inner / 2, text = lines.length * LINE, full = PAD + picture + GAP + text + PAD;
    return { inner, lines, picture, text, full, tall: fixed ? FIXED : full };
  }
  const lowest = Math.min(...Array.from({ length: MOST - LEAST + 1 }, (_, i) => layout(LEAST + i).full));

  const svg = stage.svg(360, 326, 'A card with a picture and a text. Its width can be pulled, and its height follows');
  const card = svg.add('rect', { x: LEFT, y: TOP, rx: 10, class: 'e area' }), next = svg.group();
  const bar = next.add('rect', { x: 0, y: 0, height: 24, rx: 8, class: 'f area' });
  const heart = next.add('path', { d: 'M17 18C9 12 10 6 14 6q2 0 3 2q1 -2 3 -2c4 0 5 6 -3 12Z', class: 'f solid' });
  const picture = svg.add('rect', { x: LEFT + PAD, y: TOP + PAD, rx: 4, class: 'b area' }), hill = svg.add('path', { class: 'b' }), sun = svg.add('circle', { class: 'b solid plain' });
  const words = WORDS.map((t) => svg.add('text', { textLength: round(t.length * CHAR, 1), lengthAdjust: 'spacingAndGlyphs', style: 'font-family:var(--mono);font-size:12px;stroke:none;fill:var(--text)' }, t));
  const across = svg.add('path', { class: 'a bold' }), down = svg.add('path', { class: 'd bold' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const over = () => Math.max(0, layout().full - PAD - layout().tall);
  stage.drawn(() => {
    const l = layout(), x = LEFT + PAD, y = TOP + PAD, h = l.picture, right = LEFT + wide, foot = TOP + l.tall;
    svg.set(card, { width: wide, height: l.tall });
    svg.set(bar, { width: wide });
    svg.set(heart, { transform: `translate(${wide - 34} 0)` });
    next.root.setAttribute('transform', `translate(${LEFT} ${round(foot + 6, 1)})`);
    svg.set(picture, { width: l.inner, height: h });
    svg.set(hill, { d: `M${x + 2} ${round(y + h - 3)}L${round(x + l.inner * 0.3)} ${round(y + h * 0.45)}L${round(x + l.inner * 0.5)} ${round(y + h * 0.75)}L${round(x + l.inner * 0.68)} ${round(y + h * 0.55)}L${round(x + l.inner - 3)} ${round(y + h - 3)}` });
    svg.set(sun, { cx: x + l.inner * 0.8, cy: y + h * 0.25, r: h * 0.09 });
    let i = 0;
    l.lines.forEach((line, n) => line.forEach((w) => {
      const base = y + h + GAP + n * LINE + 14;
      svg.set(words[i++], { x: x + w.x, y: base, style: `font-family:var(--mono);font-size:12px;stroke:none;fill:var(${base + 3 > foot ? '--bad' : '--text'})` });
    }));
    svg.set(across, { d: `M${LEFT} 8v10M${LEFT} 13H${right}M${right} 8v10` });
    svg.set(down, { d: `M10 ${TOP}h10M15 ${TOP}V${round(foot, 1)}M10 ${round(foot, 1)}h10` });
    for (const c of [halo, grip]) svg.set(c, { cx: right, cy: TOP + 32 });
  });
  const set = (v) => { wide = limit(Math.round(v), LEAST, MOST); };
  stage.handle({ at: () => [LEFT + wide, TOP + 32], way: 'sideways', to: (x) => set(x - LEFT), axes: [{ label: 'Width of the card', min: LEAST, max: MOST, step: 1, get: () => wide, set }] });
  stage.numbers(() => {
    const l = layout(), p = Math.round(l.picture);
    return `[a:width] ${wide} | [b:picture] ${p} + text ${l.text} + gaps ${2 * PAD + GAP} = ${p + l.text + 28} | [d:height] ${fixed ? FIXED : p + l.text + 28}`;
  });
  stage.choice({ label: 'Height of the card', options: ['Height from the content', 'Height fixed at 200'], get: () => Number(fixed), set: (i) => { fixed = i === 1; } });
  const put = (w, f) => () => { wide = w; fixed = f; stage.update(); };
  return {
    checks: {
      lines: () => !stage.held && !fixed && layout().lines.length === 6,
      low: () => !stage.held && !fixed && layout().full <= 200,
      out: () => !stage.held && fixed && over() > 2,
    },
    solve: {
      lines: () => put(Array.from({ length: 217 }, (_, i) => MOST - i).find((w) => layout(w).lines.length === 6), false)(),
      low: () => put(Array.from({ length: 217 }, (_, i) => LEAST + i).find((w) => layout(w).full === lowest), false)(), out: put(112, true),
    },
    test: { layout, lowest, over },
  };
});
