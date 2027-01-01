// One sentence in two lines. A finger pulls the place where the first line ends, and sees what one thinks there, beside what the whole sentence says.
visual('people-poems-break', (stage) => {
  const TEXTS = [{ name: 'The ship', words: 'I saw the old ship sink its anchor in the bay'.split(' ') }, { name: 'The bird', words: 'She let the small bird go to sleep on her hand'.split(' ') }];
  const LEFT = 14, LINE = [212, 272], STYLE = 'stroke:none;fill:var(--text);font-size:15.5px;font-weight:600', MOST = 8;
  let which = 0, n = 5, drag = null;
  const first = (k = n) => TEXTS[which].words.slice(0, k).join(' '), rest = () => TEXTS[which].words.slice(n).join(' ');
  /** What one sees at the end of line 1: 0 not clear yet, 1 the thing, 2 what the second line takes back, 3 what the sentence says. */
  const sight = (k) => (k < 5 ? 0 : k === 5 ? 1 : k === 6 ? 2 : k === 7 ? 0 : 3);
  const svg = stage.svg(360, 300, 'Two pictures, and below them a sentence in two lines'), ruler = svg.add('text', { style: `${STYLE};visibility:hidden` });
  const wide = (t) => { ruler.textContent = t; const w = ruler.getComputedTextLength(); ruler.textContent = ''; return w; }, end = (k) => LEFT + wide(first(k)) + 20;
  const all = svg.group();
  const waves = (g, y) => g.add('path', { d: `M8 ${y}q9 -7 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0`, class: 'a bold' });
  function ship(g, x, y, turn) {
    const s = g.group({ transform: `translate(${x} ${y}) rotate(${turn}) scale(0.88)` });
    s.add('path', { d: 'M0 -4V-58', class: 'f heavy' });
    s.add('path', { d: 'M5 -56Q36 -36 34 -12H5Z', class: 'b solid', style: 'stroke:var(--card)' });
    s.add('path', { d: 'M-5 -48Q-28 -30 -27 -12H-5Z', class: 'b area' });
    s.add('path', { d: 'M-40 -6H42L30 14H-28Z', class: 'e solid', style: 'stroke:var(--card)' });
  }
  function bird(g, x, y, mode) {
    const b = g.group({ transform: `translate(${x} ${y})` });
    if (mode === 'fly') {
      b.add('path', { d: 'M-4 -4Q-22 -34 -36 -28Q-30 -6 -8 4Z', class: 'a area bold' });
      b.add('path', { d: 'M0 -4Q4 -38 22 -42Q24 -14 10 2Z', class: 'a solid', style: 'stroke:var(--card)' });
    }
    b.add('path', { d: 'M-32 2L-16 -4Q-4 -12 8 -10Q8 -22 19 -22Q31 -21 30 -8Q28 12 4 13Q-12 13 -32 2Z', class: 'a solid', style: 'stroke:var(--card)' });
    b.add('path', { d: 'M29 -14L40 -10L29 -7Z', class: 'b solid plain' });
    if (mode === 'sleep') { b.add('path', { d: 'M17 -13q3 3 7 0', style: 'stroke:var(--card);stroke-width:2' }); b.add('text', { x: 34, y: -28, class: 'f strong' }, 'z z z'); } else b.add('circle', { cx: 21, cy: -14, r: 2, style: 'fill:var(--card);stroke:none' });
    if (mode !== 'fly') b.add('path', { d: 'M-4 13V21M6 13V21', class: 'b bold' });
  }
  const hand = (g) => g.add('path', { d: 'M8 118Q30 104 54 106H112Q122 108 118 115Q114 119 88 119Q70 130 8 138Z', class: 'e area bold' });
  /** One of the two pictures, 160 units wide, from the top left. */
  function picture(g, k) {
    const ask = () => g.add('text', { x: 80, y: 92, class: 'f strong middle', style: 'font-size:34px' }, '?');
    if (!k) { ask(); return; }
    if (!which) {
      if (k === 1) { ship(g, 78, 104, 0); waves(g, 122); }
      if (k === 2) { const id = 'people-poems-sea'; const d = g.add('clipPath', { id }); d.append(g.add('rect', { x: 0, y: 30, width: 160, height: 82 })); ship(g.group({ 'clip-path': `url(#${id})` }), 74, 112, 38); waves(g, 114); g.add('path', { d: 'M114 100a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M126 88a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', class: 'a bold' }); }
      if (k === 3) { ship(g, 78, 82, 0); waves(g, 98); g.add('path', { d: 'M106 88L122 142M112 132Q114 146 124 144Q132 142 130 128', class: 'f heavy' }); g.add('path', { d: 'M8 148H152', class: 'b bold' }); }
    } else {
      hand(g);
      if (k === 1) bird(g, 76, 84, 'sit');
      if (k === 2) bird(g, 104, 76, 'fly');
      if (k === 3) bird(g, 74, 84, 'sleep');
    }
  }
  const SAYS = [['the ship sails', 'the ship goes down', 'the ship lies at anchor'], ['the bird sits there', 'the bird flies away', 'the bird falls asleep']];
  stage.drawn(() => {
    if (!stage.held) drag = null;
    all.clear();
    const k = sight(n), same = k === 3, color = same ? 'd' : k === 2 ? 'c' : 'f';
    [[8, 'After line 1', k, color], [188, 'After line 2', 3, 'd']].forEach(([x, title, see, c]) => {
      const g = all.group({ transform: `translate(${x} 0)` });
      g.add('rect', { x: 0, y: 26, width: 164, height: 126, rx: 14, class: `${c} ${c === 'f' ? '' : 'bold'}` });
      g.add('text', { x: 82, y: 17, class: 'strong middle' }, title);
      picture(g, see);
      g.add('text', { x: 82, y: 172, class: `${c} strong middle` }, see ? SAYS[which][see - 1] : 'not clear yet');
    });
    all.add('text', { x: LEFT, y: LINE[0] + 5, style: STYLE }, first());
    all.add('text', { x: LEFT, y: LINE[1] + 5, style: STYLE }, `${rest()}.`);
    const x = drag ?? end(n);
    all.add('path', { d: `M${x} ${LINE[0] - 18}V${LINE[0] + 18}`, class: 'e heavy' });
    all.add('circle', { cx: x, cy: LINE[0], r: 14, class: 'e halo' });
    all.add('circle', { cx: x, cy: LINE[0], r: 8, class: 'e grip' });
    all.add('path', { d: `M${x} ${LINE[0] + 24}Q${x} ${LINE[0] + 36} ${x - 14} ${LINE[0] + 36}H${LEFT + 12}Q${LEFT + 2} ${LINE[0] + 36} ${LEFT + 2} ${LINE[1] - 16}`, class: 'e dashed' });
  });
  stage.choice({ label: 'The sentence', options: TEXTS.map((t) => t.name), get: () => which, set: (v) => { if (v !== which) { which = v; n = 5; } } });
  stage.handle({
    at: () => [drag ?? end(n), LINE[0]], way: 'sideways',
    to: (x) => { drag = limit(x, 30, end(MOST) + 8); let best = 1; for (let k = 1; k <= MOST; k++) if (Math.abs(end(k) - drag) < Math.abs(end(best) - drag)) best = k; n = best; },
    axes: [{ label: 'Words in the first line', min: 1, max: MOST, step: 1, get: () => n, set: (v) => { n = v; }, say: () => first() }],
  });
  const is = (w, k) => () => !stage.held && which === w && n === k, set = (w, k) => () => { which = w; n = k; stage.update(); };
  return { checks: { sink: is(0, 6), anchor: is(0, 8), go: is(1, 6) }, solve: { sink: set(0, 6), anchor: set(0, 8), go: set(1, 6) } };
});
