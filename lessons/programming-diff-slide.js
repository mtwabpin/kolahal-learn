// Several right answers: a frame of four green lines is pulled along the new file. Beside it stands what is left without them. Where that is the old file again, the frame is a
// correct diff. There are three such places, and only one reads well. What Git shows, with and without its indent heuristic, was tried with these two files.
visual('programming-diff-slide', (stage) => {
  const W = 360, TOP = 24, ROW = 27, BLOCK = 4, GX = 196, MONO = 'font-family:var(--mono);font-size:12.5px;stroke:none;white-space:pre';
  const OLD = ['@test', 'def adds():', '    check(1)', '', '@test', 'def ends():', '    check(3)'];
  const NEW = ['@test', 'def adds():', '    check(1)', '', '@test', 'def cuts():', '    check(2)', '', '@test', 'def ends():', '    check(3)'];
  const H = TOP + NEW.length * ROW + 6, LAST = NEW.length - BLOCK;
  let at = 0, pulled = null; // at: the line the frame begins with, from 0. pulled: where the finger has it, in lines
  const rest = (k) => NEW.filter((_, i) => i < k || i >= k + BLOCK), right = (k) => rest(k).every((l, i) => l === OLD[i]);
  const good = Array.from({ length: LAST + 1 }, (_, k) => k).filter(right);
  const svg = stage.svg(W, H, 'The new file of eleven lines with a frame around four of them, and beside it what is left without these four'), g = svg.group(), Y = (i) => TOP + i * ROW;
  stage.drawn(() => {
    if (!stage.held) pulled = null;
    g.clear();
    const words = (x, y, s, more = '') => { const t = s.trimStart(); g.add('text', { x: x + (s.length - t.length) * 7.5, y: y + 18, style: `${MONO};fill:var(--text)${more}` }, t); };
    g.add('text', { x: 24, y: 15, style: 'font-weight:600' }, 'new file');
    g.add('text', { x: 234, y: 15, style: 'font-weight:600' }, 'without the frame');
    const y = Y(pulled ?? at);
    g.add('rect', { x: 4, y, width: GX - 4, height: BLOCK * ROW, rx: 9, class: 'd area bold' });
    NEW.forEach((l, i) => {
      if (i >= at && i < at + BLOCK) g.add('text', { x: 15, y: Y(i) + 18, class: 'd middle strong' }, '+');
      words(26, Y(i), l);
    });
    const ok = right(at);
    rest(at).forEach((l, i) => {
      const wrong = l !== OLD[i];
      if (wrong) g.add('rect', { x: 226, y: Y(i) + 2, width: 130, height: ROW - 4, rx: 7, class: 'c area' });
      words(234, Y(i), l);
    });
    const [line1, line2, color] = ok ? ['the old file', 'again', 'a'] : ['not the', 'old file', 'c'];
    g.add('rect', { x: 226, y: Y(7) + 12, width: 130, height: 54, rx: 12, class: `${color} area ${ok ? 'bold' : ''}` });
    g.add('text', { x: 291, y: Y(7) + 35, class: 'middle strong', style: 'stroke:none;fill:var(--text)' }, line1);
    g.add('text', { x: 291, y: Y(7) + 54, class: 'middle strong', style: 'stroke:none;fill:var(--text)' }, line2);
    const gy = y + BLOCK * ROW / 2;
    g.add('circle', { cx: GX, cy: gy, r: 14, class: 'e halo' });
    g.add('circle', { cx: GX, cy: gy, r: 9, class: 'e grip' });
  });
  const centre = () => Y(pulled ?? at) + BLOCK * ROW / 2;
  stage.handle({
    at: () => [GX, centre()], way: 'upright', to: (x, y) => { pulled = limit((y - BLOCK * ROW / 2 - TOP) / ROW, 0, LAST); at = Math.round(pulled); },
    axes: [{ label: 'The first line of the frame', min: 1, max: LAST + 1, step: 1, get: () => at + 1, set: (v) => { at = v - 1; } }],
  });
  stage.numbers(() => `green: lines ${at + 1} to ${at + BLOCK} | ${right(at) ? '[a:a correct diff]' : '[c:not a diff of these two]'}`);
  const set = (k) => () => { at = k; pulled = null; stage.update(); };
  return {
    checks: { first: () => !stage.held && at === good[0], whole: () => !stage.held && at === good[1], low: () => !stage.held && at === good.at(-1) },
    solve: { first: set(good[0]), whole: set(good[1]), low: set(good.at(-1)) },
  };
});
