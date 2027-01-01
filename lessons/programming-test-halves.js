// Which change broke it: a finger chooses a change in the row that is left, the program is tested there, and one side of the row falls away.
visual('programming-test-halves', (stage) => {
  const W = 360, H = 300, LEFT = 10, WIDE = 340, ROW = 12, MOST = 12, BAR = 226;
  const SECRETS = { 100: [63, 22, 88, 41], 1000: [618, 287, 905, 141] };
  let total = 100, round_ = 0, low, high, at, tries, rows; // it still works at change `low` and no longer at `high`. rows: what was left before each test
  const secret = () => SECRETS[total][round_ % 4], left = () => high - low, first = () => { at = low + Math.max(1, Math.round(left() * 0.2)); };
  const start = () => { [low, high, tries, rows] = [0, total, 0, [[0, total]]]; first(); };
  start();
  function test() {
    if (left() === 1) return;
    if (at >= secret()) high = at; else low = at;
    tries++;
    rows.push([low, high]);
    if (left() === 1) at = high; else first();
  }
  const X = (v) => LEFT + (v - low) / left() * WIDE, whole = (v) => LEFT + v / total * WIDE;
  const svg = stage.svg(W, H, 'A row of changes, one of which broke the program. After each test a shorter row is left'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    shapes.add('text', { x: LEFT, y: 14 }, 'works');
    shapes.add('text', { x: LEFT + WIDE, y: 14, class: 'end' }, 'broken');
    const seen = rows.slice(-MOST);
    let y = 22;
    for (const [a, b] of seen) {
      const bar = (from, to, c, style) => { if (to > from) shapes.add('rect', { x: whole(from), y, width: Math.max(whole(to) - whole(from), 2.5), height: ROW - 3, rx: 2, class: `${c} solid plain`, style }); };
      bar(0, a, 'd', 'fill-opacity:.3');
      bar(b, total, 'c', 'fill-opacity:.3');
      bar(a, b, 'b');
      y += ROW;
    }
    // What is left, as wide as the drawing.
    const a = whole(low), b = Math.max(whole(high), a + 2.5);
    shapes.add('path', { d: `M${a} ${y}L${LEFT} ${BAR - 17}H${LEFT + WIDE}L${b} ${y}Z`, class: 'b plain area', style: 'fill-opacity:.1' });
    shapes.add('rect', { x: LEFT, y: BAR - 17, width: WIDE, height: 34, rx: 6, class: 'b area bold' });
    if (left() <= 50) for (let v = low + 1; v < high; v++) shapes.add('path', { d: `M${X(v)} ${BAR - 17}v34`, class: 'b', style: 'stroke-opacity:.5;stroke-width:1' });
    if (left() === 1) { shapes.add('text', { x: W / 2, y: BAR + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:16px;font-weight:600' }, `change ${high} broke it`); return; }
    // The change that is tested is the last one before the line.
    const x = X(at), from = Math.max(LEFT, X(at - 1));
    shapes.add('rect', { x: from, y: BAR - 17, width: x - from, height: 34, class: 'e area plain' });
    shapes.add('path', { d: `M${x} ${BAR - 25}V${BAR + 25}`, class: 'e heavy' });
    shapes.add('circle', { cx: x, cy: BAR, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: BAR, r: 8, class: 'e grip' });
    const say_ = (n) => `${n} left`;
    shapes.add('text', { x: LEFT, y: 266, class: 'strong' }, say_(at - low));
    shapes.add('text', { x: LEFT, y: 284 }, 'if it is broken there');
    shapes.add('text', { x: LEFT + WIDE, y: 266, class: 'strong end' }, say_(high - at));
    shapes.add('text', { x: LEFT + WIDE, y: 284, class: 'end' }, 'if it still works there');
  });
  stage.numbers(() => `tests: **${tries}** | left: [b:${left()}] of ${total}${left() > 1 ? ` | test change [e:${at}]` : ''}`);
  const hold = stage.handle({
    at: () => [left() > 1 ? X(at) : W / 2, BAR], way: 'sideways', to: (x) => { if (left() > 1) at = limit(Math.round(low + (x - LEFT) / WIDE * left()), low + 1, high - 1); },
    axes: [{ label: 'The change to test', min: 1, max: 1000, step: 1, get: () => at, set: (v) => { if (left() > 1) at = limit(Math.round(v), low + 1, high - 1); } }],
  });
  stage.again.push(() => hold.show(left() > 1));
  stage.buttons([['Test this change', test], ['Next round', () => { round_++; start(); }]]);
  stage.choice({ label: 'How many changes', options: ['100 changes', '1000 changes'], get: () => (total === 100 ? 0 : 1), set: (i) => { total = i ? 1000 : 100; round_ = i ? 0 : round_; start(); } });
  const halve = () => { while (left() > 1) { at = Math.floor((low + high) / 2); test(); } }, go = (n, r) => () => { total = n; round_ = r; start(); halve(); stage.update(); };
  // The film shows two tests with the finger, and the others go by quickly.
  const halves = async (film) => {
    for (let k = 0; left() > 1; k++) {
      const middle = Math.floor((low + high) / 2);
      if (k < 2) { await film.set(0, middle); await film.press('Test this change', 0.1); continue; }
      at = middle;
      stage.update();
      await film.wait(0.2);
      test();
      stage.update();
      await film.wait(0.2);
    }
    await film.wait(0.5);
  };
  return {
    checks: { found: () => total === 100 && left() === 1, few: () => total === 100 && left() === 1 && round_ > 0 && tries <= 8, thousand: () => total === 1000 && left() === 1 && tries <= 12 },
    solve: { found: go(100, 0), few: go(100, 1), thousand: go(1000, 0) },
    film: { found: halves, few: async (film) => { await film.press('Next round', 0.3); await halves(film); }, thousand: async (film) => { await film.press('1000 changes', 0.3); await halves(film); } },
  };
});
