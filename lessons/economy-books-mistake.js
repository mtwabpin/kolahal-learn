// Four entries, each on the left and on the right. The finger makes mistakes, and the two totals say which kind it was.
visual('economy-books-mistake', (stage) => {
  const ROWS = [['flour bought', 72], ['bread sold', 30], ['bags bought', 18], ['debt paid back', 45]], TOP = 24, ROW = 59;
  const SLOT = [150, 208, 268, 326]; // left column: 150 and 208, right column: 268 and 326
  // Two tokens for each entry. side: the column it is in now, turned: whether its digits are swapped.
  const tokens = ROWS.flatMap(([, amount], row) => [0, 1].map((home) => ({ row, home, side: home, amount, turned: false })));
  let chosen = tokens[1];
  const turn = (n) => (n % 10) * 10 + Math.floor(n / 10), value = (t) => (t.turned ? turn(t.amount) : t.amount), total = (side) => tokens.filter((t) => t.side === side).reduce((s, t) => s + value(t), 0);
  const at = (t) => [SLOT[t.side * 2 + t.home], TOP + (t.row + 0.5) * ROW];
  const apart = () => Math.abs(total(0) - total(1)), moved = () => tokens.filter((t) => t.side !== t.home), turned = () => tokens.filter((t) => t.turned);

  const svg = stage.svg(360, 312, 'Four entries with an amount in the left column and one in the right column, and the totals of both below');
  svg.add('text', { x: 179, y: 15, class: 'middle' }, 'left'); svg.add('text', { x: 297, y: 15, class: 'middle' }, 'right');
  svg.add('line', { x1: 238, x2: 238, y1: 4, y2: TOP + 4 * ROW, class: 'axis' });
  ROWS.forEach(([words], i) => { svg.add('text', { x: 4, y: TOP + (i + 0.5) * ROW + 5, style: 'stroke:none;fill:var(--text)' }, words); svg.add('line', { x1: 4, x2: 356, y1: TOP + (i + 1) * ROW, y2: TOP + (i + 1) * ROW, class: 'grid' }); });
  const shapes = tokens.map(() => ({ box: svg.add('rect', { width: 50, height: 40, rx: 10 }), text: svg.add('text', { class: 'middle', style: 'stroke:none;fill:var(--text);font-size:17px;font-weight:700' }) }));
  const beam = svg.add('line', { x1: 156, x2: 320, class: 'bold' }), sums = [179, 297].map((x) => svg.add('text', { x, class: 'middle strong', style: 'font-size:18px' })), sign = svg.add('text', { x: 238, y: 302, class: 'middle strong', style: 'font-size:18px;stroke-width:8px' });
  svg.add('text', { x: 4, y: 295, style: 'stroke:none' }, 'totals');
  stage.drawn(() => {
    tokens.forEach((t, i) => {
      const [x, y] = at(t), wrong = t.turned || t.side !== t.home;
      svg.set(shapes[i].box, { x: x - 25, y: y - 20, class: `${wrong ? 'c' : t.home ? 'b' : 'a'} area${t === chosen ? ' bold' : ''}`, style: t === chosen ? 'stroke:var(--text)' : null });
      svg.set(shapes[i].text, { x, y: y + 6 }, String(value(t)).padStart(2, '0'));
    });
    const d = limit((total(0) - total(1)) / 8, -8, 8), c = apart() ? 'c' : 'd'; // the heavier side is lower
    svg.set(beam, { y1: 274 + d, y2: 274 - d, class: `${c} bold` });
    [0, 1].forEach((i) => svg.set(sums[i], { y: 297 + (i ? -d : d) }, total(i)));
    svg.set(sign, { class: `middle strong ${c}`, y: 300 }, apart() ? '≠' : '=');
  });
  tokens.forEach((t) => {
    const name = `${ROWS[t.row][0]}, the amount from the ${t.home ? 'right' : 'left'}`, put = (v) => { chosen = t; t.side = v ? 1 : 0; };
    stage.handle({ at: () => at(t), way: 'sideways', to: (x) => put(x > 238), axes: [{ label: name, min: 0, max: 1, step: 1, get: () => t.side, set: put, say: (v) => (v ? 'in the right column' : 'in the left column') }] });
    // A touch alone chooses it, for the button below.
    const box = stage.parts.at(-1).box;
    for (const event of ['pointerdown', 'focusin']) box.addEventListener(event, () => { if (chosen !== t) { chosen = t; stage.update(); } });
  });
  stage.numbers(() => (apart() ? `The sides are **${apart()}** apart | $${apart()} \\div 9 ${is(apart() / 9, 1)}$ | half: ${say(apart() / 2, 1)}` : 'Both sides are the same'));
  stage.buttons([['Swap its digits', () => { chosen.turned = !chosen.turned; }], ['All right again', () => { for (const t of tokens) { t.turned = false; t.side = t.home; } }]]);
  const clean = () => { for (const t of tokens) { t.turned = false; t.side = t.home; } };
  return {
    checks: { swap: () => turned().length === 1 && !moved().length, side: () => !stage.held && !turned().length && moved().length === 1 && moved()[0].row === 1, hidden: () => !stage.held && !apart() && turned().length + moved().length > 0 },
    solve: {
      swap: () => { clean(); chosen = tokens[1]; chosen.turned = true; stage.update(); },
      side: () => { clean(); chosen = tokens[3]; chosen.side = 0; stage.update(); },
      hidden: () => { clean(); tokens[0].turned = tokens[1].turned = true; chosen = tokens[0]; stage.update(); },
    },
    film: {
      swap: async (film) => { await film.press('Swap its digits', 1); },
      side: async (film) => { await film.press('All right again', 0.5); await film.set(3, 0); },
      hidden: async (film) => { await film.press('All right again', 0.5); await film.tap(150, TOP + ROW / 2); await film.press('Swap its digits', 0.6); await film.tap(326, TOP + ROW / 2); await film.press('Swap its digits', 1); },
    },
  };
});
