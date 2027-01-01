// Four lines to put in another order. The letters follow the sound of the last word, and the bows join what rhymes.
visual('people-poems-rhyme', (stage) => {
  const LAST = [['Soon it is late at', 'night', 'ite', 'light'], ['I tie a tail to my', 'kite', 'ite', 'light'], ['Somewhere a clock strikes', 'eight', 'ate', 'late']];
  const LINES = { s: ['The rain runs down the', 'street', 'eet'], f: ['I hear the sound of', 'feet', 'eet'], l: ['A lamp gives yellow', 'light', 'ite'] };
  const X = 8, WIDE = 262, HIGH = 54, Y = (i) => 34 + i * 62, COLORS = { eet: 'a', ite: 'b', ate: 'c' }, NAMES = { AABB: 'in pairs', ABAB: 'in turn', ABBA: 'one inside the other' };
  let order = [...'sfln'], last = 0, drag = null;
  const line = (k) => LINES[k] ?? LAST[last];
  /** A letter for each sound, in the order in which they come. */
  const letters = () => { const known = []; return order.map((k) => { const sound = line(k)[2]; if (!known.includes(sound)) known.push(sound); return 'ABCD'[known.indexOf(sound)]; }); };
  const svg = stage.svg(360, 290, 'Four lines of a poem, one under the other, with a letter for the rhyme of each');
  const all = svg.group();
  stage.drawn(() => {
    if (!stage.held) drag = null;
    all.clear();
    const marks = letters();
    order.forEach((k, i) => {
      const c = COLORS[line(k)[2]], j = marks.indexOf(marks[i], i + 1);
      all.add('text', { x: 290, y: Y(i) + 7, class: `${c} strong middle`, style: 'font-size:21px' }, marks[i]);
      if (j > 0) { const far = 20 + (j - i) * 13; all.add('path', { d: `M306 ${Y(i)}C${306 + far} ${Y(i)} ${306 + far} ${Y(j)} 306 ${Y(j)}`, class: `${c} heavy` }); }
    });
    for (const k of [...order].sort((a, b) => (drag?.k === a) - (drag?.k === b))) {
      const [words, end, sound] = line(k), held = drag?.k === k, y = held ? drag.y : Y(order.indexOf(k)), c = COLORS[sound];
      all.add('rect', { x: X, y: y - HIGH / 2, width: WIDE, height: HIGH, rx: 12, style: 'fill:var(--card);stroke:none' });
      all.add('rect', { x: X, y: y - HIGH / 2, width: WIDE, height: HIGH, rx: 12, class: `${c} area ${held ? 'heavy' : ''}` });
      const t = all.add('text', { x: X + 12, y: y + 5, style: 'stroke:none;fill:var(--text);font-size:15px' }, `${words} `), w = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      w.textContent = end;
      w.setAttribute('style', 'font-weight:700;text-decoration:underline');
      t.append(w);
    }
    const scheme = marks.join('');
    all.add('text', { x: X + 4, y: 280, class: 'strong' }, `${scheme}${NAMES[scheme] ? `: ${NAMES[scheme]}` : ''}`);
    all.add('text', { x: 350, y: 280, class: `${COLORS[LAST[last][2]]} end` }, `${LAST[last][1]}: as in "${LAST[last][3]}"`);
  });
  const put = (k, i) => { const rest = order.filter((o) => o !== k); rest.splice(i, 0, k); order = rest; };
  for (const k of 'sfln') {
    stage.handle({
      at: () => [X + WIDE / 2, drag?.k === k ? drag.y : Y(order.indexOf(k))], way: 'upright',
      to: (_, y) => { if (drag && drag.k !== k) return; drag = { k, y: limit(y, Y(0) - 6, Y(3) + 6) }; put(k, limit(Math.round((drag.y - Y(0)) / 62), 0, 3)); },
      axes: [{ label: `Place of the line with "${k === 'n' ? 'night, kite or eight' : LINES[k][1]}"`, min: 1, max: 4, step: 1, get: () => order.indexOf(k) + 1, set: (v) => put(k, v - 1) }],
    });
    Object.assign(stage.parts.at(-1).box.style, { width: `${WIDE / 3.6}%`, height: `${60 / 2.9}%`, margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
  }
  stage.choice({ label: 'The last word of one line', options: LAST.map((l) => l[1]), get: () => last, set: (v) => { last = v; } });
  const is = (s) => () => !stage.held && letters().join('') === s, set = (text) => () => { last = 0; order = [...text]; stage.update(); };
  const pull = (k, i) => async (film) => film.move([X + 60, Y(order.indexOf(k))], [X + 60, Y(i)], 1.2);
  return {
    checks: { turn: is('ABAB'), inside: is('ABBA'), eye: () => last === 2, ear: () => last === 1 },
    solve: { turn: set('slfn'), inside: set('slnf'), eye: () => { last = 2; stage.update(); }, ear: () => { last = 1; stage.update(); } },
    film: { turn: pull('l', 1), inside: pull('n', 2), eye: (film) => film.press('eight', 0.8), ear: (film) => film.press('kite', 0.8) },
  };
});
