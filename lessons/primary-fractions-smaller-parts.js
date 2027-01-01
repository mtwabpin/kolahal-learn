// More parts, smaller parts: one slice of a round flatbread is pulled narrower, and more friends find a place at the table.
visual('primary-fractions-smaller-parts', (stage) => {
  const X = 180, Y = 148, R = 88, SEATS = 124, MOST = 12;
  let friends = 3;
  const at = (r, a) => [X + r * Math.sin(a), Y - r * Math.cos(a)]; // a: from the top, clockwise
  const set = (n) => { friends = limit(Math.round(n), 2, MOST); };

  const svg = stage.svg(360, 292, 'A round flatbread in equal slices, with a friend at each slice. One slice is yours');
  const table = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.7' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    table.clear();
    const part = TAU / friends;
    for (let i = 0; i < friends; i++) {
      const [x1, y1] = at(R, i * part), [x2, y2] = at(R, (i + 1) * part), mine = i === 0;
      table.add('path', { d: `M${X} ${Y}L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z`, class: mine ? 'b dot' : 'b area bold', style: mine ? '' : 'fill-opacity:.2' });
      const [hx, hy] = at(SEATS, (i + 0.5) * part);
      table.add('circle', { cx: hx, cy: hy, r: 14, class: mine ? 'b dot' : 'f dot' });
      for (const e of [-4.5, 4.5]) table.add('circle', { cx: hx + e, cy: hy - 2, r: 1.8, class: 'plain', style: 'fill:var(--card)' });
      table.add('path', { d: `M${hx - 5} ${hy + 4}q5 5 10 0`, style: 'stroke:var(--card);stroke-width:2' });
    }
    const [x, y] = at(R * (friends > 8 ? 0.72 : 0.62), part / 2);
    table.add('text', { x, y: y - 3, class: 'on middle', style: 'font-size:16px' }, 1);
    table.add('line', { x1: x - 9, x2: x + 9, y1: y + 1, y2: y + 1, style: 'stroke:var(--card);stroke-width:2' });
    table.add('text', { x, y: y + 17, class: 'on middle', style: 'font-size:16px' }, friends);
    svg.set(grip.root, { transform: `translate(${at(R, part).join(' ')})` });
  });
  stage.numbers(() => `**${friends}** friends share | each gets $\\b{\\frac{1}{${friends}}}$`);
  stage.handle({
    at: () => at(R, TAU / friends),
    to: (x, y) => {
      const a = (Math.atan2(x - X, Y - y) + TAU) % TAU;
      // Past the top on the left side the slice is as narrow as it gets.
      if (a > TAU * 0.75) return set(MOST);
      let best = 2;
      for (let n = 3; n <= MOST; n++) if (Math.abs(TAU / n - a) < Math.abs(TAU / best - a)) best = n;
      set(best);
    },
    axes: [{ label: 'Friends at the table', min: 2, max: MOST, step: 1, get: () => friends, set }],
  });
  const to = (n) => () => { set(n); stage.update(); };
  return {
    checks: { four: () => friends === 4, eight: () => friends === 8, largest: () => friends === 2 },
    solve: { four: to(4), eight: to(8), largest: to(2) },
  };
});
