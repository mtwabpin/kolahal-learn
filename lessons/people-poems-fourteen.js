// Two sonnets by the last word of each line. Bows join a line with the next one that rhymes with it. A finger pulls a cut down the poem: where does it cut no bow?
visual('people-poems-fourteen', (stage) => {
  const POEMS = [
    { name: 'Shakespeare, 1609', rhyme: 'ABABCDCDEFEFGG', ends: 'day temperate May date shines dimm\'d declines untrimm\'d fade ow\'st shade grow\'st see thee'.split(' ') },
    { name: 'Wordsworth, 1807', rhyme: 'ABBAABBACDCDCD', ends: 'soon powers ours boon moon hours flowers tune be outworn lea forlorn sea horn'.split(' ') },
  ];
  const TOP = 20, STEP = 21.5, Y = (i) => TOP + i * STEP, cutY = (k) => Y(k) - STEP / 2;
  let which = 0, cut = 2, drag = null;
  /** The bows: each line with the next one of the same letter. */
  const bows = () => { const { rhyme } = POEMS[which]; return [...rhyme].flatMap((c, i) => { const j = rhyme.indexOf(c, i + 1); return j < 0 ? [] : [[i, j]]; }); };
  const broken = ([i, j]) => i < cut && j >= cut, clean = () => !bows().some(broken);
  const svg = stage.svg(360, 322, 'Fourteen lines with their last words and the letters of their rhymes, and a cut that can be moved');
  const all = svg.group();
  stage.drawn(() => {
    if (!stage.held) drag = null;
    all.clear();
    const { rhyme, ends } = POEMS[which], y = drag ?? cutY(cut), ok = clean();
    for (const [i, j] of bows()) {
      const off = broken([i, j]), far = 22 + (j - i) * 11;
      all.add('path', { d: `M284 ${Y(i)}C${284 + far} ${Y(i)} ${284 + far} ${Y(j)} 284 ${Y(j)}`, class: off ? 'c heavy' : `${'AC EG'.includes(rhyme[i]) ? 'a' : 'b'} bold` });
    }
    ends.forEach((w, i) => {
      // Five beats in each line: a small dot for weak, a large one for strong.
      for (let k = 0; k < 10; k++) all.add('circle', { cx: 52 + k * 10, cy: Y(i), r: k % 2 ? 3.6 : 1.8, class: 'f solid plain', style: i < cut ? '' : 'opacity:.55' });
      all.add('text', { x: 162, y: Y(i) + 5, class: 'strong' }, w);
      all.add('text', { x: 268, y: Y(i) + 5, class: `${'AC EG'.includes(rhyme[i]) ? 'a' : 'b'} strong middle` }, rhyme[i]);
    });
    all.add('path', { d: `M32 ${y}H346`, class: `${ok ? 'd' : 'c'} heavy ${ok ? '' : 'dashed'}` });
    all.add('circle', { cx: 24, cy: y, r: 14, class: 'e halo' });
    all.add('circle', { cx: 24, cy: y, r: 8, class: 'e grip' });
  });
  stage.numbers(() => { const b = bows().filter(broken).length; return `Cut after line **${cut}** | ${b ? `cuts **${b}** ${b === 1 ? 'rhyme' : 'rhymes'} apart` : '**no rhyme** is cut'}`; });
  stage.choice({ label: 'The sonnet', options: POEMS.map((p) => p.name), get: () => which, set: (v) => { if (v !== which) { which = v; cut = 2; } } });
  stage.handle({ at: () => [24, drag ?? cutY(cut)], way: 'upright', to: (_, y) => { drag = limit(y, cutY(1), cutY(13)); cut = limit(Math.round((drag - TOP) / STEP + 0.5), 1, 13); }, axes: [{ label: 'The cut comes after line', min: 1, max: 13, step: 1, get: () => cut, set: (v) => { cut = v; } }] });
  const is = (w, k) => () => !stage.held && which === w && cut === k && clean(), set = (w, k) => () => { which = w; cut = k; stage.update(); };
  return { checks: { four: is(0, 4), twelve: is(0, 12), eight: is(1, 8) }, solve: { four: set(0, 4), twelve: set(0, 12), eight: set(1, 8) } };
});
