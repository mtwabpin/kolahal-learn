// Chunks: a row of twelve letters or digits, and a comb of cuts that a finger pulls along it. Where the cuts make pieces that one knows, twelve things
// become a few, and these fit in four places. Anywhere else each letter needs a place of its own.
visual('people-attention-chunks', (stage) => {
  const W = 360, H = 300, N = 12, STEP = 27.5, LEFT = 15, PLACES = 4, ROW = 46, GRIP = 96, BOX = 168, REST = 252;
  const SETS = [
    { name: 'Letters', row: 'PDFUSBGPSDNA', known: ['PDF', 'USB', 'GPS', 'DNA'] },
    { name: 'Digits', row: '125250375500', known: ['125', '+ 125'] },
    { name: 'Words', row: 'THEFOXRANOFF', known: ['THE FOX RAN OFF'] },
  ];
  let set = 0, shift = 2, covered = false, hid = false, said = false; // shift: how far the cuts are from the left end. said: covered and uncovered again
  const fits = () => shift % 3 === 0;
  /** What has to be kept: the known things, or each letter alone. */
  const kept = () => (fits() ? SETS[set].known : [...SETS[set].row]);

  const svg = stage.svg(W, H, 'A row of twelve letters with cuts through it, and below four places in memory with what they hold');
  const X = (i) => LEFT + i * STEP;
  const shapes = svg.group(), comb = svg.group(), halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' });
  svg.add('text', { x: LEFT, y: 14 }, 'the row');
  svg.add('text', { x: LEFT, y: BOX - 30 }, 'four places');
  const at = () => 180 + (shift - 1.5) * STEP;
  const BIG = 'stroke:none;fill:var(--text);font-weight:600;font-size:';
  function draw() {
    shapes.clear(); comb.clear();
    const { row } = SETS[set], cuts = [], good = fits(), list = kept();
    for (let i = shift % 3; i <= N; i += 3) if (i > 0 && i < N) cuts.push(i);
    const ends = [0, ...cuts, N];
    for (let k = 1; k < ends.length; k++) {
      const a = X(ends[k - 1]) + 2, b = X(ends[k]) - 2;
      shapes.add('rect', { x: a, y: ROW - 22, width: b - a, height: 42, rx: 8, class: `${good ? 'd' : 'f'} area`, style: `fill-opacity:${good ? 0.3 : 0.12}` });
    }
    [...row].forEach((c, i) => shapes.add('text', { x: X(i + 0.5), y: ROW + 7, class: 'middle', style: `${BIG}20px` }, covered ? '·' : c));
    for (const c of cuts) comb.add('line', { x1: X(c), x2: X(c), y1: ROW - 28, y2: 76, class: 'e bold' });
    comb.add('line', { x1: X(cuts[0]), x2: X(cuts.at(-1)), y1: 76, y2: 76, class: 'e bold' });
    comb.add('line', { x1: at(), x2: at(), y1: 76, y2: GRIP, class: 'e bold' });
    for (const c of [halo, grip]) svg.set(c, { cx: at() });
    // One thing that is a whole sentence lies over the places it would leave free, but fills only the first.
    for (let i = 0; i < PLACES; i++) {
      const x = LEFT + i * 83.5, item = list[i], wide = set === 2 && good;
      shapes.add('rect', { x, y: BOX - 22, width: 79, height: 48, rx: 12, class: item ? `${good ? 'd' : 'a'} area` : 'f dashed', style: item ? null : 'stroke-opacity:.7' });
      if (!item) continue;
      const lines = covered ? ['?'] : wide ? ['THE FOX', 'RAN OFF'] : [item];
      lines.forEach((t, k) => shapes.add('text', { x: x + 39.5, y: BOX + (wide && !covered ? -2 + 18 * k : 8), class: 'middle', style: `${BIG}${wide ? 14 : 18}px` }, t));
    }
    const over = list.slice(PLACES);
    shapes.add('text', { x: LEFT, y: REST - 28 }, over.length ? 'no place left' : 'all of it has a place');
    over.forEach((c, i) => {
      shapes.add('rect', { x: LEFT + i * 41.5, y: REST - 18, width: 38, height: 38, rx: 8, class: 'c dashed' });
      shapes.add('text', { x: LEFT + 19 + i * 41.5, y: REST + 7, class: 'middle', style: `${BIG}18px` }, covered ? '·' : c);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => (covered ? 'Covered: say the row to yourself' : `Things to keep: [${fits() ? 'd' : 'c'}:${kept().length}]`));
  const pull = (v) => { const s = limit(Math.round(v), 0, 3); if (s !== shift) { shift = s; said = false; } };
  stage.handle({ at: () => [at(), GRIP], way: 'sideways', to: (x) => pull((x - 180) / STEP + 1.5), axes: [{ label: 'Where the cuts are', min: 0, max: 3, step: 1, get: () => shift, set: pull, say: (v) => `first cut after ${v === 0 ? 3 : v}` }] });
  stage.choice({ label: 'What is in the row', options: SETS.map((s) => s.name), get: () => set, set: (v) => { if (v !== set) { set = v; shift = 2; covered = said = hid = false; } } });
  stage.buttons([[() => (covered ? 'Uncover the row' : 'Cover the row'), () => { covered = !covered; if (covered) hid = true; else said = hid && fits(); }]]);
  const go = (s, more) => () => { set = s; shift = 3; covered = false; more?.(); stage.update(); };
  return {
    checks: { letters: () => set === 0 && fits() && !stage.held, say: () => set === 0 && said && !covered, digits: () => set === 1 && fits() && !stage.held, words: () => set === 2 && fits() && !stage.held },
    solve: { letters: go(0), say: go(0, () => { said = true; }), digits: go(1), words: go(2) },
    film: { say: async (film) => { await film.press('Cover the row', 1.2); await film.press('Uncover the row', 0.8); } },
  };
});
