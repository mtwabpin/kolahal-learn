// Six receipts in the order of their days, and the accounts they are entered into. The finger pulls how far the books are written.
visual('economy-books-receipts', (stage) => {
  const TOP = 30, ROW = 38, UNIT = 2.5, BASE = 258, WIDE = 30;
  // day, words, coins, and the two columns: where it goes, where it comes from
  const SLIPS = [[1, 'own money', 30, 0, 4], [3, 'flour', 18, 2, 1], [4, 'bread sold', 15, 0, 3], [6, 'flour', 20, 2, 1], [8, 'bread sold', 25, 0, 3], [9, 'flour', 8, 2, 1]];
  const X = [186, 218, 256, 290, 324], HEAD = ['in', 'out', 'flour', 'sales', 'own'], COLOR = ['a', 'c', 'b', 'd', 'e'];
  let upto = 2, lost = 0; // lost: 0, or the number of a receipt that nobody wrote down
  const written = () => SLIPS.map((s, i) => [...s, i + 1]).filter((s) => s[5] <= upto && s[5] !== lost);
  const column = (c) => written().filter((s) => s[3] === c || s[4] === c).reduce((sum, s) => sum + s[2], 0), till = () => column(0) - column(1);

  const svg = stage.svg(360, 304, 'A list of six receipts with their days, and five stacks of blocks: into the till, out of the till, flour, sales and own money');
  svg.add('text', { x: 4, y: 16, class: 'f' }, 'day'); svg.add('text', { x: 148, y: 16, class: 'f end' }, 'coins');
  const rows = SLIPS.map(([day, words, coins], i) => {
    const y = TOP + i * ROW, t = [[14, String(day), 'middle'], [32, words, ''], [146, String(coins), 'end']].map(([x, w, c]) => svg.add('text', { x, y: y + 24, class: c, style: 'stroke:none' }, w));
    return { box: svg.add('rect', { x: 2, y: y + 3, width: 152, height: ROW - 6, rx: 8 }), t, cross: svg.add('line', { x1: 30, x2: 148, y1: y + 19, y2: y + 19, class: 'c bold' }) };
  });
  const line = svg.add('line', { x1: 2, x2: 160, class: 'e bold' }), halo = svg.add('circle', { cx: 160, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 160, r: 8, class: 'e grip' });
  X.forEach((x, c) => { svg.add('line', { x1: x, x2: x + WIDE, y1: BASE, y2: BASE, class: 'axis' }); svg.add('text', { x: x + WIDE / 2, y: BASE + 16, class: 'middle', style: 'font-size:12px' }, HEAD[c]); });
  svg.add('path', { d: `M${X[0]} ${BASE + 22}v4H${X[1] + WIDE}v-4`, class: 'axis' });
  const total = svg.add('text', { x: X[1] - 1, y: BASE + 42, class: 'middle strong a' });
  const blocks = svg.group();
  stage.drawn(() => {
    rows.forEach((r, i) => {
      const on = i < upto;
      svg.set(r.box, { class: on ? 'e area plain' : 'grid', style: on ? 'fill-opacity:.14' : null });
      for (const t of r.t) svg.set(t, { style: `stroke:none;fill:var(--${on ? 'text' : 'muted'})` });
      svg.show(r.cross, lost === i + 1);
    });
    const y = TOP + upto * ROW;
    svg.set(line, { y1: y, y2: y });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    blocks.clear();
    const high = [0, 0, 0, 0, 0];
    for (const [, , coins, goes, comes] of written()) for (const c of [goes, comes]) {
      high[c] += coins * UNIT;
      blocks.add('rect', { x: X[c] + 1, y: BASE - high[c] + 1, width: WIDE - 2, height: coins * UNIT - 2, rx: 3, class: `${COLOR[c]} area` });
      blocks.add('text', { x: X[c] + WIDE / 2, y: BASE - high[c] + coins * UNIT / 2 + 5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, coins);
    }
    svg.set(total, {}, `till: ${say(till())}`);
  });
  const pull = (v) => { upto = limit(Math.round(v), 0, SLIPS.length); };
  stage.handle({ at: () => [160, TOP + upto * ROW], way: 'upright', to: (_, y) => pull((y - TOP) / ROW), axes: [{ label: 'How many receipts are written into the books', min: 0, max: 6, step: 1, get: () => upto, set: pull }] });
  stage.numbers(() => `[a:In] ${column(0)} − [c:out] ${column(1)} = **${say(till())}** by the books`);
  stage.choice({ label: 'Lost receipts', options: ['All receipts', 'Day 6 is lost'], get: () => (lost ? 1 : 0), set: (i) => { lost = i ? 4 : 0; } });
  const at = (n, l) => () => !stage.held && upto === n && lost === l, set = (n, l) => () => { [upto, lost] = [n, l]; stage.update(); };
  return { checks: { all: at(6, 0), least: at(4, 0), lost: at(6, 4) }, solve: { all: set(6, 0), least: set(4, 0), lost: set(6, 4) } };
});
