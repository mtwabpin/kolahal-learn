// The word HAVE, letter by letter in boxes. The V and all after it can be pulled nearer to the A, and bars show how much white there is between each two.
visual('programming-letter-spaces', (stage) => {
  const W = 360, K = 0.11, TOP = 24, CAP = 700, BASE = TOP + CAP * K, FLOOR = 244, BAR = 0.24;
  let kern = 0, all = 0;
  // Letters of our own, 700 units high, each in a box with a little room on both sides. right and left: from the box to the letter at a height of h (0 to 1).
  const LETTERS = [
    { name: 'H', wide: 700, d: [[90, 0], [180, 0], [180, 310], [520, 310], [520, 0], [610, 0], [610, 700], [520, 700], [520, 390], [180, 390], [180, 700], [90, 700]], left: () => 90, right: () => 90 },
    { name: 'A', wide: 700, d: [[10, 0], [110, 0], [176, 160], [524, 160], [590, 0], [690, 0], [400, 700], [300, 700]], gap: [[209, 240], [350, 582], [491, 240]], left: (h) => 10 + 290 * h, right: (h) => 10 + 290 * h },
    { name: 'V', wide: 700, d: [[10, 700], [110, 700], [350, 118], [590, 700], [690, 700], [400, 0], [300, 0]], left: (h) => 300 - 290 * h, right: (h) => 300 - 290 * h },
    { name: 'E', wide: 530, d: [[90, 0], [490, 0], [490, 80], [180, 80], [180, 310], [450, 310], [450, 390], [180, 390], [180, 620], [490, 620], [490, 700], [90, 700]], left: () => 90, right: () => 40 },
  ];
  /** Where each box begins, in units. */
  const starts = () => { let x = 0; return LETTERS.map((l, i) => { if (i) x += LETTERS[i - 1].wide + all + (i === 2 ? kern : 0); return x; }); };
  /** The white between letter i and the next: its mean width over the height of the letters. */
  const white = (i) => { let sum = 0; for (let k = 0; k < 50; k++) { const h = (k + 0.5) / 50; sum += LETTERS[i].right(h) + LETTERS[i + 1].left(h); } return sum / 50 + all + (i === 1 ? kern : 0); };

  const svg = stage.svg(W, 268, 'The word HAVE with the white between its letters, and a bar for how much white it is');
  const boxes = LETTERS.map(() => svg.add('rect', { y: TOP - 10, height: CAP * K + 20, class: 'f dashed' }));
  const whites = [0, 1, 2].map((i) => svg.add('path', { class: `${'aba'[i]} area plain` }));
  const shapes = LETTERS.map(() => svg.add('path', { class: 'plain', style: 'fill:var(--text)', 'fill-rule': 'evenodd' }));
  svg.add('line', { x1: 8, x2: W - 8, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const bars = [0, 1, 2].map((i) => [svg.add('rect', { width: 40, class: `${'aba'[i]} area` }), svg.add('text', { class: 'strong middle' })]);
  const names = ['H A', 'A V', 'V E'].map((t) => svg.add('text', { y: FLOOR + 18, class: 'middle' }, t));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const LEFT = 8, X = (v) => LEFT + v * K, Y = (v) => BASE - v * K, held = () => [X(starts()[2] + 350), BASE + 24];

  function draw() {
    const at = starts(), P = (i, [x, y]) => `${round(X(at[i] + x), 1)} ${round(Y(y), 1)}`;
    LETTERS.forEach((l, i) => {
      svg.set(boxes[i], { x: X(at[i]), width: l.wide * K });
      svg.set(shapes[i], { d: [l.d, l.gap].filter(Boolean).map((p) => `M${p.map((q) => P(i, q)).join('L')}Z`).join('') });
    });
    whites.forEach((e, i) => {
      const r = LETTERS[i], l = LETTERS[i + 1];
      svg.set(e, { d: `M${[P(i, [r.wide - r.right(0), 0]), P(i, [r.wide - r.right(1), 700]), P(i + 1, [l.left(1), 700]), P(i + 1, [l.left(0), 0])].join('L')}Z` });
      const v = white(i), x = 76 + i * 104;
      svg.set(bars[i][0], { x: x - 20, y: FLOOR - v * BAR, height: v * BAR });
      svg.set(bars[i][1], { x, y: FLOOR - v * BAR - 7 }, Math.round(v));
      svg.set(names[i], { x });
    });
    const [x, y] = held();
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const EVEN = -65, put = (v) => { kern = limit(snap(v, 5), -200, 100); if (Math.abs(kern - EVEN) <= 15) kern = EVEN; if (Math.abs(kern) <= 15) kern = 0; };
  let base = null; // the V goes half as far as the finger: 65 units are only 6 px on a phone
  stage.handle({ at: () => { if (!stage.held) base = null; return held(); }, way: 'sideways', to: (x) => { base ??= { x: held()[0], kern }; put(base.kern + (x - base.x) / K / 2); },
    axes: [{ label: 'The V, nearer to the A or farther away', min: -200, max: 100, step: 5, get: () => kern, set: (v) => { kern = v; }, say: (v) => `${say(v)} units` }] });
  stage.slider({ label: 'More space after each letter', color: 'a', min: 0, max: 100, step: 10, get: () => all, set: (v) => { all = v; }, say: (v) => `${say(v)} units` });
  stage.numbers(() => `For the pair A V: [b:${kern > 0 ? '+' : ''}${say(kern)}] | For all: [a:${all ? '+' : ''}${all}]`);
  return {
    checks: {
      even: () => !stage.held && kern === EVEN,
      all: () => !stage.held && kern === EVEN && all >= 50,
      without: () => !stage.held && kern === 0 && all >= 50,
    },
    solve: {
      even: () => { kern = EVEN; stage.update(); },
      all: () => { kern = EVEN; all = 50; stage.update(); },
      without: () => { kern = 0; all = Math.max(all, 50); stage.update(); },
    },
  };
});
