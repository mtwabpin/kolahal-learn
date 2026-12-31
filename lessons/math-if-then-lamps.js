// If … then: a card has a letter and a number, and the rule is "if the letter is a vowel, the number is even". Lamps show for each card
// whether the rule, its converse and its contrapositive hold, and every card that was seen fills its row of the table.
visual('math-if-then-lamps', (stage) => {
  const LETTERS = ['E', 'K'], NUMBERS = ['4', '7'], ROWS = [[true, true], [true, false], [false, true], [false, false]];
  const then = (p, q) => !p || q;
  const SENTENCES = [
    { top: 'p → q', name: 'the rule', holds: (p, q) => then(p, q) },
    { top: 'q → p', name: 'converse', holds: (p, q) => then(q, p) },
    { top: '¬q → ¬p', name: 'contrapositive', holds: (p, q) => then(!q, !p) },
  ];
  let vowel = true, even = true, seen = new Set();
  const key = (p, q) => `${p} ${q}`;

  const svg = stage.svg(360, 298, 'A card with a letter and a number, three lamps, and a table of what is true');
  const COLUMNS = [150, 222, 304], LAMP = 62, FIRST = 178, LINE = 32;
  svg.add('text', { x: 60, y: 16, class: 'middle' }, 'the card');
  const sides = [[8, 'a'], [62, 'b']].map(([x, c]) => {
    svg.add('rect', { x, y: 26, width: 50, height: 68, rx: 8, class: `${c} area` });
    return svg.add('text', { x: x + 25, y: 70, class: `${c} strong middle`, style: 'font-size:28px;stroke:none' });
  });
  const facts = [33, 87].map((x, i) => svg.add('text', { x, y: 112, class: `${'ab'[i]} middle` }));
  const lamps = SENTENCES.map((s, i) => {
    const x = COLUMNS[i];
    svg.add('text', { x, y: 16, class: 'strong middle' }, s.top);
    const rays = svg.add('path', { class: 'd bold', d: [0, 1, 2, 3, 4, 5, 6].map((k) => { const a = Math.PI * (1 - k / 6), [u, v] = [Math.cos(a), -Math.sin(a)]; return `M${round(x + u * 23)} ${round(LAMP + v * 23)}l${round(u * 7)} ${round(v * 7)}`; }).join('') });
    const glass = svg.add('circle', { cx: x, cy: LAMP, r: 17 });
    svg.add('path', { d: `M${x - 7} ${LAMP + 21}h14M${x - 5} ${LAMP + 26}h10`, class: 'f bold' });
    svg.add('text', { x, y: 112, class: 'middle' }, s.name);
    return { rays, glass };
  });
  // The table: p and q at the left, and under each lamp what it showed.
  svg.add('text', { x: 33, y: 148, class: 'a strong middle' }, 'p');
  svg.add('text', { x: 87, y: 148, class: 'b strong middle' }, 'q');
  const here = svg.add('rect', { x: 4, width: 352, height: LINE, rx: 8, class: 'e area plain' });
  svg.add('path', { d: 'M8 156H352', class: 'axis' });
  const word = (v) => (v ? 'true' : 'false');
  const cells = ROWS.map(([p, q], r) => {
    const y = FIRST + r * LINE + 5, put = (x, v, c) => svg.add('text', { x, y, class: `${c} middle`, style: 'stroke:none' }, v);
    put(33, word(p), 'a');
    put(87, word(q), 'b');
    return COLUMNS.map((x) => put(x, '', ''));
  });
  stage.drawn(() => {
    seen.add(key(vowel, even));
    svg.set(sides[0], {}, LETTERS[vowel ? 0 : 1]);
    svg.set(sides[1], {}, NUMBERS[even ? 0 : 1]);
    svg.set(facts[0], {}, vowel ? 'vowel' : 'no vowel');
    svg.set(facts[1], {}, even ? 'even' : 'odd');
    SENTENCES.forEach((s, i) => {
      const on = s.holds(vowel, even);
      svg.show(lamps[i].rays, on);
      svg.set(lamps[i].glass, { class: on ? 'd solid' : 'f', style: on ? null : 'fill:none' });
    });
    ROWS.forEach(([p, q], r) => {
      if (p === vowel && q === even) svg.set(here, { y: FIRST + r * LINE - LINE / 2 });
      cells[r].forEach((cell, i) => {
        const v = SENTENCES[i].holds(p, q), known = seen.has(key(p, q));
        svg.set(cell, { class: `${known ? (v ? 'd' : 'c') : 'f'} strong middle` }, known ? word(v) : '?');
      });
    });
  });
  stage.choice({ label: 'The letter', options: LETTERS, get: () => (vowel ? 0 : 1), set: (i) => { vowel = i === 0; } });
  stage.choice({ label: 'The number', options: NUMBERS, get: () => (even ? 0 : 1), set: (i) => { even = i === 0; } });
  const show = (p, q) => { [vowel, even] = [p, q]; stage.update(); };
  return {
    checks: { broken: () => vowel && !even, converse: () => !vowel && even, all: () => seen.size === 4 },
    solve: { broken: () => show(true, false), converse: () => show(false, true), all: () => { for (const row of ROWS) show(...row); } },
    film: { all: async (film) => { for (const w of ['7', 'E', '4']) await film.press(w); } },
  };
});
