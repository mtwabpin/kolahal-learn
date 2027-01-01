// Why it says wrong things well: the next word after "A woodlouse has" by what was written about woodlice, mixed with what is written about animals in general
// (counts with a prior, as in smoothed n-gram models). Two stacks of pages are pulled higher and lower.
visual('learning-machines-wrong', (stage) => {
  const W = 360, H = 330, MOST = 8, PAGE = 11, FLOOR = 322, PULL = 4;
  const NUMBERS = ['six', 'four', 'eight', 'ten', 'fourteen'], DIGITS = ['6', '4', '8', '10', '14'];
  const SHARE = [0.5, 0.3, 0.15, 0.05, 0]; // what follows "has" in the sentences about other animals: 20 of them
  const ANIMALS = [{ name: 'An ant', word: 'ant', right: 0, wrong: 2, pages: [8, 0] }, { name: 'A woodlouse', word: 'woodlouse', right: 4, wrong: 0, pages: [0, 0] }];
  let who = 0;
  const now = () => ANIMALS[who];
  /** The chance of each number: the pages about this animal, and the general habit, which weighs as much as 4 pages. */
  const chances = () => { const { right, wrong, pages } = now(), all = pages[0] + pages[1] + PULL; return SHARE.map((s, k) => ((k === right ? pages[0] : 0) + (k === wrong ? pages[1] : 0) + PULL * s) / all); };
  const top = () => { const p = chances(); return p.indexOf(Math.max(...p)); };

  const svg = stage.svg(W, H, 'A sentence about the legs of an animal, a bar for each number that can stand in it, and two stacks of pages, true ones and false ones');
  const words = (x, y, size, className = '') => svg.add('text', { x, y, class: className, style: `stroke:none;fill:var(--text);font-size:${size}px;font-weight:600` });
  const line = words(W / 2, 24, 21, 'middle'), start = svg.add('tspan'), word = svg.add('tspan', { style: 'fill:var(--c)' }), rest = svg.add('tspan', {}, ' legs.');
  line.append(start, word, rest);
  const verdict = svg.add('text', { x: W / 2, y: 43, class: 'middle' });
  const bars = NUMBERS.map((w, k) => {
    const y = 52 + k * 26;
    svg.add('rect', { x: 84, y, width: 226, height: 22, rx: 7, class: 'grid' });
    const bar = svg.add('rect', { x: 84, y, height: 22, rx: 7, class: 'f area plain' });
    svg.add('text', { x: 76, y: y + 16, class: 'end', style: 'stroke:none;fill:var(--text);font-size:14px' }, w);
    return { bar, value: svg.add('text', { x: W - 4, y: y + 16, class: 'end', style: 'stroke:none;fill:var(--text)' }) };
  });
  // The two stacks.
  const AT = [92, 268], yOf = (n) => FLOOR - 35 - n * PAGE;
  const stacks = AT.map((x, s) => {
    const c = s ? 'c' : 'd', sheets = Array.from({ length: MOST }, (_, k) => svg.add('rect', { x: x - 46 + (k % 2) * 3, y: FLOOR - 20 - (k + 1) * PAGE, width: 86, height: PAGE - 2, rx: 2, class: `${c} area` }));
    svg.add('line', { x1: x - 62, x2: x + 62, y1: FLOOR - 19, y2: FLOOR - 19, class: 'axis' });
    return { x, c, sheets, label: svg.add('text', { x, y: FLOOR - 3, class: `${c} strong middle`, style: 'font-size:14px' }), halo: svg.add('circle', { cx: x, r: 14, class: `${c} halo` }), grip: svg.add('circle', { cx: x, r: 8, class: `${c} grip` }) };
  });
  stage.drawn(() => {
    const p = chances(), best = top(), a = now();
    svg.set(start, {}, `${a.name} has `);
    svg.set(word, { class: best === a.right ? 'd' : 'c' }, NUMBERS[best]);
    svg.set(verdict, { class: `${best === a.right ? 'd' : 'c'} middle strong` }, best === a.right ? 'true' : `false: it has ${DIGITS[a.right]}`);
    bars.forEach((b, k) => { svg.set(b.bar, { width: 226 * p[k], class: `${k === a.right ? 'd' : k === a.wrong ? 'c' : 'f'} area plain` }); svg.set(b.value, {}, `${say(p[k] * 100, 0)}%`); });
    stacks.forEach((s, i) => {
      s.sheets.forEach((e, k) => svg.show(e, k < a.pages[i]));
      svg.set(s.label, {}, `${a.pages[i]} × "${NUMBERS[i ? a.wrong : a.right]}"`);
      for (const e of [s.halo, s.grip]) svg.set(e, { cy: yOf(a.pages[i]) });
    });
  });
  AT.forEach((x, i) => {
    const set = (v) => { now().pages[i] = limit(Math.round(v), 0, MOST); };
    stage.handle({ at: () => [x, yOf(now().pages[i])], way: 'upright', to: (_, y) => set((FLOOR - 35 - y) / PAGE), axes: [{ label: i ? 'Pages with the false number' : 'Pages with the true number', min: 0, max: MOST, step: 1, get: () => now().pages[i], set }] });
  });
  stage.choice({ label: 'The animal', options: ['ant', 'woodlouse'], get: () => who, set: (v) => { who = v; } });
  const go = (a, b) => () => { who = 1; now().pages = [a, b]; stage.update(); };
  return {
    checks: {
      unknown: () => !stage.held && who === 1 && now().pages[0] === 0 && now().pages[1] === 0,
      told: () => !stage.held && who === 1 && top() === 4,
      misled: () => !stage.held && who === 1 && now().pages[0] >= 3 && chances()[0] > chances()[4] + 0.01,
    },
    solve: { unknown: go(0, 0), told: go(3, 0), misled: go(3, 3) },
  };
});
