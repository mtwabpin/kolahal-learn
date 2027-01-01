// Why it feels harder and works better: eight words, four whole and four with gaps that the person fills first. Then all are covered, the person says what
// is still there, uncovers them, and marks the ones that were said. One sees the two groups side by side.
visual('people-learn-feels-harder', (stage) => {
  const W = 360, H = 290, WORDS = [['bridge'], ['tomato', 't_m_t_'], ['candle'], ['mirror', 'm_rr_r'], ['button', 'b_tt_n'], ['pillow'], ['anchor', 'anch_r'], ['rabbit']];
  const GROUPS = [WORDS.filter((w) => !w[1]), WORDS.filter((w) => w[1])];
  let at = 0, filled = false, phase = 'go', had = []; // had: the words that the person had said
  const X = (c) => 92 + 176 * c, Y = (r) => 52 + 62 * r, TEXT = 'stroke:none;fill:var(--text);font-weight:600;font-size:';
  const svg = stage.svg(W, H, 'A card with a word, and later two columns with four words each'), shapes = svg.group();
  const mark = (c, r) => { if (phase !== 'open') return; const w = GROUPS[c][r][0]; had = had.includes(w) ? had.filter((x) => x !== w) : [...had, w]; };
  const buttons = [0, 1].flatMap((c) => [0, 1, 2, 3].map((r) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:14px;left:${(X(c) - 84) / W * 100}%;top:${(Y(r) - 30) / H * 100}%;width:${168 / W * 100}%;height:${60 / H * 100}%`;
    b.setAttribute('aria-label', GROUPS[c][r][0]);
    press(b, () => { mark(c, r); stage.update(); });
    stage.box.append(b);
    return { b, w: GROUPS[c][r][0] };
  }));
  const count = (c) => GROUPS[c].filter((w) => had.includes(w[0])).length;
  function draw() {
    shapes.clear();
    for (const { b, w } of buttons) { b.hidden = phase !== 'open'; b.setAttribute('aria-pressed', had.includes(w)); }
    if (phase === 'go') {
      const [word, gaps] = WORDS[at], c = gaps ? 'b' : 'a';
      // The cards that are still to come lie behind.
      for (let k = Math.min(3, WORDS.length - 1 - at); k > 0; k--) shapes.add('rect', { x: 42 + 7 * k, y: 62 - 9 * k, width: 276 - 14 * k, height: 130, rx: 20, class: 'f', style: 'fill:var(--card)' });
      shapes.add('rect', { x: 42, y: 62, width: 276, height: 140, rx: 20, class: `${c} bold`, style: 'fill:color-mix(in srgb, var(--c) 18%, var(--card))' });
      const letters = [...(gaps && !filled ? gaps : word)], full = [...word];
      letters.forEach((l, i) => {
        const x = 180 + (i - (letters.length - 1) / 2) * 36;
        if (gaps && gaps[i] === '_') shapes.add('line', { x1: x - 12, x2: x + 12, y1: 152, y2: 152, class: 'b bold' });
        if (l !== '_') shapes.add('text', { x, y: 144, class: 'middle', style: `${TEXT}36px${gaps && gaps[i] === '_' ? ';fill:var(--warn)' : ''}` }, full[i]);
      });
      WORDS.forEach((w, i) => shapes.add('circle', { cx: 180 + (i - 3.5) * 22, cy: 236, r: 5, class: i < at ? 'f solid' : i === at ? `${c} solid` : 'f' }));
      shapes.add('text', { x: 180, y: 268, class: 'middle' }, `word ${at + 1} of ${WORDS.length}`);
      return;
    }
    GROUPS.forEach((list, c) => {
      shapes.add('text', { x: X(c), y: 14, class: `middle strong ${c ? 'b' : 'a'}` }, c ? 'with gaps' : 'read whole');
      list.forEach(([word], r) => {
        const on = had.includes(word), open = phase === 'open', k = c ? 'b' : 'a';
        shapes.add('rect', { x: X(c) - 80, y: Y(r) - 26, width: 160, height: 52, rx: 14, class: `${k}${on ? ' bold' : ''}`, style: `fill:color-mix(in srgb, var(--c) ${on ? 52 : open ? 10 : 24}%, var(--card))` });
        shapes.add('text', { x: X(c), y: Y(r) + 7, class: 'middle', style: `${TEXT}19px` }, open ? word : '?');
      });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => (phase === 'go' ? (WORDS[at][1] && !filled ? 'Say the whole word, then fill it in' : 'Say the word') : phase === 'shut' ? 'Say every word that you still know' : `You had said: [a:${count(0)} of 4] read whole | [b:${count(1)} of 4] with gaps`));
  const label = () => (phase === 'shut' ? 'Uncover the words' : phase === 'open' ? 'Start again' : WORDS[at][1] && !filled ? 'Fill it in' : at < WORDS.length - 1 ? 'Next word' : 'Cover them all');
  const on = () => {
    if (phase === 'shut') phase = 'open';
    else if (phase === 'open') { phase = 'go'; at = 0; filled = false; had = []; } else if (WORDS[at][1] && !filled) filled = true;
    else if (at < WORDS.length - 1) { at++; filled = false; } else phase = 'shut';
  };
  stage.buttons([[label, on]]);
  return {
    checks: { through: () => phase === 'shut', open: () => phase === 'open' },
    solve: { through: () => { at = WORDS.length - 1; phase = 'shut'; stage.update(); }, open: () => { phase = 'open'; stage.update(); } },
    film: {
      through: async (film) => { while (phase === 'go') await film.press(label(), at < 2 ? 0.35 : 0.05); },
      open: async (film) => { await film.wait(0.8); await film.press('Uncover the words', 0.6); for (const [c, r] of [[1, 0], [0, 2], [1, 3]]) await film.tap(X(c), Y(r)); },
    },
  };
});
